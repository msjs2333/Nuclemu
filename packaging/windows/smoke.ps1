# Exercise the installed CLI and its local HTTP service without a host Python.
param(
    [Parameter(Mandatory)] [string]$Executable,
    [Parameter(Mandatory)] [string]$OutputDirectory,
    [string]$FixtureDirectory
)
$ErrorActionPreference = 'Stop'
if (!$PSBoundParameters.ContainsKey('FixtureDirectory')) {
    $FixtureDirectory = Join-Path $PSScriptRoot '../samples'
}
$exe = (Resolve-Path -LiteralPath $Executable).Path
$fixtures = (Resolve-Path -LiteralPath $FixtureDirectory).Path
$releaseManifest = Get-Content -LiteralPath "$fixtures/recipes.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$recipes = $releaseManifest.samples.PSObject.Properties
foreach ($entry in $recipes) {
    if (!$entry.Value.PSObject.Properties['duration_s']) {
        Add-Member -InputObject $entry.Value -NotePropertyName duration_s -NotePropertyValue $releaseManifest.duration_s
    }
}
$out = (New-Item -ItemType Directory -Path $OutputDirectory -ErrorAction Stop).FullName
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Runtime.Serialization
Add-Type -AssemblyName System.Numerics

function Invoke-Lab {
    $result = & $exe @args
    if ($LASTEXITCODE -ne 0) { throw "nuclemu $($args[0]) failed ($LASTEXITCODE)" }
    $result
}
function Post-Lab($route, $data) {
    $json = ConvertTo-Json -InputObject $data -Depth 6 -Compress
    Invoke-RestMethod -Uri ($url + $route) -Method Post -ContentType 'application/json' -Body $json
}

function Read-JsonTree([string]$json) {
    # The .NET JSON reader preserves numeric tokens. Prefix every member name so
    # its reserved __type name is read as an ordinary JSON member.
    $json = [regex]::Replace($json, '"(?:[^"\\]|\\.)*"(?<member>[ \t\r\n]*:)?', {
        param($token)
        if ($token.Groups['member'].Success) { return $token.Value.Insert(1, '_') }
        return $token.Value
    })
    $reader = [Runtime.Serialization.Json.JsonReaderWriterFactory]::CreateJsonReader(
        [Text.Encoding]::UTF8.GetBytes($json), [Xml.XmlDictionaryReaderQuotas]::Max)
    try {
        $document = New-Object Xml.XmlDocument
        $document.PreserveWhitespace = $true
        $document.Load($reader)
        return ,$document.DocumentElement
    } finally {
        $reader.Dispose()
    }
}

function Get-JsonNumber([string]$value) {
    $parts = [regex]::Match($value, '^(-?)(0|[1-9][0-9]*)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?\z')
    if (!$parts.Success) { throw "Invalid JSON number: $value" }
    $fraction = $parts.Groups[3].Value
    $digits = ($parts.Groups[2].Value + $fraction).TrimStart('0')
    if (!$digits) { return '0' }
    $significand = $digits.TrimEnd('0')
    $exponent = [System.Numerics.BigInteger]::Zero
    if ($parts.Groups[4].Success) {
        $exponent = [System.Numerics.BigInteger]::Parse($parts.Groups[4].Value, [Globalization.CultureInfo]::InvariantCulture)
    }
    $exponent += $digits.Length - $significand.Length - $fraction.Length
    return "$($parts.Groups[1].Value)${significand}e$exponent"
}

function Get-JsonMembers($element) {
    $members = [Collections.Generic.Dictionary[string,Xml.XmlElement]]::new([StringComparer]::Ordinal)
    foreach ($child in $element.ChildNodes) {
        # Member names that cannot be XML names are stored in the item attribute.
        $name = if ($child.HasAttribute('item')) { $child.GetAttribute('item') } else { $child.LocalName }
        $members.Add($name, $child)
    }
    return ,$members
}

function Test-JsonEqual($left, $right) {
    $type = $left.GetAttribute('type')
    if ($type -ne $right.GetAttribute('type')) { return $false }
    switch ($type) {
        'object' {
            $leftMembers = Get-JsonMembers $left
            $rightMembers = Get-JsonMembers $right
            if ($leftMembers.Count -ne $rightMembers.Count) { return $false }
            foreach ($name in $leftMembers.Keys) {
                if (!$rightMembers.ContainsKey($name) -or !(Test-JsonEqual $leftMembers[$name] $rightMembers[$name])) {
                    return $false
                }
            }
        }
        'array' {
            if ($left.ChildNodes.Count -ne $right.ChildNodes.Count) { return $false }
            for ($i = 0; $i -lt $left.ChildNodes.Count; $i++) {
                if (!(Test-JsonEqual $left.ChildNodes[$i] $right.ChildNodes[$i])) { return $false }
            }
        }
        'number' { return (Get-JsonNumber $left.InnerText) -ceq (Get-JsonNumber $right.InnerText) }
        default { return [string]::Equals($left.InnerText, $right.InnerText, [StringComparison]::Ordinal) }
    }
    return $true
}

function Assert-JsonEqual($actual, $expected, $message) {
    if ($null -eq $actual -and $null -eq $expected) { return }
    if ($null -eq $actual -or $null -eq $expected) { throw $message }
    $actualTree = Read-JsonTree (ConvertTo-Json -InputObject $actual -Depth 10 -Compress)
    $expectedTree = Read-JsonTree (ConvertTo-Json -InputObject $expected -Depth 10 -Compress)
    if (!(Test-JsonEqual $actualTree $expectedTree)) { throw $message }
}

function Get-Coordinate($calibration, $channel) {
    $slope = ($calibration.value2 - $calibration.value1) / ($calibration.channel2 - $calibration.channel1)
    $calibration.value1 + $slope * ($channel - $calibration.channel1)
}

function Assert-Windows($windows, $expected, $duration, $label) {
    if ($windows.Count -ne $expected.window_counts.Count) { throw "Unexpected window count: $label" }
    for ($i = 0; $i -lt $windows.Count; $i++) {
        $window = $windows[$i]
        $start = $i * $expected.window_s
        $end = [Math]::Min($start + $expected.window_s, $duration)
        $count = ($window.counts | Measure-Object -Sum).Sum
        if ([Math]::Abs($window.start_exposure_s - $start) -gt 1e-12 -or
            [Math]::Abs($window.end_exposure_s - $end) -gt 1e-12 -or
            !$window.PSObject.Properties['window_s'] -or [Math]::Abs($window.window_s - $expected.window_s) -gt 1e-12 -or
            $window.complete -isnot [bool] -or $window.complete -ne ($start + $expected.window_s -le $duration) -or
            $window.counts.Count -ne $expected.channels -or $count -ne $expected.window_counts[$i]) {
            throw "Unexpected window $($i + 1): $label, count=$count, expected=$($expected.window_counts[$i])"
        }
        if ($expected.PSObject.Properties['lab_start_s']) {
            $origin = $expected.lab_start_s
            if (!$window.parts.Count -or [Math]::Abs($window.parts[0].start_s - ($origin + $start)) -gt 1e-12 -or
                [Math]::Abs($window.parts[-1].end_s - ($origin + $end)) -gt 1e-12) {
                throw "Unexpected laboratory window times: $label/$($i + 1)"
            }
        }
    }
}

function Assert-Package($path, $course) {
    $archive = [IO.Compression.ZipFile]::OpenRead($path)
    try {
        if (($archive.Entries.FullName | Sort-Object) -join ',' -ne 'experiment.sqlite3,manifest.json') {
            throw "Unexpected ZIP contents: $path"
        }
        $reader = New-Object IO.StreamReader($archive.GetEntry('manifest.json').Open())
        try { $manifest = $reader.ReadToEnd() | ConvertFrom-Json } finally { $reader.Dispose() }
        if ($manifest.format -ne 'nuclemu.package/2' -or $manifest.version -ne 2 -or
            $manifest.schema -ne 'nuclemu.experiment/2' -or $manifest.experiment -ne $course -or
            $manifest.database -ne 'experiment.sqlite3') { throw "Unexpected manifest: $path" }
        $reader = New-Object IO.BinaryReader($archive.GetEntry($manifest.database).Open())
        try { $header = $reader.ReadBytes(64) } finally { $reader.Dispose() }
        if ([Text.Encoding]::ASCII.GetString($header, 0, 15) -ne 'SQLite format 3' -or
            ($header[60..63] -join ',') -ne '0,0,0,2') { throw "Unexpected SQLite version: $path" }
    } finally {
        $archive.Dispose()
    }
}

function Assert-Axis($device, $expected) {
    if (!$device.PSObject.Properties['axis'] -or
        ($expected -and ($device.axis.quantity -ne $expected.quantity -or $device.axis.unit -ne $expected.unit)) -or
        (!$expected -and $null -ne $device.axis)) { throw 'Unexpected device axis' }
}

function Assert-Product($product, $recipe, $deviceNames) {
    if ($product.format -ne 'nuclemu.measurement/2' -or $product.experiment -ne $recipe.course -or
        $product.seed -ne $releaseManifest.seed) {
        throw 'Unexpected measurement version, course or seed'
    }
    if ((($product.devices.PSObject.Properties.Name | Sort-Object) -join ',') -ne (($deviceNames | Sort-Object) -join ',')) {
        throw "Unexpected devices: $($recipe.course)"
    }
    foreach ($name in $deviceNames) {
        $device = $product.devices.$name
        $expected = $recipe.devices.$name
        Assert-Axis $device $expected.axis
        if ($device.kind -ne $expected.kind -or $device.unit -ne 'count' -or
            $device.time_unit -ne 's' -or $device.channels -ne $expected.channels) {
            throw "Unexpected measurement kind, units or channel count: $($recipe.course)/$name"
        }
    }
}

function Read-CountsCsv($path, $recipe, $analysis) {
    $lines = @(Get-Content -LiteralPath $path -Encoding UTF8)
    if (!$analysis) {
        if (!$lines[0].StartsWith('# ') -or
            ($lines[0].Substring(2) | ConvertFrom-Json).format -ne 'nuclemu.item/2') { throw 'Missing CSV item metadata' }
        $lines = $lines[1..($lines.Count - 1)]
    }
    $totals = @{}
    $rows = @($lines | ConvertFrom-Csv)
    $fields = @($rows[0].PSObject.Properties.Name)
    if (!$rows.Count -or ('quantity','unit','coordinate' | Where-Object { $_ -notin $fields }) -or
        'energy_MeV' -in $fields -or (('format' -in $fields) -ne $analysis)) { throw "Unexpected CSV header: $path" }
    foreach ($row in $rows) {
        if ($analysis -and $row.format -ne 'nuclemu.analysis/1') { throw 'Unexpected analysis CSV version' }
        $expected = $recipe.devices.($row.device)
        if (!$expected) { throw "Unexpected CSV device: $($row.device)" }
        if ($expected.axis) {
            if ($row.quantity -ne $expected.axis.quantity -or $row.unit -ne $expected.axis.unit) { throw 'Unexpected CSV axis' }
        } elseif ($row.quantity -or $row.unit) { throw 'Unexpected counter axis in CSV' }
        $calibration = $recipe.calibration
        if ($calibration -and $calibration.device -eq $row.device) {
            $value = [double]::Parse($row.coordinate, [Globalization.CultureInfo]::InvariantCulture)
            if ([Math]::Abs($value - (Get-Coordinate $calibration ([int]$row.channel))) -gt 1e-12) { throw 'Unexpected CSV coordinate' }
        } elseif ($row.coordinate) { throw 'Unexpected coordinate without calibration' }
        $totals[$row.device] += [long]$row.counts
    }
    return $totals
}

function New-Sample($name, $recipe, $directory) {
    $settings = @($recipe.settings | ForEach-Object { '--set'; $_ })
    $arguments = @('run', $recipe.course, '--seed', $releaseManifest.seed) + $settings
    if ($recipe.steps) {
        foreach ($step in $recipe.steps) { $arguments += @('--step', $step) }
    } else {
        $arguments += @('--duration', $recipe.duration_s)
    }
    foreach ($signal in $recipe.outputs) { $arguments += @('--enable-output', $signal) }
    $devices = @($recipe.devices.PSObject.Properties.Name)
    foreach ($device in $devices) {
        $arguments += @('--window', "$device=$($recipe.devices.$device.window_s)")
    }
    $expectedCalibration = $recipe.calibration
    if ($expectedCalibration) {
        $calibration = Join-Path $directory "$name-calibration.json"
        $points = @($expectedCalibration.channel1, $expectedCalibration.value1,
                    $expectedCalibration.channel2, $expectedCalibration.value2) | ForEach-Object {
            ([double]$_).ToString('R', [Globalization.CultureInfo]::InvariantCulture)
        }
        Invoke-Lab calibrate $recipe.course @settings --device $expectedCalibration.device --points @points --output $calibration
        $actual = Get-Content -LiteralPath $calibration -Raw -Encoding UTF8 | ConvertFrom-Json
        Assert-JsonEqual $actual $expectedCalibration "Unexpected calibration: $name"
        $arguments += @('--calibration', $calibration)
        if ($devices.Count -eq 1) { $arguments += @('--roi', ($expectedCalibration.domain -join ':')) }
    }
    $path = Join-Path $directory "$name.nuclemu"
    $analysisJson = Join-Path $directory "$name-analysis.json"
    $analysisCsv = Join-Path $directory "$name-analysis.csv"
    $result = Invoke-Lab @arguments --package $path --output $analysisJson --output $analysisCsv
    if ($expectedCalibration -and $devices.Count -eq 1 -and
        ($result -join "`n") -notmatch ('coordinate=\S+ ' + [regex]::Escape($expectedCalibration.unit))) {
        throw 'Missing CLI coordinate in native units'
    }
    $analysis = Get-Content -LiteralPath $analysisJson -Raw -Encoding UTF8 | ConvertFrom-Json
    Assert-Product $analysis $recipe $devices
    if ($expectedCalibration -and @($expectedCalibration.conditions.PSObject.Properties).Count -gt 0) {
        Assert-JsonEqual $analysis.conditional_calibration $expectedCalibration "Unexpected conditional analysis calibration: $name"
        if ($null -ne $analysis.calibration) { throw "Unexpected unconditional analysis calibration: $name" }
    } else {
        Assert-JsonEqual $analysis.calibration $expectedCalibration "Unexpected analysis calibration: $name"
        if ($null -ne $analysis.conditional_calibration) { throw "Unexpected conditional analysis calibration: $name" }
    }
    $totals = Read-CountsCsv $analysisCsv $recipe $true
    foreach ($device in $devices) {
        $expectedCount = ($recipe.devices.$device.window_counts | Measure-Object -Sum).Sum
        $sum = ($analysis.segments | ForEach-Object { $_.readings.$device } | Measure-Object -Sum).Sum
        if ($sum -ne $expectedCount -or $totals[$device] -ne $expectedCount) { throw "Unexpected analysis counts: $name/$device" }
    }
    $result
}

function Read-Sample($path, $name, $recipe, $directory) {
    Assert-Package $path $recipe.course
    $listing = Invoke-Lab files inspect $path | Out-String | ConvertFrom-Json
    if ($listing.format -ne 'nuclemu.experiment/2' -or $listing.experiment -ne $recipe.course) {
        throw "Unexpected experiment: $name"
    }
    $records = @($listing.records | Where-Object kind -eq measurement)
    $readings = @{}
    $bundleTrees = @{}
    for ($index = 0; $index -lt $records.Count; $index++) {
        $record = $records[$index]
        $stem = if ($records.Count -eq 1) { $name } else { "$name-$($index + 1)" }
        $verified = Read-SampleRecord $path $name $recipe $directory $record $stem
        $bundleTrees[$record.id] = $verified.bundleTree
        foreach ($device in $verified.readings.Keys) {
            if ($readings.ContainsKey($device)) { throw "Duplicate measurement: $name/$device" }
            $readings[$device] = $verified.readings[$device]
        }
    }
    $devices = @($recipe.devices.PSObject.Properties.Name)
    if ((($readings.Keys | Sort-Object) -join ',') -ne (($devices | Sort-Object) -join ',')) {
        throw "Unexpected measurements: $name"
    }
    return @{records=$records; readings=$readings; listing=$listing; bundleTrees=$bundleTrees}
}

function Read-SampleRecord($path, $name, $recipe, $directory, $record, $stem) {
    $jsonPath = Join-Path $directory "$stem.json"
    $csvPath = Join-Path $directory "$stem.csv"
    $fromCsv = Join-Path $directory "$stem-from-csv.json"
    $null = Invoke-Lab files export $path --item $record.id --output $jsonPath
    $null = Invoke-Lab files export $path --item $record.id --output $csvPath
    $null = Invoke-Lab files export $csvPath --item $record.id --output $fromCsv
    $json = Get-Content -LiteralPath $jsonPath -Raw -Encoding UTF8
    $roundTrip = Get-Content -LiteralPath $fromCsv -Raw -Encoding UTF8
    $bundleTree = Read-JsonTree $json
    if (!(Test-JsonEqual $bundleTree (Read-JsonTree $roundTrip))) {
        throw "CSV round trip differs from JSON: $name"
    }
    $bundle = $json | ConvertFrom-Json
    if ($bundle.format -ne 'nuclemu.item/2' -or $bundle.definition.id -ne $recipe.course -or
        $bundle.definition.short_code -ne $name) { throw "Unexpected item bundle: $name" }
    $devices = @($recipe.devices.PSObject.Properties.Name)
    if ((($bundle.definition.devices.id | Sort-Object) -join ',') -ne (($devices | Sort-Object) -join ',')) {
        throw "Unexpected definition devices: $name"
    }
    foreach ($device in $bundle.definition.devices) { Assert-Axis $device $recipe.devices.($device.id).axis }
    $members = @(if ($record.measurements) { $record.measurements } else { $record })
    $recordDevices = @($members.device | Sort-Object)
    $expectedCalibration = if ($recipe.calibration.device -in $recordDevices) { $recipe.calibration }
    $calibrations = @($bundle.items | Where-Object kind -eq calibration)
    if ($expectedCalibration) {
        if ($calibrations.Count -ne 1) { throw "Missing bundled calibration: $name" }
        Assert-JsonEqual $calibrations[0].document $expectedCalibration "Unexpected bundled calibration: $name"
    } elseif ($calibrations.Count) { throw "Unexpected bundled calibration: $name" }
    $totals = Read-CountsCsv $csvPath $recipe $false
    $products = @($bundle.items | Where-Object kind -eq measurement | ForEach-Object { $_.document })
    if ((($products.snapshot.device | Sort-Object) -join ',') -ne ($recordDevices -join ',') -or
        (($totals.Keys | Sort-Object) -join ',') -ne ($recordDevices -join ',')) {
        throw "Unexpected measurements: $stem"
    }
    $readings = @{}
    foreach ($product in $products) {
        $device = $product.snapshot.device
        Assert-Product $product $recipe @($device)
        if ($product.snapshot.exposure_s -ne $recipe.duration_s) { throw "Unexpected exposure: $name/$device" }
        Assert-Windows $product.windows $recipe.devices.$device $recipe.duration_s "$name/$device"
        $channels = New-Object 'long[]' $product.devices.$device.channels
        foreach ($window in $product.windows) {
            for ($i = 0; $i -lt $channels.Length; $i++) { $channels[$i] += $window.counts[$i] }
        }
        $sum = ($channels | Measure-Object -Sum).Sum
        if ($sum -ne $totals[$device]) { throw "CSV and measurement counts differ: $name/$device" }
        $readings[$device] = $channels
    }
    return @{readings=$readings; bundleTree=$bundleTree}
}

Push-Location $out
try {
    Invoke-Lab validate
    $trust = Invoke-Lab update --check-tls --json | ConvertFrom-Json
    if ($trust.ca_count -lt 1) { throw 'No TLS CA certificates loaded' }
    $measured = (New-Item -ItemType Directory -Path (Join-Path $out measured)).FullName
    foreach ($entry in $recipes) { New-Sample $entry.Name $entry.Value $measured }

    $server = Start-Process -FilePath $exe -ArgumentList 'serve','--no-gui' -WorkingDirectory $out -PassThru -WindowStyle Hidden -RedirectStandardOutput "$out/service.out" -RedirectStandardError "$out/service.err"
    $deadline = (Get-Date).AddSeconds(30)
    do {
        $line = Get-Content -LiteralPath "$out/service.out" -ErrorAction SilentlyContinue | Select-String -Pattern 'http://127\.0\.0\.1:\d+/' | Select-Object -First 1
        if ($line) { break }
        if ($server.HasExited -or (Get-Date) -gt $deadline) { throw 'Local service did not become ready' }
        Start-Sleep -Milliseconds 100
    } while ($true)
    $url = $line.Matches[0].Value
    $catalog = Invoke-RestMethod ($url + 'api/catalog')
    $expectedCourses = $recipes | ForEach-Object { "$($_.Name)=$($_.Value.course)" }
    $actualCourses = $catalog.experiments | ForEach-Object { "$($_.short_code)=$($_.id)" }
    if ((($actualCourses | Sort-Object) -join ',') -ne (($expectedCourses | Sort-Object) -join ',')) {
        throw "Unexpected built-in courses: $($actualCourses -join ', ')"
    }
    $homePage = Invoke-WebRequest $url -UseBasicParsing
    $assets = [regex]::Matches($homePage.Content, '(?:href|src)="(/[^"]+)"')
    foreach ($path in (@($assets | ForEach-Object { $_.Groups[1].Value }) + @('/draw.js','/cover-beta-absorption.webp'))) {
        $asset = Invoke-WebRequest ($url.TrimEnd('/') + $path) -UseBasicParsing
        if ($asset.RawContentLength -le 0) { throw "Missing asset: $path" }
    }
    foreach ($entry in $recipes) {
        $sample = $entry.Name
        $recipe = $entry.Value
        $file = Join-Path $fixtures "$sample.nuclemu"
        $retained = Read-Sample $file $sample $recipe $out
        $fresh = Read-Sample (Join-Path $measured "$sample.nuclemu") $sample $recipe $measured
        $state = Post-Lab 'api/open_package' @{file=[Convert]::ToBase64String([IO.File]::ReadAllBytes($file))}
        if (!$state.portable_loaded -or $null -eq $state.id -or $state.definition.id -ne $recipe.course -or
            $state.saved_measurements.Count -ne $retained.readings.Count) { throw "Reopen failed: $sample" }
        $members = @(foreach ($record in $retained.records) {
            if ($record.measurements) { $record.measurements } else { $record }
        })
        if ((($members.device | Sort-Object) -join ',') -ne (($retained.readings.Keys | Sort-Object) -join ',')) {
            throw "Unexpected grouped records: $sample"
        }
        foreach ($member in $members) {
            $device = $member.device
            $expected = $recipe.devices.$device
            $counts = $retained.readings[$device] -join ','
            $total = ($expected.window_counts | Measure-Object -Sum).Sum
            $calibration = if ($recipe.calibration.device -eq $device) { $recipe.calibration }
            if (($fresh.readings[$device] -join ',') -ne $counts) { throw "Fresh counts differ: $sample/$device" }
            $null = Post-Lab 'api/action' @{session=$state.id; action='device'; device=$device}
            $display = Post-Lab 'api/action' @{session=$state.id; action='select'; device=$device; item_id=$member.id}
            if (($display.selected_observation.counts -join ',') -ne $counts -or
                $display.selected_observation.exposure_s -ne $recipe.duration_s -or
                !$display.analysis.PSObject.Properties['physical_axis'] -or
                $display.analysis.PSObject.Properties['energy_axis']) { throw "Web readout mismatch: $sample/$device" }
            Assert-JsonEqual $display.calibration $calibration "Unexpected web calibration: $sample/$device"
            $conditions = if ($calibration) { $calibration.conditions } else { [pscustomobject]@{} }
            Assert-JsonEqual $display.calibration_context.settings $conditions "Unexpected calibration conditions: $sample/$device"
            if ($expected.kind -eq 'spectrum') {
                if ($display.readout.counts -ne $total -or $null -ne $display.readout.coordinate -or
                    $display.readout.quantity -ne $expected.axis.quantity -or $display.readout.unit -ne $expected.axis.unit) {
                    throw "Unexpected spectrum readout: $sample/$device"
                }
                $roi = (Post-Lab 'api/action' @{session=$state.id; action='calculate_roi'; device=$device;
                    roi=@(0, ($expected.channels - 1)); roi_context=$display.roi_context}).roi_result
                if ($roi.readout.quantity -ne $expected.axis.quantity -or $roi.readout.unit -ne $expected.axis.unit -or
                    $roi.readout.roi_counts -ne $total) { throw "ROI readout mismatch: $sample/$device" }
                Assert-JsonEqual $roi.calibration $calibration "Unexpected ROI calibration: $sample/$device"
                if ($calibration) {
                    if ($null -eq $roi.readout.coordinate -or
                        [Math]::Abs($roi.readout.coordinate - (Get-Coordinate $calibration $roi.readout.centroid)) -gt 1e-12) {
                        throw "ROI coordinate mismatch: $sample"
                    }
                } elseif ($null -ne $roi.readout.coordinate) { throw "Unexpected ROI coordinate: $sample" }
            }
        }
        $copied = Join-Path $out "$sample.nuclemu"
        $request = ConvertTo-Json -InputObject @{session=$state.id; scope='experiment'} -Compress
        Invoke-WebRequest ($url + 'api/download') -Method Post -ContentType 'application/json' -Body $request -OutFile $copied -UseBasicParsing
        Assert-Package $copied $recipe.course
        $copiedListing = Invoke-Lab files inspect $copied | Out-String | ConvertFrom-Json
        Assert-JsonEqual $copiedListing.items $retained.listing.items "Reopened manifest items differ: $sample"
        Assert-JsonEqual $copiedListing.records $retained.listing.records "Reopened manifest records differ: $sample"
        for ($index = 0; $index -lt $retained.records.Count; $index++) {
            $record = $retained.records[$index]
            $stem = if ($retained.records.Count -eq 1) { $sample } else { "$sample-$($index + 1)" }
            $copiedJson = Join-Path $out "$stem-reopened.json"
            $null = Invoke-Lab files export $copied --item $record.id --output $copiedJson
            $copiedBundle = Read-JsonTree (Get-Content -LiteralPath $copiedJson -Raw -Encoding UTF8)
            $retainedBundle = $retained.bundleTrees[$record.id]
            if (!(Test-JsonEqual (Get-JsonMembers $copiedBundle)['_items'] (Get-JsonMembers $retainedBundle)['_items'])) {
                throw "Reopened measurement bundle differs: $stem"
            }
        }
        $confirmation = Post-Lab 'api/action' @{session=$state.id; action='freeze'}
        $null = Post-Lab 'api/action' @{session=$state.id; action='discard'; confirmation_id=$confirmation.confirmation_id}
    }
    Write-Output 'PASS: all packaged courses match the release manifest after CSV, JSON and workbench reopen.'
} finally {
    if ($server -and !$server.HasExited) { $server.Kill(); $server.WaitForExit() }
    Pop-Location
}
