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
$samples = 'AEL','BABS','RCS','COMP','RUTH'
$recipes = Get-Content -LiteralPath "$fixtures/recipes.json" -Raw -Encoding UTF8 | ConvertFrom-Json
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

function Assert-Calibration($calibration) {
    $fields = 'format','mapping','domain','experiment','device','channels','channel1','value1','channel2','value2','quantity','unit','conditions'
    if (!$calibration -or @($calibration.PSObject.Properties).Count -ne $fields.Count -or
        ($fields | Where-Object { !$calibration.PSObject.Properties[$_] }) -or
        $calibration.format -ne 'nuclemu.calibration/3' -or $calibration.mapping -ne 'linear' -or
        ($calibration.domain -join ',') -ne '0,1023' -or
        $calibration.experiment -ne 'alpha' -or $calibration.device -ne 'mca' -or $calibration.channels -ne 1024 -or
        $calibration.channel1 -ne 0 -or $calibration.value1 -ne 0 -or
        $calibration.channel2 -ne 1000 -or $calibration.value2 -ne 6 -or
        $calibration.quantity -ne 'energy' -or $calibration.unit -ne 'MeV' -or
        $calibration.conditions -isnot [pscustomobject] -or @($calibration.conditions.PSObject.Properties).Count) {
        throw 'Unexpected calibration document'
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

function Assert-Axis($device, $spectrum) {
    if (!$device.PSObject.Properties['axis'] -or
        ($spectrum -and ($device.axis.quantity -ne 'energy' -or $device.axis.unit -ne 'MeV')) -or
        (!$spectrum -and $null -ne $device.axis)) { throw 'Unexpected device axis' }
}

function Assert-Product($product, $course, $spectrum) {
    if ($product.format -ne 'nuclemu.measurement/2' -or $product.experiment -ne $course -or $product.seed -ne 187) {
        throw 'Unexpected measurement version, course or seed'
    }
    foreach ($device in $product.devices.PSObject.Properties.Value) {
        Assert-Axis $device $spectrum
        $channels = if ($spectrum) { 1024 } else { 1 }
        if ($device.unit -ne 'count' -or $device.time_unit -ne 's' -or $device.channels -ne $channels) {
            throw 'Unexpected measurement units or channel count'
        }
    }
}

function Read-CountsCsv($path, $spectrum, $calibrated, $analysis) {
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
        if ($spectrum) {
            if ($row.quantity -ne 'energy' -or $row.unit -ne 'MeV') { throw 'Unexpected CSV axis' }
        } elseif ($row.quantity -or $row.unit) { throw 'Unexpected counter axis in CSV' }
        if ($calibrated) {
            $value = [double]::Parse($row.coordinate, [Globalization.CultureInfo]::InvariantCulture)
            if ([Math]::Abs($value - [int]$row.channel * 0.006) -gt 1e-12) { throw 'Unexpected CSV coordinate' }
        } elseif ($row.coordinate) { throw 'Unexpected coordinate without calibration' }
        $totals[$row.device] += [long]$row.counts
    }
    return $totals
}

function New-Sample($name, $recipe, $directory) {
    $settings = @($recipe.settings | ForEach-Object { '--set'; $_ })
    $arguments = @('run', $recipe.course, '--seed', '187', '--duration', '3') + $settings
    foreach ($signal in $recipe.outputs) { $arguments += @('--enable-output', $signal) }
    foreach ($window in $recipe.windows.PSObject.Properties) {
        $arguments += @('--window', "$($window.Name)=$($window.Value)")
    }
    $calibrated = $null -ne $recipe.points
    if ($calibrated) {
        $calibration = Join-Path $directory "$name-calibration.json"
        $points = @($recipe.points | ForEach-Object { [string]$_ })
        Invoke-Lab calibrate $recipe.course @settings --points @points --output $calibration
        Assert-Calibration (Get-Content -LiteralPath $calibration -Raw -Encoding UTF8 | ConvertFrom-Json)
        $arguments += @('--calibration', $calibration, '--roi', '0:1023')
    }
    $path = Join-Path $directory "$name.nuclemu"
    $analysisJson = Join-Path $directory "$name-analysis.json"
    $analysisCsv = Join-Path $directory "$name-analysis.csv"
    $result = Invoke-Lab @arguments --package $path --output $analysisJson --output $analysisCsv
    if ($calibrated -and ($result -join "`n") -notmatch 'coordinate=\S+ MeV') {
        throw 'Missing CLI coordinate in native units'
    }
    $analysis = Get-Content -LiteralPath $analysisJson -Raw -Encoding UTF8 | ConvertFrom-Json
    $spectrum = !@($recipe.windows.PSObject.Properties).Count
    Assert-Product $analysis $recipe.course $spectrum
    if ($calibrated) { Assert-Calibration $analysis.calibration }
    $totals = Read-CountsCsv $analysisCsv $spectrum $calibrated $true
    foreach ($device in $analysis.devices.PSObject.Properties.Name) {
        $sum = ($analysis.segments | ForEach-Object { $_.readings.$device } | Measure-Object -Sum).Sum
        if ($sum -ne $totals[$device]) { throw "Analysis CSV count mismatch: $name/$device" }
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
    if ($records.Count -ne 1) { throw "Unexpected measurement record count: $name" }
    $record = $records[0]
    $jsonPath = Join-Path $directory "$name.json"
    $csvPath = Join-Path $directory "$name.csv"
    $fromCsv = Join-Path $directory "$name-from-csv.json"
    $null = Invoke-Lab files export $path --item $record.id --output $jsonPath
    $null = Invoke-Lab files export $path --item $record.id --output $csvPath
    $null = Invoke-Lab files export $csvPath --item $record.id --output $fromCsv
    $json = Get-Content -LiteralPath $jsonPath -Raw -Encoding UTF8
    $roundTrip = Get-Content -LiteralPath $fromCsv -Raw -Encoding UTF8
    if (!(Test-JsonEqual (Read-JsonTree $json) (Read-JsonTree $roundTrip))) {
        throw "CSV round trip differs from JSON: $name"
    }
    $bundle = $json | ConvertFrom-Json
    if ($bundle.format -ne 'nuclemu.item/2' -or $bundle.definition.id -ne $recipe.course -or
        $bundle.definition.short_code -ne $name) { throw "Unexpected item bundle: $name" }
    $spectrum = !@($recipe.windows.PSObject.Properties).Count
    foreach ($device in $bundle.definition.devices) { Assert-Axis $device $spectrum }
    $calibrated = $null -ne $recipe.points
    $calibrations = @($bundle.items | Where-Object kind -eq calibration)
    if ($calibrated) {
        if ($calibrations.Count -ne 1) { throw "Missing bundled calibration: $name" }
        Assert-Calibration $calibrations[0].document
    } elseif ($calibrations.Count) { throw "Unexpected bundled calibration: $name" }
    $totals = Read-CountsCsv $csvPath $spectrum $calibrated $false
    $products = @($bundle.items | Where-Object kind -eq measurement | ForEach-Object { $_.document })
    $devices = if ($spectrum) { 'mca' } else { $recipe.windows.PSObject.Properties.Name }
    if (($products.snapshot.device -join ',') -ne ($devices -join ',')) { throw "Unexpected measurements: $name" }
    $readings = @{}
    foreach ($product in $products) {
        Assert-Product $product $recipe.course $spectrum
        $device = $product.snapshot.device
        if ($product.snapshot.exposure_s -ne 3) { throw "Unexpected exposure: $name/$device" }
        if (!$spectrum) {
            $complete = $recipe.windows.$device -eq 1
            $expectedCount = if ($complete) { 3 } else { 1 }
            $expectedDuration = if ($complete) { 1 } else { 3 }
            if ($product.windows.Count -ne $expectedCount) { throw "Unexpected window count: $name/$device" }
            foreach ($window in $product.windows) {
                if ($window.complete -isnot [bool] -or $window.complete -ne $complete -or
                    ($window.end_exposure_s - $window.start_exposure_s) -ne $expectedDuration) {
                    throw "Unexpected counter window: $name/$device"
                }
            }
        }
        $channels = New-Object 'long[]' $product.devices.$device.channels
        foreach ($window in $product.windows) {
            for ($i = 0; $i -lt $channels.Length; $i++) { $channels[$i] += $window.counts[$i] }
        }
        $sum = ($channels | Measure-Object -Sum).Sum
        if ($sum -le 0 -or $sum -ne $totals[$device]) { throw "CSV and measurement counts differ: $name/$device" }
        $readings[$device] = $channels
    }
    return @{record=$record; readings=$readings; calibrated=$calibrated}
}

Push-Location $out
try {
    Invoke-Lab validate
    $measured = (New-Item -ItemType Directory -Path (Join-Path $out measured)).FullName
    foreach ($sample in $samples) { New-Sample $sample $recipes.$sample $measured }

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
    $expectedCourses = @('alpha', 'beta', 'counting', 'compton', 'rutherford')
    $actualCourses = @($catalog.experiments.id | Sort-Object)
    if (($actualCourses -join ',') -ne (($expectedCourses | Sort-Object) -join ',')) {
        throw "Unexpected built-in courses: $($actualCourses -join ',')"
    }
    $homePage = Invoke-WebRequest $url -UseBasicParsing
    $assets = [regex]::Matches($homePage.Content, '(?:href|src)="(/[^"]+)"')
    foreach ($path in (@($assets | ForEach-Object { $_.Groups[1].Value }) + @('/draw.js','/cover-beta-absorption.webp'))) {
        $asset = Invoke-WebRequest ($url.TrimEnd('/') + $path) -UseBasicParsing
        if ($asset.RawContentLength -le 0) { throw "Missing asset: $path" }
    }
    foreach ($sample in $samples) {
        $recipe = $recipes.$sample
        $file = Join-Path $fixtures "$sample.nuclemu"
        $retained = Read-Sample $file $sample $recipe $out
        $fresh = Read-Sample (Join-Path $measured "$sample.nuclemu") $sample $recipe $measured
        $state = Post-Lab 'api/open_package' @{file=[Convert]::ToBase64String([IO.File]::ReadAllBytes($file))}
        if (!$state.portable_loaded -or $null -eq $state.id -or
            $state.saved_measurements.Count -ne $retained.readings.Count) { throw "Reopen failed: $sample" }
        $members = if ($retained.record.measurements) { $retained.record.measurements } else { $retained.record }
        foreach ($member in $members) {
            $device = $member.device
            $expected = $retained.readings[$device] -join ','
            if (($fresh.readings[$device] -join ',') -ne $expected) { throw "Fresh counts differ: $sample/$device" }
            $null = Post-Lab 'api/action' @{session=$state.id; action='device'; device=$device}
            $display = Post-Lab 'api/action' @{session=$state.id; action='select'; device=$device; item_id=$member.id}
            if (($display.selected_observation.counts -join ',') -ne $expected -or
                $display.selected_observation.exposure_s -ne 3 -or
                $display.calibration_context.settings -isnot [pscustomobject] -or
                @($display.calibration_context.settings.PSObject.Properties).Count -or
                !$display.analysis.PSObject.Properties['physical_axis']) { throw "Web readout mismatch: $sample/$device" }
            if ($retained.calibrated) { Assert-Calibration $display.calibration }
            elseif ($null -ne $display.calibration) { throw "Unexpected calibration: $sample/$device" }
            if ($device -eq 'mca') {
                $roi = (Post-Lab 'api/action' @{session=$state.id; action='calculate_roi'; device=$device;
                    roi=@(0,1023); roi_context=$display.roi_context}).roi_result
                if ($roi.readout.quantity -ne 'energy' -or $roi.readout.unit -ne 'MeV' -or
                    $roi.readout.roi_counts -ne $display.readout.counts) { throw "ROI readout mismatch: $sample" }
                if ($retained.calibrated) {
                    Assert-Calibration $roi.calibration
                    if ($null -eq $roi.readout.coordinate -or
                        [Math]::Abs($roi.readout.coordinate - $roi.readout.centroid * 0.006) -gt 1e-12) {
                        throw "ROI coordinate mismatch: $sample"
                    }
                } elseif ($null -ne $roi.readout.coordinate) { throw "Unexpected ROI coordinate: $sample" }
            }
        }
        $confirmation = Post-Lab 'api/action' @{session=$state.id; action='freeze'}
        $null = Post-Lab 'api/action' @{session=$state.id; action='discard'; confirmation_id=$confirmation.confirmation_id}
    }
    Write-Output 'PASS: five packaged courses, native-axis CSV/JSON exports and retained measurements reopened.'
} finally {
    if ($server -and !$server.HasExited) { $server.Kill(); $server.WaitForExit() }
    Pop-Location
}
