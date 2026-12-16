const ink = "#394354";
const accent = "#3859d9";
const particle = "#bb5735";
function line(g, points, color = ink, weight = 1.2) {
  g.beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.strokeStyle = color;
  g.lineWidth = weight;
  g.stroke();
}

function prepare(canvas) {
  const width=canvas.clientWidth, height=canvas.clientHeight;
  if(!width || !height) return;
  const dpr=window.devicePixelRatio||1;
  const w=Math.round(width*dpr), h=Math.round(height*dpr);
  if(canvas.width!==w) canvas.width=w;
  if(canvas.height!==h) canvas.height=h;
  const g=canvas.getContext("2d");
  g.setTransform(dpr,0,0,dpr,0,0);
  g.clearRect(0,0,width,height);
  return {g,width,height};
}

function connect(g, start, end, kind, detour, active=true, cableIndex=0) {
  const dx=end.x-start.x, dir=dx>=0?1:-1;
  const x1=start.x+dir*(dir>0?start.right:start.left), x2=end.x-dir*(dir>0?end.left:end.right);
  const color=kind==="particle"?(active?particle:"#a9b1b8"):(active?(cableIndex%2?"#65839b":accent):"#9ba6ae");
  const y1=start.outY;
  const points=[[x1,y1]];
  if(detour && kind!=="particle") {
    const bend=Math.min(y1,end.y)-Math.max(start.left,end.left)*1.15;
    points.push([x1+dir*4,y1],[x1+dir*4,bend],[x2-dir*6,bend],[x2-dir*6,end.y]);
  } else if(kind!=="particle" && Math.abs(end.y-y1)>1) {
    points.push([(x1+x2)/2,y1],[(x1+x2)/2,end.y]);
  }
  points.push([x2,end.y]);
  g.save(); g.setLineDash(kind==="particle"?[4,3]:[]);
  if(kind!=="particle") {
    const sag=Math.max(20,Math.abs(x2-x1)*.16)+cableIndex*5;
    g.beginPath();g.moveTo(x1,y1);g.bezierCurveTo(x1+(x2-x1)*.3,y1+sag,x2-(x2-x1)*.3,end.y+sag,x2,end.y);
    g.strokeStyle=color;g.lineWidth=1.8;g.stroke();
  } else line(g,points,color,1.6);
  g.setLineDash([]);if(kind!=="particle"||active) line(g,[[x2-dir*4,end.y-3],[x2,end.y],[x2-dir*4,end.y+3]],color,1.6);g.restore();
  if(kind!=="particle") {
    g.save();g.fillStyle=color;
    for(const [x,y] of [[x1,y1],[x2,end.y]]) {g.beginPath();g.arc(x,y,2.5,0,Math.PI*2);g.fill()}
    g.restore();
  }
}

function routes(g, edges, positions, labels=false) {
  const nodes = [...positions.values()];
  let cableIndex=0;
  for(const edge of edges) {
    const src=positions.get(edge.source), dst=positions.get(edge.target);
    if(!src || !dst) continue;
    const detour=edge.kind!=="particle" && nodes.some(p=>p.x>Math.min(src.x,dst.x) && p.x<Math.max(src.x,dst.x));
    connect(g,src,dst,edge.kind,detour,edge.active!==false,edge.kind==="particle"?0:cableIndex++);
    if(labels && !detour && dst.x>src.x && edge.label && edge.active!==false) {
      const start=src.x+src.right, end=dst.x-dst.left;
      g.save();
      g.font='13px "Nuclemu Lab Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif';
      if(end-start>g.measureText(edge.label).width+8) {
        g.fillStyle="#101010";
        g.textAlign="center"; g.fillText(edge.label,(start+end)/2,Math.min(src.outY,dst.y)-9);
      }
      g.restore();
    }
  }
}

// Images, named fallback nodes and their connections use the same layout.
const rigConnections = new WeakMap();
export function drawConnections(canvas, connections) {
  let state = rigConnections.get(canvas);
  if (!state) {
    state = {connections, frame: 0};
    rigConnections.set(canvas, state);
    canvas.addEventListener('rig-layout', () => drawConnections(canvas, state.connections));
  }
  state.connections = connections;
  // Resize, image loading and the shared layout may request the same drawing.
  // Read the final geometry once, after all figures have placed their images.
  if (!state.frame) state.frame = requestAnimationFrame(() => {
    state.frame = 0;
    if (canvas.isConnected) paintConnections(canvas, state.connections);
  });
}

function paintConnections(canvas, connections) {
  const surface = prepare(canvas);
  if (!surface) return;
  const origin = canvas.getBoundingClientRect();
  const positions = new Map();
  for (const node of canvas.parentElement.querySelectorAll("[data-node]")) {
    const rect = node.getBoundingClientRect();
    const half = rect.width / 2;
    positions.set(node.dataset.node, {
      x: rect.left - origin.left + half,
      y: rect.top - origin.top + rect.height * Number(node.dataset.beamY ?? .5),
      outY: rect.top - origin.top + rect.height * Number(node.dataset.outY ?? .5),
      left: half - rect.width * Number(node.dataset.inX ?? 0),
      right: rect.width * Number(node.dataset.outX ?? 1) - half,
    });
  }
  routes(surface.g, connections, positions, false);
}

export const margin={left:62,right:27,top:30,bottom:43};

function linearMap(start, end, first, last) {
  const inputSpan = end - start, outputSpan = last - first;
  const halfInputSpan = end / 2 - start / 2;
  const halfOutputSpan = last / 2 - first / 2;
  return value => {
    if (value === start) return first;
    if (value === end) return last;
    if (!Number.isFinite(value)) return NaN;
    const offset = value - start;
    // Halving both differences leaves their ratio unchanged when either would overflow.
    const fraction = Number.isFinite(offset) && Number.isFinite(inputSpan)
      ? offset / inputSpan : (value / 2 - start / 2) / halfInputSpan;
    if (!Number.isFinite(fraction) || Math.abs(fraction) < 2 ** -1022) {
      // A ratio outside the normal range can still give a representable displacement.
      const slope = outputSpan / inputSpan;
      if (Number.isFinite(slope) && slope !== 0) {
        const displacement = Number.isFinite(offset) ? offset * slope : value * slope - start * slope;
        const mapped = first + displacement;
        if (Number.isFinite(mapped)) return mapped;
      }
      const product = offset * outputSpan;
      if (Number.isFinite(product) && product !== 0 && Number.isFinite(inputSpan)) {
        return first + product / inputSpan;
      }
    }
    const mapped = first + fraction * outputSpan;
    // The displacement may overflow even when its sum with the origin is finite.
    return Number.isFinite(mapped) ? mapped : (first / 2 + fraction * halfOutputSpan) * 2;
  };
}

export function linearScale({channel1, channel2, value1, value2}) {
  return {
    coordinate: linearMap(channel1, channel2, value1, value2),
    channel: linearMap(value1, value2, channel1, channel2),
  };
}

export function spectrumExtent(series,channels) {
  let maximum=0;
  for(const {counts,divisor,channelPosition} of series) {
    if(!(divisor>0)) continue;
    for(let channel=0;channel<counts.length;channel++){
      const count=counts[channel];
      if(count<=0) continue;
      const position=channelPosition?channelPosition(channel):channel;
      if(!Number.isFinite(position) || position<0 || position>channels-1)continue;
      maximum=Math.max(maximum,count/divisor);
    }
  }
  return {range:[0,channels-1],maximum};
}

export function pointerChannels(canvas, [first, last]) {
  const left = canvas.getBoundingClientRect().left + canvas.clientLeft + margin.left;
  const width = Math.max(1, canvas.clientWidth - margin.left - margin.right);
  return clientX => {
    const fraction = Math.max(0, Math.min(1, (clientX - left) / width));
    return Math.round(first + fraction * (last - first));
  };
}

function axisTick(value) {
  if(Math.abs(value)>=1e5 || (value!==0 && Math.abs(value)<.01)) {
    const label=value.toExponential(1);
    return Number.isFinite(Number(label))?label:String(value);
  }
  return Number(value.toPrecision(4)).toString();
}

function tickSpacing(target) {
  const order=10**Math.floor(Math.log10(target)) || Number.MIN_VALUE;
  return [order,2*order,5*order,10*order].find(step=>step>=target && Number.isFinite(step)) ?? order;
}

function horizontalTicks([lo,hi],axis,width) {
  const goal=Math.max(2,Math.min(10,Math.floor(width/82)));
  const span=hi-lo;
  if(axis) {
    const start=axis.coordinate(lo), end=axis.coordinate(hi);
    if(start===end) return Number.isFinite(start)?[{channel:lo,label:axisTick(start)}]:[];
    const endpoints=[];
    if(Number.isFinite(start)) endpoints.push({channel:lo,label:String(start)});
    if(Number.isFinite(end)) endpoints.push({channel:hi,label:String(end)});
    // Bound the tick values to the representable part of the axis. Their positions
    // still come from the calibration inverse, including where the view extrapolates.
    const minimum=Math.max(-Number.MAX_VALUE,Math.min(start,end));
    const maximum=Math.min(Number.MAX_VALUE,Math.max(start,end));
    if(!(minimum<maximum)) return endpoints;
    const coordinateSpan=maximum-minimum;
    const target=Number.isFinite(coordinateSpan)?coordinateSpan/goal:maximum/goal-minimum/goal;
    let step=tickSpacing(target);
    // A coarse rounded step can leave just one labeled division.
    if(coordinateSpan/step<2) step=Math.max(Number.MIN_VALUE,step/2);
    const first=Math.ceil(minimum/step);
    const count=Math.floor(maximum/step)-first+1;
    const ticks=[];
    for(let i=0;i<Math.min(count,goal+2);i++){
      const value=(first+i)*step;
      if(!Number.isFinite(value)) continue;
      const channel=value===start?lo:value===end?hi:axis.channel(value);
      if(channel>=lo && channel<=hi) ticks.push({channel,label:axisTick(value)});
    }
    if(ticks.length>=2 && new Set(ticks.map(tick=>tick.label)).size===ticks.length) {
      return start<end?ticks:ticks.reverse();
    }
    return endpoints;
  }
  if(span===0) return [{channel:lo,label:String(lo)}];
  const step=2**Math.max(0,Math.ceil(Math.log2(span/goal)));
  const ticks=[{channel:lo,label:String(lo)}];
  for(let channel=(Math.floor(lo/step)+1)*step;channel<hi;channel+=step) {
    if((channel-lo)*width/span<42 || (hi-channel)*width/span<42) continue;
    ticks.push({channel,label:String(channel)});
  }
  ticks.push({channel:hi,label:String(hi)});
  return ticks;
}

export function drawSpectrum(canvas,series,n,roi,axis,label,range,maximum,splitAt) {
  const surface=prepare(canvas);if(!surface || n<1)return;
  const {g,width,height}=surface;
  const left=margin.left,right=width-margin.right,top=margin.top,bottom=height-margin.bottom;
  if(right<=left || bottom<=top)return;
  let high=maximum||1;
  let yStep=tickSpacing(high/5);
  if(label==="每道计数")yStep=Math.max(yStep,1);
  const yTicks=Math.ceil(high/yStep);
  high=yTicks*yStep;
  const [first,last]=range;
  const x=i=>first===last?(left+right)/2:left+(right-left)*((i-first)/(last-first));
  const y=v=>bottom-(bottom-top)*v/high;
  g.font='13px "Nuclemu Lab Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  g.textAlign="left";g.fillStyle="#101010";g.fillText(label,left,16);
  const [lo,hi]=roi;
  if((lo>0 || hi<n-1) && hi>=first && lo<=last) {
    const start=x(Math.max(first,lo)), end=x(Math.min(last,hi));
    if(lo>=first) line(g,[[start,top],[start,bottom]],"#aab9eb",1);
    if(hi<=last) line(g,[[end,top],[end,bottom]],"#aab9eb",1);
  }
  g.textAlign="right";g.fillStyle="#101010";
  for(let i=0;i<=yTicks;i++) {
    const value=yStep*i, tickY=y(value);
    line(g,[[left,tickY],[right,tickY]],"#e2e6ef",1);
    g.fillText(axisTick(value),left-8,tickY+4);
  }
  const ticks=horizontalTicks(range,axis,right-left);
  for(const tick of ticks){
    if(tick.channel<=first||tick.channel>=last) continue;
    const column=x(tick.channel);
    line(g,[[column,top],[column,bottom]],"#e8ebf2",1);
  }
  line(g,[[left,top],[left,bottom],[right,bottom],[right,top],[left,top]],"#909aac",1);
  if(splitAt>first && splitAt<=last) {
    const split=x(splitAt-.5);
    g.setLineDash([4,3]);line(g,[[split,top],[split,bottom]],"#71818e",1);g.setLineDash([]);
  }
  series.forEach(item=>{
    if(!(item.divisor>0))return;
    g.beginPath();g.strokeStyle=item.reference?"#c65b35":accent;
    g.lineWidth=item.reference?1.4:1.7;g.setLineDash(item.reference?[5,3]:[]);
    g.save();g.beginPath();g.rect(left,top,right-left,bottom-top);g.clip();g.beginPath();
    if(!item.reference && (lo>0 || hi<n-1) && hi>=first && lo<=last) {
      const start=Math.max(first,lo),end=Math.min(last,hi);
      const spans=item.splitAt>start && item.splitAt<=end ? [[start,item.splitAt-1],[item.splitAt,end]] : [[start,end]];
      for(const [a,b] of spans) {
        g.moveTo(x(a),bottom);
        for(let channel=a;channel<=b && channel<item.counts.length;channel++)g.lineTo(x(channel),y(item.counts[channel]/item.divisor));
        g.lineTo(x(b),bottom);g.closePath();
      }
      g.fillStyle='rgba(56,89,217,.18)';g.fill();g.beginPath();
    }
    let started=false;
    for(let channel=0;channel<item.counts.length;channel++) {
      const position=item.channelPosition?item.channelPosition(channel):channel;
      const point=[x(position),y(item.counts[channel]/item.divisor)];
      if(!Number.isFinite(position) || !point.every(Number.isFinite)){started=false;continue;}
      if(!started || channel===item.splitAt){g.moveTo(...point);started=true}else g.lineTo(...point);
    }
    g.stroke();
    g.restore();
  });
  g.setLineDash([]);g.textAlign="center";g.fillStyle="#101010";
  for(const tick of ticks){
    line(g,[[x(tick.channel),bottom],[x(tick.channel),bottom+4]],"#909aac");
    g.fillText(tick.label,x(tick.channel),bottom+18);
  }
  g.fillText(axis?axis.label:"道号",(left+right)/2,height-6,right-left);
}
