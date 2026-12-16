import{drawConnections as Ps,linearScale as Ci,drawSpectrum as Ar,pointerChannels as Vr,spectrumExtent as Er}from"/draw.js";function ni(e){const t=Object.create(null);for(const n of e.split(","))t[n]=1;return n=>n in t}const $e={},Ut=[],xt=()=>{},co=()=>!1,cs=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),ds=e=>e.startsWith("onUpdate:"),Ke=Object.assign,si=(e,t)=>{const n=e.indexOf(t);n>-1&&e.splice(n,1)},Nr=Object.prototype.hasOwnProperty,xe=(e,t)=>Nr.call(e,t),le=Array.isArray,Ft=e=>En(e)==="[object Map]",Gt=e=>En(e)==="[object Set]",$i=e=>En(e)==="[object Date]",fe=e=>typeof e=="function",Ie=e=>typeof e=="string",ct=e=>typeof e=="symbol",Me=e=>e!==null&&typeof e=="object",fo=e=>(Me(e)||fe(e))&&fe(e.then)&&fe(e.catch),mo=Object.prototype.toString,En=e=>mo.call(e),Ir=e=>En(e).slice(8,-1),ho=e=>En(e)==="[object Object]",ii=e=>Ie(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,gn=ni(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"),fs=e=>{const t=Object.create(null);return(n=>t[n]||(t[n]=e(n)))},Or=/-\w/g,at=fs(e=>e.replace(Or,t=>t.slice(1).toUpperCase())),Pr=/\B([A-Z])/g,Dt=fs(e=>e.replace(Pr,"-$1").toLowerCase()),po=fs(e=>e.charAt(0).toUpperCase()+e.slice(1)),ws=fs(e=>e?`on${po(e)}`:""),vt=(e,t)=>!Object.is(e,t),Hn=(e,...t)=>{for(let n=0;n<e.length;n++)e[n](...t)},_o=(e,t,n,s=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:s,value:n})},Nn=e=>{const t=parseFloat(e);return isNaN(t)?e:t};let Ri;const ms=()=>Ri||(Ri=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function bt(e){if(le(e)){const t={};for(let n=0;n<e.length;n++){const s=e[n],i=Ie(s)?Lr(s):bt(s);if(i)for(const o in i)t[o]=i[o]}return t}else if(Ie(e)||Me(e))return e}const Fr=/;(?![^(]*\))/g,Br=/:([^]+)/,Kr=/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;function Lr(e){const t={};return e.replace(Kr,n=>n.startsWith("/*")?"":n).split(Fr).forEach(n=>{if(n){const s=n.split(Br);s.length>1&&(t[s[0].trim()]=s[1].trim())}}),t}function tt(e){let t="";if(Ie(e))t=e;else if(le(e))for(let n=0;n<e.length;n++){const s=tt(e[n]);s&&(t+=s+" ")}else if(Me(e))for(const n in e)e[n]&&(t+=n+" ");return t.trim()}const Dr="itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly",jr=ni(Dr);function vo(e){return!!e||e===""}function Hr(e,t,n){if(e.length!==t.length)return!1;let s=!0;for(let i=0;s&&i<e.length;i++)s=Kt(e[i],t[i],n);return s}function Si(e,t,n){if(e.size!==t.size)return!1;const s=Array.from(t),i=new Uint8Array(s.length);for(const o of e){let r=-1;for(let l=0;l<s.length;l++)if(!i[l]&&Kt(o,s[l],n)){r=l;break}if(r<0)return!1;i[r]=1}return!0}function Xr(e,t,n){let s=Ft(e),i=Ft(t);if(s||i||(s=Gt(e),i=Gt(t),s||i))return s&&i?Si(e,t,n):!1;const o=Object.keys(e).length,r=Object.keys(t).length;if(o!==r)return!1;for(const l in e){const a=e.hasOwnProperty(l),c=t.hasOwnProperty(l);if(a&&!c||!a&&c||!Kt(e[l],t[l],n))return!1}return String(e)===String(t)}function Ti(e,t,n,s){n||(n=[new Map,new Map]);const[i,o]=n;if(i.has(e)||o.has(t))return i.get(e)===t&&o.get(t)===e;i.set(e,t),o.set(t,e);const r=s(e,t,n);return i.delete(e),o.delete(t),r}function Kt(e,t,n){if(e===t)return!0;let s=$i(e),i=$i(t);return s||i?s&&i?e.getTime()===t.getTime():!1:(s=ct(e),i=ct(t),s||i?e===t:(s=le(e),i=le(t),s||i?s&&i?Ti(e,t,n,Hr):!1:(s=Me(e),i=Me(t),s||i?!s||!i?!1:Ti(e,t,n,Xr):String(e)===String(t))))}function qr(e,t){return e.findIndex(n=>Kt(n,t))}const go=e=>!!(e&&e.__v_isRef===!0),V=e=>Ie(e)?e:e==null?"":le(e)||Me(e)&&(e.toString===mo||!fe(e.toString))?go(e)?V(e.value):JSON.stringify(e,bo,2):String(e),bo=(e,t)=>go(t)?bo(e,t.value):Ft(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((n,[s,i],o)=>(n[ks(s,o)+" =>"]=i,n),{})}:Gt(t)?{[`Set(${t.size})`]:[...t.values()].map(n=>ks(n))}:ct(t)?ks(t):Me(t)&&!le(t)&&!ho(t)?String(t):t,ks=(e,t="")=>{var n;return ct(e)?`Symbol(${(n=e.description)!=null?n:t})`:e};let De;class Wr{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this._warnOnRun=!0,this.__v_skip=!0,!t&&De&&(De.active?(this.parent=De,this.index=(De.scopes||(De.scopes=[])).push(this)-1):(this._active=!1,this._warnOnRun=!1))}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,n;if(this.scopes){const s=this.scopes.slice();for(t=0,n=s.length;t<n;t++)s[t].pause()}for(t=0,n=this.effects.length;t<n;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,n;if(this.scopes){const i=this.scopes.slice();for(t=0,n=i.length;t<n;t++)i[t].resume()}const s=this.effects.slice();for(t=0,n=s.length;t<n;t++)s[t].resume()}}run(t){if(this._active){const n=De;try{return De=this,t()}finally{De=n}}}on(){++this._on===1&&(this.prevScope=De,De=this)}off(){if(this._on>0&&--this._on===0){if(De===this)De=this.prevScope;else{let t=De;for(;t;){if(t.prevScope===this){t.prevScope=this.prevScope;break}t=t.prevScope}}this.prevScope=void 0}}stop(t){if(this._active){this._active=!1;let n,s;for(n=0,s=this.effects.length;n<s;n++)this.effects[n].stop();for(this.effects.length=0,n=0,s=this.cleanups.length;n<s;n++)this.cleanups[n]();if(this.cleanups.length=0,this.scopes){const i=this.scopes.slice();for(n=0,s=i.length;n<s;n++)i[n].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){const i=this.parent.scopes.pop();i&&i!==this&&(this.parent.scopes[this.index]=i,i.index=this.index)}this.parent=void 0}}}function Ur(){return De}let Re;const Ms=new WeakSet;class yo{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,De&&(De.active?De.effects.push(this):this.flags&=-2)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,Ms.has(this)&&(Ms.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||wo(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,Ai(this),ko(this);const t=Re,n=ut;Re=this,ut=!0;try{return this.fn()}finally{Mo(this),Re=t,ut=n,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)li(t);this.deps=this.depsTail=void 0,Ai(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?Ms.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){Fs(this)&&this.run()}get dirty(){return Fs(this)}}let xo=0,bn,yn;function wo(e,t=!1){if(e.flags|=8,t){e.next=yn,yn=e;return}e.next=bn,bn=e}function oi(){xo++}function ri(){if(--xo>0)return;if(yn){let t=yn;for(yn=void 0;t;){const n=t.next;t.next=void 0,t.flags&=-9,t=n}}let e;for(;bn;){let t=bn;for(bn=void 0;t;){const n=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(s){e||(e=s)}t=n}}if(e)throw e}function ko(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function Mo(e){let t,n=e.depsTail,s=n;for(;s;){const i=s.prevDep;s.version===-1?(s===n&&(n=i),li(s),Yr(s)):t=s,s.dep.activeLink=s.prevActiveLink,s.prevActiveLink=void 0,s=i}e.deps=t,e.depsTail=n}function Fs(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(Co(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function Co(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===Cn)||(e.globalVersion=Cn,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!Fs(e))))return;e.flags|=2;const t=e.dep,n=Re,s=ut;Re=e,ut=!0;try{ko(e);const i=e.fn(e._value);(t.version===0||vt(i,e._value))&&(e.flags|=128,e._value=i,t.version++)}catch(i){throw t.version++,i}finally{Re=n,ut=s,Mo(e),e.flags&=-3}}function li(e,t=!1){const{dep:n,prevSub:s,nextSub:i}=e;if(s&&(s.nextSub=i,e.prevSub=void 0),i&&(i.prevSub=s,e.nextSub=void 0),n.subs===e&&(n.subs=s,!s&&n.computed)){n.computed.flags&=-5;for(let o=n.computed.deps;o;o=o.nextDep)li(o,!0)}!t&&!--n.sc&&n.map&&n.map.delete(n.key)}function Yr(e){const{prevDep:t,nextDep:n}=e;t&&(t.nextDep=n,e.prevDep=void 0),n&&(n.prevDep=t,e.nextDep=void 0)}let ut=!0;const $o=[];function wt(){$o.push(ut),ut=!1}function kt(){const e=$o.pop();ut=e===void 0?!0:e}function Ai(e){const{cleanup:t}=e;if(e.cleanup=void 0,t){const n=Re;Re=void 0;try{t()}finally{Re=n}}}let Cn=0;class Zr{constructor(t,n){this.sub=t,this.dep=n,this.version=n.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}}class ai{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!Re||!ut||Re===this.computed)return;let n=this.activeLink;if(n===void 0||n.sub!==Re)n=this.activeLink=new Zr(Re,this),Re.deps?(n.prevDep=Re.depsTail,Re.depsTail.nextDep=n,Re.depsTail=n):Re.deps=Re.depsTail=n,Ro(n);else if(n.version===-1&&(n.version=this.version,n.nextDep)){const s=n.nextDep;s.prevDep=n.prevDep,n.prevDep&&(n.prevDep.nextDep=s),n.prevDep=Re.depsTail,n.nextDep=void 0,Re.depsTail.nextDep=n,Re.depsTail=n,Re.deps===n&&(Re.deps=s)}return n}trigger(t){this.version++,Cn++,this.notify(t)}notify(t){oi();try{for(let n=this.subs;n;n=n.prevSub)n.sub.notify()&&n.sub.dep.notify()}finally{ri()}}}function Ro(e){if(e.dep.sc++,e.sub.flags&4){const t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let s=t.deps;s;s=s.nextDep)Ro(s)}const n=e.dep.subs;n!==e&&(e.prevSub=n,n&&(n.nextSub=e)),e.dep.subs=e}}const Bs=new WeakMap,Zt=Symbol(""),Ks=Symbol(""),$n=Symbol("");function Xe(e,t,n){if(ut&&Re){let s=Bs.get(e);s||Bs.set(e,s=new Map);let i=s.get(n);i||(s.set(n,i=new ai),i.map=s,i.key=n),i.track()}}function St(e,t,n,s,i,o){const r=Bs.get(e);if(!r){Cn++;return}const l=a=>{a&&a.trigger()};if(oi(),t==="clear")r.forEach(l);else{const a=le(e),c=a&&ii(n);if(a&&n==="length"){const d=Number(s);r.forEach((p,v)=>{(v==="length"||v===$n||!ct(v)&&v>=d)&&l(p)})}else switch((n!==void 0||r.has(void 0))&&l(r.get(n)),c&&l(r.get($n)),t){case"add":a?c&&l(r.get("length")):(l(r.get(Zt)),Ft(e)&&l(r.get(Ks)));break;case"delete":a||(l(r.get(Zt)),Ft(e)&&l(r.get(Ks)));break;case"set":Ft(e)&&l(r.get(Zt));break}}ri()}function Qt(e){const t=ke(e);return t===e||(Xe(t,"iterate",$n),et(e))?t:Mt(e)?Bt(e)?t.map(n=>Lt(nt(n))):t.map(Lt):t.map(nt)}function hs(e){return Xe(e=ke(e),"iterate",$n),e}function ht(e,t){return Mt(e)?Lt(Bt(e)?nt(t):t):nt(t)}const Jr={__proto__:null,[Symbol.iterator](){return Cs(this,Symbol.iterator,e=>ht(this,e))},concat(...e){return Qt(this).concat(...e.map(t=>le(t)?Qt(t):t))},entries(){return Cs(this,"entries",e=>(e[1]=ht(this,e[1]),e))},every(e,t){return Ct(this,"every",e,t,void 0,arguments)},filter(e,t){return Ct(this,"filter",e,t,n=>n.map(s=>ht(this,s)),arguments)},find(e,t){return Ct(this,"find",e,t,n=>ht(this,n),arguments)},findIndex(e,t){return Ct(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return Ct(this,"findLast",e,t,n=>ht(this,n),arguments)},findLastIndex(e,t){return Ct(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return Ct(this,"forEach",e,t,void 0,arguments)},includes(...e){return $s(this,"includes",e)},indexOf(...e){return $s(this,"indexOf",e)},join(e){return Qt(this).join(e)},lastIndexOf(...e){return $s(this,"lastIndexOf",e)},map(e,t){return Ct(this,"map",e,t,void 0,arguments)},pop(){return dn(this,"pop")},push(...e){return dn(this,"push",e)},reduce(e,...t){return Ei(this,"reduce",e,t)},reduceRight(e,...t){return Ei(this,"reduceRight",e,t)},shift(){return dn(this,"shift")},some(e,t){return Ct(this,"some",e,t,void 0,arguments)},splice(...e){return dn(this,"splice",e)},toReversed(){return Qt(this).toReversed()},toSorted(e){return Qt(this).toSorted(e)},toSpliced(...e){return Qt(this).toSpliced(...e)},unshift(...e){return dn(this,"unshift",e)},values(){return Cs(this,"values",e=>ht(this,e))}};function Cs(e,t,n){const s=hs(e),i=s[t],o=i.call(s);if(s!==e&&!et(e)){if(o[Symbol.toStringTag]==="Array Iterator"){const r=Object.create(Object.getPrototypeOf(o));return r.next=()=>Vi(o.next(),n),i!==So[t]&&Object.defineProperties(r,{return:{get(){const l=o.return;return typeof l=="function"?l.bind(o):l}},throw:{get(){const l=o.throw;return typeof l=="function"?l.bind(o):l}}}),r}o._next=o.next,o.next=()=>Vi(o._next(),n)}return o}function Vi(e,t){return e.done||(e.value=t(e.value)),e}const So=Array.prototype;function Ct(e,t,n,s,i,o){const r=hs(e),l=r!==e&&!et(e),a=r[t];if(a!==So[t]){const p=a.apply(e,o);return l?nt(p):p}let c=n;r!==e&&(l?c=function(p,v){return n.call(this,ht(e,p),v,e)}:n.length>2&&(c=function(p,v){return n.call(this,p,v,e)}));const d=a.call(r,c,s);return l&&i?i(d):d}function Ei(e,t,n,s){const i=hs(e),o=i!==e&&!et(e);let r=n,l=!1;i!==e&&(o?(l=s.length===0,r=function(c,d,p){return l&&(l=!1,c=ht(e,c)),n.call(this,c,ht(e,d),p,e)}):n.length>3&&(r=function(c,d,p){return n.call(this,c,d,p,e)}));const a=i[t](r,...s);return l?ht(e,a):a}function $s(e,t,n){const s=ke(e);Xe(s,"iterate",$n);const i=s[t](...n);return(i===-1||i===!1)&&di(n[0])?(n[0]=ke(n[0]),s[t](...n)):i}function dn(e,t,n=[]){wt(),oi();const s=ke(e)[t].apply(e,n);return ri(),kt(),s}const zr=ni("__proto__,__v_isRef,__isVue"),To=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(ct));function Gr(e){ct(e)||(e=String(e));const t=ke(this);return Xe(t,"has",e),t.hasOwnProperty(e)}class Ao{constructor(t=!1,n=!1){this._isReadonly=t,this._isShallow=n}get(t,n,s){if(n==="__v_skip")return t.__v_skip;const i=this._isReadonly,o=this._isShallow;if(n==="__v_isReactive")return!i;if(n==="__v_isReadonly")return i;if(n==="__v_isShallow")return o;if(n==="__v_raw")return s===(i?o?al:Io:o?No:Eo).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(s)?t:void 0;const r=le(t);if(!i){let a;if(r&&(a=Jr[n]))return a;if(n==="hasOwnProperty")return Gr}const l=Reflect.get(t,n,Be(t)?t:s);if((ct(n)?To.has(n):zr(n))||(i||Xe(t,"get",n),o))return l;if(Be(l)){const a=r&&ii(n)?l:l.value;return i&&Me(a)?Ds(a):a}return Me(l)?i?Ds(l):ln(l):l}}class Vo extends Ao{constructor(t=!1){super(!1,t)}set(t,n,s,i){let o=t[n];const r=le(t)&&ii(n);if(!this._isShallow){const c=Mt(o);if(!et(s)&&!Mt(s)&&(o=ke(o),s=ke(s)),!r&&Be(o)&&!Be(s))return c||(o.value=s),!0}const l=r?Number(n)<t.length:xe(t,n),a=Reflect.set(t,n,s,Be(t)?t:i);return t===ke(i)&&a&&(l?vt(s,o)&&St(t,"set",n,s):St(t,"add",n,s)),a}deleteProperty(t,n){const s=xe(t,n);t[n];const i=Reflect.deleteProperty(t,n);return i&&s&&St(t,"delete",n,void 0),i}has(t,n){const s=Reflect.has(t,n);return(!ct(n)||!To.has(n))&&Xe(t,"has",n),s}ownKeys(t){return Xe(t,"iterate",le(t)?"length":Zt),Reflect.ownKeys(t)}}class Qr extends Ao{constructor(t=!1){super(!0,t)}set(t,n){return!0}deleteProperty(t,n){return!0}}const el=new Vo,tl=new Qr,nl=new Vo(!0);const Ls=e=>e,Fn=e=>Reflect.getPrototypeOf(e);function sl(e,t,n){return function(...s){const i=this.__v_raw,o=ke(i),r=Ft(o),l=e==="entries"||e===Symbol.iterator&&r,a=e==="keys"&&r,c=i[e](...s),d=n?Ls:t?Lt:nt;return!t&&Xe(o,"iterate",a?Ks:Zt),Ke(Object.create(c),{next(){const{value:p,done:v}=c.next();return v?{value:p,done:v}:{value:l?[d(p[0]),d(p[1])]:d(p),done:v}}})}}function Bn(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function il(e,t){const n={get(i){const o=this.__v_raw,r=ke(o),l=ke(i);e||(vt(i,l)&&Xe(r,"get",i),Xe(r,"get",l));const{has:a}=Fn(r),c=t?Ls:e?Lt:nt;if(a.call(r,i))return c(o.get(i));if(a.call(r,l))return c(o.get(l));o!==r&&o.get(i)},get size(){const i=this.__v_raw;return!e&&Xe(ke(i),"iterate",Zt),i.size},has(i){const o=this.__v_raw,r=ke(o),l=ke(i);return e||(vt(i,l)&&Xe(r,"has",i),Xe(r,"has",l)),i===l?o.has(i):o.has(i)||o.has(l)},forEach(i,o){const r=this,l=r.__v_raw,a=ke(l),c=t?Ls:e?Lt:nt;return!e&&Xe(a,"iterate",Zt),l.forEach((d,p)=>i.call(o,c(d),c(p),r))}};return Ke(n,e?{add:Bn("add"),set:Bn("set"),delete:Bn("delete"),clear:Bn("clear")}:{add(i){const o=ke(this),r=Fn(o),l=ke(i),a=!t&&!et(i)&&!Mt(i)?l:i;return r.has.call(o,a)||vt(i,a)&&r.has.call(o,i)||vt(l,a)&&r.has.call(o,l)||(o.add(a),St(o,"add",a,a)),this},set(i,o){!t&&!et(o)&&!Mt(o)&&(o=ke(o));const r=ke(this),{has:l,get:a}=Fn(r);let c=l.call(r,i);c||(i=ke(i),c=l.call(r,i));const d=a.call(r,i);return r.set(i,o),c?vt(o,d)&&St(r,"set",i,o):St(r,"add",i,o),this},delete(i){const o=ke(this),{has:r,get:l}=Fn(o);let a=r.call(o,i);a||(i=ke(i),a=r.call(o,i)),l&&l.call(o,i);const c=o.delete(i);return a&&St(o,"delete",i,void 0),c},clear(){const i=ke(this),o=i.size!==0,r=i.clear();return o&&St(i,"clear",void 0,void 0),r}}),["keys","values","entries",Symbol.iterator].forEach(i=>{n[i]=sl(i,e,t)}),n}function ui(e,t){const n=il(e,t);return(s,i,o)=>i==="__v_isReactive"?!e:i==="__v_isReadonly"?e:i==="__v_isShallow"?t:i==="__v_raw"?s:Reflect.get(xe(n,i)&&i in s?n:s,i,o)}const ol={get:ui(!1,!1)},rl={get:ui(!1,!0)},ll={get:ui(!0,!1)};const Eo=new WeakMap,No=new WeakMap,Io=new WeakMap,al=new WeakMap;function ul(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function ln(e){return Mt(e)?e:ci(e,!1,el,ol,Eo)}function cl(e){return ci(e,!1,nl,rl,No)}function Ds(e){return ci(e,!0,tl,ll,Io)}function ci(e,t,n,s,i){if(!Me(e)||e.__v_raw&&!(t&&e.__v_isReactive)||e.__v_skip||!Object.isExtensible(e))return e;const o=i.get(e);if(o)return o;const r=ul(Ir(e));if(r===0)return e;const l=new Proxy(e,r===2?s:n);return i.set(e,l),l}function Bt(e){return Mt(e)?Bt(e.__v_raw):!!(e&&e.__v_isReactive)}function Mt(e){return!!(e&&e.__v_isReadonly)}function et(e){return!!(e&&e.__v_isShallow)}function di(e){return e?!!e.__v_raw:!1}function ke(e){const t=e&&e.__v_raw;return t?ke(t):e}function dl(e){return!xe(e,"__v_skip")&&Object.isExtensible(e)&&_o(e,"__v_skip",!0),e}const nt=e=>Me(e)?ln(e):e,Lt=e=>Me(e)?Ds(e):e;function Be(e){return e?e.__v_isRef===!0:!1}function z(e){return Oo(e,!1)}function Rs(e){return Oo(e,!0)}function Oo(e,t){return Be(e)?e:new fl(e,t)}class fl{constructor(t,n){this.dep=new ai,this.__v_isRef=!0,this.__v_isShallow=!1,this._rawValue=n?t:ke(t),this._value=n?t:nt(t),this.__v_isShallow=n}get value(){return this.dep.track(),this._value}set value(t){const n=this._rawValue,s=this.__v_isShallow||et(t)||Mt(t);t=s?t:ke(t),vt(t,n)&&(this._rawValue=t,this._value=s?t:nt(t),this.dep.trigger())}}function H(e){return Be(e)?e.value:e}const ml={get:(e,t,n)=>t==="__v_raw"?e:H(Reflect.get(e,t,n)),set:(e,t,n,s)=>{const i=e[t];return Be(i)&&!Be(n)?(i.value=n,!0):Reflect.set(e,t,n,s)}};function Po(e){return Bt(e)?e:new Proxy(e,ml)}class hl{constructor(t,n,s){this.fn=t,this.setter=n,this._value=void 0,this.dep=new ai(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=Cn-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!n,this.isSSR=s}notify(){if(this.flags|=16,!(this.flags&8)&&Re!==this)return wo(this,!0),!0}get value(){const t=this.dep.track();return Co(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}}function pl(e,t,n=!1){let s,i;return fe(e)?s=e:(s=e.get,i=e.set),new hl(s,i,n)}const Kn={},Yn=new WeakMap;let Xt;function _l(e,t=!1,n=Xt){if(n){let s=Yn.get(n);s||Yn.set(n,s=[]),s.push(e)}}function vl(e,t,n=$e){const{immediate:s,deep:i,once:o,scheduler:r,augmentJob:l,call:a}=n,c=j=>i?j:et(j)||i===!1||i===0?Tt(j,1):Tt(j);let d,p,v,M,w=!1,b=!1;if(Be(e)?(p=()=>e.value,w=et(e)):Bt(e)?(p=()=>c(e),w=!0):le(e)?(b=!0,w=e.some(j=>Bt(j)||et(j)),p=()=>e.map(j=>{if(Be(j))return j.value;if(Bt(j))return c(j);if(fe(j))return a?a(j,2):j()})):fe(e)?t?p=a?()=>a(e,2):e:p=()=>{if(v){wt();try{v()}finally{kt()}}const j=Xt;Xt=d;try{return a?a(e,3,[M]):e(M)}finally{Xt=j}}:p=xt,t&&i){const j=p,G=i===!0?1/0:i;p=()=>Tt(j(),G)}const R=Ur(),k=()=>{d.stop(),R&&R.active&&si(R.effects,d)};if(o&&t){const j=t;t=(...G)=>{try{return j(...G)}finally{k()}}}let $=b?new Array(e.length).fill(Kn):Kn;const q=j=>{if(!(!(d.flags&1)||!d.dirty&&!j))if(t){const G=d.run();if(j||i||w||(b?G.some((W,K)=>vt(W,$[K])):vt(G,$))){const W=Xt;wt();try{v&&v(),Xt=d;const K=[G,$===Kn?void 0:b&&$[0]===Kn?[]:$,M];$=G,a?a(t,3,K):t(...K)}finally{Xt=W,kt()}}}else d.run()};return l&&l(q),d=new yo(p),d.scheduler=r?()=>r(q,!1):q,M=j=>_l(j,!1,d),v=d.onStop=()=>{const j=Yn.get(d);if(j){if(a)a(j,4);else for(const G of j)G();Yn.delete(d)}},t?s?q(!0):$=d.run():r?r(q.bind(null,!0),!0):d.run(),k.pause=d.pause.bind(d),k.resume=d.resume.bind(d),k.stop=k,k}function Tt(e,t=1/0,n){if(t<=0||!Me(e)||e.__v_skip||(n=n||new Map,(n.get(e)||0)>=t))return e;if(n.set(e,t),t--,Be(e))Tt(e.value,t,n);else if(le(e))for(let s=0;s<e.length;s++)Tt(e[s],t,n);else if(Gt(e)||Ft(e))e.forEach(s=>{Tt(s,t,n)});else if(ho(e)){for(const s in e)Tt(e[s],t,n);for(const s of Object.getOwnPropertySymbols(e))Object.prototype.propertyIsEnumerable.call(e,s)&&Tt(e[s],t,n)}return e}function In(e,t,n,s){try{return s?e(...s):e()}catch(i){ps(i,t,n)}}function dt(e,t,n,s){if(fe(e)){const i=In(e,t,n,s);return i&&fo(i)&&i.catch(o=>{ps(o,t,n,void 0,!0)}),i}if(le(e)){const i=[];for(let o=0;o<e.length;o++)i.push(dt(e[o],t,n,s));return i}}function ps(e,t,n,s=!0,i=!1){const o=t?t.vnode:null,{errorHandler:r,throwUnhandledErrorInProduction:l}=t&&t.appContext.config||$e;if(t){let a=t.parent;const c=t.proxy,d=`https://vuejs.org/error-reference/#runtime-${n}`;for(;a;){const p=a.ec;if(p&&!a.isUnmounted&&(!i||a.scope.active)){for(let v=0;v<p.length;v++)if(p[v](e,c,d)===!1)return}a=a.parent}if(r){wt(),In(r,null,10,[e,c,d]),kt();return}}gl(e,n,o,s,l)}function gl(e,t,n,s=!0,i=!1){if(i)throw e;console.error(e)}const Ze=[];let ot=-1;const pt=[];let Pt=null,nn=0;const Fo=Promise.resolve();let Zn=null;function Fe(e){const t=Zn||Fo;return e?t.then(this?e.bind(this):e):t}function bl(e){let t=ot+1,n=Ze.length;for(;t<n;){const s=t+n>>>1,i=Ze[s],o=Rn(i);o<e||o===e&&i.flags&2?t=s+1:n=s}return t}function fi(e){if(!(e.flags&1)){const t=Rn(e),n=Ze[Ze.length-1];!n||!(e.flags&2)&&t>=Rn(n)?Ze.push(e):Ze.splice(bl(t),0,e),e.flags|=1,Bo()}}function Bo(){Zn||(Zn=Fo.then(Do))}function yl(e){if(!le(e))Pt&&e.id===-1?Pt.splice(nn+1,0,e):e.flags&1||(pt.push(e),e.flags|=1);else for(let t=0;t<e.length;t++)pt.push(e[t]);Bo()}function Ko(e,t,n,s=ot+1){for(;s<Ze.length;s++){const i=Ze[s];if(i&&i.flags&2){if(e&&i.id!==e.uid||t!==void 0&&!(i.id>=t))continue;Ze.splice(s,1),s=e?s-1:ot,i.flags&4&&(i.flags&=-2),i(),i.flags&4||(i.flags&=-2)}}}function Lo(e,t,n=0){if(pt.length){let s=pt,i=0;if(t){s=[];for(let r=0;r<pt.length;r++){const l=pt[r];(l.i!==void 0?!l.i||l.i.uid<n:t.has(l))?pt[i++]=l:s.push(l)}}const o=[...new Set(s)].sort((r,l)=>Rn(r)-Rn(l));if(pt.length=i,Pt){for(let r=0;r<o.length;r++)Pt.push(o[r]);return}for(Pt=o,nn=0;nn<Pt.length;nn++){const r=Pt[nn];r.flags&4&&(r.flags&=-2),r.flags&8||r(),r.flags&=-2}Pt=null,nn=0}}let Ss=!1;function xl(e,t){if(Ss){e();return}const n=t===void 0?void 0:new Set(pt);e(),Ss=!0;try{Ko(void 0,t),Lo(void 0,n,t)}finally{Ss=!1}}const Rn=e=>e.id==null?e.flags&2?-1:1/0:e.id;function Do(e){try{for(ot=0;ot<Ze.length;ot++){const t=Ze[ot];t&&!(t.flags&8)&&(t.flags&4&&(t.flags&=-2),In(t,t.i,t.i?15:14),t.flags&4||(t.flags&=-2))}}finally{for(;ot<Ze.length;ot++){const t=Ze[ot];t&&(t.flags&=-2)}ot=-1,Ze.length=0,Lo(),Zn=null,(Ze.length||pt.length)&&Do()}}let qe=null,jo=null;function Jn(e){const t=qe;return qe=e,jo=e&&e.type.__scopeId||null,t}function zn(e,t=qe,n){if(!t||e._n)return e;const s=(...i)=>{s._d&&es(-1);const o=Jn(t),r=At.length;let l;try{l=e(...i)}finally{for(let a=At.length;a>r;a--)vi();Jn(o),s._d&&es(1)}return l};return s._n=!0,s._c=!0,s._d=!0,s}function Ne(e,t){if(qe===null)return e;const n=bs(qe),s=e.dirs||(e.dirs=[]);for(let i=0;i<t.length;i++){let[o,r,l,a=$e]=t[i];o&&(fe(o)&&(o={mounted:o,updated:o}),o.deep&&Tt(r),s.push({dir:o,instance:n,value:r,oldValue:void 0,arg:l,modifiers:a}))}return e}function jt(e,t,n,s){let i=e;if(s==="beforeMount")e._mount=e;else if(s==="beforeUpdate"){const l=t&&t._mount;l&&(l._latest=e,e._mount=l)}else if(s==="mounted"){const l=e._latest;e._mount=e._latest=void 0,l&&(i=l,l._mount=void 0)}const o=i.dirs,r=t&&t.dirs;for(let l=0;l<o.length;l++){let a=o[l];r?a.oldValue=r[l].value:s==="mounted"&&a.oldValue!==void 0&&(a=Ke({},a,{oldValue:void 0}));let c=a.dir[s];c&&(wt(),dt(c,n,8,[e.el,a,i,t]),kt())}}function wl(e,t){if(Je){let n=Je.provides;const s=Je.parent&&Je.parent.provides;s===n&&(n=Je.provides=Object.create(s)),n[e]=t}}function Xn(e,t,n=!1){const s=wa();if(s||rn){let i=rn?rn._context.provides:s?s.parent==null||s.ce?s.vnode.appContext&&s.vnode.appContext.provides:s.parent.provides:void 0;if(i&&e in i)return i[e];if(arguments.length>1)return n&&fe(t)?t.call(s&&s.proxy):t}}const kl=Symbol.for("v-scx"),Ml=()=>Xn(kl);function Pe(e,t,n){return Ho(e,t,n)}function Ho(e,t,n=$e){const{immediate:s,deep:i,flush:o,once:r}=n,l=Ke({},n),a=t&&s||!t&&o!=="post";let c;if(Vn){if(o==="sync"){const M=Ml();c=M.__watcherHandles||(M.__watcherHandles=[])}else if(!a){const M=()=>{};return M.stop=xt,M.resume=xt,M.pause=xt,M}}const d=Je;l.call=(M,w,b)=>dt(M,d,w,b);let p=!1;o==="post"?l.scheduler=M=>{M.i=d,He(M,d&&d.suspense)}:o!=="sync"&&(p=!0,l.scheduler=(M,w)=>{w?M():fi(M)}),l.augmentJob=M=>{t&&(M.flags|=4),p&&(M.flags|=2,d&&(M.id=d.uid,M.i=d))};const v=vl(e,t,l);return Vn&&(c?c.push(v):a&&v()),v}function Cl(e,t,n){const s=this.proxy,i=Ie(e)?e.includes(".")?Xo(s,e):()=>s[e]:e.bind(s,s);let o;fe(t)?o=t:(o=t.handler,n=t);const r=On(this),l=Ho(i,o.bind(s),n);return r(),l}function Xo(e,t){const n=t.split(".");return()=>{let s=e;for(let i=0;i<n.length&&s;i++)s=s[n[i]];return s}}const Ot=new WeakMap,qo=Symbol("_vte"),_s=e=>e.__isTeleport,qt=e=>e&&(e.disabled||e.disabled===""),$l=e=>e&&(e.defer||e.defer===""),Ni=e=>typeof SVGElement<"u"&&e instanceof SVGElement,Ii=e=>typeof MathMLElement=="function"&&e instanceof MathMLElement,js=(e,t)=>{const n=e&&e.to;return Ie(n)?t?t(n):null:n},Rl={name:"Teleport",__isTeleport:!0,process(e,t,n,s,i,o,r,l,a,c){const{mc:d,pc:p,pbc:v,o:{insert:M,querySelector:w,createText:b,createComment:R,parentNode:k}}=c,$=qt(t.props);let{dynamicChildren:q}=t;const j=(K,E,te)=>{K.shapeFlag&16&&d(K.children,E,te,i,o,r,l,a)},G=(K=t)=>{const E=qt(K.props),te=K.target=js(K.props,w),ce=Hs(te,K,b,M);te&&(r!=="svg"&&Ni(te)?r="svg":r!=="mathml"&&Ii(te)&&(r="mathml"),i&&i.isCE&&(i.ce._teleportTargets||(i.ce._teleportTargets=new Set)).add(te),E||(j(K,te,ce),hn(K,!1)))},W=K=>{const E=()=>{if(Ot.get(K)===E){if(Ot.delete(K),qt(K.props)){const te=k(K.el)||n;j(K,te,K.anchor),hn(K,!0)}G(K)}};Ot.set(K,E),He(E,o)};if(e==null){const K=t.el=b(""),E=t.anchor=b("");if(M(K,n,s),M(E,n,s),$l(t.props)||o&&o.pendingBranch){W(t);return}$&&(j(t,n,E),hn(t,!0)),G()}else{t.el=e.el;const K=t.anchor=e.anchor,E=Ot.get(e);if(E){E.flags|=8,Ot.delete(e),W(t);return}t.targetStart=e.targetStart;const te=t.target=e.target,ce=t.targetAnchor=e.targetAnchor,ge=qt(e.props),Se=ge?n:te,pe=ge?K:ce;if(r==="svg"||Ni(te)?r="svg":(r==="mathml"||Ii(te))&&(r="mathml"),q?(v(e.dynamicChildren,q,Se,i,o,r,l),_i(e,t,!0)):a||p(e,t,Se,pe,i,o,r,l,!1),$)ge?t.props&&e.props&&t.props.to!==e.props.to&&(t.props.to=e.props.to):Ln(t,n,K,c,1);else if((t.props&&t.props.to)!==(e.props&&e.props.to)){const we=js(t.props,w);we&&(t.target=we,Ln(t,we,null,c,0))}else ge&&Ln(t,te,ce,c,1);hn(t,$)}},remove(e,t,n,{um:s,o:{remove:i}},o){const{shapeFlag:r,children:l,anchor:a,targetStart:c,targetAnchor:d,target:p,props:v}=e,M=qt(v),w=o||!M,b=Ot.get(e);if(b&&(b.flags|=8,Ot.delete(e)),p&&(i(c),i(d)),o&&i(a),!b&&(M||p)&&r&16)for(let R=0;R<l.length;R++){const k=l[R];s(k,t,n,w,!!k.dynamicChildren)}},move:Ln,hydrate:Sl};function Ln(e,t,n,{o:{insert:s},m:i},o=2){o===0&&(e.targetStart&&s(e.targetStart,t,n),s(e.targetAnchor,t,n),n=e.targetAnchor);const{el:r,anchor:l,shapeFlag:a,children:c,props:d}=e,p=o===2;if(p&&s(r,t,n),!Ot.has(e)&&(!p||qt(d))&&a&16)for(let v=0;v<c.length;v++)i(c[v],t,n,2);p&&s(l,t,n)}function Sl(e,t,n,s,i,o,{o:{nextSibling:r,parentNode:l,querySelector:a,insert:c,createText:d}},p){function v(R,k){let $=k;for(;$;){if($&&$.nodeType===8){if($.data==="teleport start anchor")t.targetStart=$;else if($.data==="teleport anchor"){t.targetAnchor=$,R._lpa=t.targetAnchor&&r(t.targetAnchor);break}}$=r($)}}function M(R,k){k.anchor=p(r(R),k,l(R),n,s,i,o)}const w=t.target=js(t.props,a),b=qt(t.props);if(w){const R=w._lpa||w.firstChild;t.shapeFlag&16&&(b?(M(e,t),v(w,R),t.targetAnchor||Hs(w,t,d,c,l(e)===w?e:null)):(t.anchor=r(e),v(w,R),t.targetAnchor||Hs(w,t,d,c),p(R&&r(R),t,w,n,s,i,o))),hn(t,b)}else b&&t.shapeFlag&16&&(M(e,t),t.targetStart=e,t.targetAnchor=r(e));return t.anchor&&r(t.anchor)}const Oi=Rl;function hn(e,t){const n=e.ctx;if(n&&n.ut){let s,i;for(t?(s=e.el,i=e.anchor):(s=e.targetStart,i=e.targetAnchor);s&&s!==i;)s.nodeType===1&&s.setAttribute("data-v-owner",n.uid),s=s.nextSibling;n.ut()}}function Hs(e,t,n,s,i=null){const o=t.targetStart=n(""),r=t.targetAnchor=n("");return o[qo]=r,e&&(s(o,e,i),s(r,e,i)),r}const Ts=Symbol("_leaveCb");function Tl(e){let t=e[0];if(e.length>1){for(const n of e)if(n.type!==st){t=n;break}}return t}function Wo(e){if(!mi(e))return _s(e.type)&&e.children?Tl(e.children):e;if(e.component)return e.component.subTree;const{shapeFlag:t,children:n}=e;if(n){if(t&16)return n[0];if(t&32&&fe(n.default))return n.default()}}function xn(e,t){if(e.shapeFlag&6&&e.component){e.transition=t;const n=e.component.subTree;xn(_s(n.type)&&Wo(n)||n,t)}else if(e.shapeFlag&128){const n=e.suspense;if(n){const s=n.isHydrating?n.pendingBranch:n.activeBranch;s&&xn(s,t.clone(s))}else e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)}else if(e.transition=t,e.type===ne&&le(e.children)){const n=tr(e.children,!1);n&&xn(n,t)}}function Xs(e){if(e.component)return Xs(e.component.subTree);if(e.type===ne){const t=le(e.children)&&tr(e.children,!1);return t?Xs(t):void 0}if(e.type!==st)return e}function We(e,t){return fe(e)?Ke({name:e.name},t,{setup:e}):e}function Uo(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}function Pi(e,t){let n;return!!((n=Object.getOwnPropertyDescriptor(e,t))&&!n.configurable)}const Gn=new WeakMap;function wn(e,t,n,s,i=!1){if(le(e)){e.forEach((b,R)=>wn(b,t&&(le(t)?t[R]:t),n,s,i));return}if(on(s)&&!i){s.shapeFlag&512&&s.type.__asyncResolved&&s.component.subTree.component&&wn(e,t,n,s.component.subTree);return}const o=s.shapeFlag&4?bs(s.component):s.el,r=i?null:o,{i:l,r:a}=e,c=t&&t.r,d=l.refs===$e?l.refs={}:l.refs,p=l.setupState,v=ke(p),M=p===$e?co:b=>Pi(d,b)?!1:xe(v,b),w=(b,R)=>!(R&&Pi(d,R));if(c!=null&&c!==a){if(Fi(t),Ie(c))d[c]=null,M(c)&&(p[c]=null);else if(Be(c)){const b=t;w(c,b.k)&&(c.value=null),b.k&&(d[b.k]=null)}}if(fe(a))In(a,l,12,[r,d]);else{const b=Ie(a),R=Be(a);if(b||R){const k=()=>{if(e.f){const $=b?M(a)?p[a]:d[a]:w()||!e.k?a.value:d[e.k];if(i)le($)&&si($,o);else if(le($))$.includes(o)||$.push(o);else if(b)d[a]=[o],M(a)&&(p[a]=d[a]);else{const q=[o];w(a,e.k)&&(a.value=q),e.k&&(d[e.k]=q)}}else b?(d[a]=r,M(a)&&(p[a]=r)):R&&(w(a,e.k)&&(a.value=r),e.k&&(d[e.k]=r))};if(r){const $=()=>{k(),Gn.delete(e)};$.id=-1,Gn.set(e,$),He($,n)}else Fi(e),k()}}}function Fi(e){const t=Gn.get(e);t&&(t.flags|=8,Gn.delete(e))}ms().requestIdleCallback;ms().cancelIdleCallback;const on=e=>!!e.type.__asyncLoader,mi=e=>e.type.__isKeepAlive;function Al(e,t){Yo(e,"a",t)}function Vl(e,t){Yo(e,"da",t)}function Yo(e,t,n=Je){const s=e.__wdc||(e.__wdc=()=>{let i=n;for(;i;){if(i.isDeactivated)return;i=i.parent}return e()});if(Sn(t,s,n),n){let i=n.parent;for(;i&&i.parent;)mi(i.parent.vnode)&&El(s,t,n,i),i=i.parent}}function El(e,t,n,s){const i=Sn(t,e,s,!0),o=Sn("um",()=>si(s[t],i),n);o.flags=16}function Sn(e,t,n=Je,s=!1){if(n){const i=n[e]||(n[e]=[]),o=t.__weh||(t.__weh=(...r)=>{wt();const l=On(n),a=dt(t,n,e,r);return l(),kt(),a});return s?i.unshift(o):i.push(o),o}}const Nt=e=>(t,n=Je)=>{(!Vn||e==="sp")&&Sn(e,(...s)=>t(...s),n)},Nl=Nt("bm"),Vt=Nt("m"),Il=Nt("bu"),Ol=Nt("u"),ft=Nt("bum"),Pl=Nt("um"),Fl=Nt("sp"),Bl=Nt("rtg"),Kl=Nt("rtc");function Ll(e,t=Je){Sn("ec",e,t)}const Dl=Symbol.for("v-ndc");function he(e,t,n,s){let i;const o=n,r=le(e);if(r||Ie(e)){const l=r&&Bt(e);let a=!1,c=!1;l&&(a=!et(e),c=Mt(e),e=hs(e)),i=new Array(e.length);for(let d=0,p=e.length;d<p;d++)i[d]=t(a?c?Lt(nt(e[d])):nt(e[d]):e[d],d,void 0,o)}else if(typeof e=="number")if(!Number.isInteger(e)||e<0)i=[];else{i=new Array(e);for(let l=0;l<e;l++)i[l]=t(l+1,l,void 0,o)}else if(Me(e))if(e[Symbol.iterator])i=Array.from(e,(l,a)=>t(l,a,void 0,o));else{const l=Object.keys(e);i=new Array(l.length);for(let a=0,c=l.length;a<c;a++){const d=l[a];i[a]=t(e[d],d,a,o)}}else i=[];return i}function Zo(e,t,n,s,i,o){if(n==null&&(n={}),qe.ce||qe.parent&&on(qe.parent)&&qe.parent.ce){const c=n,d=Object.keys(c).length>0;return t!=="default"&&(c.name=t),m(),it(ne,null,[Ae("slot",c,s)],d?-2:64)}let r=e[t];r&&r._c&&(r._d=!1);const l=At.length;m();let a;try{const c=r&&Jo(r(n)),d=n.key||o||c&&c.key;a=it(ne,{key:(d&&!ct(d)?d:`_${t}`)+(!c&&s?"_fb":"")},c||(s?s():[]),c&&e._===1?64:-2)}catch(c){for(let d=At.length;d>l;d--)vi();throw c}finally{r&&r._c&&(r._d=!0)}return!i&&a.scopeId&&(a.slotScopeIds=[a.scopeId+"-s"]),a}function Jo(e){return e.some(t=>an(t)?!(t.type===st||t.type===ne&&!Jo(t.children)):!0)?e:null}const qs=e=>e?_r(e)?bs(e):qs(e.parent):null,kn=Ke(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>qs(e.parent),$root:e=>qs(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>Go(e),$forceUpdate:e=>e.f||(e.f=()=>{fi(e.update)}),$nextTick:e=>e.n||(e.n=Fe.bind(e.proxy)),$watch:e=>Cl.bind(e)}),As=(e,t)=>e!==$e&&!e.__isScriptSetup&&xe(e,t),jl={get({_:e},t){if(t==="__v_skip")return!0;const{ctx:n,setupState:s,data:i,props:o,accessCache:r,type:l,appContext:a}=e;if(t[0]!=="$"){const v=r[t];if(v!==void 0)switch(v){case 1:return s[t];case 2:return i[t];case 4:return n[t];case 3:return o[t]}else{if(As(s,t))return r[t]=1,s[t];if(i!==$e&&xe(i,t))return r[t]=2,i[t];if(xe(o,t))return r[t]=3,o[t];if(n!==$e&&xe(n,t))return r[t]=4,n[t];Ws&&(r[t]=0)}}const c=kn[t];let d,p;if(c)return t==="$attrs"&&Xe(e.attrs,"get",""),c(e);if((d=l.__cssModules)&&(d=d[t]))return d;if(n!==$e&&xe(n,t))return r[t]=4,n[t];if(p=a.config.globalProperties,xe(p,t))return p[t]},set({_:e},t,n){const{data:s,setupState:i,ctx:o}=e;return As(i,t)?(i[t]=n,!0):s!==$e&&xe(s,t)?(s[t]=n,!0):xe(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(o[t]=n,!0)},has({_:{data:e,setupState:t,accessCache:n,ctx:s,appContext:i,props:o,type:r}},l){let a;return!!(n[l]||e!==$e&&l[0]!=="$"&&xe(e,l)||As(t,l)||xe(o,l)||xe(s,l)||xe(kn,l)||xe(i.config.globalProperties,l)||(a=r.__cssModules)&&a[l])},defineProperty(e,t,n){return n.get!=null?e._.accessCache[t]=0:xe(n,"value")&&this.set(e,t,n.value,null),Reflect.defineProperty(e,t,n)}};function Bi(e){return le(e)?e.reduce((t,n)=>(t[n]=null,t),{}):e}let Ws=!0;function Hl(e){const t=Go(e),n=e.proxy,s=e.ctx;Ws=!1,t.beforeCreate&&Ki(t.beforeCreate,e,"bc");const{data:i,computed:o,methods:r,watch:l,provide:a,inject:c,created:d,beforeMount:p,mounted:v,beforeUpdate:M,updated:w,activated:b,deactivated:R,beforeDestroy:k,beforeUnmount:$,destroyed:q,unmounted:j,render:G,renderTracked:W,renderTriggered:K,errorCaptured:E,serverPrefetch:te,expose:ce,inheritAttrs:ge,components:Se,directives:pe,filters:we}=t;if(c&&Xl(c,s,null),r)for(const _e in r){const me=r[_e];fe(me)&&(s[_e]=me.bind(n))}if(i){const _e=i.call(n,n);Me(_e)&&(e.data=ln(_e))}if(Ws=!0,o)for(const _e in o){const me=o[_e],de=fe(me)?me.bind(n,n):fe(me.get)?me.get.bind(n,n):xt,D=!fe(me)&&fe(me.set)?me.set.bind(n):xt,L=ee({get:de,set:D});Object.defineProperty(s,_e,{enumerable:!0,configurable:!0,get:()=>L.value,set:oe=>L.value=oe})}if(l)for(const _e in l)zo(l[_e],s,n,_e);if(a){const _e=fe(a)?a.call(n):a;Reflect.ownKeys(_e).forEach(me=>{wl(me,_e[me])})}d&&Ki(d,e,"c");function ye(_e,me){le(me)?me.forEach(de=>_e(de.bind(n))):me&&_e(me.bind(n))}if(ye(Nl,p),ye(Vt,v),ye(Il,M),ye(Ol,w),ye(Al,b),ye(Vl,R),ye(Ll,E),ye(Kl,W),ye(Bl,K),ye(ft,$),ye(Pl,j),ye(Fl,te),le(ce))if(ce.length){const _e=e.exposed||(e.exposed={});ce.forEach(me=>{Object.defineProperty(_e,me,{get:()=>n[me],set:de=>n[me]=de,enumerable:!0})})}else e.exposed||(e.exposed={});G&&e.render===xt&&(e.render=G),ge!=null&&(e.inheritAttrs=ge),Se&&(e.components=Se),pe&&(e.directives=pe),te&&Uo(e)}function Xl(e,t,n=xt){le(e)&&(e=Us(e));for(const s in e){const i=e[s];let o;Me(i)?"default"in i?o=Xn(i.from||s,i.default,!0):o=Xn(i.from||s):o=Xn(i),Be(o)?Object.defineProperty(t,s,{enumerable:!0,configurable:!0,get:()=>o.value,set:r=>o.value=r}):t[s]=o}}function Ki(e,t,n){dt(le(e)?e.map(s=>s.bind(t.proxy)):e.bind(t.proxy),t,n)}function zo(e,t,n,s){let i=s.includes(".")?Xo(n,s):()=>n[s];if(Ie(e)){const o=t[e];fe(o)&&Pe(i,o)}else if(fe(e))Pe(i,e.bind(n));else if(Me(e))if(le(e))e.forEach(o=>zo(o,t,n,s));else{const o=fe(e.handler)?e.handler.bind(n):t[e.handler];fe(o)&&Pe(i,o,e)}}function Go(e){const t=e.type,{mixins:n,extends:s}=t,{mixins:i,optionsCache:o,config:{optionMergeStrategies:r}}=e.appContext,l=o.get(t);let a;return l?a=l:!i.length&&!n&&!s?a=t:(a={},i.length&&i.forEach(c=>Qn(a,c,r,!0)),Qn(a,t,r)),Me(t)&&o.set(t,a),a}function Qn(e,t,n,s=!1){const{mixins:i,extends:o}=t;o&&Qn(e,o,n,!0),i&&i.forEach(r=>Qn(e,r,n,!0));for(const r in t)if(!(s&&r==="expose")){const l=ql[r]||n&&n[r];e[r]=l?l(e[r],t[r]):t[r]}return e}const ql={data:Li,props:Di,emits:Di,methods:pn,computed:pn,beforeCreate:Ye,created:Ye,beforeMount:Ye,mounted:Ye,beforeUpdate:Ye,updated:Ye,beforeDestroy:Ye,beforeUnmount:Ye,destroyed:Ye,unmounted:Ye,activated:Ye,deactivated:Ye,errorCaptured:Ye,serverPrefetch:Ye,components:pn,directives:pn,watch:Ul,provide:Li,inject:Wl};function Li(e,t){return t?e?function(){return Ke(fe(e)?e.call(this,this):e,fe(t)?t.call(this,this):t)}:t:e}function Wl(e,t){return pn(Us(e),Us(t))}function Us(e){if(le(e)){const t={};for(let n=0;n<e.length;n++)t[e[n]]=e[n];return t}return e}function Ye(e,t){return e?[...new Set([].concat(e,t))]:t}function pn(e,t){return e?Ke(Object.create(null),e,t):t}function Di(e,t){return e?le(e)&&le(t)?[...new Set([...e,...t])]:Ke(Object.create(null),Bi(e),Bi(t??{})):t}function Ul(e,t){if(!e)return t;if(!t)return e;const n=Ke(Object.create(null),e);for(const s in t)n[s]=Ye(e[s],t[s]);return n}function Qo(){return{app:null,config:{isNativeTag:co,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}let Yl=0;function Zl(e,t){return function(s,i=null){fe(s)||(s=Ke({},s)),i!=null&&!Me(i)&&(i=null);const o=Qo(),r=new WeakSet,l=[];let a=!1;const c=o.app={_uid:Yl++,_component:s,_props:i,_container:null,_context:o,_instance:null,version:Sa,get config(){return o.config},set config(d){},use(d,...p){return r.has(d)||(d&&fe(d.install)?(r.add(d),d.install(c,...p)):fe(d)&&(r.add(d),d(c,...p))),c},mixin(d){return o.mixins.includes(d)||o.mixins.push(d),c},component(d,p){return p?(o.components[d]=p,c):o.components[d]},directive(d,p){return p?(o.directives[d]=p,c):o.directives[d]},mount(d,p,v){if(!a){const M=c._ceVNode||Ae(s,i);return M.appContext=o,v===!0?v="svg":v===!1&&(v=void 0),e(M,d,v),a=!0,c._container=d,d.__vue_app__=c,bs(M.component)}},onUnmount(d){l.push(d)},unmount(){a&&(dt(l,c._instance,16),e(null,c._container),delete c._container.__vue_app__)},provide(d,p){return o.provides[d]=p,c},runWithContext(d){const p=rn;rn=c;try{return d()}finally{rn=p}}};return c}}let rn=null;const Jl=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${at(t)}Modifiers`]||e[`${Dt(t)}Modifiers`];function zl(e,t,...n){if(e.isUnmounted)return;const s=e.vnode.props||$e;let i=n;const o=t.startsWith("update:"),r=o&&Jl(s,t.slice(7));r&&(r.trim&&(i=n.map(d=>Ie(d)?d.trim():d)),r.number&&(i=i.map(Nn)));let l,a=s[l=ws(t)]||s[l=ws(at(t))];!a&&o&&(a=s[l=ws(Dt(t))]),a&&dt(a,e,6,i);const c=s[l+"Once"];if(c){if(!e.emitted)e.emitted={};else if(e.emitted[l])return;e.emitted[l]=!0,dt(c,e,6,i)}}const Gl=new WeakMap;function er(e,t,n=!1){const s=n?Gl:t.emitsCache,i=s.get(e);if(i!==void 0)return i;const o=e.emits;let r={},l=!1;if(!fe(e)){const a=c=>{const d=er(c,t,!0);d&&(l=!0,Ke(r,d))};!n&&t.mixins.length&&t.mixins.forEach(a),e.extends&&a(e.extends),e.mixins&&e.mixins.forEach(a)}return!o&&!l?(Me(e)&&s.set(e,null),null):(le(o)?o.forEach(a=>r[a]=null):Ke(r,o),Me(e)&&s.set(e,r),r)}function vs(e,t){return!e||!cs(t)?!1:(t=t.slice(2),t=t==="Once"?t:t.replace(/Once$/,""),xe(e,t[0].toLowerCase()+t.slice(1))||xe(e,Dt(t))||xe(e,t))}function ji(e){const{type:t,vnode:n,proxy:s,withProxy:i,propsOptions:[o],slots:r,attrs:l,emit:a,render:c,renderCache:d,props:p,data:v,setupState:M,ctx:w,inheritAttrs:b}=e,R=Jn(e);let k,$;try{if(n.shapeFlag&4){const j=i||s,G=j;k=_t(c.call(G,j,d,p,M,v,w)),$=l}else{const j=t;k=_t(j.length>1?j(p,{attrs:l,slots:r,emit:a}):j(p,null)),$=t.props?l:Ql(l)}}catch(j){At.length=0,ps(j,e,1),k=Ae(st)}let q=k;if($&&b!==!1){const j=Object.keys($),{shapeFlag:G}=q;j.length&&G&7&&(o&&j.some(ds)&&($=ea($,o)),q=un(q,$,!1,!0))}if(n.dirs&&(q=un(q,null,!1,!0),q.dirs=q.dirs?q.dirs.concat(n.dirs):n.dirs),n.transition){const j=_s(q.type)&&Wo(q)||q;xn(j,n.transition)}return k=q,Jn(R),k}function tr(e,t=!0){let n;for(let s=0;s<e.length;s++){const i=e[s];if(an(i)){if(i.type!==st||i.children==="v-if"){if(n)return;n=i}}else return}return n}const Ql=e=>{let t;for(const n in e)(n==="class"||n==="style"||cs(n))&&((t||(t={}))[n]=e[n]);return t},ea=(e,t)=>{const n={};for(const s in e)(!ds(s)||!(s.slice(9)in t))&&(n[s]=e[s]);return n};function ta(e,t,n){const{props:s,children:i,component:o}=e,{props:r,children:l,patchFlag:a}=t,c=o.emitsOptions;if(t.dirs||t.transition)return!0;if(n&&a>=0){if(a&1024)return!0;if(a&16)return s?Hi(s,r,c):!!r;if(a&8){const d=t.dynamicProps;for(let p=0;p<d.length;p++){const v=d[p];if(nr(r,s,v)&&!vs(c,v))return!0}}}else return(i||l)&&(!l||!l.$stable)?!0:s===r?!1:s?r?Hi(s,r,c):!0:!!r;return!1}function Hi(e,t,n){const s=Object.keys(t);if(s.length!==Object.keys(e).length)return!0;for(let i=0;i<s.length;i++){const o=s[i];if(!xe(e,o)||nr(t,e,o)&&!vs(n,o))return!0}return!1}function nr(e,t,n){const s=e[n],i=t[n];return n==="style"&&Me(s)&&Me(i)?!Kt(s,i):s!==i}function na({vnode:e,parent:t,suspense:n},s){for(;t;){const i=t.subTree;if(i.suspense&&i.suspense.activeBranch===e&&(i.suspense.vnode.el=i.el=s,e=i),i===e)(e=t.vnode).el=s,t=t.parent;else break}n&&n.activeBranch===e&&(n.vnode.el=s)}const sr={},ir=()=>Object.create(sr),or=e=>Object.getPrototypeOf(e)===sr;function sa(e,t,n,s=!1){const i={},o=ir();e.propsDefaults=Object.create(null),rr(e,t,i,o);for(const r in e.propsOptions[0])r in i||(i[r]=void 0);n?e.props=s?i:cl(i):e.type.props?e.props=i:e.props=o,e.attrs=o}function ia(e,t,n,s){const{props:i,attrs:o,vnode:{patchFlag:r}}=e,l=ke(i),[a]=e.propsOptions;let c=!1;if((s||r>0)&&!(r&16)){if(r&8){const d=e.vnode.dynamicProps;for(let p=0;p<d.length;p++){let v=d[p];if(vs(e.emitsOptions,v))continue;const M=t[v];if(a)if(xe(o,v))M!==o[v]&&(o[v]=M,c=!0);else{const w=at(v);i[w]=Ys(a,l,w,M,e,!1)}else M!==o[v]&&(o[v]=M,c=!0)}}}else{rr(e,t,i,o)&&(c=!0);let d;for(const p in l)(!t||!xe(t,p)&&((d=Dt(p))===p||!xe(t,d)))&&(a?n&&(n[p]!==void 0||n[d]!==void 0)&&(i[p]=Ys(a,l,p,void 0,e,!0)):delete i[p]);if(o!==l)for(const p in o)(!t||!xe(t,p))&&(delete o[p],c=!0)}c&&St(e.attrs,"set","")}function rr(e,t,n,s){const[i,o]=e.propsOptions;let r=!1,l;if(t)for(let a in t){if(gn(a))continue;const c=t[a];let d;i&&xe(i,d=at(a))?!o||!o.includes(d)?n[d]=c:(l||(l={}))[d]=c:vs(e.emitsOptions,a)||(!(a in s)||c!==s[a])&&(s[a]=c,r=!0)}if(o){const a=ke(n),c=l||$e;for(let d=0;d<o.length;d++){const p=o[d];n[p]=Ys(i,a,p,c[p],e,!xe(c,p))}}return r}function Ys(e,t,n,s,i,o){const r=e[n];if(r!=null){const l=xe(r,"default");if(l&&s===void 0){const a=r.default;if(r.type!==Function&&!r.skipFactory&&fe(a)){const{propsDefaults:c}=i;if(n in c)s=c[n];else{const d=On(i);s=c[n]=a.call(null,t),d()}}else s=a;i.ce&&i.ce._setProp(n,s)}r[0]&&(o&&!l?s=!1:r[1]&&(s===""||s===Dt(n))&&(s=!0))}return s}const oa=new WeakMap;function lr(e,t,n=!1){const s=n?oa:t.propsCache,i=s.get(e);if(i)return i;const o=e.props,r={},l=[];let a=!1;if(!fe(e)){const d=p=>{a=!0;const[v,M]=lr(p,t,!0);Ke(r,v),M&&l.push(...M)};!n&&t.mixins.length&&t.mixins.forEach(d),e.extends&&d(e.extends),e.mixins&&e.mixins.forEach(d)}if(!o&&!a)return Me(e)&&s.set(e,Ut),Ut;if(le(o))for(let d=0;d<o.length;d++){const p=at(o[d]);Xi(p)&&(r[p]=$e)}else if(o)for(const d in o){const p=at(d);if(Xi(p)){const v=o[d],M=r[p]=le(v)||fe(v)?{type:v}:Ke({},v),w=M.type;let b=!1,R=!0;if(le(w))for(let k=0;k<w.length;++k){const $=w[k],q=fe($)&&$.name;if(q==="Boolean"){b=!0;break}else q==="String"&&(R=!1)}else b=fe(w)&&w.name==="Boolean";M[0]=b,M[1]=R,(b||xe(M,"default"))&&l.push(p)}}const c=[r,l];return Me(e)&&s.set(e,c),c}function Xi(e){return e[0]!=="$"&&!gn(e)}const hi=e=>e==="_"||e==="_ctx"||e==="$stable",pi=e=>le(e)?e.map(_t):[_t(e)],ra=(e,t,n)=>{if(t._n)return t;const s=zn((...i)=>pi(t(...i)),n);return s._c=!1,s},ar=(e,t,n)=>{const s=e._ctx;for(const i in e){if(hi(i))continue;const o=e[i];if(fe(o))t[i]=ra(i,o,s);else if(o!=null){const r=pi(o);t[i]=()=>r}}},ur=(e,t)=>{const n=pi(t);e.slots.default=()=>n},cr=(e,t,n)=>{for(const s in t)(n||!hi(s))&&(e[s]=t[s])},la=(e,t,n)=>{const s=e.slots=ir();if(e.vnode.shapeFlag&32){const i=t._;i?(cr(s,t,n),n&&_o(s,"_",i,!0)):ar(t,s)}else t&&ur(e,t)},aa=(e,t,n)=>{const{vnode:s,slots:i}=e;let o=!0,r=$e;if(s.shapeFlag&32){const l=t._;l?n&&l===1?o=!1:cr(i,t,n):(o=!t.$stable,ar(t,i)),r=t}else t&&(ur(e,t),r={default:1});if(o)for(const l in i)!hi(l)&&r[l]==null&&delete i[l]},He=ha;function ua(e){return ca(e)}function ca(e,t){const n=ms();n.__VUE__=!0;const{insert:s,remove:i,patchProp:o,createElement:r,createText:l,createComment:a,setText:c,setElementText:d,parentNode:p,nextSibling:v,setScopeId:M=xt,insertStaticContent:w}=e,b=(f,h,S,F=null,I=null,P=null,U=void 0,Z=null,X=!!h.dynamicChildren)=>{if(f===h)return;f&&!fn(f,h)&&(F=Y(f),oe(f,I,P,!0),f=null),h.patchFlag===-2&&(X=!1,h.dynamicChildren=null),h.dynamicChildren&&f&&f.dynamicChildren&&f.dynamicChildren.hasOnce&&(h.dynamicChildren===Ut&&(h.dynamicChildren=[]),h.dynamicChildren.hasOnce=!0);const{type:O,ref:se,shapeFlag:x}=h;switch(O){case gs:R(f,h,S,F);break;case st:k(f,h,S,F);break;case qn:f==null&&$(h,S,F,U);break;case ne:Se(f,h,S,F,I,P,U,Z,X);break;default:x&1?G(f,h,S,F,I,P,U,Z,X):x&6?pe(f,h,S,F,I,P,U,Z,X):(x&64||x&128)&&O.process(f,h,S,F,I,P,U,Z,X,ie)}se!=null&&I?wn(se,f&&f.ref,P,h||f,!h):se==null&&f&&f.ref!=null&&wn(f.ref,null,P,f,!0)},R=(f,h,S,F)=>{if(f==null)s(h.el=l(h.children),S,F);else{const I=h.el=f.el;h.children!==f.children&&c(I,h.children)}},k=(f,h,S,F)=>{f==null?s(h.el=a(h.children||""),S,F):h.el=f.el},$=(f,h,S,F)=>{[f.el,f.anchor]=w(f.children,h,S,F,f.el,f.anchor)},q=({el:f,anchor:h},S,F)=>{let I;for(;f&&f!==h;)I=v(f),s(f,S,F),f=I;s(h,S,F)},j=({el:f,anchor:h})=>{let S;for(;f&&f!==h;)S=v(f),i(f),f=S;i(h)},G=(f,h,S,F,I,P,U,Z,X)=>{if(h.type==="svg"?U="svg":h.type==="math"&&(U="mathml"),f==null)W(h,S,F,I,P,U,Z,X);else{const O=f.el&&f.el._isVueCE?f.el:null;try{O&&O._beginPatch(),te(f,h,I,P,U,Z,X)}finally{O&&O._endPatch()}}},W=(f,h,S,F,I,P,U,Z)=>{let X,O;const{props:se,shapeFlag:x,transition:y,dirs:N}=f;if(X=f.el=r(f.type,P,se&&se.is,se),x&8?d(X,f.children):x&16&&E(f.children,X,null,F,I,Vs(f,P),U,Z),N&&jt(f,null,F,"created"),K(X,f,f.scopeId,U,F),se){for(const A in se)A!=="value"&&!gn(A)&&o(X,A,null,se[A],P,F);"value"in se&&o(X,"value",null,se.value,P),(O=se.onVnodeBeforeMount)&&mt(O,F,f)}N&&jt(f,null,F,"beforeMount");const re=da(I,y);re?y.beforeEnter(X):y&&!y.persisted&&(X[ma]=!0),s(X,h,S),((O=se&&se.onVnodeMounted)||re||N)&&He(()=>{O&&mt(O,F,f),re&&y.enter(X),N&&jt(f,null,F,"mounted")},I)},K=(f,h,S,F,I)=>{if(S&&M(f,S),F)for(let P=0;P<F.length;P++)M(f,F[P]);if(I){let P=I.subTree;if(h===P||fr(P.type)&&(P.ssContent===h||P.ssFallback===h)){const U=I.vnode;K(f,U,U.scopeId,U.slotScopeIds,I.parent)}}},E=(f,h,S,F,I,P,U,Z,X=0)=>{for(let O=X;O<f.length;O++){const se=f[O]=Z?Rt(f[O]):_t(f[O]);b(null,se,h,S,F,I,P,U,Z)}},te=(f,h,S,F,I,P,U)=>{const Z=h.el=f.el;let{patchFlag:X,dynamicChildren:O,dirs:se}=h;X|=f.patchFlag&16;const x=f.props||$e,y=h.props||$e;let N;if(S&&Ht(S,!1),(N=y.onVnodeBeforeUpdate)&&mt(N,S,h,f),se&&jt(h,f,S,"beforeUpdate"),S&&Ht(S,!0),O&&(!f.dynamicChildren||f.dynamicChildren.length!==O.length)&&(X=0,U=!1,O=null),(x.innerHTML&&y.innerHTML==null||x.textContent&&y.textContent==null)&&d(Z,""),O?ce(f.dynamicChildren,O,Z,S,F,Vs(h,I),P):U||me(f,h,Z,null,S,F,Vs(h,I),P,!1),X>0){if(X&16)ge(Z,x,y,S,I);else if(X&2&&x.class!==y.class&&o(Z,"class",null,y.class,I),X&4&&o(Z,"style",x.style,y.style,I),X&8){const re=h.dynamicProps;for(let A=0;A<re.length;A++){const g=re[A],B=x[g],ae=y[g];(ae!==B||g==="value")&&o(Z,g,B,ae,I,S)}}X&1&&f.children!==h.children&&d(Z,h.children)}else!U&&O==null&&ge(Z,x,y,S,I);((N=y.onVnodeUpdated)||se)&&He(()=>{N&&mt(N,S,h,f),se&&jt(h,f,S,"updated")},F)},ce=(f,h,S,F,I,P,U)=>{for(let Z=0;Z<h.length;Z++){const X=f[Z],O=h[Z],se=X.el||Mn(X),x=se&&(X.type===ne||!fn(X,O)||X.shapeFlag&198)?p(se):S;b(X,O,x,null,F,I,P,U,!0)}},ge=(f,h,S,F,I)=>{if(h!==S){if(h!==$e)for(const P in h)!gn(P)&&!(P in S)&&o(f,P,h[P],null,I,F);for(const P in S){if(gn(P))continue;const U=S[P],Z=h[P];U!==Z&&P!=="value"&&o(f,P,Z,U,I,F)}"value"in S&&o(f,"value",h.value,S.value,I)}},Se=(f,h,S,F,I,P,U,Z,X)=>{const O=h.el=f?f.el:l(""),se=h.anchor=f?f.anchor:l("");let{patchFlag:x,dynamicChildren:y,slotScopeIds:N}=h;N&&(Z=Z?Z.concat(N):N),f==null?(s(O,S,F),s(se,S,F),E(h.children||[],S,se,I,P,U,Z,X)):x>0&&x&64&&y&&f.dynamicChildren&&f.dynamicChildren.length===y.length?(ce(f.dynamicChildren,y,S,I,P,U,Z),(h.key!=null||I&&h===I.subTree)&&_i(f,h,!0)):me(f,h,S,se,I,P,U,Z,X)},pe=(f,h,S,F,I,P,U,Z,X)=>{h.slotScopeIds=Z,f==null?h.shapeFlag&512?I.ctx.activate(h,S,F,U,X):we(h,S,F,I,P,U,X):Oe(f,h,X)},we=(f,h,S,F,I,P,U)=>{const Z=f.component=xa(f,F,I);if(mi(f)&&(Z.ctx.renderer=ie),ka(Z,!1,U),Z.asyncDep){if(I&&I.registerDep(Z,ye,U,P),!f.el){const X=Z.subTree=Ae(st);k(null,X,h,S),f.placeholder=X.el}}else ye(Z,f,h,S,I,P,U)},Oe=(f,h,S)=>{const F=h.component=f.component;if(ta(f,h,S))if(F.asyncDep&&!F.asyncResolved){h.el=f.el,h.placeholder=f.placeholder,_e(F,h,S);return}else F.next=h,F.update();else h.el=f.el,h.placeholder=f.placeholder,F.vnode=h},ye=(f,h,S,F,I,P,U)=>{const Z=()=>{if(f.isMounted){let{next:x,bu:y,u:N,parent:re,vnode:A}=f;{const Le=dr(f);if(Le){x&&(x.el=A.el,_e(f,x,U)),Le.asyncDep.then(()=>{const je=()=>{f.job.flags&8||(I&&I.pendingBranch?He(je,I):O())};je.flags=48,He(je,I)});return}}let g=x,B;Ht(f,!1),x?(x.el=A.el,_e(f,x,U)):x=A,y&&Hn(y),(B=x.props&&x.props.onVnodeBeforeUpdate)&&mt(B,re,x,A),Ht(f,!0);const ae=ji(f),Ce=f.subTree;f.subTree=ae,b(Ce,ae,p(Ce.el||Mn(Ce)),Y(Ce),f,I,P),x.el=ae.el,g===null&&na(f,ae.el),N&&He(N,I),(B=x.props&&x.props.onVnodeUpdated)&&He(()=>mt(B,re,x,A),I)}else{let x;const{el:y,props:N}=h,{bm:re,m:A,parent:g,root:B,type:ae}=f,Ce=on(h);Ht(f,!1),re&&Hn(re),!Ce&&(x=N&&N.onVnodeBeforeMount)&&mt(x,g,h),Ht(f,!0);{B.ce&&B.ce._hasShadowRoot()&&B.ce._injectChildStyle(ae,f.parent?f.parent.type:void 0);const Le=f.subTree=ji(f);b(null,Le,S,F,f,I,P),h.el=Le.el}if(A&&He(A,I),!Ce&&(x=N&&N.onVnodeMounted)){const Le=h;He(()=>mt(x,g,Le),I)}(h.shapeFlag&256||g&&on(g.vnode)&&g.vnode.shapeFlag&256)&&f.a&&He(f.a,I),f.isMounted=!0,h=S=F=null}};f.scope.on();const X=f.effect=new yo(Z);f.scope.off();const O=f.update=X.run.bind(X),se=f.job=X.runIfDirty.bind(X);se.i=f,se.id=f.uid,X.scheduler=()=>fi(se),Ht(f,!0),O()},_e=(f,h,S)=>{h.component=f;const F=f.vnode.props;f.vnode=h,f.next=null,ia(f,h.props,F,S),aa(f,h.children,S),wt(),Ko(f),kt()},me=(f,h,S,F,I,P,U,Z,X=!1)=>{const O=f&&f.children,se=f?f.shapeFlag:0,x=h.children,{patchFlag:y,shapeFlag:N}=h;if(y>0){if(y&128){D(O,x,S,F,I,P,U,Z,X);return}else if(y&256){de(O,x,S,F,I,P,U,Z,X);return}}N&8?(se&16&&T(O,I,P),x!==O&&d(S,x)):se&16?N&16?D(O,x,S,F,I,P,U,Z,X):T(O,I,P,!0):(se&8&&d(S,""),N&16&&E(x,S,F,I,P,U,Z,X))},de=(f,h,S,F,I,P,U,Z,X)=>{f=f||Ut,h=h||Ut;const O=f.length,se=h.length,x=Math.min(O,se);let y;for(y=0;y<x;y++){const N=h[y]=X?Rt(h[y]):_t(h[y]);b(f[y],N,S,null,I,P,U,Z,X)}O>se?T(f,I,P,!0,!1,x):E(h,S,F,I,P,U,Z,X,x)},D=(f,h,S,F,I,P,U,Z,X)=>{let O=0;const se=h.length;let x=f.length-1,y=se-1;for(;O<=x&&O<=y;){const N=f[O],re=h[O]=X?Rt(h[O]):_t(h[O]);if(fn(N,re))b(N,re,S,null,I,P,U,Z,X);else break;O++}for(;O<=x&&O<=y;){const N=f[x],re=h[y]=X?Rt(h[y]):_t(h[y]);if(fn(N,re))b(N,re,S,null,I,P,U,Z,X);else break;x--,y--}if(O>x){if(O<=y){const N=y+1,re=N<se?h[N].el:F;for(;O<=y;)b(null,h[O]=X?Rt(h[O]):_t(h[O]),S,re,I,P,U,Z,X),O++}}else if(O>y)for(;O<=x;)oe(f[O],I,P,!0),O++;else{const N=O,re=O,A=new Map;for(O=re;O<=y;O++){const Ue=h[O]=X?Rt(h[O]):_t(h[O]);Ue.key!=null&&A.set(Ue.key,O)}let g,B=0;const ae=y-re+1;let Ce=!1,Le=0;const je=new Array(ae);for(O=0;O<ae;O++)je[O]=0;for(O=N;O<=x;O++){const Ue=f[O];if(B>=ae){oe(Ue,I,P,!0);continue}let Ge;if(Ue.key!=null)Ge=A.get(Ue.key);else for(g=re;g<=y;g++)if(je[g-re]===0&&fn(Ue,h[g])){Ge=g;break}Ge===void 0?oe(Ue,I,P,!0):(je[Ge-re]=O+1,Ge>=Le?Le=Ge:Ce=!0,b(Ue,h[Ge],S,null,I,P,U,Z,X),B++)}const Pn=Ce?fa(je):Ut;for(g=Pn.length-1,O=ae-1;O>=0;O--){const Ue=re+O,Ge=h[Ue],ki=h[Ue+1],Mi=Ue+1<se?ki.el||Mn(ki):F;je[O]===0?b(null,Ge,S,Mi,I,P,U,Z,X):Ce&&(g<0||O!==Pn[g]?L(Ge,S,Mi,2):g--)}}},L=(f,h,S,F,I=null)=>{const{el:P,type:U,transition:Z,children:X,shapeFlag:O}=f;if(O&6){L(f.component.subTree,h,S,F);return}if(O&128){f.suspense.move(h,S,F);return}if(O&64){U.move(f,h,S,ie);return}if(U===ne){s(P,h,S);for(let x=0;x<X.length;x++)L(X[x],h,S,F);s(f.anchor,h,S);return}if(U===qn){q(f,h,S);return}if(F!==2&&O&1&&Z)if(F===0)Z.persisted&&!P[Ts]?s(P,h,S):(Z.beforeEnter(P),s(P,h,S),He(()=>Z.enter(P),I));else{const{leave:x,delayLeave:y,afterLeave:N}=Z,re=()=>{f.ctx.isUnmounted?i(P):s(P,h,S)},A=()=>{const g=P._isLeaving||!!P[Ts];P._isLeaving&&P[Ts](!0),Z.persisted&&!g?re():x(P,()=>{re(),N&&N()})};y?y(P,re,A):A()}else s(P,h,S)},oe=(f,h,S,F=!1,I=!1)=>{const{type:P,props:U,ref:Z,children:X,dynamicChildren:O,shapeFlag:se,patchFlag:x,dirs:y,cacheIndex:N,memo:re}=f;if((x===-2||O&&O.hasOnce)&&(I=!1),Z!=null&&(wt(),wn(Z,null,S,f,!0),kt()),N!=null&&(!f.ctx||f.ctx===h)&&(h.renderCache[N]=void 0),se&256&&h.ctx.deactivate(f))return;const A=se&1&&y,g=!on(f);let B;if(g&&(B=U&&U.onVnodeBeforeUnmount)&&mt(B,h,f),se&6)C(f.component,S,F);else{if(se&128){f.suspense.unmount(S,F);return}A&&jt(f,null,h,"beforeUnmount"),se&64?f.type.remove(f,h,S,ie,F):O&&!O.hasOnce&&(P!==ne||x>0&&x&64)?T(O,h,S,!1,!0):(P===ne&&x&384||!I&&se&16)&&T(X,h,S),F&&ve(f)}const ae=re!=null&&N==null;(g&&(B=U&&U.onVnodeUnmounted)||A||ae)&&He(()=>{B&&mt(B,h,f),A&&jt(f,null,h,"unmounted"),ae&&(f.el=null)},S)},ve=f=>{const{type:h,el:S,anchor:F,transition:I}=f,P=h===ne;if(P&&!I){ue(S,F);return}if(h===qn){j(f),I&&!I.persisted&&I.afterLeave&&I.afterLeave();return}const U=P?Xs(f):f,Z=()=>{P?p(S)&&ue(S,F):i(S),I&&!I.persisted&&I.afterLeave&&I.afterLeave()};if(U&&U.shapeFlag&1&&I&&!I.persisted){const{leave:X,delayLeave:O}=I,se=U.el,x=()=>X(se,Z);O?O(se,Z,x):x()}else Z()},ue=(f,h)=>{let S;for(;f!==h;)S=v(f),i(f),f=S;i(h)},C=(f,h,S)=>{const{bum:F,scope:I,job:P,subTree:U,um:Z,m:X,a:O}=f;qi(X),qi(O),F&&Hn(F),I.stop(),P?(P.flags|=8,oe(U,f,h,S)):U&&(U.transition=f.vnode.transition,oe(U,f,h,S)),Z&&He(Z,h);const se=()=>{f.isUnmounted=!0};se.flags=16,He(se,h)},T=(f,h,S,F=!1,I=!1,P=0)=>{for(let U=P;U<f.length;U++)oe(f[U],h,S,F,I)},Y=f=>{if(f.shapeFlag&6)return Y(f.component.subTree);if(f.shapeFlag&128)return f.suspense.next();const h=v(f.anchor||f.el),S=h&&h[qo];return S?v(S):h},Q=(f,h,S)=>{const F=f&&h._vnode?void 0:f&&f.component?f.component.uid:ya();xl(()=>{f==null?h._vnode&&oe(h._vnode,null,null,!0):b(h._vnode||null,f,h,null,null,null,S),h._vnode=f},F)},ie={p:b,um:oe,m:L,r:ve,mt:we,mc:E,pc:me,pbc:ce,n:Y,o:e};return{render:Q,hydrate:void 0,createApp:Zl(Q)}}function Vs({type:e,props:t},n){return n==="svg"&&e==="foreignObject"||n==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:n}function Ht({effect:e,job:t},n){n?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function da(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function _i(e,t,n=!1){const s=e.children,i=t.children;if(le(s)&&le(i))for(let o=0;o<s.length;o++){const r=s[o];let l=i[o];l.shapeFlag&1&&!l.dynamicChildren&&((l.patchFlag<=0||l.patchFlag===32)&&(l=i[o]=Rt(i[o]),l.el=r.el),!n&&l.patchFlag!==-2&&_i(r,l)),l.type===gs&&(l.patchFlag===-1&&(l=i[o]=Rt(l)),l.el=r.el),l.type===st&&!l.el&&(l.el=r.el)}}function fa(e){const t=e.slice(),n=[0];let s,i,o,r,l;const a=e.length;for(s=0;s<a;s++){const c=e[s];if(c!==0){if(i=n[n.length-1],e[i]<c){t[s]=i,n.push(s);continue}for(o=0,r=n.length-1;o<r;)l=o+r>>1,e[n[l]]<c?o=l+1:r=l;c<e[n[o]]&&(o>0&&(t[s]=n[o-1]),n[o]=s)}}for(o=n.length,r=n[o-1];o-- >0;)n[o]=r,r=t[r];return n}function dr(e){const t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:dr(t)}function qi(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}function Mn(e){if(e.placeholder)return e.placeholder;const t=e.component;if(t)return Mn(t.subTree);const n=e.suspense;return n&&n.activeBranch?Mn(n.activeBranch):null}const fr=e=>e.__isSuspense,ma=Symbol("_deferredEnter");function ha(e,t){t&&t.pendingBranch?le(e)?t.effects.push(...e):t.effects.push(e):yl(e)}const ne=Symbol.for("v-fgt"),gs=Symbol.for("v-txt"),st=Symbol.for("v-cmt"),qn=Symbol.for("v-stc"),At=[];let ze=null;function m(e=!1){At.push(ze=e?null:[])}function vi(){At.pop(),ze=At[At.length-1]||null}let Tn=1;function es(e,t=!1){Tn+=e,e<0&&ze&&t&&(ze.hasOnce=!0)}function mr(e){return e.dynamicChildren=Tn>0?ze||Ut:null,vi(),Tn>0&&ze&&ze.push(e),e}function _(e,t,n,s,i,o){return mr(u(e,t,n,s,i,o,!0))}function it(e,t,n,s,i){return mr(Ae(e,t,n,s,i,!0))}function an(e){return e?e.__v_isVNode===!0:!1}function fn(e,t){return e.type===t.type&&e.key===t.key}const hr=({key:e})=>e??null,Wn=({ref:e,ref_key:t,ref_for:n})=>(typeof e=="number"&&(e=""+e),e!=null?Ie(e)||Be(e)||fe(e)?{i:qe,r:e,k:t,f:!!n}:e:null);function u(e,t=null,n=null,s=0,i=null,o=e===ne?0:1,r=!1,l=!1){const a={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&hr(t),ref:t&&Wn(t),scopeId:jo,slotScopeIds:null,children:n,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:o,patchFlag:s,dynamicProps:i,dynamicChildren:null,appContext:null,ctx:qe};return l?(ts(a,n),o&128&&e.normalize(a)):n&&(a.shapeFlag|=Ie(n)?8:16),Tn>0&&!r&&ze&&(a.patchFlag>0||o&6)&&a.patchFlag!==32&&ze.push(a),a}const Ae=pa;function pa(e,t=null,n=null,s=0,i=null,o=!1){if((!e||e===Dl)&&(e=st),an(e)){const l=un(e,t,!0);return n&&ts(l,n),Tn>0&&!o&&ze&&(l.shapeFlag&6?ze[ze.indexOf(e)]=l:ze.push(l)),l.patchFlag=-2,l}if(Ra(e)&&(e=e.__vccOpts),t){t=_a(t);let{class:l,style:a}=t;l&&!Ie(l)&&(t.class=tt(l)),Me(a)&&(di(a)&&!le(a)&&(a=Ke({},a)),t.style=bt(a))}const r=Ie(e)?1:fr(e)?128:_s(e)?64:Me(e)?4:fe(e)?2:0;return u(e,t,n,s,i,r,o,!0)}function _a(e){return e?di(e)?Ke({},e):or(e)?Ke({},e[gr]||e):e:null}function un(e,t,n=!1,s=!1){const{props:i,ref:o,patchFlag:r,children:l,transition:a}=e,c=t?ga(i||{},t):i,d={__v_isVNode:!0,__v_skip:!0,type:e.type,props:c,key:c&&hr(c),ref:t&&t.ref?n&&o?le(o)?o.concat(Wn(t)):[o,Wn(t)]:Wn(t):o,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:l,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==ne?r===-1?16:r|16:r,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:a,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&un(e.ssContent),ssFallback:e.ssFallback&&un(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce,cacheIndex:e.cacheIndex};return a&&s&&xn(d,a.clone(d)),d}function be(e=" ",t=0){return Ae(gs,null,e,t)}function va(e,t){const n=Ae(qn,null,e);return n.staticCount=t,n}function J(e="",t=!1){return t?(m(),it(st,null,e)):Ae(st,null,e)}function _t(e){return e==null||typeof e=="boolean"?Ae(st):le(e)?Ae(ne,null,e.slice()):an(e)?Rt(e):Ae(gs,null,String(e))}function Rt(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:un(e)}function ts(e,t){let n=0;const{shapeFlag:s}=e;if(t==null)t=null;else if(le(t))n=16;else if(typeof t=="object")if(s&65){const i=t.default;i&&(i._c&&(i._d=!1),ts(e,i()),i._c&&(i._d=!0));return}else{n=32;const i=t._;!i&&!or(t)?t._ctx=qe:i===3&&qe&&(qe.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else if(fe(t)){if(s&65){ts(e,{default:t});return}t={default:t,_ctx:qe},n=32}else t=String(t),s&64?(n=16,t=[be(t)]):n=8;e.children=t,e.shapeFlag|=n}function ga(...e){const t={};for(let n=0;n<e.length;n++){const s=e[n];for(const i in s)if(i==="class")t.class!==s.class&&(t.class=tt([t.class,s.class]));else if(i==="style")t.style=bt([t.style,s.style]);else if(cs(i)){const o=t[i],r=s[i];r&&o!==r&&!(le(o)&&o.includes(r))?t[i]=o?[].concat(o,r):r:r==null&&o==null&&!ds(i)&&(t[i]=r)}else i!==""&&(t[i]=s[i])}return t}function mt(e,t,n,s=null){dt(e,t,7,[n,s])}const ba=Qo();let pr=0;function ya(){return pr}function xa(e,t,n){const s=e.type,i=(t?t.appContext:e.appContext)||ba,o={uid:pr++,vnode:e,type:s,parent:t,appContext:i,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new Wr(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(i.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:lr(s,i),emitsOptions:er(s,i),emit:null,emitted:null,propsDefaults:$e,inheritAttrs:s.inheritAttrs,ctx:$e,data:$e,props:$e,attrs:$e,slots:$e,refs:$e,setupState:$e,setupContext:null,suspense:n,suspenseId:n?n.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return o.ctx={_:o},o.root=t?t.root:o,o.emit=zl.bind(null,o),e.ce&&e.ce(o),o}let Je=null;const wa=()=>Je||qe;let ns,An;{const e=ms(),t=(n,s)=>{let i;return(i=e[n])||(i=e[n]=[]),i.push(s),o=>{i.length>1?i.forEach(r=>r(o)):i[0](o)}};ns=t("__VUE_INSTANCE_SETTERS__",n=>Je=n),An=t("__VUE_SSR_SETTERS__",n=>Vn=n)}const On=e=>{const t=Je;return ns(e),e.scope.on(),()=>{e.scope.off(),ns(t)}},Wi=()=>{Je&&Je.scope.off(),ns(null)};function _r(e){return e.vnode.shapeFlag&4}let Vn=!1;function ka(e,t=!1,n=!1){t&&An(t);const{props:s,children:i}=e.vnode,o=_r(e);sa(e,s,o,t),la(e,i,n||t);const r=o?Ma(e,t):void 0;return t&&An(!1),r}function Ma(e,t){const n=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,jl);const{setup:s}=n;if(s){wt();const i=e.setupContext=s.length>1?$a(e):null,o=On(e),r=In(s,e,0,[e.props,i]),l=fo(r);if(kt(),o(),(l||e.sp)&&!on(e)&&Uo(e),l){if(r.then(Wi,Wi),t)return r.then(a=>{An(!0);try{Ui(e,a,t)}finally{An(!1)}}).catch(a=>{ps(a,e,0,void 0,!0),e.ssrRender=(c,d)=>d("<!---->")});e.asyncDep=r}else Ui(e,r)}else vr(e)}function Ui(e,t,n){fe(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:Me(t)&&(e.setupState=Po(t)),vr(e)}function vr(e,t,n){const s=e.type;e.render||(e.render=s.render||xt);{const i=On(e);wt();try{Hl(e)}finally{kt(),i()}}}const gr=Symbol(),Ca={get(e,t){return Xe(e,"get",""),t===gr?e:e[t]}};function $a(e){const t=n=>{e.exposed=n||{}};return{attrs:new Proxy(e.attrs,Ca),slots:e.slots,emit:e.emit,expose:t}}function bs(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(Po(dl(e.exposed)),{get(t,n){if(n in t)return t[n];if(n in kn)return kn[n](e)},has(t,n){return n in t||n in kn}})):e.proxy}function Ra(e){return fe(e)&&"__vccOpts"in e}const ee=(e,t)=>pl(e,t,Vn);function Ee(e,t,n){try{es(-1);const s=arguments.length;return s===2?Me(t)&&!le(t)?an(t)?Ae(e,null,[t]):Ae(e,t):Ae(e,null,t):(s>3?n=Array.prototype.slice.call(arguments,2):s===3&&an(n)&&(n=[n]),Ae(e,t,n))}finally{es(1)}}const Sa="3.5.45";let Zs;const Yi=typeof window<"u"&&window.trustedTypes;if(Yi)try{Zs=Yi.createPolicy("vue",{createHTML:e=>e})}catch{}const br=Zs?e=>Zs.createHTML(e):e=>e,Ta="http://www.w3.org/2000/svg",Aa="http://www.w3.org/1998/Math/MathML",$t=typeof document<"u"?document:null,Zi=$t&&$t.createElement("template"),Va={insert:(e,t,n)=>{t.insertBefore(e,n||null)},remove:e=>{const t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,n,s)=>{const i=t==="svg"?$t.createElementNS(Ta,e):t==="mathml"?$t.createElementNS(Aa,e):n?$t.createElement(e,{is:n}):$t.createElement(e);return e==="select"&&s&&s.multiple!=null&&i.setAttribute("multiple",s.multiple),i},createText:e=>$t.createTextNode(e),createComment:e=>$t.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>$t.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,n,s,i,o){const r=n?n.previousSibling:t.lastChild;if(i&&(i===o||i.nextSibling))for(;t.insertBefore(i.cloneNode(!0),n),!(i===o||!(i=i.nextSibling)););else{Zi.innerHTML=br(s==="svg"?`<svg>${e}</svg>`:s==="mathml"?`<math>${e}</math>`:e);const l=Zi.content;if(s==="svg"||s==="mathml"){const a=l.firstChild;for(;a.firstChild;)l.appendChild(a.firstChild);l.removeChild(a)}t.insertBefore(l,n)}return[r?r.nextSibling:t.firstChild,n?n.previousSibling:t.lastChild]}},Ea=Symbol("_vtc");function Na(e,t,n){const s=e[Ea];s&&(t=(t?[t,...s]:[...s]).join(" ")),t==null?e.removeAttribute("class"):n?e.setAttribute("class",t):e.className=t}const ss=Symbol("_vod"),yr=Symbol("_vsh"),rt={name:"show",beforeMount(e,{value:t},{transition:n}){e[ss]=e.style.display==="none"?"":e.style.display,n&&t?n.beforeEnter(e):mn(e,t)},mounted(e,{value:t},{transition:n}){n&&t&&n.enter(e)},updated(e,{value:t,oldValue:n},{transition:s}){!t!=!n&&(s?t?(s.beforeEnter(e),mn(e,!0),s.enter(e)):s.leave(e,()=>{mn(e,!1)}):mn(e,t))},beforeUnmount(e,{value:t}){mn(e,t)}};function mn(e,t){e.style.display=t?e[ss]:"none",e[yr]=!t}const Ia=Symbol(""),Oa=/(?:^|;)\s*display\s*:/;function Pa(e,t,n){const s=e.style,i=Ie(n);let o=!1;if(n&&!i){if(t)if(Ie(t))for(const r of t.split(";")){const l=r.slice(0,r.indexOf(":")).trim();n[l]==null&&_n(s,l,"")}else for(const r in t)n[r]==null&&_n(s,r,"");for(const r in n){r==="display"&&(o=!0);const l=n[r];l!=null?Ba(e,r,!Ie(t)&&t?t[r]:void 0,l)||_n(s,r,l):_n(s,r,"")}}else if(i){if(t!==n){const r=s[Ia];r&&(n+=";"+r),s.cssText=n,o=Oa.test(n)}}else t&&e.removeAttribute("style");ss in e&&((!i||t!==n)&&(e[ss]=o?s.display:""),e[yr]&&(s.display="none"))}const Dn=/\s*!important$/;function _n(e,t,n){if(le(n))n.forEach(s=>_n(e,t,s));else if(n==null&&(n=""),t.startsWith("--"))Dn.test(n)?e.setProperty(t,n.replace(Dn,""),"important"):e.setProperty(t,n);else{const s=Fa(e,t);Dn.test(n)?e.setProperty(Dt(s),n.replace(Dn,""),"important"):e[s]=n}}const Ji=["Webkit","Moz","ms"],Es={};function Fa(e,t){const n=Es[t];if(n)return n;let s=at(t);if(s!=="filter"&&s in e)return Es[t]=s;s=po(s);for(let i=0;i<Ji.length;i++){const o=Ji[i]+s;if(o in e)return Es[t]=o}return t}function Ba(e,t,n,s){return e.tagName==="TEXTAREA"&&(t==="width"||t==="height")&&Ie(s)&&n===s}const zi="http://www.w3.org/1999/xlink";function Gi(e,t,n,s,i,o=jr(t)){s&&t.startsWith("xlink:")?n==null?e.removeAttributeNS(zi,t.slice(6,t.length)):e.setAttributeNS(zi,t,n):n==null||o&&!vo(n)?e.removeAttribute(t):e.setAttribute(t,o?"":ct(n)?String(n):n)}function Qi(e,t,n,s,i){if(t==="innerHTML"||t==="textContent"){n!=null&&(e[t]=t==="innerHTML"?br(n):n);return}const o=e.tagName;if(t==="value"&&o!=="PROGRESS"&&!o.includes("-")){const l=o==="OPTION"?e.getAttribute("value")||"":e.value,a=n==null?e.type==="checkbox"?"on":"":String(n);(l!==a||!("_value"in e))&&(e.value=a),n==null&&e.removeAttribute(t),e._value=n;return}let r=!1;if(n===""||n==null){const l=typeof e[t];l==="boolean"?n=vo(n):n==null&&l==="string"?(n="",r=!0):l==="number"&&(n=0,r=!0)}try{e[t]=n}catch{}r&&e.removeAttribute(i||t)}function Wt(e,t,n,s){e.addEventListener(t,n,s)}function Ka(e,t,n,s){e.removeEventListener(t,n,s)}const eo=Symbol("_vei");function La(e,t,n,s,i=null){const o=e[eo]||(e[eo]={}),r=o[t];if(s&&r)r.value=s;else{const[l,a]=Ha(t);if(s){const c=o[t]=Wa(s,i);Wt(e,l,c,a)}else r&&(Ka(e,l,r,a),o[t]=void 0)}}const Da=/(Once|Passive|Capture)$/,ja=/^on:?(?:Once|Passive|Capture)$/;function Ha(e){let t,n;for(;(n=e.match(Da))&&!ja.test(e);)t||(t={}),e=e.slice(0,e.length-n[1].length),t[n[1].toLowerCase()]=!0;return[e[2]===":"?e.slice(3):Dt(e.slice(2)),t]}let Ns=0;const Xa=Promise.resolve(),qa=()=>Ns||(Xa.then(()=>Ns=0),Ns=Date.now());function Wa(e,t){const n=s=>{if(!s._vts)s._vts=Date.now();else if(s._vts<=n.attached)return;const i=n.value;if(le(i)){const o=s.stopImmediatePropagation;s.stopImmediatePropagation=()=>{o.call(s),s._stopped=!0};const r=i.slice(),l=[s];for(let a=0;a<r.length&&!s._stopped;a++){const c=r[a];c&&dt(c,t,5,l)}}else dt(i,t,5,[s])};return n.value=e,n.attached=qa(),n}const to=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,Ua=(e,t,n,s,i,o)=>{const r=i==="svg";t==="class"?Na(e,s,r):t==="style"?Pa(e,n,s):cs(t)?ds(t)||La(e,t,n,s,o):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):Ya(e,t,s,r))?(Qi(e,t,s),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&Gi(e,t,s,r,o,t!=="value")):e._isVueCE&&(Za(e,t)||e._def.__asyncLoader&&(/[A-Z]/.test(t)||!Ie(s)))?Qi(e,at(t),s,o,t):(t==="true-value"?e._trueValue=s:t==="false-value"&&(e._falseValue=s),Gi(e,t,s,r))};function Ya(e,t,n,s){if(s)return!!(t==="innerHTML"||t==="textContent"||t in e&&to(t)&&fe(n));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="sandbox"&&e.tagName==="IFRAME"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){const i=e.tagName;if(i==="IMG"||i==="VIDEO"||i==="CANVAS"||i==="SOURCE")return!1}return to(t)&&Ie(n)?!1:t in e}function Za(e,t){const n=e._def.props;if(!n)return!1;const s=at(t);return Array.isArray(n)?n.some(i=>at(i)===s):Object.keys(n).some(i=>at(i)===s)}const is=e=>{const t=e.props["onUpdate:modelValue"]||!1;return le(t)?n=>Hn(t,n):t};function Ja(e){e.target.composing=!0}function no(e){const t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}const Yt=Symbol("_assign"),jn=Symbol("_initialValue");function Is(e,t,n){return t&&(e=e.trim()),n&&(e=Nn(e)),e}const gt={created(e,{modifiers:{lazy:t,trim:n,number:s}},i){e.parentNode&&(e.type==="text"?e[jn]=e.defaultValue.replace(/[\r\n]/g,""):e.type==="textarea"&&(e[jn]=e.defaultValue.replace(/\r\n?/g,`
`))),e[Yt]=is(i);const o=s||i.props&&i.props.type==="number";Wt(e,t?"change":"input",r=>{r.target.composing||e[Yt](Is(e.value,n,o))}),(n||o)&&Wt(e,"change",()=>{e.value=Is(e.value,n,o)}),t||(Wt(e,"compositionstart",Ja),Wt(e,"compositionend",no),Wt(e,"change",no))},mounted(e,{value:t,modifiers:{trim:n,number:s}}){const i=t??"",o=e[jn];delete e[jn],o!==void 0&&(e.type==="text"||e.type==="textarea")&&e.value!==o?e[Yt](Is(e.value,n,s)):e.value=i},beforeUpdate(e,{value:t,oldValue:n,modifiers:{lazy:s,trim:i,number:o}},r){if(e[Yt]=is(r),e.composing)return;const l=(o||e.type==="number")&&!/^0\d/.test(e.value)?Nn(e.value):e.value,a=t??"";if(l===a)return;const c=e.getRootNode();(c instanceof Document||c instanceof ShadowRoot)&&c.activeElement===e&&e.type!=="range"&&(s&&t===n||i&&e.value.trim()===a)||(e.value=a)}},gi={deep:!0,created(e,{value:t,modifiers:{number:n}},s){e._modelValue=t,Wt(e,"change",()=>{const i=Array.prototype.filter.call(e.options,a=>a.selected).map(a=>n?Nn(os(a)):os(a)),o=e.multiple,r=o?Gt(e._modelValue)?new Set(i):i:i[0],l=e._pendingValue=[o,o?le(r)?i.slice():i:r];try{e[Yt](r)}finally{Fe(()=>{e._pendingValue===l&&(e._pendingValue=void 0)})}}),e[Yt]=is(s)},mounted(e,{value:t,modifiers:{number:n}}){so(e,t,n)},beforeUpdate(e,{value:t},n){e._modelValue=t,e[Yt]=is(n)},updated(e,{value:t,modifiers:{number:n}}){const s=e._pendingValue;e._pendingValue=void 0,(!s||s[0]!==e.multiple||!za(t,s[1],s[0]))&&so(e,t,n)}};function za(e,t,n){if(!n||le(e))return Kt(e,t);if(Gt(e)){if(e.size!==t.length)return!1;for(const s of t)if(!e.has(s))return!1;return!0}return!1}function so(e,t,n=!1){const s=e.multiple,i=le(t);if(!(s&&!i&&!Gt(t))){for(let o=0,r=e.options.length;o<r;o++){const l=e.options[o],a=os(l);if(s)if(i){const c=typeof a;c==="string"||c==="number"?l.selected=t.some(d=>String(d)===String(a)):l.selected=qr(t,a)>-1}else l.selected=t.has(a)||n&&typeof a=="string"&&t.has(Nn(a));else if(Kt(os(l),t)){e.selectedIndex!==o&&(e.selectedIndex=o);return}}!s&&e.selectedIndex!==-1&&(e.selectedIndex=-1)}}function os(e){return"_value"in e?e._value:e.value}const Ga=["ctrl","shift","alt","meta"],Qa={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>Ga.some(n=>e[`${n}Key`]&&!t.includes(n))},lt=(e,t)=>{if(!e)return e;const n=e._withMods||(e._withMods={}),s=t.join(".");return n[s]||(n[s]=((i,...o)=>{for(let r=0;r<t.length;r++){const l=Qa[t[r]];if(l&&l(i,t))return}return e(i,...o)}))},eu={esc:"escape",space:" ",up:"arrow-up",left:"arrow-left",right:"arrow-right",down:"arrow-down",delete:"backspace"},tu=(e,t)=>{const n=e._withKeys||(e._withKeys={}),s=t.join(".");return n[s]||(n[s]=(i=>{if(!("key"in i))return;const o=Dt(i.key);if(t.some(r=>r===o||eu[r]===o))return e(i)}))},nu=Ke({patchProp:Ua},Va);let io;function su(){return io||(io=ua(nu))}const iu=((...e)=>{const t=su().createApp(...e),{mount:n}=t;return t.mount=s=>{const i=ru(s);if(!i)return;const o=t._component;!fe(o)&&!o.render&&!o.template&&(o.template=i.innerHTML),i.nodeType===1&&(i.textContent="");const r=n(i,!1,ou(i));return i instanceof Element&&(i.removeAttribute("v-cloak"),i.setAttribute("data-v-app","")),r},t});function ou(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function ru(e){return Ie(e)?document.querySelector(e):e}const xr={source:{port:{inX:.36,outX:.65,beamY:.255,outY:.255},bounds:[420,480,43,34,366,444],alignBeam:!0},foil:{port:{inX:.31,outX:.72,beamY:.48,outY:.48},bounds:[442,480,28,18,409,463],alignBeam:!0},silicon:{port:{inX:.085,outX:.945,beamY:.42,outY:.325},bounds:[496,430,22,55,469,388],alignBeam:!0},"beta-probe":{port:{inX:.06,outX:.97,beamY:.45,outY:.35},bounds:[510,450,16,63,495,415],alignBeam:!0},mca:{port:{inX:.025,outX:.95,beamY:.6,outY:.52},bounds:[560,416,7,56,533,361]},counter:{port:{inX:.05,outX:.94,beamY:.53,outY:.53},bounds:[426,480,12,47,403,428]},"counter-dual":{port:{inX:12/426,outX:399/426,beamY:.53,outY:.53},bounds:[426,480,11,46,399,426]}};function wr(e){return typeof e=="string"&&Object.hasOwn(xr,e)}function kr(e){return{...xr[e],illustration:e}}const lu=["data-node","data-illustration","data-asset","data-in-x","data-out-x","data-beam-y","data-out-y","data-bounds","data-align-beam","src"],au=["data-node"],Os=new WeakMap;function uu(e,t){let n=Os.get(e);if(!n){let s=0;const i=()=>{s||(s=requestAnimationFrame(()=>{s=0,cu(e)}))},o=new ResizeObserver(i);o.observe(e),n={observer:o,schedule:i,cancel:()=>cancelAnimationFrame(s),users:0},Os.set(e,n)}return n.users++,n.observer.observe(t),n.schedule(),{schedule:n.schedule,release:()=>{n.observer.unobserve(t),--n.users===0&&(n.observer.disconnect(),n.cancel(),Os.delete(e))}}}function cu(e){const n=Array.from(e.querySelectorAll(".rig-cell img")).map(a=>{const c=a.parentElement,[d,p,v,M,w,b]=a.dataset.bounds.split(",").map(Number),R=c.clientWidth,k=c.clientHeight,$=a.dataset.alignBeam==="true",q=Math.min(R*.9/(w-v),k*.82/(b-M));return{image:a,cellWidth:R,cellHeight:k,width:d,height:p,left:v,top:M,right:w,foot:b,scale:q,physical:$,beam:b-p*Number(a.dataset.beamY)}}),s=n.filter(a=>a.physical),i=s.length?Math.min(...s.map(a=>a.beam*a.scale)):0,o=Array.from(e.querySelectorAll(".rig-symbol")).map(a=>({symbol:a,height:a.parentElement.clientHeight}));for(const a of n){const c=a.physical?i/a.beam:a.scale,d=a.cellHeight*.9-a.foot*c;Object.assign(a.image.style,{width:`${a.width*c}px`,height:`${a.height*c}px`,left:`${(a.cellWidth-(a.right+a.left)*c)/2}px`,top:`${d}px`})}for(const{symbol:a,height:c}of o)a.style.top=`${s.length?c*.9-i:c*.5}px`;const r=e.querySelector("canvas.wiring");r&&r.dispatchEvent(new Event("rig-layout"));const l=e.querySelector("canvas.rig-lines");l&&l.dispatchEvent(new Event("rig-layout"))}const Mr=We({__name:"ApparatusFigure",props:{parts:{},edges:{},labels:{}},setup(e){const t=e,n=ee(()=>t.parts.map(l=>({part:l,image:wr(l.illustration)?kr(l.illustration):void 0}))),s=z(),i=z();let o;function r(){o?.schedule()}return Vt(()=>{const l=s.value.closest(".apparatus")??s.value;o=uu(l,s.value),i.value&&t.edges&&Ps(i.value,t.edges)}),ft(()=>o?.release()),Pe(n,r,{flush:"post"}),Pe(()=>t.edges,l=>{i.value&&l&&Ps(i.value,l)},{flush:"post"}),(l,a)=>(m(),_("div",{ref_key:"figure",ref:s,class:"rig-figure","aria-hidden":"true",onLoadCapture:r},[e.edges?.length?(m(),_("canvas",{key:0,ref_key:"wiring",ref:i,class:"rig-lines"},null,512)):J("",!0),(m(!0),_(ne,null,he(n.value,({part:c,image:d})=>(m(),_("div",{key:c.id,class:"rig-cell"},[d?(m(),_("img",{key:0,"data-node":c.id,"data-illustration":d.illustration,"data-asset":d.illustration,"data-in-x":d.port.inX,"data-out-x":d.port.outX,"data-beam-y":d.port.beamY,"data-out-y":d.port.outY,"data-bounds":d.bounds.join(","),"data-align-beam":d.alignBeam,src:"/rig-"+d.illustration+".webp",alt:"",draggable:"false"},null,8,lu)):(m(),_("div",{key:1,class:"rig-symbol","data-node":c.id},V(e.labels?.get(c.id)??c.label),9,au))]))),128))],544))}}),du=`# α 粒子在铝箔中的能量损失

## 实验简介与目的

高能 α 粒子穿过薄铝箔时，通过与原子电子碰撞不断损失能量，穿透后能量明显下降，超过射程则被完全阻止。本实验用硅探测器与多道谱仪测量三峰 α 参考源加箔前后的能谱，观察同一谱线的峰位移动与阻止边界。

通过选定孤立峰、建立两点能量刻度并测量不同厚度铝箔下的峰移，理解带电重粒子阻止本领的非线性特征，学习结合面密度与 NIST ASTAR 射程数据检验实验结果。

## 认识装置

在实验目录进入 α 能量损失实验，先查看“实验装置”。粒子路径为 **α 参考源 → 箔架 → 硅探测器**，硅探测器的幅度脉冲经信号电缆送往 **多道谱仪**。新实验默认为空源座、空箔架，源与铝箔分别装入。

| 器材 | 作用与本课可观察量 |
|---|---|
| 源座与参考源 | 固定放射源位置。装入三峰参考源后可观测三条 α 谱线；空源座用于确认无源信号工况。 |
| 箔架与铝箔 | 将铝箔固定在源与探测器之间。空箔架用于采参考谱，逐次增加铝箔后观察同一谱线的峰移与阻停。 |
| 硅探测器 | 将 α 粒子在灵敏区沉积的能量转为幅度与能量成正比的电脉冲；输出开关控制送往谱仪的信号。 |
| 多道谱仪 | 按脉冲幅度将计数分入 1024 个道（道号 0–1023）形成道谱，支持 ROI 选峰与两点能量刻度。 |

本课提供 1 µm/片或 2 µm/片的纯铝箔（Al），可装 0–40 片。总厚度为单片厚度乘片数，操作面板同步显示总厚度与面密度（mg/cm²）。

**真实实验与仿真对照**：5.5 MeV 的 α 粒子在常压空气中的射程仅约 4 cm，因此真实的 α 能损测量必须在**真空靶室**中进行；本仿真采用固定几何并忽略空气路径损失。此外，真实加箔后谱峰会因能损涨落与箔厚不均而明显展宽，本仿真为突出平均能损规律固定了谱峰宽度，并将三核素参考源简化为三条单色主线。

装置动画仅用于直观辨认器材状态，散开的源束与画面中的背景示意点不代表真实粒子轨迹、散射角或计数，判断峰位与计数必须以多道谱仪为准。硅探测器输出与多道谱仪采集门分别控制：输出关闭而谱仪开门时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；本课未模拟环境本底，空源长测也没有新增计数，这是课程近似，不能据此认为真实探测器本底恒零。

## 原理与测量量

重带电粒子穿过物质时主要通过与靶原子电子的非弹性碰撞损失能量。以 \`ℓ\` 表示在均匀铝箔中穿过的几何路径长度，\`ρ\` 表示铝的密度，\`x = ρℓ\` 为沿该路径穿过的质量厚度（面密度）。按长度和按质量厚度描述平均能损时，分别使用两种阻止本领：

\`\`\`text
S_ℓ(E) = −dE/dℓ                 （线性阻止本领，MeV/cm）
S_m(E) = −dE/dx = S_ℓ(E)/ρ       （质量阻止本领，MeV·cm²/g）
\`\`\`

在本实验的 MeV 能区（Bragg 曲线上升段），α 粒子的动能越低，线性阻止本领 \`S_ℓ(E)\` 越大。这一非线性特征有两个可观测结果：箔越厚，粒子在继续减速时单位厚度的能损越大；在同一片铝箔中，低能谱线比高能谱线损失更多能量，三条谱线的间距因此随箔厚增加而拉大，直至其中一条谱线被阻停。

在连续减速近似（CSDA）下，将质量阻止本领的倒数对能量积分，得到**质量射程** \`R_m\`。粒子从入射能量 \`E_without_foil\` 减速至出射能量 \`E_with_foil\` 所穿过的面密度，等于这两个能量对应的质量射程之差：

\`\`\`text
R_m(E) = ∫₀ᴱ dE'/S_m(E')                        （g/cm²）
x = R_m(E_without_foil) − R_m(E_with_foil)       （g/cm²）
\`\`\`

若改用线性阻止本领积分，得到的是以 cm 为单位的几何射程，须乘密度才能与 ASTAR 的质量射程比较。

当铝箔面密度大于或等于某谱线对应的总射程时，该谱线对应的 α 粒子在箔内完全阻停、无法到达探测器，谱区计数为零。此时峰位无定义，**不能将消失的峰记为 0 MeV**。

本实验直接测得的是各道整数计数与实际曝光。在谱图中选定只覆盖一条孤立峰的兴趣区（ROI），以区内各道计数为权重计算道重心 \`c = Σ(道号 × 计数) / Σ计数\`；利用参考谱建立线性能量刻度后，即可由峰心换算能量并求出能损 \`ΔE\`。相同曝光下，峰区总计数反映强度，峰心位置反映能量，二者不可混淆；曝光不同时比较强度须先除以实际曝光换算为计数率。

## 测量与刻度

1. **采集无箔参考谱**：装入三峰参考源，铝箔设为 0 片，开启硅探测器输出，在多道谱仪采集无箔参考谱。三条参考主线依次来自 Pu-239（5.155 MeV）、Am-241（5.486 MeV）与 Cm-244（5.805 MeV）。[α 能谱参考源表](https://www.ezag.com/products/isotope-products/isotrak-calibration-sources/reference-sources/alpha-spectroscopy-sources/)
2. **建立两点线性刻度并独立检验**：在右栏“谱分析”分别为低能峰（5.155 MeV）与高能峰（5.805 MeV）选定孤立 ROI，点击“计算 ROI 重心”得到实测峰心 \`c1\`、\`c2\`，填入两点能量刻度并应用。随后选取中间峰 ROI 重新计算重心，检验换算能量是否接近 5.486 MeV。保存本次刻度与无箔参考谱。
3. **逐厚加箔跟踪能损**：保持已建立的刻度不变，沿厚度递增顺序加入铝箔并采集新谱，叠加无箔参考谱对照观察峰位左移与峰距拉大，随峰移动调整 ROI 并记录结果。

\`\`\`text
b = (E2 − E1) / (c2 − c1)               # MeV/道
E(c) = E1 + b * (c − c1)
ΔE = b * (c_without_foil − c_with_foil) # MeV
\`\`\`

谱图覆盖 0–1023 全道范围，导出包含全部道及零计数道。建立适用刻度后，谱图和 ROI 重心可用 MeV 表示。低于参考峰的峰位仍可在全道范围内线性换算，误差需要结合外推距离讨论。没有适用刻度时，可记录原始道重心。请单独保存原谱，便于重开后复算。通用操作见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页选择三峰参考源、铝箔 1 µm/片、0 片，开启硅探测器输出。进入“多道谱仪”，设为定时采集 60 s，开始测量。完成后主动**保存**无箔参考谱。
2. 分别圈选低能峰与高能峰的 ROI（起止道均包含在区内，勿用 ROI 中点代替峰心），计算重心并建立两点刻度；再选中间峰检验换算能量是否接近 5.486 MeV，将中间峰作为主要跟踪谱线，保存刻度与无箔谱。
3. 清空当前读数，在装置页选择 1 µm/片，依次测量 **5、10、15、20、25 µm**（可选加测 **30 µm**），每点定时采集 60 s。每个厚度测完后先保存、再清空，然后更换箔厚，避免多工况混叠。
4. 在 5–20 µm 区间，重点观察三条谱线的峰位如何加速左移、峰间距如何拉大；到 **25 µm** 时，仔细检查 5.155 MeV 与 5.486 MeV 两条谱线是否已完全阻停、而 5.805 MeV 谱线是否仍在低道区透射出峰；若加测 **30 µm**，核对全谱是否已无透射计数。
5. 从“实验记录”导出各测点道谱（CSV/JSON）与能量刻度，或通过“下载整场实验”带走 \`.nuclemu\` 文件。重开实验后应以已保存谱的截止曝光与数据填表。

加箔后峰位低于 5.155–5.805 MeV 标定区间时，能量换算依赖谱仪线性响应的外推假设；不同次采集存在泊松统计涨落，不要求复现同一组随机整数。

## 原始记录表

日期：________　记录人：________　设备：________　源座：________

参考谱名称：________　刻度名称：________　刻度系数及单位：________

### 参考峰与刻度

| 谱线 | 参考能量 / MeV | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV |
|---|---:|---:|---|---:|---:|---:|
| 低能峰（Pu-239） | 5.155 | | | | | |
| 中间峰（Am-241，独立检验） | 5.486 | | | | | |
| 高能峰（Cm-244） | 5.805 | | | | | |

### 同一谱线的能量损失

跟踪谱线：________　无箔峰心：________　所用刻度：________

| 测点记录名 | 单片厚度 / µm | 片数 | 总厚度 / µm | 面密度 / mg·cm⁻² | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 能量 / MeV | 能损 / MeV |
|---|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|
| 无箔 | 1 | 0 | 0 | 0 | | | | | | 0 |
| 样品 1 | 1 | 5 | 5 | | | | | | | |
| 样品 2 | 1 | 10 | 10 | | | | | | | |
| 样品 3 | 1 | 15 | 15 | | | | | | | |
| 样品 4 | 1 | 20 | 20 | | | | | | | |
| 样品 5 | 1 | 25 | 25 | | | | | | | |
| 样品 6（可选） | 1 | 30 | 30 | | | | | | | |

填表时须使用各已保存谱的截止曝光，不能混填后续曝光。峰区无计数时记录零计数并将峰心与能量留空；未采集或未保存的测点标“缺测量依据”，不能补零。

## 数据处理与讨论

1. 给出两点刻度方程与中间峰检验偏差，讨论 ROI 宽度选择对峰心的影响。
2. 绘制所跟踪谱线的残余能量 \`E\` 和能损 \`ΔE\` 随面密度变化的曲线，结合线性阻止本领 \`S_ℓ(E)\` 的能量依赖性解释曲线弯曲及三峰间距拉大的原因。
3. 结合 25 µm（及 30 µm）的测量结果，比较三条谱线的射程差异，说明为何不能把阻停谱线记作 0 MeV。
4. 用 NIST ASTAR 射程差估算各厚度对应的面密度，与几何面密度比较并分析误差来源。
5. 讨论计数统计与窄区间两点刻度向低能端外推带来的误差；说明为何同一轮中不同截止时间的累计快照不能当作独立重复测量。

## 用射程数据解释峰移

在 NIST ASTAR 数据库中选择铝（Aluminum，材料号 013），查取连续减速近似（CSDA）质量射程 \`R_m\`（单位为 g/cm²）。利用无箔与加箔后的实测峰能量，计算穿过的面密度估计值 \`x = R_m(E_without_foil) − R_m(E_with_foil)\`。与几何面密度对照时注意单位换算（\`1 g/cm² = 1000 mg/cm²\`）：取铝密度 2.70 g/cm³，几何面密度为 \`0.270 × 总厚度(µm) mg/cm²\`，除以 1000 即为 \`g/cm²\`。[NIST ASTAR](https://physics.nist.gov/PhysRefData/Star/Text/ASTAR-t.html) · [NIST 列定义](https://physics.nist.gov/PhysRefData/Star/Text/programs.html) · [铝材料数据](https://physics.nist.gov/cgi-bin/Star/compos.pl?ap-text013)

本仿真描述纯铝箔中垂直入射 α 粒子的平均能损，采用固定几何、固定峰宽与确定性射程阻停截断，适合研究平均能损、非线性阻止与射程概念，不模拟真实粒子在射程末端的透射涨落。
`,fu=`# β 射线吸收

## 实验简介与目的

β 粒子具有从零到最大能量连续分布的能谱，穿过铝箔时既损失能量又发生大角度多次散射，使透射计数率随面密度增加而逐渐衰减。本实验在固定几何下测量环境本底与不同厚度铝箔后的 β 透射计数，通过半对数图分析吸收规律。

通过计数器 A、B 双通道并行重复采样，学习记录整数计数与实际曝光、按曝光归一后扣除本底并估算统计不确定度，辨识薄箔快衰段与厚箔缓变尾的差异。

## 原理与测量量

与单能 α 粒子具有明确射程不同，β 衰变是三体过程（母核 → 子核 + 电子 + 反中微子），发射电子的动能连续分布在 \`0\` 到最大能量 \`E_max\` 之间；同时电子质量很轻，在铝箔中容易发生大角度多次散射，路径曲折。连续能谱与多次散射共同作用，使 β 射线的透射计数率在较宽的厚度区间内经验上近似服从指数衰减，而不是像 α 粒子那样在固定厚度处陡然截止。

在较厚铝箔处，实测吸收曲线往往偏离单一指数规律，真实物理原因包括：放射源含有多组不同最大能量 \`E_max\` 的 β 成分，或伴生穿透力更强的 γ 射线与次级韧致辐射，以及纯 β 粒子接近最大射程时的截断效应。因此，不能将任意厚度区间的有效衰减常数或半值面密度当作普适定律，也不能将其直接等同于电子最大射程。[CAEN β 透射教学实验](https://edu.caen.it/experiments/nuclear-physics/beta-radiation-transmission-through-matter/)

比较不同测时的结果时，必须先将整数计数除以**实际曝光**（即有效测量时间，单位 s）得到计数率（单位 s⁻¹）。空源座时的环境本底也随曝光累计，样品与本底须各自归一后再相减得到净计数率。

## 器材与接线

粒子路径为 **β 源 → 箔架 → 探测器**，探测器输出经电缆接入**一台计数器**。为便于课堂直接对比统计涨落，本仿真在计数器内提供了 **A、B 双通道并行独立重复采样**的教学机制：两通道处于相同装置工况、按同一平均响应各自独立泊松抽样（相当于在相同条件下平行做两次重复观测），并可分别设定单次曝光窗长。整机共用一组“开始测量／继续测量”和“暂停测量”控制，保存、清空与载入均一次处理整台计数器。

| 器材 | 作用与本课可观察量 |
|---|---|
| 源座与 β 源 | 固定放射源位置。装源测透射样品，取下源并保持探测输出开启可测环境本底。 |
| 箔架与铝箔 | 将铝箔固定在源与探测器之间。改变规格与片数，在相同几何下比较透射计数率。 |
| 探测器 | 将接收到的有效辐射转换为计数脉冲；输出开关控制送入计数器的信号。 |
| 计数器 | 在采集门开启期间累计输入脉冲，A、B 两通道分别给出逐窗实际曝光与整数计数。 |

新实验默认空源座、空箔架。铝箔提供 50 µm/片或 100 µm/片两种规格（默认 100 µm/片），可装 0–24 片；总厚度等于单片厚度乘片数，50 µm 两片与 100 µm 一片具有相同的总厚度与面密度。本课主要校核区间为 0–0.4 g/cm²，超过该范围的设置属于教学外推，不能用于判断真实材料的最大射程。

装置动画仅用于辨认当前器材状态，散开的源束与画面中的背景示意点不代表真实粒子轨迹或本底脉冲；环境本底必须通过空源、探测输出开启的实际计数测得。

| 工况状态 | 读数含义 |
|---|---|
| 空源，探测输出开，计数窗开门 | 测得环境本底。 |
| 有源，空箔架，探测输出开，计数窗开门 | 无附加箔参考总计数，同时包含环境本底。 |
| 探测输出关，计数窗开门 | 实际曝光继续累计，但输入脉冲为零；不能代替本底测量。 |
| 整机暂停 | A、B 两通道同时停止累计，保留各自已有读数与实际曝光。 |

## 认识双通道逐窗读数

1. 在装置页开启探测输出，打开“计数器”。将左侧 A 通道单次曝光设为 1 s、右侧 B 通道设为 5 s，点击“开始测量”同时启动两通道。各列单次曝光决定该通道逐行出数的间隔，右栏定时目标则限制本轮总累计曝光。
2. 观察 A 通道每秒新增一行，B 通道每 5 s 新增一行；上方大读数显示最近一个完整曝光窗的计数，下方列表记录各窗窗号、实际曝光与整数计数。
3. 中途点击“暂停测量”，不足整窗的末窗会按实际曝光记录；再点“继续测量”则沿当前曝光接续。保存记录后，比较同一工况下 A 五个 1 s 窗之和与 B 一个 5 s 窗的差异，体会独立泊松采样的统计涨落。

| 已保存记录 | 通道 A/B | 窗号 | 设定窗长 / s | 实际曝光 / s | 整数计数 | 源状态与箔片说明 |
|---|---|---|---:|---:|---:|---|
| | | | | | | |
| | | | | | | |

采集中换源或换箔会使跨越变更时刻的窗混合前后工况；测吸收曲线时各测点应保持工况不变，每点先保存、再清空后更换箔厚。

## 取得吸收曲线

1. **测独立本底**：保持空源座、开启探测输出，在计数器设为定时 30 s 开始测量。到限后主动**保存**（一次保留 A、B 两通道读数），记下记录名与实际曝光。后续处理吸收曲线可固定选用 A 通道数据。
2. **测无箔参考**：清空整台计数器，装入 β 源，选 100 µm/片、0 片，设为定时 5 s 开始测量并保存。
3. **逐厚测样品**：依次测量 **1、2、4、8、12、14 片**（100 µm/片，对应面密度 0.027–0.378 g/cm²），每点定时 5 s 即可获得较高计数，保证较小的统计涨落。每点完成后先保存、再清空整机后切换厚度。
4. **导出与本地处理**：在“实验记录”导出本底与各测点的 CSV 或 JSON，或通过“下载整场实验”保存 \`.nuclemu\` 文件。用导出的原始整数计数与实际曝光计算净计数率与不确定度。面密度取自箔片工况，绘图时由该工况计算横坐标。

同一测点、同一通道内，互不重叠且工况一致的多个窗可将总计数与总曝光分别相加合并；同一轮内不同截止时刻的累计快照共享早期计数，不能重复相加。保存截止点、清空确认、历史记录载入等通用操作详见[图形实验台](gui.md)。

## 原始记录与处理

日期：________　记录人：________　计数器：________

| 已保存记录 | 通道 A/B | 源座 | 单片 / µm | 片数 | 总厚度 / µm | 面密度 / g·cm⁻² | 所含窗号 |
|---|---|---|---:|---:|---:|---:|---|
| 本底： | | 空 | — | — | — | — | |
| 无箔： | | 有源 | 100 | 0 | 0 | 0 | |
| 样品 1： | | 有源 | 100 | 1 | | | |
| 样品 2： | | 有源 | 100 | 2 | | | |
| 样品 3： | | 有源 | 100 | 4 | | | |
| 样品 4： | | 有源 | 100 | 8 | | | |
| 样品 5： | | 有源 | 100 | 12 | | | |
| 样品 6： | | 有源 | 100 | 14 | | | |

铝密度取 2.70 g/cm³，面密度 \`m = 2.70 × 单片厚度(µm) × 片数 × 10⁻⁴ g/cm²\`；若面板显示 \`mg/cm²\`，除以 1000 换算为 \`g/cm²\`。

记样品计数与实际曝光为 \`Ns, ts\`，独立本底为 \`Nb, tb\`，按独立泊松统计传播：

\`\`\`text
总计数率 = Ns / ts
净计数率 r_net = Ns / ts − Nb / tb
u(r_net) ≈ sqrt(Ns / ts² + Nb / tb²)
\`\`\`

一般测量中，若遇到极低计数工况，负净率应保留原值、不得人为截断或丢弃，且“净率 ± u”不再构成精确置信区间。

| 测点 | 整数计数 \`N\` | 实际曝光 \`t\` / s | 总计数率 / s⁻¹ | 本底记录 | 净计数率 \`r_net\` / s⁻¹ | \`u(r_net)\` / s⁻¹ |
|---|---:|---:|---:|---|---:|---:|
| 本底 | | | | 本身为参考 | — | — |
| 无箔 | | | | | | |
| 样品 1 | | | | | | |
| 样品 2 | | | | | | |
| 样品 3 | | | | | | |
| 样品 4 | | | | | | |
| 样品 5 | | | | | | |
| 样品 6 | | | | | | |

对照练习：保持同一样品原始数据不变，在本地分别用两份独立本底（例如 A、B 通道各自的本底，或两次独立测得的本底）计算净率与 \`u\`，比较两者差异。

## 结果讨论与思考题

1. **绘制半对数吸收曲线**：以面密度 \`m\`（g/cm²）为横轴，分别绘制 \`r_net\`（带误差棒 \`± u\`）以及**半对数图**（\`ln r_net\` 或 \`log₁₀ r_net\` 对 \`m\`）。在半对数图上，单一指数衰减对应一条直线；据此直接检验单一指数是否覆盖 0–0.4 g/cm² 全区间，并辨认薄箔快衰段与厚箔缓变尾。
2. 结合半对数图估算本装置的有效半值面密度，说明为何不同厚度区间不能强行拟合成同一衰减常数，并讨论厚箔缓变尾在真实实验中的可能物理来源。
3. 为什么空源环境本底不能用“关闭探测输出”的测量代替？
4. 若样品与本底的曝光时间不同，直接用整数计数相减会带来什么错误？
5. 为什么同一通道同轮不同截止时刻的累计快照不能当作独立重复测量？多个样品共用同一份本底时，各净计数率之间为何存在相关性？
`,mu="# 放射性计数统计\n\n## 实验简介与目的\n\n本实验在固定装置中重复测量放射性计数，观察相同工况下逐窗读数的统计涨落。你将在空源低计数区与有源高计数区分别绘制计数频数分布，通过样本均值、方差及方差与均值之比检验泊松统计规律，并改变曝光窗长，比较单窗相对涨落与平均计数率估计精度的变化。\n\n## 原理与测量量\n\n每个曝光窗记录整数计数 `N` 与实际曝光 `T`（即该窗的有效测量时间，单位 s）。单窗计数率为 `N/T`，单位为 `s⁻¹`。\n\n放射性衰变是随机的独立事件。若源中含有 `N₀` 个同类放射性核，单个核在测量时间 `T` 内衰变并被探测到的概率为 `p`，则窗内总计数严格服从二项分布 `B(N₀, p)`，期望为 `λ = N₀p`。当满足以下三个物理条件时，二项分布趋近于泊松分布 `P(N; λ) = λᴺ e⁻λ / N!`：\n\n1. 源内放射性核总数极大（`N₀ ≫ 1`）；\n2. 测量时间远小于核素半衰期（`T ≪ T₁/₂`），使单核衰变概率 `p ≪ 1` 且平均计数率 `R` 在测量期间保持恒定；\n3. 测量期间装置几何与探测条件保持稳定，各次探测事件彼此独立。\n\n泊松分布的期望与方差相等，均为 `λ = RT`，标准差为 `σ = √λ`。延长曝光窗长 `T` 会使单窗绝对计数涨落 `√(RT)` 增大，但相对涨落 `σ/λ = 1/√(RT)` 随之减小。参见 [NIST 泊松分布说明](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm)。\n\n随着期望计数 `λ` 增大，泊松分布的形态会从明显右偏逐渐过渡到对称的高斯分布：\n\n- **低计数区（`λ ≈ 1–5`）**：分布明显右偏，零计数概率 `P(0) = e⁻λ` 不可忽略；\n- **高计数区（`λ ≳ 20–100`）**：分布趋近于均值为 `λ`、方差为 `λ` 的对称高斯分布 `N(λ, λ)`。\n\n真实实验中，若测量条件不稳定（如仪器漂移、干扰或源明显衰变）或高计数率下脉冲互相干扰，实测计数的方差会明显偏离均值；本仿真采用条件稳定的理想模型，重点研究统计涨落本身。\n\n有限样本的均值 `N̄` 和样本方差 `s²` 都是估计值，通常不会恰好相等。零计数完整窗同样包含有效曝光，应正常保留；比较同一条件下的全体完整窗时，不能只挑选接近平均值的读数。\n\n两个独立泊松过程之和（本课中有源信号与环境本底之和）仍服从泊松分布，其期望等于两者期望之和；但扣除独立本底后得到的净计数率是两个随机量之差，不再服从泊松分布，估算其不确定度时须同时计入样品与本底的方差。此外，在固定工况下，当总测量时间相同时，平均计数率的统计精度取决于总曝光而非单窗长短；改变单窗窗长改变的是**单窗**读数的相对涨落。\n\n## 器材与接线\n\n辐射路径为 **源座 → 探测器**，信号电缆将探测器输出送到**一台双窗计数器**。源座与探测器的相对几何及探测效率固定；探测器输出开关与计数器采集门分别控制。\n\n计数器左侧为窗 A，右侧为窗 B。本仿真通过 A、B 两窗提供同一工况下的双通道并行独立重复采样教学机制：两路按相同平均计数率各自独立抽样，可分别设定单次曝光窗长，便于在一次采集中同时获取两种窗长的对照样本。整机共用“开始测量／继续测量”“暂停测量”、保存、清空和载入操作。\n\n| 器材 | 作用与本课可观察量 |\n|---|---|\n| 源座与参考源 | 源座固定参考源与探测器的相对位置。空源座用于测环境本底；放入参考源后读数同时包含源信号与环境本底。 |\n| 探测器 | 固定几何与探测效率的脉冲辐射探测器，将探测到的辐射转换为计数信号；输出开关控制送往计数器的信号。 |\n| 计数器（A/B 双窗） | 在采集门开启期间按实际曝光累计整数计数。A、B 两窗分别设置窗长，逐行记录窗号、实际曝光与整数计数。 |\n\n装置动画仅用于提示当前器材状态，画面中散开的源束与空气中的背景点均为视觉示意，与实际计数完全无关。本底与源计数均以计数器读数为准，不能通过观察动画点数估计计数。\n\n| 状态 | 如何解释读数 |\n|---|---|\n| 空源，探测器输出开，采集门开 | 测得环境本底；低计数率下常见零计数完整窗，应正常保留。 |\n| 参考源，探测器输出开，采集门开 | 测得参考源信号与本底之和，逐窗计数仍服从泊松分布。 |\n| 探测器输出关，采集门开 | 实际曝光继续累计，但无探测输入（新增计数为零）；不能代替本底测量。 |\n| 整机暂停 | 两窗同时停止累计，已有计数与实际曝光保留；继续时先补完原窗。 |\n\n## 测量步骤\n\n1. **空源本底与低计数区测量**：在装置页保持空源座，开启探测器输出。打开计数器，设窗 A 为 `1 s`、窗 B 为 `5 s`，用普通采集连续测量约 `60–100 s`（例如 `60 s` 可得 A 窗 60 个、B 窗 12 个完整窗；时间允许可适当延长）。暂停后保存整机记录并命名。该轮既用于估计环境本底率，也提供低计数区样本：空源 `1 s` 窗主要用来观察右偏泊松分布与零计数现象，`5 s` 窗在这组测量时长内未出现零计数属于正常现象。\n2. **有源高计数区双窗测量**：清空仪器后放入参考源，保持探测器输出开启。设窗 A 为 `1 s`、窗 B 为 `5 s`，在固定工况下连续采集（建议至少取得 30–60 个 B 窗完整窗，对应约 `150–300 s` 模拟曝光，A 窗同步获得 150–300 个完整窗）。暂停后检查逐窗表，保存并命名整机记录。\n3. **核对部分窗与快照**：暂停或保存时末尾可能出现不足设定窗长的部分窗，其实际曝光与计数仍有测量意义，但不能直接混入等长完整窗分组。若继续采集后再次保存，前后两个快照包含重叠累计窗，分析时以选定快照为准，不要重复累加同一窗。\n4. **导出与筛选样本**：在“实验记录”勾选并导出所选记录（CSV 或 JSON），核对 A/B、窗号、以 s 记录的实际曝光及每窗整数计数。保留原文件，另建表格作图与计算。若运行中更改过源状态或窗长，先根据导出文件中的工况与实际曝光辨认固定工况的完整窗，再纳入统计样本。\n\n采集中更改某侧窗长时，该侧当前窗仍按原定长度完成，下一窗才采用新设置。手动暂停保留已取得的计数和曝光，继续时补完原窗。为获得清晰的等长样本，建议每完成一组条件先保存、清空，再开始下一组采集。\n\n## 原始记录与处理\n\n每行填写一个窗，按实际导出结果增行，不能把未测或未保存的值填为零。固定工况的等长分析按 A、B 分组，只纳入实际曝光相同的完整窗；部分窗和跨工况窗另记并注明未纳入原因。\n\n| 记录名称 | 源座状态 | 窗 A/B | 窗号 | 设定窗长 / s | 实际曝光 / s | 整数计数 / 次 | 完整窗及工况备注 |\n| --- | --- | --- | ---: | ---: | ---: | ---: | --- |\n| | | | | | | | |\n| | | | | | | | |\n| | | | | | | | |\n\n1. **样本均值、方差与比值检验**：对每组至少两个等长完整窗（窗数 `m`），由整数计数 `Nᵢ` 计算样本均值 `N̄ = ΣNᵢ / m` 与样本方差 `s² = Σ(Nᵢ − N̄)² / (m − 1)`，再计算**方差与均值之比 `s² / N̄`**。泊松分布下 `s² / N̄` 应在 `1` 附近涨落，正常波动幅度约为 `√(2/(m − 1))`。\n2. **低计数区逐整数作图**：对空源 `1 s`（及 `5 s`）等低计数样本，以**单个整数计数**为横轴、出现窗数为纵轴绘制频数柱状图，叠加理论预期频数 `m · P(N; N̄)`。重点用空源 `1 s` 窗对比实测零计数占比与理论值 `e⁻ᴺ̄`，观察低计数区的右偏特征；`5 s` 窗在较短总时长内没有测出零计数同样正常。\n3. **高计数区等宽分箱作图**：有源 B 窗 `5 s` 等高计数组，每组按箱宽 `5` 或 `10` 绘制频数直方图，纵轴为「出现窗数」。泊松理论柱高为 `m × 箱内各整数的理论概率之和`；用高斯近似时，先求正态分布 `N(N̄, N̄)` 在同一箱内的概率，再乘以 `m`，画成阶梯线或在箱中心标出理论窗数。对包含整数 `a` 到 `b − 1` 的箱，正态近似取 `a − 0.5` 到 `b − 0.5` 的面积（连续性修正）。若另画平滑曲线，在等宽且箱宽相对标准差较小时，可用 `m × 箱宽 × 高斯概率密度` 近似；不能直接叠加原始概率密度。所有图均须标注源状态、实际窗长与样本数 `m`。\n4. **单窗相对涨落与平均率精度**：比较有源 `1 s` 与 `5 s` 两组窗。用 `N̄/T` 估计平均计数率（单位 `s⁻¹`），用 `s/T` 估计单窗计数率标准差；均值大于零时，用 `s/N̄` 比较单窗相对涨落，并与理论值 `1/√N̄` 对照，检验 `5 s` 与 `1 s` 单窗相对涨落之比是否接近 `1/√5 ≈ 0.447`。若报告整组平均计数率的标准误，在组内独立等长条件下用 `s/(T√m)`，并与单窗标准差分开标注。\n5. **本底扣除与净计数率**：用空源样本估计本底率 `R_b = N_b / T_b`。从有源总率 `R_s = N_s / T_s` 减去独立测得的本底率得参考源净率 `R_net = R_s − R_b`，其标准不确定度近似为 `u(R_net) ≈ √(N_s/T_s² + N_b/T_b²)`。分析逐窗计数的泊松性质时，一律使用未扣本底的原始整数计数。\n\n## 结果讨论与思考题\n\n1. 空源低计数窗与有源高计数窗的频数分布形态有何明显差异？均值较大的 B 窗为什么需要采用等宽分箱绘制直方图？\n2. 各组样本的均值 `N̄`、方差 `s²` 以及比值 `s²/N̄` 分别是多少？结合样本数 `m` 判断是否与泊松分布相符，并讨论为什么有限样本下 `s²` 通常不会恰好等于 `N̄`。\n3. 有源 `5 s` 与 `1 s` 相比，单窗计数的标准差 `s` 和单窗计数率的相对涨落 `s/N̄` 分别怎样变化？实测比值与 `1/√5` 是否吻合？若总曝光时间同为 `300 s`，用 300 个 `1 s` 窗和用 60 个 `5 s` 窗估计平均计数率，精度有何异同？\n4. 为什么源信号与本底之和仍服从泊松分布，而扣除本底后的净计数率不服从泊松分布？\n5. 暂停、继续或采集中换源可能怎样改变最终选入统计的窗？说明如何根据导出文件辨认部分窗和跨工况窗。\n\n## 保存、载入与带走数据\n\n仪器“保存”保留按键时两窗可读的逐窗快照，续采不改写旧记录。可在“实验记录”导出单项 CSV/JSON，或下载整场 `.nuclemu` 文件带走数据。重开整场会恢复已存记录和预设，探测器输出与采集门关闭；需从旧读数续采时，先在仪器“载入测量数据”并开启输出再继续。更多操作见 [图形实验台](gui.md)。\n",hu=`# 康普顿散射

## 实验简介与目的

高能 γ 光子与物质中的自由或弱束缚电子碰撞时，散射光子能量随散射角增大而明显降低，这一量子散射现象无法用经典电磁波理论解释。本实验用 Cs-137 单色 γ 源照射铝散射柱，借助 NaI(Tl) 探测器与多道谱仪在不同散射角下测量散射全能峰的能量与计数率。

通过用三线参考源建立并检验能量刻度、分别采集无靶本底谱与多角度有靶散射谱，学习验证康普顿能量-角度关系并拟合电子静止能量，同时检验经探测器全能峰相对效率修正后的角产额与 Klein-Nishina 微分截面的一致性。

## 认识装置

在实验目录进入康普顿散射实验，先查看“实验装置”。粒子路径为 **源座 → 散射体 → NaI(Tl) 探测器**，NaI(Tl) 探测器的幅度脉冲经信号电缆送往 **多道谱仪**。新实验默认为空源座、无散射体，散射角默认 30°。

| 器材 | 作用与本课可观察量 |
|---|---|
| 源座 | 切换空源座、Cs-137 散射源与 γ 刻度参考源。空源座可观察环境本底；Cs-137 散射源向散射体发射单色 γ 光子；γ 刻度参考源直接对准探测器，不受散射体与散射角影响，用于建立能量刻度。 |
| 散射体 | 选择“无散射体”或“铝散射柱”。无散射体配合 Cs-137 散射源用于测量无靶本底谱；装入铝散射柱后可在各非零散射角观测散射全能峰。 |
| NaI(Tl) 探测器 | 可在 20°–135° 整数散射角范围内旋转，将入射 γ 光子沉积的能量转为幅度与能量成正比的电脉冲；输出开关控制送往多道谱仪的信号。 |
| 多道谱仪 | 按脉冲幅度将计数分入 1024 个道（道号 0–1023）形成道谱，支持 ROI 选峰计算重心与两点线性刻度。 |

**真实实验与仿真对照**：真实的 NaI(Tl) γ 能谱中，全能峰周围还会伴随复杂散射本底与额外峰展宽。本仿真聚焦单次康普顿散射的全能峰规律，将散射信号简化为叠加在平滑连续本底上的孤立高斯全能峰；探测器全能峰随能量变化的相对效率由课程给定曲线描述，便于清晰观察效率修正对角分布的影响。

装置动画仅用于直观辨认源座、散射体与转臂角度状态，画面中的示意束流与背景点不代表真实光子轨迹、散射角或计数，判断峰位与计数必须以多道谱仪为准。探测器输出开关与多道谱仪采集门分别控制：输出关闭而谱仪开门时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；空源座或无散射体且输出开启时存在平滑连续本底，关闭输出不能代替本底测量。

## 原理与测量量

非偏振单色 γ 光子（入射能量 E₀）与自由静止电子发生单次康普顿散射后，在散射角 θ 方向出射的光子能量 E'(θ) 满足能量与动量守恒：

\`\`\`text
E'(θ) = E₀ / [1 + (E₀ / m_e c²) × (1 − cos θ)]
1 / E'(θ) = 1 / E₀ + [1 / (m_e c²)] × (1 − cos θ)
\`\`\`

其中 Cs-137 单色 γ 光子入射能量 E₀ = 0.6617 MeV，m_e c² 为电子静止能量。将实测的 1 / E'(θ) 对 (1 − cos θ) 作线性拟合，直线斜率的倒数即为电子静止能量 m_e c² 的实验估计值，截距的倒数对应入射光子能量 E₀。

自由静止电子对非偏振 γ 光子的单次散射角分布由 Klein-Nishina 微分截面给出（单位 mb/sr）：

\`\`\`text
dσ_KN / dΩ (θ) = (r_e² / 2) × (E' / E₀)² × (E' / E₀ + E₀ / E' − sin² θ)
\`\`\`

其中经典电子半径平方 r_e² = 79.408 mb/sr（r_e = 2.81794 × 10⁻¹³ cm）。随着散射角增大，dσ_KN / dΩ (θ) 显著下降；但同时散射光子能量 E'(θ) 降低，NaI(Tl) 闪烁体对低能光子的光电吸收增强，导致全能峰探测效率随能量下降而升高。

本课给定探测器全能峰相对效率曲线（能量 E 单位为 MeV）：

\`\`\`text
ε_peak(E) = 0.15 + 0.85 × exp(−2.1 × E)
\`\`\`

该曲线为本课采用的 NaI(Tl) 教学有效全能峰效率模型（例如 E = 0.20、0.40、0.60 MeV 处依次约 0.708、0.517、0.391），用于将各角度实测净峰计数率换算为效率修正后的相对角产额，不代表特定型号晶体的出厂标定证书。

在每个散射角 θ，有靶谱中围绕散射全能峰选定的兴趣区（ROI，包含起止两道）总计数包含散射全能峰与该道区内的连续本底。要得到该角的散射峰净计数率 R_net(θ)，必须用**相同的 ROI 起止道界**分别读取有靶谱与无靶本底谱的区内计数，按各自实际曝光归一后相减：

\`\`\`text
R_net(θ) = N_有靶(ROI) / t_有靶 − N_无靶(同一 ROI) / t_无靶        （s⁻¹）
Y_corr(θ) = R_net(θ) / ε_peak(E'(θ))                            （效率修正后相对角产额，s⁻¹）
\`\`\`

在固定入射通量、散射体与探测立体角条件下，Y_corr(θ) 与 dσ_KN / dΩ (θ) 成正比。选定某一参考角（如 20°）作比值归一化，即可直接检验效率修正后的相对角产额与 Klein-Nishina 理论角分布的一致性，并与未作效率修正的 R_net(θ) 角分布对比。

## 测量与刻度

1. **建立并检验能量刻度**：在装置页将源座设为“γ 刻度参考源”（直接对准探测器，与散射体和散射角无关），开启 NaI(Tl) 探测器输出。进入多道谱仪，采谱 30–60 s 并主动保存参考谱。三条单色参考线依次来自 Co-57（0.1221 MeV）、Na-22（0.5110 MeV）与 Cs-137（0.6617 MeV）。在右栏“谱分析”分别为低能峰（0.1221 MeV）与高能峰（0.6617 MeV）选定孤立 ROI，点击“计算 ROI 重心”得到实测峰心 c₁、c₂，填入两点线性刻度并应用；再对中间峰（0.5110 MeV）选区计算重心，检验换算能量与 0.5110 MeV 的偏差，随后保存该刻度。
2. **测量无靶本底谱**：清空当前谱，在装置页将源座切换为“Cs-137 散射源”、散射体保持“无散射体”，保持刚才建立的同一能量刻度，在多道谱仪采谱 60 s 并主动保存为无靶本底谱。
3. **逐角采集有靶散射谱**：装入“铝散射柱”，保持同一能量刻度不变，依次在多个非零散射角采集有靶散射谱。每次换角前先保存当前谱、再清空，避免不同散射角混叠在同一道谱中。
4. **读取峰心与同道界本底计数**：对每个已保存的有靶散射谱，在“谱分析”中选定完整覆盖散射峰的 ROI，点击“计算 ROI 重心”记录 ROI 起止道、区内计数与峰心能量 E'(θ)（注意界面中 ROI 重心按当前谱区内毛计数加权计算）；再切换选中已保存的无靶本底谱，输入**完全相同的 ROI 起止道**，读出该道区的本底计数与实际曝光，供本地扣除本底。

\`\`\`text
b = (E₂ − E₁) / (c₂ − c₁)        # MeV/道
E(c) = E₁ + b × (c − c₁)
\`\`\`

谱图覆盖 0–1023 全道范围，导出 CSV/JSON 包含全部道及零计数道。建立适用刻度后，谱图和 ROI 重心可用 MeV 表示。未建立刻度时，请记录原始道重心，保留参考谱以便换算。单独保存每份原谱，便于重开后复算。通用操作见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页选择“γ 刻度参考源”，开启 NaI(Tl) 探测器输出。进入“多道谱仪”，设为定时采集 60 s（课时紧张时可用 30 s），开始测量；完成后主动**保存**刻度参考谱。
2. 分别圈选 Co-57（0.1221 MeV）与 Cs-137（0.6617 MeV）两外峰的孤立 ROI，计算重心并建立两点线性刻度，再用 Na-22（0.5110 MeV）中峰检验刻度线性偏差，保存该刻度。
3. 清空当前谱，在装置页切换为“Cs-137 散射源”、保持“无散射体”，定时采集 60 s 并主动**保存**无靶本底谱。
4. 清空当前谱，在装置页将散射体设为“铝散射柱”，保持同一能量刻度，依次将散射角设为 **20°、30°、45°、60°、75°、90°、105°、120°、135°**，每角定时采集 60 s。每个角度测完后先保存、再清空，然后调整至下一角度。
5. 建议在大角度（如 90°–135°）与小角度（如 20°–30°）叠加对照有靶谱与无靶本底谱，直观观察散射峰随角度增大向低道区移动的趋势，以及大角度下全能峰相对效率升高对净计数率形态的影响。
6. 从“实验记录”导出全部道谱（CSV/JSON）与能量刻度，或通过“下载整场实验”带走 \`.nuclemu\` 文件。本地脚本或表格处理时，对每个角度使用同一 ROI 道界完成按曝光归一的本底扣除与效率修正。

不同次采集存在泊松统计涨落，不要求复现同一组随机整数；重开实验后应以已保存谱的截止曝光与道谱数据填表。

## 原始记录表

日期：________　记录人：________　设备：________

刻度参考谱名称：________　刻度名称：________　刻度系数及单位：________

无靶本底谱名称：________　无靶本底实际曝光 / s：________

### 参考峰与能量刻度

| 谱线 | 参考能量 / MeV | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV |
|---|---:|---:|---|---:|---:|---:|
| 低能峰（Co-57） | 0.1221 | | | | | |
| 中间峰（Na-22，独立检验） | 0.5110 | | | | | |
| 高能峰（Cs-137） | 0.6617 | | | | | |

### 各散射角测量与角产额记录

所用能量刻度：________　所用无靶本底谱：________

| 测点记录名 | 散射角 θ / ° | 有靶实际曝光 / s | ROI 起止道 | 有靶 ROI 计数 | 峰心能量 E'(θ) / MeV | 同 ROI 无靶计数 | 净计数率 R_net / s⁻¹ | ε_peak(E') | 修正产额 Y_corr / s⁻¹ |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| 20° | 20 | | | | | | | | |
| 30° | 30 | | | | | | | | |
| 45° | 45 | | | | | | | | |
| 60° | 60 | | | | | | | | |
| 75° | 75 | | | | | | | | |
| 90° | 90 | | | | | | | | |
| 105° | 105 | | | | | | | | |
| 120° | 120 | | | | | | | | |
| 135° | 135 | | | | | | | | |

填表时须使用各已保存谱的截止曝光，不能混填后续曝光。同一行中的“有靶 ROI 计数”与“同 ROI 无靶计数”必须采用完全相同的起止道号；未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. 给出两点线性刻度方程与 Na-22 中峰（0.5110 MeV）的独立检验偏差；说明为何两外峰（0.1221–0.6617 MeV）覆盖了 20°–135° 全部散射峰能区，避免外推误差。
2. 绘制散射光子能量 E'(θ) 随散射角 θ 变化的曲线，并与康普顿理论公式对照；作 1 / E'(θ) 对 (1 − cos θ) 的线性拟合，由斜率求电子静止能量 m_e c² 的估计值，由截距检验入射光子能量 E₀，并与公认值（m_e c² = 0.5110 MeV，E₀ = 0.6617 MeV）比较。
3. 对每个散射角，按泊松统计估算有靶与无靶同道界 ROI 计数的标准不确定度，推导净计数率 R_net(θ) 与效率修正后角产额 Y_corr(θ) 的统计误差棒：
   \`\`\`text
   u(R_net) = sqrt(N_有靶 / t_有靶² + N_无靶 / t_无靶²)        （s⁻¹）
   u(Y_corr) = u(R_net) / ε_peak(E')
   \`\`\`
4. 在同一张图上以 20° 为参考归一化，比较三条曲线：（a）未作效率修正的原始净计数率比值 R_net(θ) / R_net(20°)；（b）效率修正后的相对角产额 Y_corr(θ) / Y_corr(20°)；（c）Klein-Nishina 理论微分截面比值。重点解释大角度区间（105°–135°）为何未修正净计数率趋平甚至略微回升，而修正后与 Klein-Nishina 理论吻合。
5. 讨论 ROI 宽度选择与平滑连续本底（低能端高于高能端）对直接用毛谱计算 ROI 峰心的潜在影响，并说明本仿真与真实 NaI(Tl) 康普顿散射谱的主要区别。

## 公开参考

- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)（电子静止能量 m_e c²、经典电子半径 r_e）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（Co-57、Na-22、Cs-137 参考 γ 射线能量）
- [Geant4 Physics Reference Manual — Compton Scattering](https://geant4.web.cern.ch/documentation/dev/prm_html/PhysicsReferenceManual/electromagnetic/gamma_incident/compton/compton.html)（康普顿散射与 Klein-Nishina 微分截面）
`,pu=`# 相对论电子的动量与动能

## 实验简介与目的

当电子速度接近光速时，其动量与动能不再遵循牛顿力学的抛物线关系，而必须由狭义相对论描述。本实验利用 Sr-90/Y-90 连续 β 放射源发出的高能电子，在匀强磁谱仪中通过改变磁感应强度 B 与弯转半径 R 独立选定电子动量 p，再由预先用 γ 刻度参考源独立标定的能量探测器与多道谱仪测量透射电子的沉积能谱。

通过分别用磁谱仪确定动量、用多道谱仪测量沉积能量并结合入口窗面密度完成能损修正，学习在实验上独立观测电子的 (p c, T) 关系，直观检验相对论动能公式与经典公式的显著分歧，由实验数据估算电子静止能量 m_e c²，并验证不同 (B, R) 组合在相同 B·R 下对应同一动量与动能。

## 认识装置

在实验目录进入“相对论电子的动量与动能”实验，先查看“实验装置”。粒子路径为 **源座 → 磁谱仪偏转腔 → 能量探测器**，能量探测器的幅度脉冲经信号电缆送往 **多道谱仪**。新实验默认为空源座、磁感应强度 80 mT、弯转半径 5 cm。

| 器材 | 作用与本课可观察量 |
|---|---|
| 源座 | 切换空源座、Sr-90/Y-90 β 源与 γ 能量刻度参考源。空源座可观察环境本底；Sr-90/Y-90 β 源向磁谱仪发射连续能谱电子；γ 能量刻度参考源直接面向探测器、绕开磁谱仪，不受 B 与 R 影响，用于建立能量刻度。 |
| 磁谱仪偏转腔 | 提供垂直于电子轨道平面的匀强磁场，可设定磁感应强度 B（20–180 mT 整数）与弯转半径 R（4、5、6 cm）。通过洛伦兹力仅让满足特定磁刚度 B·R 的 β 电子进入能量探测器。 |
| 能量探测器 | 前端带有等效面密度为 25.0 mg/cm² 的薄铝入口窗（含空气缝等效厚度），将透射电子在敏感区沉积的能量转换为幅度与能量成正比的电脉冲；输出开关控制送往多道谱仪的信号。 |
| 多道谱仪 | 按脉冲幅度将计数分入 1024 个道（道号 0–1023）形成道谱，支持 ROI 选峰计算重心与两点线性刻度（横轴为能量，单位 MeV）。 |

**真实实验与仿真对照**：本仿真聚焦“磁谱仪独立选动量”与“多道谱仪独立测动能”两项核心物理观测。真实实验中的高能电子能谱还受诸多复杂仪器响应影响；本课将通过磁谱仪狭缝的选动量电子信号简化为叠加在平滑环境本底上的孤立对称谱峰，并保留探测器入口薄铝窗引入的真实能量损失，使学生能够集中检验相对论运动学关系并体会入口窗能损修正的必要性。

装置动画仅用于直观辨认源座、磁感应强度与弯转半径状态，画面中的示意轨道与背景点不代表真实电子轨迹或计数，判断峰位与计数必须以多道谱仪为准。能量探测器输出开关与多道谱仪采集门分别控制：输出关闭而谱仪开门时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；空源座且输出开启时存在平滑环境本底，关闭输出不能代替本底测量。

## 原理与测量量

### 1. 磁谱仪选动量与相对论动能

带电量为 e、动量为 p 的电子垂直进入磁感应强度为 B 的匀强磁场时，在洛伦兹力作用下做半径为 R 的匀速圆周运动，满足 p = e B R。以 MeV 为能量与动量乘光速 p c 的常用单位时，磁刚度换算关系为：

\`\`\`text
p c = e c B R = 0.00299792458 × B(mT) × R(cm)        （MeV）
\`\`\`

该关系由电磁学与真空光速定义直接给出，与选用经典力学还是狭义相对论无关，因此磁谱仪提供了**独立于能量探测器的动量测量**。改变 B 与 R 但保持乘积 B·R 不变时，选出的电子动量 p c 相同。

已知电子静止能量常用近似值 m_e c² = 0.5110 MeV（CODATA 推荐值 0.51099895 MeV）。在给定动量 p c 下，经典力学与狭义相对论预言的电子动能分别为：

\`\`\`text
T_class = (p c)² / (2 m_e c²)                         （经典动能，MeV）
T_rel   = √((p c)² + (m_e c²)²) − m_e c²              （相对论动能，MeV）
\`\`\`

将相对论能量-动量关系 (T + m_e c²)² = (p c)² + (m_e c²)² 整理，可由实测的每一组 (p c, T) 直接反推电子静止能量估计值，或作线性回归拟合：

\`\`\`text
m_e c² = [(p c)² − T²] / (2 T)                        （由单点估算 m_e c²）
(p c)² − T² = 2 (m_e c²) × T                          （线性拟合斜率为 2 m_e c²）
\`\`\`

本课采用的 Sr-90/Y-90 β 源具有连续能谱，其高能分支 Y-90 的 β 衰变端点动能约 T_max = 2.28 MeV（对应最大动量 p_max c ≈ 2.74 MeV）。当磁谱仪所选动量接近端点时透射电子计数率迅速下降；超过端点动量时不再有透射电子峰，谱中仅剩环境本底。

### 2. 探测器入口窗能损修正

被磁谱仪选出的电子进入能量探测器敏感区前，须穿过前端入口窗与狭缝空气层（本课给定其总等效铝面密度为 ρx = 25.0 mg/cm² = 0.025 g/cm²，换算关系 1 g/cm² = 1000 mg/cm²）。电子在铝中因电离与激发损失一小部分能量 ΔE_w，因此多道谱仪实测峰心对应的是敏感区内的沉积能量 E_dep，它系统地低于电子的真实动能 T：

\`\`\`text
T = E_dep + ΔE_w,        ΔE_w = S(T) × 0.025          （MeV）
\`\`\`

其中 S(T) 为电子在铝中的有效碰撞阻止本领（单位 MeV·cm²/g）。下表为本课程采用的入口铝窗有效阻止本领简表（参考 NIST ESTAR 铝电子碰撞阻止本领量级构建，用于与本仿真窗能损模型自洽修正；真实实验可另查 NIST ESTAR 数据库），供本地分段线性插值计算 ΔE_w：

| 电子动能 T / MeV | 铝碰撞阻止本领 S(T) / (MeV·cm²/g) | 对应 25.0 mg/cm² 铝窗能损 ΔE_w / MeV |
|---:|---:|---:|
| 0.15 | 2.616 | 0.0654 |
| 0.20 | 2.248 | 0.0562 |
| 0.30 | 1.888 | 0.0472 |
| 0.50 | 1.622 | 0.0406 |
| 0.80 | 1.498 | 0.0375 |
| 1.00 | 1.471 | 0.0368 |
| 1.50 | 1.464 | 0.0366 |
| 2.00 | 1.484 | 0.0371 |
| 2.50 | 1.512 | 0.0378 |

实际处理数据时已知的是实测沉积能量 E_dep，可采用两步迭代快速恢复 T：先用 E_dep 查表（低于 0.15 MeV 时按 0.15 MeV 处取值）估算初值 T⁽¹⁾ = E_dep + S(E_dep) × 0.025，再用 T⁽¹⁾ 查表计算 ΔE_w = S(T⁽¹⁾) × 0.025，从而得到修正后的电子动能 T = E_dep + ΔE_w。

## 测量与刻度

1. **独立建立并检验能量刻度**：在装置页将源座设为“γ 能量刻度参考源”（直接面向探测器，不受磁感应强度 B 与弯转半径 R 影响），开启能量探测器输出。进入多道谱仪，采谱 30–60 s 并主动保存参考谱。三条单色参考线依次来自 Na-22（0.5110 MeV）、Co-60（1.1732 MeV）与 Y-88（1.8361 MeV）。在右栏“谱分析”分别为低能峰（0.5110 MeV）与高能峰（1.8361 MeV）选定孤立 ROI，点击“计算 ROI 重心”得到实测峰心 c₁、c₂，填入两点线性刻度并应用；再对中间峰（1.1732 MeV）选区计算重心，检验换算能量与 1.1732 MeV 的偏差，随后保存该刻度。
2. **测量环境本底谱**：清空当前谱，在装置页将源座切换为“空源座”，保持同一能量刻度，在多道谱仪采谱 60 s 并主动保存为空源本底谱。
3. **扫描磁感应强度并检验 B·R 不变性**：清空当前谱，在装置页将源座切换为“Sr-90/Y-90 β 源”，弯转半径先选 R = 5 cm，**保持同一能量刻度不变**（能量刻度仅取决于探测器与多道谱仪电子学，改变磁场或半径无需重新标定）。依次在多个磁感应强度下采集并保存选动量电子能谱；每次改变 B 或 R 前先保存当前谱、再清空，避免不同工况混叠在同一道谱中。建议另测一组相同 B·R 的不同组合（如 120 mT × 4 cm 与 80 mT × 6 cm，或 100 mT × 4 cm 与 80 mT × 5 cm）验证动量唯一性；也可尝试超过端点动量的工况（如 160 mT × 6 cm）观察透射峰消失的现象。
4. **读取峰心与保存数据**：对每个已保存的选动量电子谱，在“谱分析”中选定完整覆盖电子峰的 ROI，点击“计算 ROI 重心”记录 ROI 起止道、区内计数与峰心沉积能量 E_dep。如需核对某道区本底水平，可切换至已保存的空源本底谱并输入完全相同的 ROI 起止道读取。

\`\`\`text
b = (E₂ − E₁) / (c₂ − c₁)        # MeV/道
E(c) = E₁ + b × (c − c₁)
\`\`\`

谱图覆盖 0–1023 全道范围，导出 CSV/JSON 包含全部道及零计数道。建立适用刻度后，谱图和 ROI 重心可用 MeV 表示；未建立刻度时，请记录原始道重心并保留参考谱以便换算。每条已保存谱均独立记录当前的 B、R 工况与道谱数据，便于重开后复算。通用操作见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页选择“γ 能量刻度参考源”，开启能量探测器输出。进入“多道谱仪”，定时采集 60 s（课时紧张时可用 30 s），完成后主动**保存**刻度参考谱。
2. 圈选 Na-22（0.5110 MeV）与 Y-88（1.8361 MeV）两外峰的孤立 ROI，计算重心并建立两点线性刻度；再用 Co-60（1.1732 MeV）中峰检验线性偏差，保存该刻度。
3. 清空当前谱，在装置页将源座切回“空源座”，定时采集 60 s 并主动**保存**环境本底谱。
4. 清空当前谱，在装置页将源座设为“Sr-90/Y-90 β 源”、弯转半径设为 R = 5 cm，保持同一能量刻度，依次将磁感应强度 B 设为 **30、40、60、80、100、120、140、160 mT** 采集能谱。常规测点定时 60 s；高动量端（如 160 mT）计数率较低，可延长至 90–120 s 以减小峰心统计涨落。每个测点完成后先保存、再清空，然后调整下一磁场值。
5. 增加两组相同 B·R 的对照测点：分别在 **B = 120 mT、R = 4 cm** 与 **B = 80 mT、R = 6 cm**（二者 B·R 均为 480 mT·cm）各采集 60 s 并分别保存，比较两谱峰心是否一致。
6. 可选观察：将磁谱仪设为 **B = 160 mT、R = 6 cm**（p c ≈ 2.88 MeV，超过 Y-90 端点），采集 60 s 并与空源本底谱叠加对照，观察透射电子峰消失。
7. 从“实验记录”导出全部道谱（CSV/JSON）与能量刻度，或通过“下载整场实验”带走 \`.nuclemu\` 文件，在本地完成入口窗能损修正、相对论/经典曲线对比与 m_e c² 拟合。

不同次采集存在泊松统计涨落，不要求复现同一组随机整数；重开实验后应以已保存谱的截止曝光与道谱数据填表。

## 原始记录表

日期：________　记录人：________　设备：________

刻度参考谱名称：________　刻度名称：________　刻度系数及单位：________

空源本底谱名称：________　本底实际曝光 / s：________

### 参考峰与能量刻度

| 谱线 | 参考能量 / MeV | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV |
|---|---:|---:|---|---:|---:|---:|
| 低能峰（Na-22） | 0.5110 | | | | | |
| 中间峰（Co-60，独立检验） | 1.1732 | | | | | |
| 高能峰（Y-88） | 1.8361 | | | | | |

### 磁谱仪选动量测量与能损修正记录

所用能量刻度：________　入口窗等效铝面密度：25.0 mg/cm²（0.025 g/cm²）

| 测点记录名 | B / mT | R / cm | p c / MeV | 实际曝光 / s | ROI 起止道 | 区内计数 | 实测峰心 E_dep / MeV | 窗能损 ΔE_w / MeV | 修正动能 T / MeV |
|---|---:|---:|---:|---:|---|---:|---:|---:|---:|
| R5-30mT | 30 | 5 | | | | | | | |
| R5-40mT | 40 | 5 | | | | | | | |
| R5-60mT | 60 | 5 | | | | | | | |
| R5-80mT | 80 | 5 | | | | | | | |
| R5-100mT | 100 | 5 | | | | | | | |
| R5-120mT | 120 | 5 | | | | | | | |
| R5-140mT | 140 | 5 | | | | | | | |
| R5-160mT | 160 | 5 | | | | | | | |
| BR对照-1 | 120 | 4 | | | | | | | |
| BR对照-2 | 80 | 6 | | | | | | | |

填表时须使用各已保存谱的截止曝光，不能混填后续曝光；未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. 给出两点线性刻度方程与 Co-60 中峰（1.1732 MeV）的独立检验偏差；说明为何在切换磁感应强度 B 与弯转半径 R 时必须保持同一能量刻度。
2. 利用上文给出的本课程入口铝窗有效阻止本领简表与入口窗等效面密度 0.025 g/cm²，对各测点计算 ΔE_w 与修正后的电子动能 T = E_dep + ΔE_w。比较修正前后的 (p c, E_dep) 与 (p c, T) 数据，说明忽略入口窗能损会在低动量端与高动量端分别造成怎样的系统偏差。
3. 在同一张坐标图上以 p c 为横轴、动能为纵轴，绘制修正后的实验点 (p c, T)（附峰心能量不确定度估计）以及未修正点 (p c, E_dep)，并叠画经典理论曲线 T_class = (p c)² / (2 m_e c²) 与相对论理论曲线 T_rel = √((p c)² + (m_e c²)²) − m_e c²。指出两理论曲线开始明显分叉的动量区间。
4. 利用各测点分别计算 m_e c² = [(p c)² − T²] / (2 T)，并对 (p c)² − T² 关于 T 作线性拟合求电子静止能量 m_e c² 的实验估计值与不确定度，与公认值 0.5110 MeV 比较；同时检查若直接用未作窗能损修正的 E_dep 拟合，估计出的 m_e c² 会偏高还是偏低，并解释原因。
5. 比较 B = 120 mT、R = 4 cm 与 B = 80 mT、R = 6 cm 两组工况的谱峰位置，说明实验如何验证磁刚度 B·R 唯一决定电子动量；若测过超端点工况（如 160 mT × 6 cm），结合 Y-90 衰变端点解释为何谱中只剩环境本底。

## 公开参考

- [Marvel, R. E., & Vineyard, M. F. (2011). Relativistic Electron Experiment for the Undergraduate Laboratory, arXiv:1108.5977](https://arxiv.org/abs/1108.5977)
- [NIST ESTAR: Stopping-Power & Range Tables for Electrons](https://physics.nist.gov/PhysRefData/Star/Text/ESTAR.html)（真实实验铝电子碰撞阻止本领参考数据库；本课简表参考其量级构建）
- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)（电子静止能量 m_e c²、光速 c）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（Y-90 β 衰变端点及 Na-22、Co-60、Y-88 参考 γ 射线能量）
`,_u=`# 卢瑟福散射

## 实验简介与目的

带正电的高能 α 粒子穿过极薄金属箔时，绝大多数仅发生微小偏转，但仍有少量粒子在原子核强库仑场作用下发生大角度散射。本实验在真空散射室中以准直 α 粒子束照射薄金箔与薄铝箔，转动硅探测器在不同非零散射角下用计数器记录散射计数与本底，检验卢瑟福单次库仑散射的 sin⁻⁴(θ/2) 角分布规律。

通过测量 10°–45° 区间薄金箔的净计数率，绘制双对数图与 R_net · sin⁴(θ/2) 对比图，观察大角度区的规律性与小角度区因探测器有限圆孔张角带来的偏离；再将金箔换为薄铝箔对照测量，检验散射截面与靶核电荷数平方 Z² 的依赖关系。

## 原理与测量量

质量较轻的电子对高速 α 粒子偏转极小，大角度散射来自 α 粒子与原子核之间的库仑排斥力。薄箔中的散射用固定靶单次库仑散射近似描述。动能为 E_α、电荷数为 z = 2 的 α 粒子被电荷数为 Z 的原子核散射到角度 θ 处的卢瑟福微分截面为：

\`\`\`text
dσ_R / dΩ (θ) = [ z Z αħc / (4 E_α) ]² · 1 / sin⁴(θ/2)
\`\`\`

其中 αħc = 1.4399645 MeV·fm（CODATA 常数）。本实验入射粒子为 ²⁴¹Am 准直 α 束，主线动能 E_α = 5.486 MeV（NNDC NuDat 3）。微分截面随散射角增大急剧下降，在 10° 到 45° 之间跨越超过两个数量级；当 θ 趋近 0° 时，sin⁻⁴(θ/2) 发散且该方向被未散射直射束主导，因此实验只在非零散射角测量。[MIT 8.13/8.14 卢瑟福散射讲义](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/pages/experiments/rutherford-scattering/) · [NIST CODATA 常数](https://physics.nist.gov/cuu/Constants/) · [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)

在点角度单次散射、固定束流与探测器接收立体角下，散射净计数率 R_net(θ) 正比于靶材原子面密度 n·t 与微分截面之积：

\`\`\`text
R_net(θ) ∝ (n · t) · Z² · [ 1 / sin⁴(θ/2) ]
n · t = (ρ · N_A / M) · t
\`\`\`

其中 N_A = 6.02214076 × 10²³ mol⁻¹ 为阿伏伽德罗常数，t 为金属箔厚度，ρ 为密度，M 为摩尔质量。本实验提供的两种薄金属箔厚度均为 t = 1.0 µm = 1.0 × 10⁻⁴ cm：

| 靶材 | 原子序数 Z | 密度 ρ / (g/cm³) | 摩尔质量 M / (g/mol) | 厚度 t / µm | 原子面密度 n·t / cm⁻² |
|---|---:|---:|---:|---:|---:|
| 金箔（Au） | 79 | 19.32 | 196.96657 | 1.0 | 5.907 × 10¹⁸ |
| 铝箔（Al） | 13 | 2.70 | 26.98154 | 1.0 | 6.026 × 10¹⁸ |

在真实实验中，探测器前方必须设置有限大小的准直孔以获得足够计数率。本装置可旋转硅探测器的准直圆孔对靶心张角半宽为 α_a = 2.0°，因此探测器在标称散射角 θ₀ 处接收的是圆孔立体角范围内不同实际散射角 θ 的加权平均。当 θ₀ 较小时，圆孔靠近束轴一侧的散射角更小，而 sin⁻⁴(θ/2) 在小角度处增长极陡，使孔径平均计数率系统性高于点角度公式的预测；随着 θ₀ 增大，圆孔内截面变化趋缓，有限张角偏离迅速减弱。

**真实实验与仿真对照**：α 粒子在常压空气中射程仅数厘米，真实卢瑟福散射实验必须在真空散射室中进行；本仿真采用真空固定靶单次库仑散射模型，并将有效散射角限制在 10°–45°（整数角），避开 0° 直射束晕区。比较不同测时的结果时，必须将整数计数除以**实际曝光**（即有效测量时间，单位 s）换算为计数率（单位 s⁻¹），再扣除独立测得的本底率得到净计数率。

## 器材与接线

真空散射室内的粒子路径为 **准直 α 源座 → 散射靶架 → 可旋转硅探测器**，硅探测器输出的电脉冲经信号电缆送入 **散射计数器**（单窗计数模式）。新实验默认为空源座、无靶，散射角默认位于 15°。

| 器材 | 作用与本课可观察量 |
|---|---|
| 准直 α 源座 | 固定 ²⁴¹Am 准直 α 源。空源座且探测输出开启时用于测量本底；装入 α 源后向靶架发射准直 α 束。 |
| 散射靶架 | 在束轴中心固定薄金属靶。可切换为无靶、1.0 µm 金箔（Au）或 1.0 µm 铝箔（Al）。 |
| 可旋转硅探测器 | 绕靶心在 10°–45° 整数角转动，准直圆孔对靶心张角半宽 2.0°；输出开关控制送入计数器的脉冲信号。 |
| 散射计数器 | 在采集门开启期间累计输入脉冲，逐窗记录窗号、实际曝光与整数计数，支持手动、定时与定计数模式。 |

装置动画仅用于辨认当前源座、靶材与探测器转角状态，画面中的示意束流与散射点不代表真实粒子轨迹或实际计数率；本底与散射计数均须以计数器实测读数为准。

| 工况状态 | 读数含义 |
|---|---|
| 空源座，探测输出开，采集门开 | 测得真空室低本底计数，供后续扣除本底。 |
| 有源，无靶，探测输出开，采集门开 | 无散射箔工况，可用于核对无靶状态下的本底水平。 |
| 有源，金箔或铝箔，探测输出开，采集门开 | 测得当前散射角下的散射计数与本底之和。 |
| 探测输出关，采集门开 | 实际曝光继续累计，但新增计数为零；不能代替本底测量。 |
| 暂停测量 | 停止累计并保留已有计数与实际曝光；继续测量时沿当前曝光接续。 |

## 测量步骤

1. **测量独立本底**：保持空源座与无靶状态，在装置页开启可旋转硅探测器输出。打开“散射计数器”，用定时模式采集 **60–100 s**（建议先设合适的单次曝光窗长，如 10 s，便于观察逐窗计数），到限后主动**保存**并命名为本底记录。可选：清空后装入 α 源并保持“无靶”再测一轮，核对无靶工况是否与空源本底一致。
2. **装入薄金箔并扫描角分布**：清空计数器，在装置页装入 ²⁴¹Am 准直 α 源，将散射靶架设为 **金箔（Au, 1.0 µm）**，确认探测输出保持开启。依次将散射角设为 **10°、12°、15°、20°、25°、30°、35°、40°、45°** 进行测量：
   - 小角度（10°–20°）计数率高，每点定时采集 **10–20 s** 即可获得充裕计数；
   - 中大角度（25°–45°）计数率随角度迅速下降，宜延长至 **60–100 s**（或使用定计数模式）以控制统计相对不确定度；
   - 每次换角前，建议先**暂停（或等定时到达）→ 保存当前角度记录 → 清空计数器**，再转动探测器到下一角度。若在采集中途改角，跨越变更时刻的统计窗会混合前后两个角度的计数，分析时必须剔除跨工况窗，仅保留工况一致的完整窗。
3. **切换薄铝箔进行 Z² 对照测量**：清空计数器，将散射靶架切换为 **铝箔（Al, 1.0 µm）**，依次在 **10°、12°、15°、20°** 测量散射计数与实际曝光（建议 10°–12° 采 30–60 s，15°–20° 采 60–100 s，以保证足够的统计计数），每点完成后及时保存并清空再换角。
4. **导出原始数据并本地处理**：在“实验记录”导出本底与各角度测点的 CSV 或 JSON 文件，或通过“下载整场实验”保存 \`.nuclemu\` 文件。散射角取自测点工况。用原始整数计数和实际曝光在本地扣除本底、计算不确定度并作图拟合。

保存截止点、清空确认、定计数在完整窗末判定以及重开存档等通用操作，详见[图形实验台](gui.md)。

## 原始记录与处理

日期：________　记录人：________　仪器：散射计数器

### 1. 本底与薄金箔（Au, 1.0 µm）角分布记录表

| 已保存记录名 | 源与靶工况 | 散射角 θ / ° | 整数计数 N | 实际曝光 t / s | 总计数率 / s⁻¹ | 净计数率 R_net / s⁻¹ | u(R_net) / s⁻¹ | R_net · sin⁴(θ/2) / s⁻¹ |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 本底： | 空源 / 无靶 | — | | | | — | — | — |
| 无靶核对（可选）： | 有源 / 无靶 | 15 | | | | — | — | — |
| Au-10°： | 有源 / Au 1.0 µm | 10 | | | | | | |
| Au-12°： | 有源 / Au 1.0 µm | 12 | | | | | | |
| Au-15°： | 有源 / Au 1.0 µm | 15 | | | | | | |
| Au-20°： | 有源 / Au 1.0 µm | 20 | | | | | | |
| Au-25°： | 有源 / Au 1.0 µm | 25 | | | | | | |
| Au-30°： | 有源 / Au 1.0 µm | 30 | | | | | | |
| Au-35°： | 有源 / Au 1.0 µm | 35 | | | | | | |
| Au-40°： | 有源 / Au 1.0 µm | 40 | | | | | | |
| Au-45°： | 有源 / Au 1.0 µm | 45 | | | | | | |

### 2. 薄铝箔（Al, 1.0 µm）与金箔 Z² 对照记录表

| 散射角 θ / ° | Al 已保存记录名 | Al 整数计数 N | Al 实际曝光 t / s | Al 净计数率 R_net,Al / s⁻¹ | u(R_net,Al) / s⁻¹ | 实测比值 R_net,Au / R_net,Al | 比值不确定度 u |
|---:|---|---:|---:|---:|---:|---:|---:|
| 10 | | | | | | | |
| 12 | | | | | | | |
| 15 | | | | | | | |
| 20 | | | | | | | |

### 3. 数据处理公式

记某角度测点的总计数与实际曝光为 N_s、t_s，独立本底记录为 N_b、t_b，按独立泊松统计计算净计数率与标准不确定度：

\`\`\`text
R_s = N_s / t_s                            （总计数率，s⁻¹）
R_b = N_b / t_b                            （本底计数率，s⁻¹）
R_net = R_s − R_b                          （净计数率，s⁻¹）
u(R_net) ≈ √(N_s / t_s² + N_b / t_b²)      （标准不确定度，s⁻¹）
\`\`\`

在极低计数条件下若偶然出现负净率，应保留原值、不得人为截断或补零。同一角度同工况下互不重叠的多个完整窗可将计数与曝光分别相加合并；同一轮内不同截止时刻保存的重叠累计快照不能重复相加。

当金箔和铝箔同角度的净计数率都为正值，且相对于各自的不确定度足够大时，计算比值 k = R_net,Au / R_net,Al。忽略共用本底的微弱相关性时，其相对不确定度可估算为：

\`\`\`text
u(k) / k ≈ √( [u(R_net,Au) / R_net,Au]² + [u(R_net,Al) / R_net,Al]² )
\`\`\`

若金箔与铝箔测点共用同一份独立本底记录，两者的净计数率并非严格独立（但当本底曝光充足且净信号远大于本底时，该相关项对结果影响很小）。将实测比值与由靶材物理常数算得的理论比值 \`(Z_Au / Z_Al)² × (n_Au t / n_Al t)\` 对照检验。

## 结果讨论与思考题

1. **双对数检验**：在各角度净计数率均为正值（\`R_net(θ) > 0\`）的前提下，以 \`ln sin(θ/2)\` 为横轴、\`ln R_net(θ)\` 为纵轴绘制薄金箔散射的双对数图并进行线性拟合（若极低计数下偶发零或负净率，无法直接取对数）。分别比较 20°–45° 区间与 10°–45° 全区间的拟合斜率，讨论其与理论斜率 \`-4\` 的接近程度及差异来源。
2. **有限接收角偏离分析**：以散射角 θ 为横轴、\`R_net(θ) · sin⁴(θ/2)\` 为纵轴作图（带误差棒 \`± u(R_net) · sin⁴(θ/2)\`）。若严格服从点角度 sin⁻⁴(θ/2) 规律，该乘积应为一水平直线。观察 20°–45° 与 10°–12° 的图形特征，结合探测器 \`2.0°\` 准直圆孔的几何张角，解释为什么最小角度处的乘积会出现系统性上翘。
3. **靶核 Z² 依赖检验**：根据表 2 汇总 10°、12°、15°、20° 四个角度的实测 \`R_net,Au / R_net,Al\` 比值及不确定度，与理论预测 \`(Z_Au / Z_Al)² × (n_Au t / n_Al t)\` 比较。为什么厚度同为 1.0 µm 的金箔与铝箔，不能直接只用 \`(79 / 13)²\` 而不考虑原子面密度之比？
4. **实验边界与操作规范**：为什么本实验将散射角限制在 10°–45° 而不在 0° 附近直接用卢瑟福公式测量？在大角度（如 45°）处为什么要显著延长测量时间？
5. **本底与跨工况处理**：如果铝箔在 20° 处未扣除本底，会对 Au/Al 比值造成怎样的系统偏差？若在采集中途不暂停而直接转动探测器角度，应如何依据导出文件中的工况与实际曝光筛选有效数据？
`,vu=`# 闪烁探测器的 γ 射线测量

## 实验简介与目的

NaI(Tl) 闪烁探测器配接光电倍增管（PMT）是核物理与核技术中测量 γ 射线能谱与强度的经典探测器。工作高压决定光电倍增管的增益，甄别阈值决定进入积分计数器的最小脉冲幅度；合理选择高压工作点与甄别阈值，才能在抑制低幅暗噪声的同时稳定记录 γ 射线全能峰。

本实验在同一台 NaI(Tl) 闪烁探测器上联用积分计数器与多道谱仪，通过高压扫描确定坪区与工作点，通过甄别阈值扫描观察积分甄别曲线特征，在选定工作点用三线 γ 参考源建立并检验高压绑定的能量刻度，最后测量不同厚度铅吸收片对 Cs-137 全能峰的指数衰减，求得铅对 0.6617 MeV γ 射线的线性衰减系数、质量衰减系数与半值层。

## 认识装置

在实验目录进入闪烁探测器的 γ 射线测量实验，先查看“实验装置”。粒子路径为 **源座 → 铅吸收片架 → NaI(Tl) 闪烁探测器**，NaI(Tl) 闪烁探测器经两条信号通路分别向 **多道谱仪** 送出线性幅度脉冲、向 **积分计数器** 送出甄别计数脉冲。新实验默认为空源座、铅片厚度 0 mm、工作高压 800 V、甄别阈值 80 道。

| 器材 | 作用与本课可观察量 |
|---|---|
| 源座 | 切换空源座、Cs-137 γ 源与 γ 刻度参考源。空源座用于测量环境本底与光电倍增管暗噪声；Cs-137 γ 源（0.6617 MeV）穿过铅吸收片架照射探测器；γ 刻度参考源直接面向探测器，不受铅吸收片影响，用于建立并检验工作点能量刻度。 |
| 铅吸收片架 | 在源座与探测器之间放入 0–20 mm 整数厚度的铅吸收片（铅密度 ρ = 11.35 g/cm³），用于测量 Cs-137 γ 射线全能峰的窄束指数衰减。 |
| NaI(Tl) 闪烁探测器 | 可调节光电倍增管工作高压（500–1000 V 整数）与积分甄别阈值（20–500 道整数）。单一输出开关同时控制送往多道谱仪与积分计数器的脉冲信号。 |
| 多道谱仪 | 按脉冲幅度将计数分入 1024 个道（道号 0–1023）形成道谱，支持 ROI 选峰计算重心与两点线性能量刻度；本课能量刻度绑定当前工作高压。 |
| 积分计数器 | 统计同一探测器输出中幅度不低于所设甄别阈值的脉冲计数，用于高压坪曲线扫描与甄别阈值扫描。 |

**真实实验与仿真对照**：真实的 NaI(Tl) 闪烁谱仪测量中还会伴随周边屏蔽散射以及更复杂的电子学与几何效应。本仿真聚焦光电倍增管高压增益、甄别阈值响应、高压绑定能量刻度以及窄束条件下全能峰随铅厚度的指数衰减规律，将 Cs-137 谱简化为全能峰、晶体内康普顿连续谱、平滑环境本底与光电倍增管暗噪声的叠加。

装置动画仅用于直观辨认源座、铅吸收片厚度、探测器供电与信号连接状态，画面中的示意束流与背景点不代表真实光子轨迹或计数，判断计数率与谱峰必须以积分计数器与多道谱仪为准。探测器输出开关与两台仪器的采集门各自独立控制：输出关闭而仪器开门时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；空源座且输出开启时存在环境本底与暗噪声，关闭输出不能代替本底测量。

## 原理与测量量

### 1. 闪烁探测器的高压增益与积分甄别

γ 光子进入 NaI(Tl) 闪烁晶体后，通过光电效应或康普顿散射将能量沉积在晶体内，激发闪烁光。闪烁光照射到光电倍增管光阴极产生光电子，经多级倍增极加速倍增后形成与沉积能量成正比的电脉冲。光电倍增管增益随工作高压 V 显著增大：高压过低时，γ 脉冲幅度低于甄别阈值无法被积分计数器记录；高压升高进入合适工作区后，大部分 γ 脉冲跨过阈值，计数率随高压变化趋缓，形成可供选定工作点的“坪区”；高压继续升高时，光电倍增管自身的热发射与暗噪声脉冲被急剧放大并跨越阈值，导致计数率陡然上升。

在固定工作高压下逐步提高甄别阈值，积分计数器记录的是幅度不低于阈值的全部脉冲计数率（包括幅度超过多道谱仪 0–1023 道上限的上溢脉冲），即离散能谱从阈值道号向上累计的结果；相邻两个阈值下的计数率之差对应两阈值之间脉冲数的离散差分。随着阈值由低到高扫过暗噪声区、康普顿连续谱、康普顿边后的低谷区以及 0.6617 MeV 全能峰，积分计数率依次呈现低道快速下降、康普顿平台缓降、谷区平缓段以及在全能峰位置陡降的阶跃特征。

### 2. 高压绑定的能量刻度

多道谱仪将脉冲幅度量化为 0–1023 道。由于光电倍增管增益强烈依赖工作高压，道号与沉积能量之间的线性对应关系仅在**同一工作高压**下成立：

\`\`\`text
b = (E₂ − E₁) / (c₂ − c₁)        （MeV/道）
E(c) = E₁ + b × (c − c₁)
\`\`\`

能量刻度的适用性取决于**所选谱本身记录的采集高压**，而非仅看当前面板旋钮：一旦在新高压（如 900 V）下采集谱，相同能量的 γ 射线脉冲幅度与道号整体移动，原 800 V 刻度对该 900 V 谱自动不适用，但此前在 800 V 保存的谱仍适用该 800 V 刻度；若同一份谱混采了不同高压，即使再把高压旋钮切回 800 V 也仍无有效刻度。本课在选定工作高压下，使用 γ 刻度参考源提供的三条单色 γ 线——Co-57（0.1221 MeV）、Cs-137（0.6617 MeV）与 Co-60（1.3325 MeV）——用两外峰（0.1221 MeV 与 1.3325 MeV）建立两点线性刻度，并用中峰（0.6617 MeV）独立检验刻度线性偏差。

### 3. γ 射线的窄束指数衰减与半值层

单色 γ 射线在窄束条件下穿过厚度为 x 的均匀吸收片时，透射光子强度（对应多道谱仪中未散射的全能峰净计数率）服从指数衰减规律：

\`\`\`text
I(x) = I₀ × exp(−μ × x)
ln R_net(x) = ln R_net(0) − μ × x
\`\`\`

其中 μ 为线性衰减系数（若铅厚 x 以 mm 计，拟合斜率给出 μ 的单位为 mm⁻¹；换算质量衰减系数 μ / ρ（单位 cm²/g）时，须先将 μ(mm⁻¹) 乘以 10 换算为 cm⁻¹，再除以铅密度 ρ = 11.35 g/cm³），半值层（使全能峰净计数率衰减为一半所需的吸收片厚度）为：

\`\`\`text
x₁/₂ = ln 2 / μ
\`\`\`

在多道谱仪中，围绕 Cs-137 全能峰选定固定起止道（含两端）的兴趣区（ROI），分别对各铅厚度的源谱与空源座本底谱使用**完全相同的 ROI 起止道**读取区内计数，按各自实际曝光归一后相减得到全能峰净计数率：

\`\`\`text
R_net(x) = N_源(ROI) / t_源 − N_底(同一 ROI) / t_底        （s⁻¹）
\`\`\`

多道谱仪保存的是 0–1023 道的完整道谱，本底扣除在本地按完全相同的 ROI 起止道完成。选取孤立的全能峰 ROI 既能将未散射透射光子与晶体内康普顿连续谱分离，又可同时检验不同铅厚度下全能峰能量重心是否保持稳定。

## 测量与刻度

每次切换工作高压、源模式或铅吸收片厚度前，都应先暂停、保存并清空当前仪器再采集新工况（避免不同工况混采在同一份谱或计数记录中）。

1. **高压扫描（测定坪曲线与选定工作点）**：在装置页选择“Cs-137 γ 源”、铅吸收片设为 0 mm、甄别阈值保持 80 道，开启 NaI(Tl) 闪烁探测器输出。进入“积分计数器”，从 500 V 到 1000 V 逐点改变高压采集计数与实际曝光（每点 10–20 s），每换一个高压前先暂停、保存并清空。同时在选定工作点（如 800 V）切换至“空源座”独立采集一段本底计数。
2. **甄别阈值扫描（积分甄别曲线）**：保持选定工作高压（800 V）、Cs-137 γ 源与 0 mm 铅片，在“积分计数器”上从低到高逐点改变甄别阈值（20–400 道），每点采集 10–20 s，同样逐点暂停、保存并清空，记录计数率随阈值的变化。
3. **工作点能谱标定与条件刻度验证**：保持工作高压 800 V，在装置页将源座切至“γ 刻度参考源”（不受铅片影响），进入“多道谱仪”采谱 30–60 s 并主动保存参考谱。在右栏“谱分析”分别为 Co-57（0.1221 MeV）与 Co-60（1.3325 MeV）两外峰选定孤立 ROI 计算重心，建立两点线性刻度并保存；再对 Cs-137（0.6617 MeV）中峰选区计算重心，检验换算能量与 0.6617 MeV 的偏差。随后先清空当前谱，再将高压短暂切至 900 V 采谱，观察谱峰右移且该 900 V 谱不适用原 800 V 刻度（而此前保存的 800 V 参考谱仍适用该刻度）；清空并切回 800 V 重新采谱后，原刻度自动恢复适用。
4. **铅吸收衰减测量**：保持工作高压 800 V 与已保存的 800 V 能量刻度，先在“空源座”下用多道谱仪独立采集 60 s 空源本底谱并保存、清空；再切回“Cs-137 γ 源”，依次改变铅吸收片厚度（0–20 mm），每点采集 30–60 s（厚铅处建议取 60 s）并逐点暂停、保存与清空。导出全部道谱后，在本地对各铅厚度源谱与空源本底谱使用同一全能峰 ROI 起止道扣除本底并读取峰心能量。

谱图覆盖 0–1023 全道范围，导出 CSV/JSON 包含全部道及零计数道。建立适用刻度后，谱图和 ROI 重心可用 MeV 表示；当所选谱的采集高压与刻度不匹配，或同一谱混采了多个不同高压时，谱仪自动退回道号显示。多道谱仪与积分计数器可独立启停、保存与导出，通用操作见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页将源座设为“Cs-137 γ 源”、铅吸收片设为 0 mm、甄别阈值保持 80 道，开启 NaI(Tl) 闪烁探测器输出。
2. 进入“积分计数器”，定时采集 15 s（或 10–20 s），依次在工作高压 **500、600、650、700、750、800、850、900、925、950、975、1000 V** 采集并保存读数（每点测完先保存、再清空后调下一高压）；并在 **800 V、空源座** 下采集 20 s 本底读数。绘制计数率-高压曲线，确认 800 V 位于可用坪区内。
3. 保持 **800 V、Cs-137 γ 源、0 mm 铅片**，在“积分计数器”上依次将甄别阈值设为 **20、40、80、150、220、260、300、330、360、400 道**，每点定时采集 15 s 并保存清空，记录积分甄别曲线。
4. 保持 **800 V**，在装置页将源座切至“γ 刻度参考源”，进入“多道谱仪”定时采集 60 s（课时紧张时可用 30 s）并保存参考谱。用 Co-57（0.1221 MeV）与 Co-60（1.3325 MeV）建立两点线性刻度并保存，用 Cs-137（0.6617 MeV）中峰检验偏差。
5. 清空当前谱，将高压短暂调至 **900 V** 采集 15 s 参考谱，观察峰位明显右移且 800 V 刻度提示不适用；清空并将高压调回 **800 V**，确认原刻度恢复适用（注意不要将 900 V 与 800 V 混采在同一份谱中）。
6. 保持 **800 V** 与 800 V 刻度，切至“空源座”在多道谱仪定时采集 60 s 空源本底谱并保存、清空；随后切回“Cs-137 γ 源”，依次将铅吸收片厚度设为 **0、2、4、6、8、10、12、16、20 mm**，每点定时采集 60 s（前几个薄铅点课时紧张时可用 30 s），每点测完先保存、再清空后换下一厚度。
7. 从“实验记录”导出全部积分计数记录、道谱（CSV/JSON）与能量刻度，或通过“下载整场实验”带走 \`.nuclemu\` 文件。

不同次采集存在泊松统计涨落，不要求复现同一组随机整数；重开实验后应以已保存记录的截止曝光与原始数据填表。

## 原始记录表

日期：________　记录人：________　设备：________

选定工作高压：________ V　参考谱名称：________　刻度名称：________　刻度系数及单位：________

800 V 积分本底记录名：________　实际曝光 / s：________　计数：________

800 V 多道空源本底谱名：________　实际曝光 / s：________

### 表 1：高压坪曲线记录（Cs-137，铅厚 0 mm，甄别阈值 80 道）

| 测点记录名 | 高压 V / V | 实际曝光 t / s | 积分计数 N | 总计数率 R = N/t / s⁻¹ | 备注 |
|---|---:|---:|---:|---:|---|
| HV-500 | 500 | | | | |
| HV-600 | 600 | | | | |
| HV-650 | 650 | | | | |
| HV-700 | 700 | | | | |
| HV-750 | 750 | | | | |
| HV-800 | 800 | | | | |
| HV-850 | 850 | | | | |
| HV-900 | 900 | | | | |
| HV-925 | 925 | | | | |
| HV-950 | 950 | | | | |
| HV-975 | 975 | | | | |
| HV-1000 | 1000 | | | | |

### 表 2：甄别阈值扫描记录（Cs-137，高压 800 V，铅厚 0 mm）

| 测点记录名 | 甄别阈值 / 道 | 实际曝光 t / s | 积分计数 N | 总计数率 R = N/t / s⁻¹ | 对应谱区特征 |
|---|---:|---:|---:|---:|---|
| THR-20 | 20 | | | | |
| THR-40 | 40 | | | | |
| THR-80 | 80 | | | | |
| THR-150 | 150 | | | | |
| THR-220 | 220 | | | | |
| THR-260 | 260 | | | | |
| THR-300 | 300 | | | | |
| THR-330 | 330 | | | | |
| THR-360 | 360 | | | | |
| THR-400 | 400 | | | | |

### 表 3：参考峰与 800 V 能量刻度记录

| 谱线 | 参考能量 / MeV | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV |
|---|---:|---:|---|---:|---:|---:|
| 低能峰（Co-57） | 0.1221 | | | | | |
| 中间峰（Cs-137，独立检验） | 0.6617 | | | | | |
| 高能峰（Co-60） | 1.3325 | | | | | |

### 表 4：铅吸收衰减测量记录（Cs-137，高压 800 V，固定全能峰 ROI 起止道：________）

| 测点记录名 | 铅厚 x / mm | 源谱实际曝光 t_源 / s | 源谱 ROI 计数 N_源 | 峰心能量 / MeV | 同 ROI 空源本底计数 N_底 | 净计数率 R_net / s⁻¹ | ln R_net |
|---|---:|---:|---:|---:|---:|---:|---:|
| Pb-0 | 0 | | | | | | |
| Pb-2 | 2 | | | | | | |
| Pb-4 | 4 | | | | | | |
| Pb-6 | 6 | | | | | | |
| Pb-8 | 8 | | | | | | |
| Pb-10 | 10 | | | | | | |
| Pb-12 | 12 | | | | | | |
| Pb-16 | 16 | | | | | | |
| Pb-20 | 20 | | | | | | |

填表时须使用各已保存记录的截止曝光，不能混填后续曝光。表 4 中所有铅厚度的源谱与空源本底谱必须采用完全相同的 ROI 起止道号；未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. **高压坪曲线与工作点选择**：绘制总计数率 R 随工作高压 V 变化的曲线，在图上标出阈下截止区、可用坪区与高压暗噪声陡升区，说明选择 800 V 作为工作点的物理依据。
2. **积分甄别曲线与多道能谱对照**：绘制 800 V 下总计数率随甄别阈值变化的曲线，结合同高压下 Cs-137 的多道道谱，解释甄别曲线在低道骤降、中道缓降、谷区平缓以及全能峰附近阶跃陡降的对应关系。
3. **条件能量刻度与高压敏感性**：给出 800 V 下两点线性刻度方程与 Cs-137（0.6617 MeV）中峰独立检验偏差；结合将高压切至 900 V 的观察结果，说明为何闪烁探测器的能量刻度必须与工作高压绑定。
4. **铅吸收衰减拟合与不确定度**：按泊松统计计算各铅厚度下全能峰净计数率的标准不确定度：
   \`\`\`text
   u(R_net) = sqrt(N_源 / t_源² + N_底 / t_底²)        （s⁻¹）
   u(ln R_net) = u(R_net) / R_net
   \`\`\`
   绘制 R_net(x) 随铅厚度 x 变化的半对数图（或 ln R_net 对 x 的线性图）并作线性拟合，由斜率求得线性衰减系数 μ（mm⁻¹ 与 cm⁻¹）、质量衰减系数 μ / ρ（取 ρ = 11.35 g/cm³，单位 cm²/g）及半值层 x₁/₂，与 NIST XCOM 铅在 0.6617 MeV 处的公开数据进行比较。
5. **物理思考**：
   - 比较各铅厚度下 Cs-137 全能峰的峰心能量是否随厚度变化，说明窄束 γ 射线穿透铅吸收片与带电粒子（如 α 粒子）穿过铝箔在能量变化机制上有何本质区别。
   - 若在测量铅衰减时将 ROI 选得过宽而混入大量康普顿连续谱，或忘记扣除空源本底，会对拟合结果产生什么影响？（提示：在本仿真单色窄束模型中，晶体内康普顿连续谱随铅厚按同一衰减系数衰减，妥善扣除空源本底后宽 ROI 主要影响半对数拟合的截距而非斜率；而在未扣空源本底时，厚铅端本底占比升高会怎样改变拟合斜率与半值层？）

## 公开参考

- [NIST XCOM: Photon Cross Sections Database](https://physics.nist.gov/PhysRefData/Xcom/html/xcom1.html)（铅在 0.6617 MeV 处的质量衰减系数）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（Co-57、Cs-137、Co-60 参考 γ 射线能量）
- Knoll, G. F., *Radiation Detection and Measurement*, 4th ed.（NaI(Tl) 闪烁探测器、光电倍增管增益与积分甄别原理）
`,gu=`# 穆斯堡尔透射谱

## 实验简介与目的

原子核在自由状态下发射或吸收 γ 射线时会因反冲而损失能量，使共振吸收难以发生；当放射核与吸收核束缚在固体晶格中时，反冲动量可由整个晶格共同承受，从而以一定几率发生无反冲的 γ 射线核共振吸收，即穆斯堡尔效应。⁵⁷Fe 的 14.4 keV 激发态自然线宽极窄，只需让 ⁵⁷Co(Rh) 放射源相对吸收体以毫米每秒量级做轴向运动，利用一阶多普勒效应即可精细扫描核能级的微小移动与分裂。

本实验通过等加速度驱动源座、多种铁基吸收体与 512 道多道定标器，在原生速度坐标（mm/s）上完成四项连续测量：采集空吸收体参考谱以检验并归一非均匀驻留与几何基线；测量室温 α-Fe 金属铁箔六线透射谱，建立并检验两点线性速度刻度，求得 ⁵⁷Fe 核激发态与基态磁矩比；改变扫描速度范围与单程／往返驱动模式，验证速度轴重标与镜像双程分辨；依次测量 310 不锈钢箔、亚硝基铁氰化钠（SNP）与赤铁矿（α-Fe₂O₃）吸收体，提取同质异能移、四极分裂与核处超精细磁场。

## 认识装置

在实验目录进入穆斯堡尔透射谱实验，先查看“实验装置”。粒子路径为 **速度驱动源座 → 吸收体支架 → 14.4 keV 比例计数器**，比例计数器将单道选能后的计数脉冲经信号电缆送入 **多道定标器**。新实验默认为空源座、最大驱动速度 8.0 mm/s、单程等加速度模式、空吸收体。

| 器材 | 作用与本课可观察量 |
|---|---|
| 速度驱动源座 | 切换空源座与 ⁵⁷Co(Rh) 穆斯堡尔源，并设定最大驱动速度（2.0–12.0 mm/s）与驱动模式（单程等加速度或往返等加速度）。空源座用于核对环境本底；装源后沿光轴做周期性等加速度往复扫描，以多普勒频移调制 14.4 keV γ 射线能量。 |
| 吸收体支架 | 在源座与探测器之间切换空吸收体、α-Fe 金属铁箔、310 不锈钢箔、亚硝基铁氰化钠（SNP）与 α-Fe₂O₃ 赤铁矿。空吸收体用于测定随相位道变化的参考基线，四种铁基样品用于速度刻度与超精细相互作用分析。 |
| 14.4 keV 比例计数器 | 探测穿过吸收体的 14.4 keV γ 射线，经单道选能后向多道定标器送出计数脉冲；其输出开关控制送往多道定标器的电信号通断。 |
| 多道定标器 | 与驱动相位同步地按时间顺序将透射计数分入 512 个相位道（道号 0–511），支持速度坐标（mm/s）两点线性刻度、ROI 选区读数与 CSV/JSON 全道导出；本课速度刻度绑定所选谱的最大驱动速度与驱动模式。 |

**真实实验与仿真对照**：真实的穆斯堡尔透射谱测量中还会伴随吸收体厚度效应以及更复杂的几何与电子学效应。本仿真聚焦多普勒速度调制、换向驻留与源位移几何基线、洛伦兹共振透射低谷，以及同质异能移、四极分裂与磁塞曼分裂的测量规律，以便学生集中掌握基线归一、速度刻度与超精细参数反演。

装置动画仅用于直观辨认装源状态、驱动往复方向、吸收体样品与信号连接，画面中的示意束流与往复位移不代表真实光子轨迹或计数，判断基线走势与吸收谷位置必须以多道定标器数据为准。比例计数器输出开关与多道定标器采集门各自独立控制：输出关闭而采集门开启时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；空源座且输出开启时存在均匀环境本底，关闭输出不能代替本底测量。

## 原理与测量量

### 1. 多普勒调制与相位道—速度映射

当 ⁵⁷Co(Rh) 源以相对吸收体的轴向速度 v 运动（约定源靠近吸收体为正速度 v > 0）时，入射到吸收体的 14.4 keV γ 射线能量产生一阶多普勒移动：

\`\`\`text
ΔE = (v / c) × E₀
\`\`\`

其中 E₀ ≈ 14.4125 keV、c 为光速，每 1 mm/s 的相对速度对应约 48.1 neV 的能量变化，恰好与 ⁵⁷Fe 核的超精细相互作用能级分裂处于同一量级。

多道定标器按等时间间隔将驱动扫描周期划分为 512 个相位道（k = 0–511）。在等加速度驱动下，相对速度随扫描相位线性变化，因此每个相位道中心对应唯一的速度值：

- **单程等加速度模式**：全部 0–511 道覆盖从 −v_max 到 +v_max 的单向线性扫描，速度随道号单调递增。
- **往返等加速度模式**：前半程 0–255 道为正向扫描（−v_max → +v_max，速度随道号递增），后半程 256–511 道为反向扫描（+v_max → −v_max，速度随道号递减），同一吸收体在全谱中呈现左右镜像的两套吸收谱。

### 2. 非均匀驻留、几何基线与空吸收体归一

在等加速度周期扫描中，驱动器在速度两端换向区有效驻留略高，使单程空吸收体计数率呈两端略高、中间略低的平滑弧形；在往返扫描模式下，按“源向吸收体与探测器靠近为正速度”的约定，每个半程内速度都会变号：正向半程（0–255 道）速度由负转正，前半段先背离探测器运动、在半程中点离探测器最远再折返，使立体角几何贡献为负；反向半程（256–511 道）速度由正转负，前半段先靠近探测器运动、在半程中点离探测器最近再折返，使立体角几何贡献为正。因此两半程总基线叠加共同驻留项后均仍为两端高、中间低，但正向半程中点更低且凹陷更深，反向半程中点更高且弧度较缓（将两半程镜像道空吸收体率作差 R₀(k) − R₀(511 − k) 抵消共同驻留项后，正向半程相对反向半程的几何差值为负）。因此，即使不放吸收体，透射计数率 R₀(k) 随相位道 k 也不是一条水平直线。

在共振速度附近，γ 射线被吸收核共振吸收后向各方向退激重发射，沿原透射方向进入探测器的计数率显著下降，形成**透射低谷**（而非传统能谱中的正峰）。为消除驱动驻留与几何立体角造成的弯曲基线，必须在与样品谱**完全相同的最大驱动速度与驱动模式**下采集空吸收体参考谱，按各自实际曝光将每道原始计数换算为计数率 R(k) = N(k) / t 与 R₀(k) = N₀(k) / t₀（单位 s⁻¹），逐道相除得到归一透射率：

\`\`\`text
T(k) = R(k) / R₀(k) = [N(k) / t] / [N₀(k) / t₀]
\`\`\`

归一后，远离共振处的透射率趋于平直常数（反映吸收体的非共振电子衰减），而共振吸收谷对称叠加在其下方，可由薄吸收体洛伦兹线型描述：

\`\`\`text
T(v) = B × [ 1 − Σ dⱼ × (Γⱼ / 2)² / ((v − vⱼ)² + (Γⱼ / 2)²) ]
\`\`\`

其中 B 为非共振透射平台，vⱼ、dⱼ、Γⱼ 分别为第 j 条共振吸收谷的谷心速度、相对谷深与半高全宽（FWHM）。

### 3. α-Fe 六线标定与条件速度刻度

室温下的铁磁金属 α-Fe 箔是穆斯堡尔谱学公认的速度刻度标准样品。⁵⁷Fe 基态自旋 I_g = 1/2（磁分裂为 2 个磁子能级，间距记为 Δ_g）、14.4 keV 激发态自旋 I_e = 3/2（磁分裂为 4 个等距磁子能级，间距记为 Δ_e）。受磁偶极跃迁选择定则 Δm = 0, ±1 限制，允许出现 6 条共振吸收线，且相对室温 α-Fe 中心对称分布。其公认室温参考线位（相对 α-Fe 零速中心）为：

\`\`\`text
线 1：−5.312 mm/s    线 2：−3.076 mm/s    线 3：−0.840 mm/s
线 4：+0.840 mm/s    线 5：+3.076 mm/s    线 6：+5.312 mm/s
\`\`\`

相邻谱线间距直接给出基态与激发态的磁分裂（均以 mm/s 计）：

\`\`\`text
Δ_g = (v₄ − v₂) = (v₅ − v₃)
Δ_e = (v₂ − v₁) = (v₃ − v₂) = (v₅ − v₄) = (v₆ − v₅)
\`\`\`

由于 ⁵⁷Fe 基态与激发态核磁矩符号相反（μ_g > 0，μ_e < 0），两者比值由分裂间距直接决定：

\`\`\`text
μ_e / μ_g = −3 × (Δ_e / Δ_g)
\`\`\`

在单程等加速度模式下，多道定标器支持用任意两个已知速度对应的道号建立两点线性速度刻度：

\`\`\`text
b = (v₆ − v₁) / (c₆ − c₁)        （mm/s 每道）
v(c) = v₁ + b × (c − c₁)
\`\`\`

**重要提示**：多道定标器界面的 ROI 重心工具是按“道计数加权”设计的，适合正峰定位，并不适合直接用来求透射低谷的谷心；若直接对低谷区域取计数加权平均，结果会被谷两侧的高基线拉偏。因此，准确谷心必须先导出空吸收体谱与样品谱的 CSV/JSON 数据，在本地完成基线归一 T(k) = R(k) / R₀(k) 后，对归一透射低谷做局部谷心定位或洛伦兹拟合得到准确道号 c₁、c₆，再回填至多道定标器完成 mm/s 两点速度刻度。

速度刻度仅用于单程等加速度谱，其适用性绑定于**所选谱本身记录的最大驱动速度与驱动模式**（往返等加速度谱因前后半程速度方向相反，工作台按原始道号显示供导出后分程分析，不建立全域两点线性速度刻度）。在相同单程工况下切换不同吸收体（如从 α-Fe 换为 310 不锈钢、SNP 或 α-Fe₂O₃）或切回空源座时，当前已应用的单程速度刻度保持有效；一旦改变最大驱动速度（例如从 8.0 mm/s 改为 4.0、10.0 或 12.0 mm/s）或将单程切换为往返模式，相位道与速度的对应关系改变，新采集的谱自动不适用旧刻度并退回道号显示，而此前在原工况下已保存的历史谱仍保留各自绑定的刻度。还须注意：多道定标器同时只维护**一份**当前生效刻度；如果在 10.0 mm/s 下应用了新的速度刻度，再切回 8.0 mm/s 采集**新谱**时，并不会自动恢复早先的 8.0 mm/s 刻度——此时在“当前谱”切回查看先前保存的 8.0 mm/s 历史谱仍显示原绑定刻度，但对新采集的 8.0 mm/s 谱须先从“实验记录”导出已保存的 8.0 mm/s 刻度 JSON 文件并在谱分析中点击“载入刻度”（或重新输入 8.0 mm/s 两点并点击“应用刻度”）。因此建议在建立 8.0 mm/s 刻度后，先连续完成 8.0 mm/s 下的全部样品采集，再扩窗建立 10.0 mm/s 刻度。

### 4. 三种超精细相互作用的观测量

相对室温 α-Fe 零速中心（δ = 0），吸收体的三条关键超精细物理信息可由标定后的吸收谷速度 vⱼ 直接提取：

1. **同质异能移（δ，isomer shift）**：反映吸收核与参考核处 s 电子云密度差异引起的整体谱线平移。无分裂单线吸收体（如顺磁 310 不锈钢）的单一吸收谷位置即为 δ = v₁；对称四极双峰吸收体（如 SNP）的双谷中点即为 δ = (v₁ + v₂) / 2。
2. **电四极分裂（ΔE_Q，quadrupole splitting）**：在非立方对称电荷环境中，核处电场梯度与 I_e = 3/2 激发态核电四极矩相互作用，将激发态分裂为 ±3/2 与 ±1/2 两能级，形成对称双峰（如 SNP），两谷间距即为 ΔE_Q = v₂ − v₁。
3. **磁超精细分裂与一阶四极位移（B_hf 与 ε）**：在铁磁或反铁磁有序氧化物（如 α-Fe₂O₃ 赤铁矿）中，核同时处于强超精细磁场与较弱电场梯度中，形成 6 条不等间距吸收谷。其各超精细参数可由 6 个谷心速度直接反演：

\`\`\`text
Δ_g = [(v₄ − v₂) + (v₅ − v₃)] / 2
ε   = [(v₆ − v₅) − (v₂ − v₁)] / 4
δ   = (v₁ + v₂ + v₅ + v₆) / 4
B_hf = B_hf(α-Fe) × [(v₆ − v₁) / (v₆ − v₁)_α-Fe] = B_hf(α-Fe) × [Δ_g / Δ_g(α-Fe)]
\`\`\`

其中公认室温 α-Fe 超精细磁场标准值为 B_hf(α-Fe) = 33.0 T（对应的外线全跨度为 10.624 mm/s，基态分裂为 3.916 mm/s）。

## 测量与刻度

**规范切换原则**：每更换一次吸收体、最大驱动速度或驱动模式前，都应先在多道定标器上**暂停、保存并清空**当前谱，再调整装置参数并开始新一轮采集，避免不同吸收体或不同扫描工况的数据混采在同一份道谱中。

1. **空源本底与空吸收体基线采集（8.0 mm/s 单程）**：
   - 在装置页保持空源座与空吸收体，开启 14.4 keV 比例计数器输出，在多道定标器采集 20–30 s 空源本底谱并保存、清空，核对无源环境本底水平。
   - 装入“Co-57(Rh) 穆斯堡尔源”，保持最大驱动速度 8.0 mm/s、单程等加速度、空吸收体，采集 60 s（课时紧张时可取 30 s）空吸收体参考谱并保存、清空。导出 CSV/JSON 观察全谱计数率在两端换向区略高于中心的平滑弯曲特征。
2. **α-Fe 六线透射谱采集与两点速度刻度（8.0 mm/s 单程）**：
   - 保持 8.0 mm/s 单程驱动，将吸收体切换为“α-Fe 金属铁箔”，采集 60 s 透射谱并保存（不要立刻清空或先保存好再导出）。
   - 导出空吸收体参考谱与 α-Fe 透射谱的 CSV/JSON 文件，在本地计算归一透射谱 T(k) = R(k) / R₀(k)，辨识 6 条对称洛伦兹吸收谷，拟合或精确定位 6 个谷心道号 c₁–c₆。
   - 回到多道定标器右栏“谱分析”，填入 1、6 外线拟合道号 c₁、c₆ 及标准速度 −5.312、+5.312 mm/s，建立并保存 8.0 mm/s 单程速度刻度（单位 mm/s）。用该刻度将 2、3、4、5 内线道号换算为速度，与标准值 ±3.076、±0.840 mm/s 核对线性精度。
3. **8.0 mm/s 单线与四极双峰样品测量（趁 8.0 mm/s 刻度当前生效连续完成）**：
   - 保持 8.0 mm/s 单程与已应用保存的 8.0 mm/s 速度刻度，先保存并清空 α-Fe 谱，再依次将吸收体切换为 **310 不锈钢箔** 与 **亚硝基铁氰化钠 SNP**，每件样品采集 60 s 透射谱，逐一暂停、保存并清空。
4. **扫描速度范围、宽六线谱与往返驱动模式验证**：
   - 先保存并清空当前谱，将最大驱动速度改为 **4.0 mm/s**（单程），先在空吸收体下采集 30–60 s 参考基线谱并保存清空，再切换为 α-Fe 箔采集 30–60 s 透射谱并保存。观察原 8.0 mm/s 刻度对新谱自动失效并退回道号显示（切回“当前谱”查看此前保存的 8.0 mm/s 历史谱时仍保留其绑定刻度），且 α-Fe 最外侧 1、6 两线移出窗口，仅余内侧 4 线；在本地用 4.0 mm/s 同工况空吸收体参考谱对 4.0 mm/s α-Fe 谱做基线归一。
   - 先保存并清空，切回 8.0 mm/s 单程（此时尚未应用其他新刻度，8.0 mm/s 刻度仍为当前生效刻度），切换吸收体为 **α-Fe₂O₃ 赤铁矿**，采集 30 s 谱并保存，观察外侧 1、6 线超出 ±8.0 mm/s 窗口而仅见 4 线；随后保存并清空，将最大驱动速度扩至 **10.0 mm/s**（或 12.0 mm/s），在相同 10.0 mm/s 单程工况下分别采集空吸收体参考谱、α-Fe 标定谱与 α-Fe₂O₃ 样品谱（各 60 s，逐个保存清空），确认赤铁矿全部 6 条吸收谷完整落入窗口，并用同工况 α-Fe 谱建立并应用新的 10.0 mm/s 速度刻度。若在应用 10.0 mm/s 刻度后还需回到 8.0 mm/s 补采新谱，先前已保存的 8.0 mm/s 历史谱仍各自保留原刻度，但新采 8.0 mm/s 谱不会自动切回旧刻度，需从“实验记录”导出 8.0 mm/s 刻度 JSON 并点击“载入刻度”（或重新填入两点点击“应用刻度”）。
   - 先保存并清空，设回 8.0 mm/s 并将驱动模式切至 **往返等加速度**，分别采集空吸收体（30–60 s）与 α-Fe 箔（60 s）透射谱并保存。确认往返谱按原始道号显示且不适用单程速度刻度（工作台亦不支持对往返谱建立全域两点线性刻度）；导出后观察 0–255 道正向半程与 256–511 道反向半程呈现左右镜像的两组六线谱，以及两半程均呈边高中低、但正向半程中点更低且凹陷更深、反向半程中点更高且弧度较缓的不对称基线（对 0–255 道的镜像对应道计算 R₀(k) − R₀(511 − k)，可分离出为负的源位移立体角几何贡献），并检验逐道基线归一的效果。
   - 从“实验记录”导出全部道谱（CSV/JSON）与速度刻度，或通过“下载整场实验”带走 \`.nuclemu\` 文件，在本地完成基线归一、洛伦兹谷拟合与超精细参数计算。**注意单项交换 CSV 的跨窗汇总**：从“实验记录”勾选单项记录导出的交换 CSV 按采样窗逐道写出（每窗包含 0–511 共 512 行，并重复标注该窗的 \`exposure_s\`），本地分析时须先按道号（0–511）跨全部采样窗对 \`counts\` 求和得到每道总计数，而每个采样窗的 \`exposure_s\` 只取一次再累加为总实际曝光，切勿把同一窗 512 行的 \`exposure_s\` 重复相加。

谱图覆盖 0–511 全道范围，导出 CSV/JSON 包含全部 512 个相位道及零计数道。通用采集控制、保存截止点、载入与重开说明见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页保持空源座、空吸收体、8.0 mm/s 单程，开启 14.4 keV 比例计数器输出；进入“多道定标器”定时采集 20 s 空源本底谱，保存为 \`BG-8\` 并清空。
2. 装入“Co-57(Rh) 穆斯堡尔源”，保持 8.0 mm/s 单程、空吸收体，定时采集 60 s（课时紧张时可取 30 s）参考基线谱，保存为 \`EMPTY-8\` 并清空。
3. 切换吸收体为“α-Fe 金属铁箔”，保持 8.0 mm/s 单程，定时采集 60 s，保存为 \`AFE-8\` 并清空。导出 \`EMPTY-8\` 与 \`AFE-8\`，在本地归一并求出 6 条吸收谷精确道号；回到工作台用 1、6 线道号与 −5.312、+5.312 mm/s 建立并保存 8.0 mm/s 单程速度刻度 \`CAL-8\`。
4. 保持 8.0 mm/s 单程与当前生效的 \`CAL-8\`，趁尚未切换至 10.0 mm/s 刻度前依次切换吸收体为“310 不锈钢箔”和“亚硝基铁氰化钠 SNP”，各定时采集 60 s，分别保存为 \`SS310-8\` 与 \`SNP-8\`（每次切换前先保存再清空）。
5. 将最大驱动速度改为 **4.0 mm/s**（单程），先切至空吸收体定时采集 30–60 s 保存为 \`EMPTY-4\` 并清空；再切至“α-Fe 金属铁箔”定时采集 30–60 s 保存为 \`AFE-4\` 并清空，核对原 \`CAL-8\` 刻度不适用于 \`AFE-4\`（而切回查看 \`AFE-8\` 等历史谱时仍保留其绑定 \`CAL-8\`）且仅余 4 条内线。
6. 设回 8.0 mm/s 单程，切换吸收体为“α-Fe₂O₃ 赤铁矿”，定时采集 30 s 保存为 \`HEM-8\`，确认外侧两线超界仅见 4 线；清空。
7. 将最大驱动速度扩至 **10.0 mm/s**（单程），依次采集空吸收体（\`EMPTY-10\`，60 s）、α-Fe 箔（\`AFE-10\`，60 s）与 α-Fe₂O₃ 赤铁矿（\`HEM-10\`，60 s），每谱测完先保存再清空。在本地由 \`EMPTY-10\` 与 \`AFE-10\` 求取 1、6 线精确道号并建立、应用和保存 10.0 mm/s 速度刻度 \`CAL-10\`（应用 \`CAL-10\` 后，已保存的 8.0 mm/s 历史谱仍保留各自绑定的 \`CAL-8\`；若此后需再切回 8.0 mm/s 补采新谱，须先从“实验记录”导出 \`CAL-8\` JSON 并用“载入刻度”载入，或重新输入两点点击“应用刻度”）。
8. 设回 8.0 mm/s 并将驱动模式切至 **往返等加速度**，分别采集空吸收体（\`EMPTY-8-BI\`，30–60 s）与 α-Fe 箔（\`AFE-8-BI\`，60 s），保存并清空，验证往返谱按原始道号显示（不适用单程刻度且不可建立全域线性刻度）及正反半程镜像谱与不对称基线。
9. 从“实验记录”导出全部道谱（CSV/JSON）与刻度，并下载整场 \`.nuclemu\` 存档用于课后本地拟合与报告撰写（处理单项导出 CSV 时，按道号跨窗累加 \`counts\`，每个 \`window\` 的 \`exposure_s\` 只计一次）。

不同次采集存在泊松统计涨落，不要求复现同一组随机整数；重开实验后应以已保存记录的截止曝光与导出原始道谱填表。

## 原始记录表

日期：________　记录人：________　设备：________

空源本底谱名（\`BG-8\`）：________　实际曝光 / s：________　全谱总计数：________　平均单道率 / s⁻¹：________

8.0 mm/s 空吸收体基线谱名（\`EMPTY-8\`）：________　实际曝光 / s：________　刻度名称（\`CAL-8\`）：________　刻度斜率 / (mm/s·道⁻¹)：________

4.0 mm/s 空吸收体基线谱名（\`EMPTY-4\`）：________　实际曝光 / s：________

10.0 mm/s 空吸收体基线谱名（\`EMPTY-10\`）：________　实际曝光 / s：________　刻度名称（\`CAL-10\`）：________　刻度斜率 / (mm/s·道⁻¹)：________

### 表 1：8.0 mm/s 单程 α-Fe 六线归一定位与速度刻度验证

| 谱线序号 | 参考速度 / (mm/s) | 拟合谷心道号 c | 刻度换算速度 v / (mm/s) | 速度偏差 Δv / (mm/s) | 归一相对谷深 | 拟合线宽 Γ / (mm/s) | 用途 |
|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | −5.312 | | | | | | 标定外线 |
| 2 | −3.076 | | | | | | 独立检验 |
| 3 | −0.840 | | | | | | 独立检验 |
| 4 | +0.840 | | | | | | 独立检验 |
| 5 | +3.076 | | | | | | 独立检验 |
| 6 | +5.312 | | | | | | 标定外线 |

### 表 2：扫描速度范围与单程／往返驱动模式对照记录

| 测点记录名 | 吸收体 | 最大速度 / (mm/s) | 驱动模式 | 实际曝光 / s | 刻度是否适用 | 可见吸收谷数 | 基线与谱形观察摘要 |
|---|---|---:|---|---:|---|---:|---|
| EMPTY-8 | 空吸收体 | 8.0 | 单程等加速度 | | | 0 | |
| EMPTY-4 | 空吸收体 | 4.0 | 单程等加速度 | | | 0 | |
| AFE-4 | α-Fe | 4.0 | 单程等加速度 | | | | |
| HEM-8 | α-Fe₂O₃ | 8.0 | 单程等加速度 | | | | |
| HEM-10 | α-Fe₂O₃ | 10.0 | 单程等加速度 | | | | |
| EMPTY-8-BI | 空吸收体 | 8.0 | 往返等加速度 | | | 0 | |
| AFE-8-BI | α-Fe | 8.0 | 往返等加速度 | | | | |

### 表 3：铁基吸收体归一透射谱谷心与超精细参数记录

| 吸收体（记录名） | 扫描工况与刻度 | 实际曝光 / s | 拟合谷心速度 vⱼ / (mm/s) | 同质异能移 δ / (mm/s) | 四极分裂 ΔE_Q 或位移 ε / (mm/s) | 超精细磁场 B_hf / T |
|---|---|---:|---|---:|---:|---:|
| α-Fe（\`AFE-8\`） | 8.0 mm/s 单程 / \`CAL-8\` | | | | | |
| 310 不锈钢（\`SS310-8\`） | 8.0 mm/s 单程 / \`CAL-8\` | | | | | |
| SNP（\`SNP-8\`） | 8.0 mm/s 单程 / \`CAL-8\` | | | | | |
| α-Fe₂O₃（\`HEM-10\`） | 10.0 mm/s 单程 / \`CAL-10\` | | | | | |

填表时须使用各已保存记录的截止曝光与对应工况的空吸收体参考谱，不能混用不同工况的基线或后续曝光；未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. **基线归一与不确定度计算**：利用 \`EMPTY-8\` 与 \`EMPTY-8-BI\` 绘制单程与往返模式下空吸收体单道计数率 R₀(k) 随相位道 k 的变化曲线，定量比较边缘与中心、正向半程与反向半程的基线起伏幅度，并计算往返镜像半差 [R₀(k) − R₀(511 − k)] / 2（0–255 道）验证正向半程中点最远导致的负几何差值。对各样品谱按同工况空吸收体参考谱（如用 \`EMPTY-4\` 归一 \`AFE-4\`、\`EMPTY-8\` 归一 8.0 mm/s 样品、\`EMPTY-10\` 归一 10.0 mm/s 样品、\`EMPTY-8-BI\` 归一 \`AFE-8-BI\`）逐道计算归一透射率 T(k) = R(k) / R₀(k)（若使用单项导出 CSV，先按道号跨窗累加 \`counts\`，每窗 \`exposure_s\` 只取一次），并按泊松统计估算每道归一透射率的标准不确定度：
   \`\`\`text
   u(T(k)) = T(k) × sqrt( 1 / N(k) + 1 / N₀(k) )
   \`\`\`
   比较基线归一前后 α-Fe 透射谱（尤其在往返模式下）的视觉与拟合差异，说明为何不能忽略非均匀驻留与几何基线。
2. **α-Fe 速度刻度与核磁矩比**：用 8.0 mm/s 单程 α-Fe 归一谱的 1、6 外线拟合道号建立两点线性速度刻度，给出刻度方程与 2、3、4、5 内线的独立检验偏差；由 6 条线间距分别求出基态分裂 Δ_g、激发态分裂 Δ_e 及激发态与基态核磁矩比 μ_e / μ_g = −3 Δ_e / Δ_g（附不确定度），并与公开核数据文献值比较。
3. **扫描窗口、条件刻度与往返镜像**：结合 \`AFE-4\`、\`HEM-8\`、\`HEM-10\` 与 \`AFE-8-BI\` 的实测结果，说明为什么速度刻度必须同时绑定最大驱动速度与驱动模式；分别提取往返谱正向半程（0–255 道）与反向半程（256–511 道）中 α-Fe 六条吸收谷的道号，验证两者是否关于半程边界镜像对称，并比较往返模式与单程模式在相同最大速度下的每道速度步长差异。
4. **三种铁基吸收体的超精细参数反演**：
   - 在 8.0 mm/s 刻度下对 310 不锈钢单线与 SNP 四极双峰做洛伦兹吸收谷拟合，求出各自的同质异能移 δ、SNP 的四极分裂 ΔE_Q 及谷宽与不确定度；
   - 在 10.0 mm/s 刻度下对 α-Fe₂O₃ 赤铁矿六线谱做洛伦兹拟合，由六线位置反演同质异能移 δ、一阶四极位移 ε、基态与激发态分裂 Δ_g、Δ_e、核磁矩比 μ_e / μ_g 及室温超精细磁场 B_hf（以室温 α-Fe 的 33.0 T 标准磁场换算），并检查四组线间距差异如何揭示非零一阶四极位移。
5. **物理思考**：
   - 为什么多道定标器界面的 ROI 计数加权重心适合定位正峰，却不适合直接定位穆斯堡尔透射低谷的谷心？如果直接在未归一的原谱上取最低计数单道作为谷心，会引入哪些系统与统计误差？
   - 对比 310 不锈钢（单线）、SNP（双峰）、α-Fe（对称六线）与 α-Fe₂O₃（非对称六线）四种谱形，从铁离子所处的局部电荷对称性与磁有序状态出发，解释为什么四类含铁材料呈现出截然不同的共振谱线结构。

## 公开参考

- [MIT Junior Lab: Mössbauer Spectroscopy Lab Guide](https://web.mit.edu/shawest/Public/jlab/Mossbauer/labguide.pdf)（⁵⁷Fe 14.4 keV 穆斯堡尔效应、α-Fe 速度标定、等加速度扫描与超精细相互作用）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（⁵⁷Co 衰变纲图与 ⁵⁷Fe 14.4 keV 能级核磁矩及寿命参考数据）
- Gütlich, P., Bill, E., & Trautwein, A. X., *Mössbauer Spectroscopy and Transition Metal Chemistry*, Springer（同质异能移、四极分裂与磁超精细相互作用理论及典型铁化合物参考值）
`,bu=`# X 射线能谱与衰减

## 实验简介与目的

35 kV 钼（Mo）靶 X 射线管发出的辐射由连续轫致辐射谱与叠加其上的 Mo Kα、Mo Kβ 特征 X 射线峰共同组成。硅 PIN 探测器具有良好的低能 X 射线能量分辨能力，配合多道谱仪可以清晰分辨特征谱线与连续谱形，并在扣除局部连续本底后测量单色特征峰穿过不同金属吸收片时的窄束指数衰减。

本实验先使用多线 X 射线刻度参考源建立并独立检验多道谱仪的 keV 能量刻度，再观测 Mo 靶特征峰、连续轫致辐射谱及其高能截止端；随后通过改变铝（Al）箔与铜（Cu）箔厚度测定 Mo Kα 特征峰的线性衰减系数、质量衰减系数与半值层，比较不同原子序数材料的吸收本领，并利用锆（Zr）箔的 K 吸收边观测对 Mo Kβ 的选择性滤波效应与连续谱吸收边阶跃。

## 认识装置

在实验目录进入 X 射线能谱与衰减实验，先查看“实验装置”。粒子路径为 **X 射线源座 → 金属吸收片架 → 硅 PIN X 射线探测器**，硅 PIN X 射线探测器将脉冲幅度信号经信号电缆送入 **多道谱仪**。新实验默认为空源座、吸收材料为铝箔（Al · 250 µm/片）、吸收片片数为 0 片。

| 器材 | 作用与本课可观察量 |
|---|---|
| X 射线源座 | 切换空源座、Mo 靶 X 射线源（35 kV）与 X 射线刻度参考源。空源座用于确认低计数环境本底；Mo 靶 X 射线源发出的射线穿过金属吸收片架照射探测器；X 射线刻度参考源直接面向探测器（吸收片架让开），不受吸收材料与片数影响，用于建立并检验多道谱仪的 keV 能量刻度。 |
| 金属吸收片架 | 在源座与探测器之间放入 0–8 片整数片数的金属吸收片，可切换三种材料：铝箔 Al（Z = 13，密度 ρ = 2.6989 g/cm³，单片 250 µm）、铜箔 Cu（Z = 29，密度 ρ = 8.960 g/cm³，单片 20 µm）与锆箔 Zr（Z = 40，密度 ρ = 6.506 g/cm³，单片 25 µm），仅作用于 Mo 靶 X 射线源。 |
| 硅 PIN X 射线探测器 | 将入射 X 射线光子沉积的能量转换为与能量成正比的电脉冲。输出开关控制送往多道谱仪的电信号通断。 |
| 多道谱仪 | 按脉冲幅度将计数分入 1024 个道（道号 0–1023）形成道谱，支持 ROI 选峰计算重心与两点线性能量刻度（能量单位为 keV）。 |

**真实实验与仿真对照**：真实的 X 射线能谱测量中还会伴随探测晶体与吸收片引入的次级散射以及更复杂的电子学与几何效应。本仿真聚焦 35 kV 钼靶特征 X 射线与连续轫致辐射谱、多道能量刻度、窄束条件下不同金属吸收片的指数衰减规律以及 K 吸收边选择性滤波效应，将透射能谱简化为 Mo Kα 与 Mo Kβ 特征峰、经吸收片按能量逐道过滤的连续轫致辐射谱与平滑低计数环境本底的叠加。

装置动画仅用于直观辨认当前源模式、吸收材料、片数与信号连接状态，画面中的示意束流与背景点不代表真实光子轨迹或计数，判断峰位与计数率必须以多道谱仪为准。硅 PIN X 射线探测器输出开关与多道谱仪采集门各自独立控制：输出关闭而谱仪开门时，谱仪仍累计**实际曝光**（即有效测量时间），但新增计数为零；空源座且输出开启时存在平滑环境本底，关闭输出不能代替本底测量。

## 原理与测量量

### 1. Mo 靶 X 射线能谱的产生

加速电压为 35 kV 的电子束轰击钼靶时，电子在靶核库仑场中骤然减速产生连续轫致辐射，其最高光子能量受加速电压限制，在 35 keV 处呈现高能截止端（杜安-亨特极限）；同时低能连续 X 射线会被管窗与固有滤波强烈吸收，使无吸收片时的连续谱呈现先升后降的拱形分布。

当入射电子动能高于钼原子的 K 壳层电子结合能时，会电离内壳层电子形成空位，L、M 等外层电子跃迁填补空位并辐射出能量确定的特征 X 射线。本实验可清晰分辨钼的两组主特征峰：Mo Kα（17.444 keV）与 Mo Kβ（19.608 keV）。

### 2. 多道谱仪的 keV 能量刻度与适用条件

多道谱仪将硅 PIN 探测器输出的脉冲幅度量化为 0–1023 道。在固定探测器电子学增益下，道号 c 与光子能量 E（单位 keV）之间近似满足线性关系：

\`\`\`text
b = (E₂ − E₁) / (c₂ − c₁)        （keV/道）
E(c) = E₁ + b × (c − c₁)
\`\`\`

本课采用 X 射线刻度参考源提供的三条孤立单色参考谱线——Fe-55 的 Mn Kα（5.895 keV）、Am-241 的 Np Lα（13.946 keV）与 Am-241 的 γ 线（26.345 keV）——用两外峰（5.895 keV 与 26.345 keV）建立两点线性刻度，再用中间峰（13.946 keV）独立检验刻度线性偏差。由于本装置探测器增益保持不变，所建立的 keV 能量刻度跨源模式、吸收材料与吸收片片数均保持适用；某份谱是否以 keV 显示物理坐标，取决于所选谱是否已关联或应用这份有效刻度。

### 3. 窄束指数衰减、质量衰减系数与 K 吸收边

单色 X 射线在窄束准直条件下穿过厚度为 x 的均匀金属吸收片时，透射光子强度（对应多道谱仪中扣除连续本底后的特征峰净计数率）服从指数衰减定律：

\`\`\`text
I(x) = I₀ × exp(−μ × x) = I₀ × exp[−(μ / ρ) × (ρ × x)]
ln R_net(x) = ln R_net(0) − μ × x
\`\`\`

其中 μ 为线性衰减系数，ρ 为吸收材料密度，m = ρ × x 为吸收片面密度（注意单位换算：1 mm = 1000 µm = 0.1 cm，1 g/cm² = 1000 mg/cm²）。若线性拟合中厚度 x 以 mm 计，斜率给出 μ 的单位为 mm⁻¹；换算质量衰减系数 μ / ρ（单位 cm²/g，便于与 NIST 数据表比较）时，须先将 μ(mm⁻¹) 乘以 10 换算为 cm⁻¹，再除以材料密度 ρ（g/cm³）。半值层（使单色特征峰净计数率衰减为一半所需的厚度）为：

\`\`\`text
x₁/₂ = ln 2 / μ
\`\`\`

在 X 射线能段，光电效应是决定吸收本领的主导机制：原子序数 Z 越大的材料对同能量 X 射线的质量衰减系数通常显著更高；且在远离吸收边时，μ / ρ 随光子能量升高而快速下降，因此连续轫致辐射谱穿过吸收片后低能部分衰减更快，谱形发生“硬化”。当光子能量刚好跨越吸收材料某电子壳层的结合能（例如锆 Zr 的 K 吸收边位于 17.998 keV）时，新增该壳层光电电离通道使质量衰减系数向上发生突变。由于 Mo Kα（17.444 keV）略低于 Zr K 吸收边，而 Mo Kβ（19.608 keV）高于 Zr K 吸收边，适当厚度的锆箔能够强烈衰减 Mo Kβ 同时保留相当比例的 Mo Kα，成为典型的 Kβ 滤光片。

### 4. 局部连续本底线性扣除与统计不确定度

Mo Kα 与 Mo Kβ 特征峰叠加在随吸收片厚度变化的连续轫致辐射谱之上，不能简单用空源座本底谱替代峰下连续本底。分析导出的全道谱数据时，围绕所测特征峰选定固定宽度的峰区 ROI（设起止道含两端共 M 道，区内总计数为 N_ROI），并在峰区左右两侧紧邻的平坦连续谱区各取宽度相同的本底带（各 W 道，左、右本底带计数分别为 N_L、N_R，均不含特征峰翼）：

\`\`\`text
B_est = (M / (2 × W)) × (N_L + N_R)
N_net = N_ROI − B_est
R_net = N_net / t        （s⁻¹）
\`\`\`

当取 W = M 时上式简化为 B_est = (N_L + N_R) / 2；当取两侧各半宽（W = M / 2，即两侧本底带总宽等于峰区宽度 M）时，B_est = N_L + N_R。按泊松统计与独立道误差传播，净计数率及对数净计数率的标准不确定度为：

\`\`\`text
u(R_net) = sqrt(N_ROI + (M / (2 × W))² × (N_L + N_R)) / t        （s⁻¹）
u(ln R_net) = u(R_net) / R_net
\`\`\`

在强衰减低计数测点（例如厚吸收片或 4 片锆箔下的 Mo Kβ），受泊松统计涨落影响，扣除局部连续本底后可能出现非正净计数率（R_net ≤ 0）。这属于合法的统计涨落：原始记录表中须如实保留原始 ROI 计数、所用侧带计数、带符号的净计数率 R_net 及其标准不确定度 u(R_net)，对该测点不计算 ln R_net 与 u(ln R_net)，也不纳入半对数线性拟合（切勿改为零或人为凑正）。

同一谱的局部本底带已经同时包含该厚度下的连续轫致辐射与平滑环境本底，扣除局部本底带后不必再额外减去空源座本底谱，以免重复扣除环境本底。特别地，在使用锆（Zr）箔观测 K 吸收边与滤波效应时，各工况的扣底与误差公式按有无吸收边区分：

- **共用 0 片 Mo 靶谱（Mo-0）**：无锆箔吸收边影响，Mo Kα 与 Mo Kβ 均采用上述**双侧对称**连续谱带扣底及对应的 u(R_net) 公式；
- **锆箔有箔谱（1、2、4 片）的 Mo Kα（17.444 keV）**：因 Zr 的 K 吸收边（17.998 keV）紧邻 Mo Kα 高能侧，若右侧本底带越过 18.0 keV 将落入吸收边之后的低计数区而低估峰下连续本底，故保持与 Mo-0 相同的 Mo Kα 峰区 ROI，改用**左单侧**（完全低于 18.0 keV，宽 W 道）平滑连续谱带估算峰下本底与标准不确定度（见下方左单侧公式）；
- **锆箔有箔谱（1、2、4 片）的 Mo Kβ（19.608 keV）**：位于 Zr K 吸收边之上，其左右两侧本底带只要均高于 18.4 keV 即可与 Mo-0 一致继续采用**双侧对称**线性扣底及双侧 u(R_net) 公式；若 4 片锆箔下出现 R_net ≤ 0，同样保留原始计数、带符号净率与 u(R_net)，不计算对数及其不确定度且不纳入对数拟合。

左单侧连续本底扣除与误差传播公式为：

\`\`\`text
B_est,L = (M / W) × N_L
N_net = N_ROI − B_est,L
R_net = N_net / t        （s⁻¹）
u(R_net) = sqrt(N_ROI + (M / W)² × N_L) / t        （s⁻¹）
\`\`\`

## 测量与刻度

每次切换源模式、吸收材料或吸收片片数前，都应先暂停、保存并清空当前谱，再调整装置并采集新工况，避免不同源或不同厚度的计数混采在同一份谱中。

1. **建立并检验 keV 能量刻度**：在装置页将 X 射线源座切至“X 射线刻度参考源”（此时吸收片架自动让开，不受吸收材料与片数影响），开启硅 PIN X 射线探测器输出。进入“多道谱仪”定时采集 60 s（课时紧张时可用 30 s）并保存参考谱。在右栏“谱分析”分别为低能峰 Mn Kα（5.895 keV）与高能峰 Am-241 γ（26.345 keV）选定孤立 ROI 计算重心，建立两点线性 keV 刻度并保存；再对中间峰 Np Lα（13.946 keV）选区计算重心，检验换算能量与 13.946 keV 的偏差。完成后清空当前谱。
2. **采集空源本底与 Mo 靶原始能谱**：保持已保存的 keV 刻度，先在“空源座”下采集 60 s 空源本底谱并保存、清空，确认环境本底低计数且无杂峰。随后将源座切至“Mo 靶 X 射线源（35 kV）”、片数保持 0 片，采集 60 s 原始 Mo 靶能谱并保存、清空，辨认 Mo Kα（17.444 keV）、Mo Kβ（19.608 keV）双峰、拱形连续轫致辐射谱及 35 keV 附近的高能截止端。
3. **铝（Al）箔与铜（Cu）箔窄束衰减测量**：保持 Mo 靶 X 射线源（35 kV）与同一 keV 刻度，依次测量铝箔（单片 250 µm）与铜箔（单片 20 µm）不同片数下的透射能谱，每点定时采集 30–60 s（厚片端建议取 60 s 以降低统计涨落）。每测完一厚度必须先暂停（或等待定时结束）、保存并清空，再更换片数或切换材料。在谱分析中用固定 ROI 检查 Mo Kα 峰心能量是否随厚度保持稳定。
4. **锆（Zr）箔 K 吸收边与 Kβ 滤波观测**：将吸收材料切至锆箔（单片 25 µm），依次采集 1、2、4 片透射能谱（每点 60 s，与 0 片 Mo 靶谱合用），观察约 18.0 keV 处连续轫致辐射谱的吸收边阶跃以及 Mo Kβ 相对 Mo Kα 的剧烈衰减。

谱图覆盖 0–1023 全道范围，导出 CSV/JSON 包含全部道及零计数道。建立并应用适用刻度后，谱图和 ROI 重心以 keV 显示，并在跨源与跨吸收片工况下保持适用；局部连续本底扣除、净峰面积与衰减拟合在本地使用导出的原始道谱完成。若使用从“实验记录”导出的单项交换 CSV 在本地处理，同一记录会按曝光窗逐窗展开（跳过首行元数据注释后，每个道号在各曝光窗下各占一行）：须先按道号（0–1023）对同一记录跨曝光窗加总计数得到整谱，再统计峰区与侧带；汇总实际曝光时每个曝光窗只计入一次（不可按全部道行重复相加），且不与命令行导出的分析 CSV 混用。通用采集、保存、叠加对比与导出操作见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页将 X 射线源座设为“X 射线刻度参考源”，开启硅 PIN X 射线探测器输出；进入“多道谱仪”定时采集 60 s 并保存参考谱。
2. 用 Mn Kα（5.895 keV）与 Am-241 γ（26.345 keV）建立两点线性 keV 刻度并保存，用 Np Lα（13.946 keV）中峰检验线性偏差；随后清空当前谱。
3. 将源座切至“空源座”，在多道谱仪定时采集 60 s 空源本底谱并保存、清空。
4. 将源座切至“Mo 靶 X 射线源（35 kV）”，片数设为 0 片，定时采集 60 s 无吸收片 Mo 靶谱（作为 Al、Cu、Zr 共用的 0 片参考谱）并保存、清空；记录 Mo Kα、Mo Kβ 峰心与连续谱高能截止位置。
5. 吸收材料选“铝箔 Al（250 µm/片）”，依次将片数设为 **1、2、4、6、8 片**，每点定时采集 60 s（前几个薄片点课时紧张时可用 30 s），每测完一点先保存并清空再换下一片数。
6. 吸收材料切至“铜箔 Cu（20 µm/片）”，依次将片数设为 **1、2、3、4 片**，每点定时采集 60 s（1–2 片课时紧张时可用 30 s），同样逐点保存并清空（可留意 1 片铜箔谱在约 9.0 keV 附近的低能连续谱吸收边阶跃）。
7. 吸收材料切至“锆箔 Zr（25 µm/片）”，依次将片数设为 **1、2、4 片**，每点定时采集 60 s 并逐点保存、清空；可在谱仪内利用“叠加参考谱”直观对比 0 片与 2 片、4 片锆箔谱在 18.0 keV 两侧与 Mo Kβ 处的剧烈变化。
8. 从“实验记录”导出全部道谱（CSV/JSON）与能量刻度，或通过“下载整场实验”带走 \`.nuclemu\` 文件。

不同次采集存在泊松统计涨落，不要求复现同一组随机整数；重开实验后应以已保存记录的截止曝光与原始数据填表。

## 原始记录表

日期：________　记录人：________　设备：________

参考谱名称：________　刻度名称：________　刻度斜率与截距（keV/道，keV）：________

空源本底谱名称：________　实际曝光 / s：________　全谱总计数：________

### 表 1：X 射线参考峰与 keV 能量刻度记录

| 谱线 | 参考能量 / keV | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / keV |
|---|---:|---:|---|---:|---:|---:|
| 低能峰（Fe-55 Mn Kα） | 5.895 | | | | | |
| 中间峰（Am-241 Np Lα，独立检验） | 13.946 | | | | | |
| 高能峰（Am-241 γ） | 26.345 | | | | | |

### 表 2：铝箔（Al，250 µm/片，ρ = 2.6989 g/cm³）Mo Kα 窄束衰减记录

Mo Kα 峰区 ROI 起止道（宽 M 道）：________　左本底带（宽 W 道）：________　右本底带（宽 W 道）：________

| 测点记录名 | 片数 n | 总厚度 x / mm | 面密度 m / (mg/cm²) | 实际曝光 t / s | 峰心能量 / keV | N_ROI | N_L | N_R | 净计数率 R_net / s⁻¹ | ln R_net |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mo-0 | 0 | 0.000 | 0.0 | | | | | | | |
| Al-1 | 1 | 0.250 | 67.5 | | | | | | | |
| Al-2 | 2 | 0.500 | 134.9 | | | | | | | |
| Al-4 | 4 | 1.000 | 269.9 | | | | | | | |
| Al-6 | 6 | 1.500 | 404.8 | | | | | | | |
| Al-8 | 8 | 2.000 | 539.8 | | | | | | | |

### 表 3：铜箔（Cu，20 µm/片，ρ = 8.960 g/cm³）Mo Kα 窄束衰减记录

使用与表 2 相同的 Mo Kα 峰区 ROI 与左右本底带起止道。

| 测点记录名 | 片数 n | 总厚度 x / mm | 面密度 m / (mg/cm²) | 实际曝光 t / s | 峰心能量 / keV | N_ROI | N_L | N_R | 净计数率 R_net / s⁻¹ | ln R_net |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mo-0 | 0 | 0.000 | 0.0 | | | | | | | |
| Cu-1 | 1 | 0.020 | 17.9 | | | | | | | |
| Cu-2 | 2 | 0.040 | 35.8 | | | | | | | |
| Cu-3 | 3 | 0.060 | 53.8 | | | | | | | |
| Cu-4 | 4 | 0.080 | 71.7 | | | | | | | |

### 表 4a：锆箔（Zr，25 µm/片，ρ = 6.506 g/cm³）Mo Kα 原始计数与净率记录

Mo Kα 峰区 ROI 起止道（宽 M 道，同表 2）：________　左本底带（宽 W 道，低于 18.0 keV）：________　右本底带（仅共用 Mo-0 使用，宽 W 道）：________

| 测点记录名 | 片数 n | 总厚度 x / mm | 实际曝光 t / s | 扣底方式 | N_ROI | N_L | N_R | 带符号净率 R_net / s⁻¹ | u(R_net) / s⁻¹ |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|
| Mo-0 | 0 | 0.000 | | 双侧（同表 2） | | | | | |
| Zr-1 | 1 | 0.025 | | 左侧（避 K 边） | | | — | | |
| Zr-2 | 2 | 0.050 | | 左侧（避 K 边） | | | — | | |
| Zr-4 | 4 | 0.100 | | 左侧（避 K 边） | | | — | | |

### 表 4b：锆箔（Zr）Mo Kβ 原始计数与净率记录（全部双侧扣底）

Mo Kβ 峰区 ROI 起止道（宽 M 道）：________　左本底带（宽 W 道，高于 18.4 keV）：________　右本底带（宽 W 道）：________

| 测点记录名 | 片数 n | 总厚度 x / mm | 实际曝光 t / s | 扣底方式 | N_ROI | N_L | N_R | 带符号净率 R_net / s⁻¹ | u(R_net) / s⁻¹ |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|
| Mo-0 | 0 | 0.000 | | 双侧 | | | | | |
| Zr-1 | 1 | 0.025 | | 双侧 | | | | | |
| Zr-2 | 2 | 0.050 | | 双侧 | | | | | |
| Zr-4 | 4 | 0.100 | | 双侧 | | | | | |

### 表 4c：锆箔（Zr）相对透射率与 Kβ 选择性滤波汇总

| 测点记录名 | 片数 n | 总厚度 x / mm | Mo Kα 相对透射率 | Mo Kβ 相对透射率 | 峰强比 R(Kβ)/R(Kα) |
|---|---:|---:|---:|---:|---:|
| Mo-0 | 0 | 0.000 | 1.000 | 1.000 | |
| Zr-1 | 1 | 0.025 | | | |
| Zr-2 | 2 | 0.050 | | | |
| Zr-4 | 4 | 0.100 | | | |

填表时须使用各已保存记录的截止曝光，不能混填后续曝光；处理从“实验记录”导出的单项交换 CSV 时，同一记录须按道号跨曝光窗加总计数、实际曝光每窗只算一次，不与命令行分析 CSV 混用。同一特征峰的所有厚度必须保持完全相同的峰区 ROI 起止道号；所用本底带按表头注明执行（Al、Cu、共用 Mo-0 与全部 Mo Kβ 均用同一对称双侧本底带，仅 Zr 有箔 Mo Kα 改用左单侧本底带避开 K 吸收边，并套用对应的双侧或单侧 u(R_net) 公式）。若强衰减测点出现非正净率（R_net ≤ 0），须在表中如实保留原始计数、带符号净率与 u(R_net)，不计算 ln R_net 与 u(ln R_net) 且不纳入对数拟合；未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. **能量刻度与 Mo 靶谱识别**：给出两点线性 keV 刻度方程及 Am-241 Np Lα（13.946 keV）中峰的独立检验偏差；标出 0 片 Mo 靶谱中 Mo Kα、Mo Kβ 特征峰的实测峰心能量及连续轫致辐射谱的高能截止端位置，并与文献值比较。
2. **铝箔与铜箔窄束衰减拟合**：按局部连续本底扣除公式计算表 2、表 3 各厚度下 Mo Kα 的净计数率 R_net 及不确定度 u(R_net)、u(ln R_net)。分别绘制 Al 与 Cu 的 R_net(x) 半对数图（或 ln R_net 对厚度 x 的线性图）并作线性拟合，求出两种材料在 Mo Kα（17.444 keV）处的线性衰减系数 μ（mm⁻¹ 与 cm⁻¹）、质量衰减系数 μ / ρ（cm²/g）与半值层 x₁/₂（µm），并与 NIST SRD 126 数据表核对，比较 Al（Z = 13）与 Cu（Z = 29）的吸收本领差异。
3. **锆箔 K 吸收边与选择性滤波分析**：按表 4a（共用 Mo-0 双侧扣底、Zr 有箔左单侧扣底）与表 4b（全部双侧扣底）分别计算 Mo Kα 与 Mo Kβ 的带符号净计数率及对应 u(R_net)，在表 4c 中汇总相对透射率与峰强比 R(Kβ)/R(Kα)，并由对数衰减斜率估算 Zr 在 17.444 keV 与 19.608 keV 处的质量衰减系数（注意 4 片锆箔时 Mo Kβ 已大幅衰减、相对统计涨落增大；若单次实测中因涨落出现 R_net ≤ 0，须如实保留原始计数、带符号净率与 u(R_net)，不计算对数及对数不确定度、不纳入对数拟合，但仍可结合 4 片谱与原始记录报告 Kβ 滤波效果）。在谱图上标出连续轫致辐射在约 18.0 keV 处的吸收边阶跃，解释为何锆箔适合作为 Mo 靶 X 射线管的 Kβ 滤光片。
4. **物理思考**：
   - 检查表 2 与表 3 中不同吸收片厚度下 Mo Kα 特征峰的峰心能量是否发生明显移动；结合 α 粒子穿过铝箔时谱峰持续左移的现象，说明单色 X 射线光子与重带电粒子在物质中能量衰减机理的本质区别。
   - 比较 0 片与 6 片（或 8 片）铝箔下的 Mo 靶连续轫致辐射谱形：连续谱的峰值位置与低能/高能相对比例发生了什么变化？若直接用整个能谱的总计数率（不按特征峰分选）做半对数衰减作图，曲线还是严格直线吗？为什么？
   - 在扣除 Mo Kα 峰下本底时，为何不能用空源座本底谱代替局部连续谱带？在锆箔谱中，如果右侧本底带不慎跨越了 18.0 keV 的 Zr K 吸收边，会使算出的 Mo Kα 净计数率偏大还是偏小？

## 公开参考

- [NIST SRD 126: X-Ray Mass Attenuation Coefficients](https://physics.nist.gov/PhysRefData/XrayMassCoef/tab3.html)（Al、Cu、Zr 在 5–40 keV 范围的质量衰减系数与 K 吸收边能量）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（Fe-55、Am-241 与 Mo K 系参考 X 射线及低能 γ 线能量）
- Knoll, G. F., *Radiation Detection and Measurement*, 4th ed.（硅半导体 X 射线探测器能量分辨、光电吸收与 K 吸收边滤波原理）
`,yu=`# 本地浏览器实验台

在仓库目录运行 \`python -m nuclemu gui\`，本机服务会打开浏览器实验目录。保持终端打开，结束时按 Ctrl+C 停止服务；已安装的包也可直接运行 \`nuclemu gui\`。

## 选择课程与装置

先在目录页阅读实验简介，再点击卡底“进入实验”开始新实验；完整学生手册可随时从实验内左栏“实验资料”阅读。新实验默认为空源座；有箔架、吸收体支架、散射体或散射靶架的实验默认为空箔架、空吸收体、无散射体或无靶，源与样品分别装入。左栏依次切换装置、绑定仪器、实验记录和实验资料；右栏“操作面板”用于修改开放参数，“装置介绍”用于查看所选器材说明，右上“装置与接线”提供整机连接概览。选择探测器后仍停留在装置页，选择读出仪器后可点击“打开仪器”。

探测输出开关控制送往仪器的电信号，仪器自身的“开始／继续”与“暂停”控制采集门。输出关闭但采集门开启时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；β 吸收、放射性计数统计、康普顿散射、卢瑟福散射、相对论电子的动量与动能、闪烁探测器的 γ 射线测量、X 射线能谱与衰减与穆斯堡尔透射谱中空源座而探测输出开启用于测量本底（康普顿散射与卢瑟福散射亦可装源无靶核对本底）。顶栏“仿真”可调整仿真倍率（每现实秒推进的仿真秒数），所有数据分析均以仪器记录的实际曝光为准。

装置动画仅用于直观辨认当前器材状态，转臂角度按装置设置显示。粒子与环境短迹仅作定性示意，不参与测量抽样；开闭动画不会改变任何测量读数。

## 采集与查看资料

同一装置可接入多台仪器。切换仪器只改变当前查看的面板，其他已经开门的仪器仍会采集。保存前请核对仪器名称和实际曝光。没有专用教材时，“实验资料”显示这门课的说明和操作步骤。

如果工作台提示统计窗过短或一次需要结算的采样区间过多，仿真会暂停，已结算的读数保留。可以延长统计窗、降低仿真倍率或暂停相应仪器，再点“恢复仿真”。也可以先保存读数并下载整场实验。

仪器默认普通采集模式，空数据时按“开始测量”，已有曝光时按“继续测量”，暂停后已有读数保留。定时与定计数模式在当前仪器面板设置目标，针对本轮累计曝光或累计计数；定计数在完整统计窗末判断，最终计数可能略高于目标，分析须使用实际读数。暂停或到达目标上限时均不会自动保存。

多道谱仪右栏可在“采集”和“谱分析”间切换，采集状态与暂停按钮始终可达。选定当前谱或已保存谱后，输入 ROI 起止道（含两端）并点击“计算 ROI 重心”。重心按区内计数加权，区内计数为零时无法求出。结果对应本次所选谱、道界、截止曝光与刻度；续采或更改选区、刻度后，请主动重算。需要重开后复算时，请先保存原谱。

建立两点刻度时，按道号从小到大填写两点，物理值使用谱仪标出的单位。α 实验、康普顿散射、相对论电子的动量与动能与闪烁探测器的 γ 射线测量的横轴均为能量，单位为 MeV；X 射线能谱与衰减的横轴同样为能量，单位为 keV；穆斯堡尔透射谱的多道定标器使用 0–511 道，横轴为速度，单位为 mm/s。应用后手动保存刻度，尚未关联刻度且适用的已保存谱会关联本次刻度。有效刻度将整个道号范围映射为物理坐标；没有适用刻度时，仍可读取道谱和 ROI 道重心。

在相对论电子的动量与动能实验中，磁谱仪选动量与多道能量谱仪为两套独立观测，能量刻度仅取决于探测器与多道电子学，切换磁感应强度或弯转半径后原刻度保持有效。在闪烁探测器的 γ 射线测量中，能量刻度按所选谱本身记录的采集高压判断是否适用：在 900 V 下新采的谱不适用 800 V 刻度并自动退回道号显示，而此前在 800 V 保存的谱即便面板旋钮已改至 900 V 仍适用该 800 V 刻度；若同一份谱混采了多个不同高压，即便再把旋钮切回 800 V 也仍无有效刻度。在 X 射线能谱与衰减中，能量刻度以 keV 为单位，仅取决于固定增益的硅 PIN 探测器与多道电子学，切换源模式、吸收材料或片数后原刻度保持适用（取决于所选谱是否已关联或应用有效刻度）。在穆斯堡尔透射谱中，两点线性速度刻度仅用于单程等加速度谱，并按所选谱记录的最大驱动速度与驱动模式绑定：同一单程扫描工况下切换不同吸收体保持适用，改变最大驱动速度或切换至往返模式后，新谱自动退回道号显示而原工况已保存的历史谱仍保留各自绑定的刻度；仪器同时仅维护一份当前生效刻度，若在另一速度范围应用了新刻度后再切回原范围采集新谱，须先从“实验记录”导出原刻度 JSON 并点击“载入刻度”（或重新填写两点并点击“应用刻度”）；往返谱按原始道号显示供导出分程分析。此外，穆斯堡尔共振呈现透射低谷而非正峰，应先导出空吸收体谱与样品谱在本地基线归一并定位谷心，再回填道号完成两点速度刻度。叠加的参考谱按其自身的刻度和工况判断。前五门能谱课使用 0–1023 道，穆斯堡尔透射谱使用 0–511 道，导出均包含全道及零计数道。具体步骤见[α学生章](alpha.md)、[康普顿散射学生章](compton.md)、[相对论电子学生章](relativistic.md)、[闪烁探测器 γ 测量学生章](scintillation.md)、[X 射线能谱与衰减学生章](xray.md)和[穆斯堡尔透射谱学生章](mossbauer.md)。

在 β 吸收与放射性计数统计中，计数器面板左侧为 A 通道、右侧为 B 通道，是仿真提供的同工况并行独立重复采样教学机制。每通道大读数下方设置本通道单次曝光窗长，大读数显示最近一个完整曝光窗的计数（尚无完整窗时显示“—”），下方列表逐行记录窗号、实际曝光与整数计数。整机共用一组“开始测量／继续测量”“暂停测量”控制与右栏共同采集模式/目标，保存、清空和载入均一次作用于整台计数器。运行中修改窗长时，当前窗按原长收完，下一窗启用新值；采集中换源或（适用时）换箔会使跨越变更时刻的窗包含前后工况。工作台只保存原始整数计数与实际曝光，本底扣除在本地完成。具体测量步骤见[β学生章](beta.md)和[计数统计学生章](counting.md)。

在卢瑟福散射中，散射计数器采用单窗计数模式，同样显示最近完整曝光窗的大读数及逐窗实际曝光与整数计数，支持手动、定时与定计数采集。建议每完成一个散射角先暂停保存并清空后再转动探测器；若在采集中途改角，跨变更时刻的统计窗会混合前后角度工况。工作台同样仅导出原始整数计数与实际曝光，本底扣除与角分布分析在本地完成。具体测量步骤见[卢瑟福散射学生章](rutherford.md)。

在闪烁探测器的 γ 射线测量中，同一台 NaI(Tl) 闪烁探测器的单一输出开关同时向“多道谱仪”与“积分计数器”供出同批脉冲信号，两台仪器分别拥有独立的采集门、模式设置、保存、清空与载入控制。高压扫描与甄别阈值扫描在积分计数器上逐点完成，能谱标定与铅吸收衰减在多道谱仪上完成；切换查看另一台仪器不会暂停已经开门的仪器，保存前请核对仪器名称与工况。

从左栏“实验资料”可随时阅读与独立手册一致的正文；采集中切去阅读不会暂停仪器，返回后请注意核对新增曝光与当前操作对象。键盘焦点位于“采集／谱分析”页签时，可用左右方向键或 Home、End 键切换。同一实验若在多个页面打开，未修改的采集设置会跟随已应用值；正在编辑时若另一页更新了设置，应先核对并重新应用，再开始采集。

## 保存、清空和载入测量

点击仪器“保存”会打开命名窗口，预填实验短码与时间，可接受、修改或取消。命名窗口显示按“保存”那一刻的截止曝光，命名期间仪器可继续采集；稍后确认仍保留按键时的截止快照，取消则不新增记录。后续续采不会改写已保存记录，同一轮在 3 s 与 5 s 分别保存得到的是共享前 3 s 的重叠累计快照，不能当作独立曝光相加。β 吸收与计数统计的计数器一次保存 A、B 两通道读数，允许两侧行数不同；表中已有计数的部分曝光窗按实际值保留，不补成完整窗，真正 0 s 且无读数的一侧留空不造记录。

在“实验记录”中可为记录改名（同名记录按内部稳定身份区分，改名不影响刻度或来源关联）。清空仪器时，若存在未保存读数，系统提供“保存并清空”“直接清空”“取消”三个选项；零计数但已有实际曝光也属于有效测量数据。β 吸收与计数统计的清空同时作用于 A、B 两通道，保留各通道窗长与预设。

点击仪器“载入测量数据”可从本场记录或本地文件恢复相符的仪器读数，再从恢复值继续测量。若目标已有曝光，系统会先询问是否覆盖，取消或文件无效时保留原读数。整机计数记录一次恢复 A、B，缺测侧留空；若有部分曝光窗，先按原定窗长收完该窗，再采用仪器已应用的后续窗长。只需对照时可用“叠加参考谱”；只需换算道号时用“载入刻度”。

## 下载与重开

“实验记录”的“导入记录”仅将文件加入本场缓存，不改变当前仪器读数。每条记录按类型、仪器与实际曝光标识，可展开核对工况；勾选后点击“导出所选”，单项导出为 CSV 或 JSON（刻度为 JSON），多项打包为 ZIP。β 吸收与计数统计的整机记录在导入列表中显示为一条记录，同时保留 A、B 两通道数据。

道谱 CSV 的 \`quantity\`、\`unit\`、\`coordinate\` 分别记录物理量、单位和该道的物理坐标。没有适用刻度时，坐标留空，原道号和计数仍可用于分析；纯计数记录的三列均留空。导入时请使用“导出所选”生成的单项文件。当前工作台只接受当前格式的实验、测量记录和刻度，早期版本文件会被拒绝。

通过“下载整场实验”或顶部“文件 → 保存实验”可下载 \`.nuclemu\` 文件，包含本场全部已保存记录、装置末态、采集轮次与设置变更历史（勾选框仅影响单项导出）。未手动保存的采集轮次仅留存曝光元数据，没有原始读数，不能补零。默认下载文件名带实验短码（α 能损为 \`AEL\`，β 吸收为 \`BABS\`，放射性计数统计为 \`RCS\`，康普顿散射为 \`COMP\`，卢瑟福散射为 \`RUTH\`，相对论电子的动量与动能为 \`REL\`，闪烁探测器的 γ 射线测量为 \`GSC\`，X 射线能谱与衰减为 \`XSA\`，穆斯堡尔透射谱为 \`MOSS\`）与现实保存时间；导入按文件内容校验，不依赖文件名。

文件菜单依次提供“载入实验”“保存实验”“退出实验”。退出时若存在未下载数据会询问“退出前是否保存实验？”，提供“保存”“放弃”“取消”；取消返回当前实验；若取消保存或软件报告写入失败，当前实验不会退出。发起下载后请确认文件已下载到手，再按“确认退出”。重新载入 \`.nuclemu\` 后仪器处于待机状态、当前曝光从 0 s 开始，可先浏览已保存记录。例如 3 s 保存后续采至 5 s 但未保存，重开只保留 3 s 测量与这一轮曾到 5 s 的元数据，不会自动载入快照；若需在旧读数基础上续采，请在仪器界面显式执行“载入测量数据”。
`,bi=new Map([["alpha",du],["beta",fu],["counting",mu],["compton",hu],["rutherford",_u],["relativistic",pu],["scintillation",vu],["mossbauer",gu],["xray",bu]]),xu=new Map([...[...bi].map(([e,t])=>[`${e}.md`,t]),["gui.md",yu]]);function Js(e){return xu.get(e)??""}function wu(e){return bi.get(e.id)??[...new Set([e.description,...e.guide].filter(t=>t.trim()))].join(`

`)}function ku(e){return[...e.matchAll(/^(#{2,6})\s+(.+)$/gm)].flatMap((t,n)=>t[1].length===2?[{id:"student-section-"+n,title:t[2]}]:[])}function Mu(e){const t=(bi.get(e.id)??"").split(/\r?\n/),n=t.findIndex(i=>/^##\s+(?:实验)?简介与目的\s*$/.test(i));if(n<0)return"";const s=t.findIndex((i,o)=>o>n&&/^##\s/.test(i));return t.slice(n+1,s<0?void 0:s).join(`
`).trim().replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[`*]/g,"")}function ys(e,t,n,s,i,o=e,r=0){return{x:e,y:t,width:n,height:s,angle:r,caption:{x:o,y:i}}}function Jt(e,t,n){const s=t*Math.PI/180;return{x:e.x+n*Math.cos(s),y:e.y-n*Math.sin(s)}}const rs={width:256,height:232,beamX:248,axis:80,foot:223},ls={width:256,height:160,beamX:248,axis:80},Un={width:128,height:320,beamX:64,axis:156,foot:313,slot:[20,45,108,267]},zs={width:320,height:136,beamX:8,axis:52,foot:126,cableX:312},Gs={width:320,height:104,beamX:8,axis:52,cableX:312},Cu={"source-side":rs,"source-empty-side":rs,"holder-side":Un,"detector-side":zs,"source-top":ls,"source-empty-top":ls,"detector-top":Gs};function zt(e,t,n,s,i=n.x,o=0){const r=Cu[e],l=n.y+(r.height/2-r.axis)*t,a=c=>Jt(n,o,(c-r.width/2)*t);return{...ys(n.x,l,r.width*t,r.height*t,s,i,o),image:"/part-"+e+".webp",beam:a(r.beamX),cable:"cableX"in r?a(r.cableX):void 0}}function yi(e,t,n,s,i,o,r){const{source:l,detector:a}=i;for(const c of o){const d=o.length>1,p=c==="mca",v=p?d?230:250:d?144:196,M=v*(p?416/560:480/426),w=d?p?108:374:248;i[p?"mca":"counter"]=ys(849,w,v,M,d?w+108:415)}return{plane:e,particle:t,loaded:n,direct:s,parts:i,readouts:o,label:r,window:l.beam,entrance:a.beam,outlet:a.cable}}function vn(e,t,n,s){const i=s?.kind==="mossbauer"?s.sample:void 0,o=i!==void 0,r=e==="xray",l=e==="gamma"&&!o,a=t===2,c=248,d=.6,p=415,v=zt(t?"source-side":"source-empty-side",d,{x:113,y:c},p),M=zt("detector-side",d,{x:548,y:c},p),w=c+(rs.foot-rs.axis)*d,b=c+(zs.foot-zs.axis)*d,R=(w-c)/(Un.foot-Un.axis),k=zt("holder-side",R,{x:318,y:a?101:c},p),[$,q,j,G]=Un.slot,W=(j-$)*R,K=i!==void 0?i:s?.kind==="xray"?s.material:l?"Pb":"Al",E=n===void 0&&!o?void 0:{material:K,count:n??+!!i,center:k.beam,height:(G-q)*R,width:i?22:n?Math.min(W-2,6+(l?2*n:6*Math.sqrt(n))):0},te=l?["mca","counter"]:[o||r||e==="alpha"?"mca":"counter-dual"];let ce;return o?ce=t?"穆斯堡尔源经吸收体支架照射比例计数器":"空源座":r?ce=t?a?"X 射线刻度参考源直达硅 PIN 探测器":"Mo 靶 X 射线经吸收片架照射硅 PIN 探测器":"空源座，无入射 X 射线束":l&&(ce=t?a?"γ 刻度参考源直达 NaI(Tl) 探测器":"Cs-137 γ 源经铅吸收片架照射 NaI(Tl) 探测器":"空源座"),yi({kind:"linear-bench",sheet:E,rail:w,saddle:b,axialDrive:o},e,!!t,a,{source:v,detector:M,...E?{[e==="gamma"||r?"absorber":"foil"]:k}:{}},te,ce)}function Qs(e,t,n,s){const i=t===2,o=i?0:s,r={x:342,y:290},l=176,a=.4,c=Jt(r,o,l),d=e?void 0:i?"γ 刻度参考源直达 NaI(Tl) 探测器":t?n?`入射 γ 光子经铝散射柱散射，探测角 ${o}°`:`入射 γ 光子到达空靶位，探测臂 ${o}°`:`空源座，探测臂 ${o}°`;return yi({kind:"rotary-plane",chamber:e,target:n,center:r,angle:o,track:l},e?"alpha":"gamma",!!t,i,{source:zt(t?"source-top":"source-empty-top",a,{x:147,y:r.y},529,100),target:ys(r.x,r.y+(i?54:0),60,66,424),detector:zt("detector-top",a,c,529,598,o)},[e?"counter":"mca"],d)}function $u(e,t,n){const s=e===2,i=31*t,o={x:338,y:286},r=.48,l=s?176:i,a=o.y+28,c=e?s?"γ 能量刻度参考源直达能量探测器":`β 电子经磁谱仪偏转，弯转半径 ${t} cm`:"空源座，无入射束";return yi({kind:"magnetic-plane",center:o,radius:i,field:n},s?"gamma":"electron",!!e,s,{source:zt(e?"source-top":"source-empty-top",r,{x:o.x-l,y:s?392:a+(ls.beamX-ls.width/2)*r},531,o.x-l,s?0:90),magnet:ys(o.x,o.y-104,460,208,38),detector:zt("detector-top",r,{x:o.x+l,y:s?392:a+(Gs.width/2-Gs.beamX)*r},531,o.x+l,s?0:-90)},["mca"],c)}function Ru(e,t){const{plane:n,outlet:s}=e,i=`M${s.x} ${s.y}`;if(n.kind==="rotary-plane"){const l=Jt(n.center,n.angle,243),a=Jt(n.center,n.angle-3,243),c=Jt(n.center,-8,243);return`${i} Q${l.x} ${l.y} ${a.x} ${a.y} A243 243 0 0 1 ${c.x} ${c.y} Q582 343 608 343 C661 343 663 ${t.y} ${t.x} ${t.y}`}if(n.kind==="magnetic-plane"&&!e.direct)return`${i} C${s.x} 506 650 465 650 371 Q650 ${t.y} ${t.x} ${t.y}`;const o=(s.x+t.x)/2;return`${i} C${o} ${s.y} ${o} ${t.y} ${t.x} ${t.y}`}function ei(e){return e?"已装源":"空源座"}function en(e,t){return e.course.parameters.find(n=>n.key===t)?.options?.find(n=>n.value===e.settings[t])?.label??""}function Cr(e,t){const n=t?.thickness_um,s=t?.areal_density_g_cm2;if(n==null)return[];const i=[{label:"样品",value:e},{label:"总厚度",value:`${n} µm`}];return s!=null&&i.push({label:"面密度",value:`${Number((s*1e3).toPrecision(5))} mg/cm²`}),i}function oo({settings:e,particleFlow:t},n){const s=e.source_present!==0,i=e.foil_count,o=i===0?"空箔架":`铝箔（Al）· ${i} 片`;return{statuses:{source:ei(s),foil:o},summaries:{foil:Cr(o,t)},scene:vn(n?"alpha":"electron",Number(s),i)}}const Su=[null,"α-Fe","SS-310","SNP","α-Fe₂O₃"],Tu=new Map([["alpha",{cover:{src:"/cover-alpha-energy-loss.webp",alt:"α 粒子符号进入铝原子结构，跨尺度示意，非按比例。"},setup:e=>oo(e,!0)}],["beta",{cover:{src:"/cover-beta-absorption.webp",alt:"β 粒子穿过铝吸收片，跨尺度定性示意，非按比例，点数和路径不代表实测计数。"},setup:e=>oo(e,!1)}],["counting",{cover:{src:"/cover-counting-statistics.webp",alt:"间隔不均的脉冲射向圆形接收面，表面各处分别闪光。定性示意，非按比例。"},setup:({settings:e})=>{const t=e.source_present!==0;return{statuses:{source:ei(t)},scene:vn("pulse",Number(t))}}}],["compton",{cover:{src:"/cover-compton-scattering.webp",alt:"γ 光子向上散射，波长变长，电子向下反冲。定性示意，非按比例。"},setup:e=>{const{source_mode:t,target_present:n,scattering_angle_deg:s}=e.settings,i=n===1;return{statuses:{source:en(e,"source_mode"),target:i?"铝散射柱":"无散射体",detector:t===2?"刻度直达":`${s}°`},scene:Qs(!1,t,i?"Al":null,s)}}}],["mossbauer",{cover:{src:"/cover-mossbauer-spectroscopy.webp",alt:"源沿光轴往复运动。γ 射线穿过铁吸收体后，到达探测器的光子减少。定性示意，非按比例。"},setup:e=>{const{source_mode:t,absorber:n}=e.settings;return{statuses:{source:en(e,"source_mode"),absorber:en(e,"absorber")},scene:vn("gamma",t,void 0,{kind:"mossbauer",sample:Su[n]??null})}}}],["relativistic",{cover:{src:"/cover-relativistic-electrons.webp",alt:"电子在磁场中沿圆弧飞向探测器表面。定性示意，非按比例。"},setup:e=>{const{source_mode:t,magnetic_field_mt:n,bend_radius_cm:s}=e.settings;return{statuses:{source:en(e,"source_mode"),magnet:`${n} mT · R = ${s} cm`,detector:"Al 窗 · "+(t===2?"刻度直达":t===1?"选动量束":"本底")},scene:$u(t,s,n)}}}],["rutherford",{cover:{src:"/cover-rutherford-scattering.webp",alt:"多数 α 粒子从金原子核之间近乎直线穿过，一颗在靠近金核时发生大角偏转。跨尺度定性示意，非按比例。"},setup:e=>{const{source_present:t,target:n,scattering_angle_deg:s}=e.settings;return{statuses:{source:ei(!!t),target:en(e,"target"),detector:`${s}°`},scene:Qs(!0,t,n===1?"Au":n===2?"Al":null,s)}}}],["scintillation",{cover:{src:"/cover-gamma-scintillation.webp",alt:"穿过铅板的 γ 光子变少，其中一个进入晶体，晶体内发出蓝白色闪光。定性示意，非按比例。"},setup:e=>{const{source_mode:t,lead_mm:n}=e.settings;return{statuses:{source:en(e,"source_mode"),absorber:n?`铅片 · ${n} mm`:"空片架"},scene:vn("gamma",t,n)}}}],["xray",{cover:{src:"/cover-xray-spectroscopy.webp",alt:"Mo Kα X 射线穿过薄铝箔后强度减弱，透射光到达硅探测器。定性示意，非按比例。"},setup:({settings:e,particleFlow:t})=>{const{source_mode:n,foil_count:s}=e,i=t?.material??"Al",r=`${{Al:"铝箔",Cu:"铜箔",Zr:"锆箔"}[i]}（${i}）· ${s} 片`;return{statuses:{source:n===2?"刻度参考源":n===1?"Mo 靶 · 35 kV":"空源座",absorber:n===2?"已让开光路":s?r:"空片架"},summaries:{absorber:Cr(r,t)},scene:vn("xray",n,s,{kind:"xray",material:i})}}}]]);function $r(e){return Tu.get(e)}const Au={id:"catalog"},Vu={class:"heading"},Eu={key:0,class:"catalog-empty"},Nu={id:"catalog-list"},Iu={class:"catalog-list"},Ou=["src","alt"],Pu={class:"course-body"},Fu={class:"course-question course-intro"},Bu={class:"course-actions"},Ku=["data-experiment","onClick"],Lu=We({__name:"CatalogPage",props:{catalog:{}},emits:["open","load"],setup(e,{expose:t,emit:n}){const s=e,i=ee(()=>{const a=s.catalog.experiments.map(d=>({course:d,adapter:$r(d.id),intro:Mu(d)})),c=new Map;for(const d of a){const{course:p}=d,v=p.course||"核物理实验";c.has(v)||c.set(v,[]),c.get(v).push(d)}return c}),o=n,r=z([]);function l(a){(r.value.find(d=>d.dataset.experiment===a)??r.value[0])?.focus()}return t({focusExperiment:l}),(a,c)=>(m(),_("section",Au,[u("div",Vu,[c[1]||(c[1]=u("h1",null,"实验目录",-1)),u("button",{id:"catalog-load",onClick:c[0]||(c[0]=d=>o("load"))},"从文件加载实验")]),e.catalog.experiments.length?J("",!0):(m(),_("p",Eu,"没有可用实验。")),u("div",Nu,[(m(!0),_(ne,null,he(i.value,([d,p])=>(m(),_("section",{key:d},[u("h2",null,V(d),1),u("div",Iu,[(m(!0),_(ne,null,he(p,({course:v,adapter:M,intro:w})=>(m(),_("article",{key:v.id,class:"course"},[M||v.components.length?(m(),_("div",{key:0,class:tt(["illustration",{"schematic-preview":!M}]),style:bt(M?void 0:{"--part-count":v.components.length})},[M?(m(),_("img",{key:0,src:M.cover.src,alt:M.cover.alt},null,8,Ou)):(m(),it(Mr,{key:1,parts:v.components,edges:v.connections},null,8,["parts","edges"]))],6)):J("",!0),u("div",Pu,[u("h3",null,V(v.title),1),u("p",Fu,V(w||v.question),1)]),u("div",Bu,[u("button",{ref_for:!0,ref_key:"entryButtons",ref:r,class:"primary","data-experiment":v.id,onClick:b=>o("open",{experiment:v.id})},"进入实验",8,Ku)])]))),128))])]))),128))])]))}}),It=(e,t)=>{const n=e.__vccOpts||e;for(const[s,i]of t)n[s]=i;return n},Du=It(Lu,[["__scopeId","data-v-3a0d7c46"]]),ju={fill:"none",stroke:"#95a4af","stroke-width":"1.2","stroke-linejoin":"round"},Hu={key:0},Xu=["y"],qu=["transform"],Wu=["transform"],Uu=["height"],Yu=["y"],Zu=["d"],Ju=["transform","data-sheet"],zu=["transform"],Gu=["d"],Qu=["data-material"],ec=["x","width","y","height","fill"],tc={key:0},nc=["d"],sc={y:"-41",class:"material"},ic=["transform"],oc=["fill"],rc=["transform","d","stroke"],lc=["transform"],ac={y:"5"},uc=["d"],cc=["d"],dc={key:0,d:"M-16 0v54M16 0v54",class:"axis"},fc=["d"],mc=["transform","data-angle"],hc=["width"],pc=["transform"],_c=["y","height"],vc={key:2,r:"8",fill:"#f6f9fa"},gc=["transform","data-target"],bc={key:0,r:"17",fill:"url(#foil)"},yc=["fill","stroke"],xc={key:2,d:"M-11 0h22M0 -11v22"},wc=["transform"],kc=["opacity"],Mc=["transform"],Cc=["transform"],$c={key:0},Rc=["d","data-radius"],Sc=["transform"],Tc=["d"],Ac=We({__name:"BenchDrawing",props:{scene:{}},setup(e){const t=e,n=ee(()=>t.scene.plane),s=ee(()=>t.scene.parts.detector),i={Al:"url(#foil)",Cu:"#c78b68",Zr:"#8298ad",Pb:"#687484","α-Fe":"#485662","SS-310":"#d5dde2",SNP:"#8e4c35","α-Fe₂O₃":"#ad513f"};function o(l){return`translate(${l.x} ${l.y}) rotate(${-l.angle})`}function r(l,a,c){const d={x:0,y:0},p=Jt(d,a,l),v=Jt(d,c,l);return`M${p.x} ${p.y} A${l} ${l} 0 0 0 ${v.x} ${v.y}`}return(l,a)=>(m(),_("g",ju,[a[7]||(a[7]=u("defs",null,[u("linearGradient",{id:"porcelain",x2:".3",y2:"1"},[u("stop",{"stop-color":"#fbfaf7"}),u("stop",{offset:"1","stop-color":"#e5e8e9"})]),u("linearGradient",{id:"foil"},[u("stop",{"stop-color":"#eff4f8"}),u("stop",{offset:"1","stop-color":"#b7c8d5"})])],-1)),n.value.kind==="linear-bench"?(m(),_("g",Hu,[u("rect",{x:"26",y:n.value.rail,width:"629",height:"6",rx:"3",fill:"#e7ecef",stroke:"#bac6cd"},null,8,Xu),n.value.axialDrive?(m(),_("g",{key:0,"data-axial-drive":"",transform:`translate(${e.scene.parts.source.x} ${n.value.rail})`},[...a[0]||(a[0]=[u("rect",{x:"-68",y:"-1",width:"136",height:"9",rx:"3",fill:"#d2dde4",stroke:"#8097a7"},null,-1),u("path",{d:"M-52 16H52M-46 12l-6 4 6 4m92-8 6 4-6 4",stroke:"#647f92","stroke-width":"1.6"},null,-1)])],8,qu)):J("",!0),u("g",{transform:`translate(${s.value.x-7} ${n.value.saddle})`},[u("rect",{x:"-12",width:"24",height:n.value.rail-n.value.saddle,fill:"url(#porcelain)"},null,8,Uu),a[1]||(a[1]=u("rect",{x:"-40",width:"80",height:"5",rx:"2",fill:"#ebeff1"},null,-1)),u("rect",{x:"-41",y:n.value.rail-n.value.saddle-5,width:"82",height:"5",rx:"2",fill:"url(#porcelain)"},null,8,Yu)],8,Wu),u("path",{d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,Zu),n.value.sheet?(m(),_("g",{key:1,transform:`translate(${n.value.sheet.center.x} ${n.value.sheet.center.y})`,"data-sheet":n.value.sheet.count},[e.scene.direct?(m(),_("g",{key:0,transform:`translate(0 ${n.value.rail-e.scene.window.y})`},[u("path",{d:`M-31 0V${e.scene.window.y-n.value.sheet.center.y}M31 0V${e.scene.window.y-n.value.sheet.center.y}`,stroke:"#b4c1ca","stroke-width":"3"},null,8,Gu),a[2]||(a[2]=u("rect",{x:"-36",width:"72",height:"5",rx:"2",fill:"url(#porcelain)"},null,-1))],8,zu)):J("",!0),n.value.sheet.material&&n.value.sheet.count?(m(),_("g",{key:1,"data-material":n.value.sheet.material},[u("rect",{x:-n.value.sheet.width/2,width:n.value.sheet.width,y:1-n.value.sheet.height/2,height:n.value.sheet.height-2,fill:i[n.value.sheet.material]},null,8,ec),!n.value.axialDrive&&n.value.sheet.material!=="Pb"?(m(),_("g",tc,[(m(!0),_(ne,null,he(Math.min(n.value.sheet.count,12)-1,c=>(m(),_("path",{key:c,d:`M${n.value.sheet.width*(c/Math.min(n.value.sheet.count,12)-.5)} ${1-n.value.sheet.height/2}v${n.value.sheet.height-2}`,stroke:"#9aabba","stroke-width":"1"},null,8,nc))),128))])):J("",!0),u("text",sc,V(n.value.sheet.material),1)],8,Qu)):J("",!0)],8,Ju)):J("",!0)])):n.value.kind==="rotary-plane"?(m(),_("g",{key:1,transform:`translate(${n.value.center.x} ${n.value.center.y})`},[a[4]||(a[4]=u("circle",{r:"275",fill:"#eef1f3",stroke:"#c4cfd6"},null,-1)),u("circle",{r:"245",fill:n.value.chamber?"#f1f7fa":"#fcfdfe",stroke:"#d3dee4"},null,8,oc),(m(),_(ne,null,he(12,c=>u("path",{key:c,transform:`rotate(${-(c-1)*15})`,d:c%2?"M245 0h6":"M245 0h3",stroke:c%2?"#8396a5":"#c1cdd3"},null,8,rc)),64)),(m(),_(ne,null,he(6,c=>u("g",{key:c,transform:`rotate(${-(c-1)*30}) translate(262) rotate(${(c-1)*30})`},[u("text",ac,V((c-1)*30)+"°",1)],8,lc)),64)),u("path",{d:r(n.value.track,-5,n.value.chamber?59:145),stroke:"#d6e1e8","stroke-width":"9","stroke-linecap":"round"},null,8,uc),u("path",{d:r(n.value.track,-5,n.value.chamber?59:145),stroke:"#a0b3bf"},null,8,cc),a[5]||(a[5]=u("path",{d:"M-154 0H245",class:"axis"},null,-1)),e.scene.direct?(m(),_("path",dc)):J("",!0),n.value.angle?(m(),_("path",{key:1,d:r(78,0,n.value.angle),stroke:"#7c9eb4","stroke-width":"1.6"},null,8,fc)):J("",!0),u("g",{transform:`rotate(${-n.value.angle})`,"data-angle":n.value.angle},[u("rect",{x:"0",y:"-6",width:n.value.track,height:"12",fill:"#e1eaf0",stroke:"#a2b5c2"},null,8,hc),u("g",{transform:`translate(${n.value.track})`},[u("rect",{x:"-17",y:-s.value.height/2-7,width:"34",height:s.value.height+14,rx:"6",fill:"#c2d3de"},null,8,_c)],8,pc)],8,mc),e.scene.direct?(m(),_("circle",vc)):J("",!0),u("g",{transform:`translate(0 ${e.scene.parts.target.y-n.value.center.y})`,"data-target":n.value.target??"empty"},[a[3]||(a[3]=u("circle",{r:"27",fill:"url(#porcelain)"},null,-1)),!n.value.chamber&&n.value.target?(m(),_("circle",bc)):J("",!0),n.value.chamber&&n.value.target?(m(),_("rect",{key:1,x:"-9",y:"-21",width:"18",height:"42",rx:"2",fill:n.value.target==="Au"?"#f1cd75":"url(#foil)",stroke:n.value.target==="Au"?"#bf9a4e":"#99aaba"},null,8,yc)):J("",!0),n.value.target?J("",!0):(m(),_("path",xc))],8,gc)],8,ic)):n.value.kind==="magnetic-plane"?(m(),_("g",{key:2,transform:o(e.scene.parts.magnet)},[a[6]||(a[6]=u("rect",{x:"-230",y:"-104",width:"460",height:"208",rx:"20",fill:"#edf5fa",stroke:"#b0c7d5"},null,-1)),u("g",{stroke:"#6090ab","stroke-linecap":"round",opacity:.21+n.value.field/800},[(m(),_(ne,null,he([-1,0,1],c=>u("g",{key:c,transform:`translate(0 ${c*68})`},[(m(),_(ne,null,he(6,d=>u("path",{key:d,transform:`translate(${(d-3.5)*74})`,d:"M-4 -4l8 8m0 -8-8 8"},null,8,Cc)),64))],8,Mc)),64))],8,kc),e.scene.direct?J("",!0):(m(),_("g",$c,[u("path",{d:`M${-n.value.radius} ${e.scene.window.y-n.value.center.y+104}V104a${n.value.radius} ${n.value.radius} 0 0 1 ${2*n.value.radius} 0V${e.scene.entrance.y-n.value.center.y+104}`,"data-radius":n.value.radius,stroke:"#84adc1","stroke-width":"1.6","stroke-dasharray":"6 5"},null,8,Rc),(m(!0),_(ne,null,he([-n.value.radius,n.value.radius],c=>(m(),_("path",{key:c,transform:`translate(${c} 104)`,d:"M-21 0h16M5 0h16",stroke:"#91a9b7","stroke-width":"4","stroke-linecap":"round"},null,8,Sc))),128))]))],8,wc)):J("",!0),e.scene.direct&&n.value.kind==="magnetic-plane"?(m(),_("path",{key:3,d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,Tc)):J("",!0)]))}}),Vc=It(Ac,[["__scopeId","data-v-e6b25cdd"]]),sn=Math.PI*2;class as{tracks=[];traces=[];random;nextSource;nextTrace;constructor(t=Math.random){this.random=t,this.nextSource=this.delay(10),this.nextTrace=this.delay(5);for(let n=0;n<5;n++)this.background(this.random())}delay(t){return-Math.log(Math.max(1e-8,this.random()))/t}background(t){const n=.82+.58*this.random();this.traces.push({x:60+this.random()*532,y:70+this.random()*302,direction:sn*this.random(),length:16+23*this.random(),age:t*n,lifetime:n})}emit(t){const{plane:n,window:s,entrance:i,direct:o}=t,r=(this.random()-.5)*4,l={x:s.x,y:s.y+r,direction:0,distance:0,speed:204+this.random()*60,remaining:i.x-s.x,event:"end",scattered:!1,fade:!1};if(o)return l;if(n.kind==="magnetic-plane")l.x+=r,l.y=s.y,l.direction=-Math.PI/2,l.remaining=s.y-n.center.y,l.event="bend";else if(n.kind==="rotary-plane")l.remaining=n.center.x-l.x,n.target?l.event="impact":(l.remaining+=n.track,l.fade=!0);else{const a=t.particle==="electron"&&n.sheet?.count?10:17;l.direction=Math.atan2((2*this.random()-1)*a-r,l.remaining),n.sheet?.count&&(l.remaining=n.sheet.center.x-s.x-n.sheet.width/2,l.event="sheet"),l.remaining/=Math.cos(l.direction)}return l}transition(t,n){const{plane:s,entrance:i}=n,o=t.event;if(t.distance=0,t.event="end",o==="impact"&&s.kind==="rotary-plane"){if(s.chamber&&this.random()<.65){t.remaining=s.track,t.fade=!0;return}if(t.scattered=!0,this.random()<.55){const r=i.x-t.x,l=i.y-t.y;t.direction=Math.atan2(l,r),t.remaining=Math.hypot(r,l)}else t.direction=this.random()*sn,t.remaining=62+this.random()*60,t.fade=!0}else if(s.kind==="linear-bench"&&s.sheet){const r=s.sheet.width;this.random()<.18+r/76?(t.remaining=r*(.3+.65*this.random()),t.fade=!0):(n.particle==="electron"&&(t.direction+=(this.random()-.5)*.09),t.remaining=(i.x-t.x)/Math.cos(t.direction))}else s.kind==="magnetic-plane"&&(o==="bend"?(t.event="exit",t.remaining=Math.PI*s.radius):t.remaining=i.y-t.y)}travel(t,n,s){for(;s>0;){const i=Math.min(s,t.remaining);if(t.event==="exit"&&n.plane.kind==="magnetic-plane"){const o=n.plane.radius,r=t.direction+i/o;t.x+=o*(Math.sin(r)-Math.sin(t.direction)),t.y+=o*(Math.cos(t.direction)-Math.cos(r)),t.direction=r}else t.x+=Math.cos(t.direction)*i,t.y+=Math.sin(t.direction)*i;if(s-=i,t.distance+=i,t.remaining-=i,t.remaining>0)break;if(t.event==="end")return!1;this.transition(t,n)}return!0}advance(t,n){const s=Math.min(.05,n);for(this.traces=this.traces.filter(i=>(i.age+=s)<i.lifetime),this.nextTrace-=s;this.nextTrace<=0;)this.background(0),this.nextTrace+=this.delay(5);if(t.loaded)for(this.tracks=this.tracks.filter(i=>this.travel(i,t,s*i.speed)),this.nextSource-=s;this.nextSource<=0;){const i=this.emit(t);this.travel(i,t,-this.nextSource*i.speed),this.tracks.push(i),this.nextSource+=this.delay(t.particle==="gamma"||t.particle==="xray"?6:t.plane.kind==="magnetic-plane"?5:12)}}static reference(t){let n=90;const s=new as(()=>(n=n*16807%2147483647)/2147483647);if(t.loaded){const{plane:i}=t,o=i.kind==="magnetic-plane"&&!t.direct?Math.PI*i.radius+t.window.y+t.entrance.y-2*i.center.y:i.kind==="rotary-plane"&&!t.direct?i.center.x-t.window.x+(i.target?Math.hypot(t.entrance.x-i.center.x,t.entrance.y-i.center.y):i.track):t.entrance.x-t.window.x;for(const r of[.07,.19,.34,.42,.58,.71,.84,.96]){const l=s.emit(t);s.travel(l,t,o*r)&&s.tracks.push(l)}}return s}}function Ec(e,t,n){e.lineCap="round";for(const s of n.traces){const i=s.age/s.lifetime;e.save(),e.translate(s.x,s.y),e.rotate(s.direction),e.translate(i*s.length,0),e.globalAlpha=.65*Math.sin(Math.PI*i),e.strokeStyle=e.fillStyle="#506f82",e.lineWidth=1.7,e.beginPath(),e.moveTo(-s.length*.58,0),e.lineTo(0,0),e.stroke(),e.beginPath(),e.arc(0,0,2.25,0,sn),e.fill(),e.restore()}for(const s of n.tracks){if(e.save(),e.translate(s.x,s.y),e.rotate(s.direction),e.globalAlpha=s.fade?Math.min(1,s.remaining/20):1,t.particle==="gamma"||t.particle==="xray"){e.strokeStyle=t.particle==="xray"?"#087f9c":s.scattered?"#087d7b":"#bc780c",e.lineWidth=2.4,e.beginPath();const i=s.scattered?24:19;for(let o=0;o<=Math.min(i,s.distance);o++){const r=o/i;e.lineTo(-o,Math.sin(r*sn*2)*Math.sin(r*Math.PI)*6)}e.stroke()}else{const i=t.particle==="alpha",o=i?"#e55221":t.particle==="electron"?"#0086ac":"#397aad",r=Math.min(s.distance,i?10:19);e.strokeStyle=e.fillStyle=o,e.lineWidth=i?3:2,e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-r/2,0,-r,i?0:2.3),e.globalAlpha*=.55,e.stroke(),e.globalAlpha/=.55,e.beginPath(),e.arc(0,0,i?3.8:3.1,0,sn),e.fill(),e.globalAlpha*=.17,e.beginPath(),e.arc(0,0,6.5,0,sn),e.fill()}e.restore()}}const Nc=["role","aria-label","aria-hidden"],Ic=We({__name:"ParticleFlow",props:{scene:{},enabled:{type:Boolean}},setup(e){const t=e,n=z();let s=0,i=0,o=!1,r,l,a;function c(v){const M=n.value,w=M.getContext("2d");t.enabled&&i&&r.advance(t.scene,(v-i)/1e3),i=v,w.setTransform(M.width/1e3,0,0,M.height/580,0,0),w.clearRect(0,0,1e3,580),Ec(w,t.scene,r),t.enabled&&o&&!document.hidden&&(s=requestAnimationFrame(c))}function d(){cancelAnimationFrame(s),i=0,c(0)}function p(){r=t.enabled?new as:as.reference(t.scene),d()}return Pe([()=>t.scene,()=>t.enabled],p,{flush:"post"}),Vt(()=>{const v=n.value;p(),l=new ResizeObserver(([M])=>{const{width:w,height:b}=M.contentRect;!w||!b||(v.width=Math.round(w*window.devicePixelRatio),v.height=Math.round(b*window.devicePixelRatio),d())}),l.observe(v),a=new IntersectionObserver(([M])=>{o=M.isIntersecting,d()}),a.observe(v),document.addEventListener("visibilitychange",d)}),ft(()=>{cancelAnimationFrame(s),l.disconnect(),a.disconnect(),document.removeEventListener("visibilitychange",d)}),(v,M)=>(m(),_("canvas",{ref_key:"canvas",ref:n,class:"particle-flow",role:e.scene.label?"img":void 0,"aria-label":e.scene.label,"aria-hidden":!e.scene.label},null,8,Nc))}}),Oc=["data-plane","data-direct"],Pc={class:"stage"},Fc={class:"hardware",viewBox:"0 0 1000 580","aria-hidden":"true"},Bc=["data-wire","data-powered"],Kc=["d"],Lc=["d","stroke","stroke-dasharray"],Dc={key:0,r:"3",fill:"#a4d7ea",stroke:"#5d8298"},jc=["path"],Hc=["data-part","data-kind","aria-pressed","onClick"],Xc=["src","data-loaded"],qc=["src","data-asset","data-in-x","data-beam-y"],Wc=We({__name:"ApparatusScene",props:{scene:{},parts:{},selection:{},animate:{type:Boolean},powered:{type:Boolean},label:{type:Function},status:{type:Function}},emits:["select"],setup(e,{emit:t}){const n=e,s=t,i=z(),o=ee(()=>n.animate&&n.scene.loaded&&n.scene.plane.kind==="linear-bench"&&n.scene.plane.axialDrive);let r=0;const l=ee(()=>{const{plane:v,loaded:M}=n.scene;return v.kind!=="rotary-plane"||i.value===void 0?n.scene:Qs(v.chamber,Number(M),v.target,i.value)});Pe([()=>n.scene,()=>n.animate],([v,M],[w])=>{cancelAnimationFrame(r);const{plane:b}=v,R=i.value??(w.plane.kind==="rotary-plane"?w.plane.angle:0);if(i.value=void 0,!M||b.kind!=="rotary-plane"||w.direct||v.direct||b.angle===R)return;const k=b.angle,$=performance.now();function q(j){const G=Math.min(1,Math.max(0,(j-$)/350));i.value=G===1?void 0:R+(k-R)*G*G*(3-2*G),G<1&&(r=requestAnimationFrame(q))}q($)}),ft(()=>cancelAnimationFrame(r));const a=ee(()=>{const v=l.value;return Object.fromEntries(v.readouts.map(M=>{const w=M==="mca"?"mca":"counter",b=kr(M).port,R=v.parts[w],k={x:R.x+R.width*(b.inX-.5),y:R.y+R.height*(b.beamY-.5)};return[w,{asset:M,port:b,path:Ru(v,k)}]}))});function c(v){return{left:v.x/10+"%",top:v.y/5.8+"%"}}function d(v){return{left:50+(v.caption.x-v.x)*100/v.width+"%",top:50+(v.caption.y-v.y)*100/v.height+"%"}}function p(v){return{width:v.width/10+"%",height:v.height/5.8+"%",left:(v.x-v.width/2)/10+"%",top:(v.y-v.height/2)/5.8+"%"}}return(v,M)=>(m(),_("div",{id:"apparatus",class:"scene","data-plane":e.scene.plane.kind,"data-direct":e.scene.direct},[u("div",Pc,[(m(),_("svg",Fc,[Ae(Vc,{scene:l.value},null,8,["scene"]),(m(!0),_(ne,null,he(a.value,({path:w},b)=>(m(),_("g",{key:b,"data-wire":b,"data-powered":e.powered},[u("path",{d:w,fill:"none",stroke:"#fff","stroke-width":"4"},null,8,Kc),u("path",{d:w,fill:"none",stroke:e.powered?"#647e91":"#a4b2bd","stroke-width":"2.2","stroke-dasharray":e.powered?void 0:"8 5","stroke-linecap":"round"},null,8,Lc),e.powered&&e.animate?(m(),_("circle",Dc,[u("animateMotion",{dur:"2.4s",repeatCount:"indefinite",path:w},null,8,jc)])):J("",!0)],8,Bc))),128))])),Ae(Ic,{scene:e.scene,enabled:e.animate},null,8,["scene","enabled"]),(m(!0),_(ne,null,he(e.parts,w=>(m(),_(ne,{key:w.id},[u("button",{class:"part-select",type:"button",style:bt(p(l.value.parts[w.id])),"data-part":w.id,"data-kind":w.kind,"aria-pressed":e.selection===w.id,onClick:b=>s("select",w)},[u("span",{class:"part-caption",style:bt(d(l.value.parts[w.id]))},[be(V(e.label(w)),1),u("small",null,V(e.status(w)),1)],4),u("span",{class:"hit",style:bt({transform:`rotate(${-l.value.parts[w.id].angle}deg)`})},[l.value.parts[w.id].image?(m(),_("img",{key:0,src:l.value.parts[w.id].image,class:tt({"axial-motion":w.id==="source"&&o.value}),"data-loaded":w.id==="source"?e.scene.loaded:void 0,alt:"",draggable:"false"},null,10,Xc)):a.value[w.id]?(m(),_("img",{key:1,src:"/rig-"+a.value[w.id].asset+".webp","data-asset":a.value[w.id].asset,"data-in-x":a.value[w.id].port.inX,"data-beam-y":a.value[w.id].port.beamY,alt:"",draggable:"false"},null,8,qc)):J("",!0)],4)],12,Hc),e.selection===w.id&&a.value[w.id]?(m(),_("div",{key:0,class:"entry",style:bt(c(l.value.parts[w.id].caption))},[Zo(v.$slots,"entry",{part:w},void 0,!0)],4)):J("",!0)],64))),128))])],8,Oc))}}),Uc=It(Wc,[["__scopeId","data-v-28d612db"]]),ro=/^(\s*)```/,lo=/^(\s*)(?:(\d+)\. |[-*] )(.+)$/;function ao(e,t,n){const s=[];let i=t+1;for(;i<e.length&&!/^\s*```\s*$/.test(e[i]);){const o=e[i++];s.push(o.slice(Math.min(n,/^\s*/.exec(o)[0].length)))}return{text:s.join(`
`),next:Math.min(i+1,e.length)}}function Yc(e){const t=e.split(/\r?\n/),n=[];let s=0,i=0;const o=l=>l.trim().replace(/^\||\|$/g,"").split("|").map(a=>a.trim()),r=l=>/^(#{1,6}\s|!\[|\s*(?:```|[-*] |\d+\. )|\|)/.test(l);for(;s<t.length;){const l=t[s];if(!l.trim()){s++;continue}const a=/^!\[([^\]]*)\]\(([^)]+)\)\s*$/.exec(l);if(a&&/^(?:https?:\/\/|\/(?!\/))/.test(a[2])){n.push({kind:"image",alt:a[1],src:a[2]}),s++;continue}const c=/^(#{1,6})\s+(.+)$/.exec(l);if(c){c[1].length>1&&n.push({kind:"heading",level:c[1].length,text:c[2],id:"student-section-"+i++}),s++;continue}const d=ro.exec(l);if(d){const M=ao(t,s,d[1].length);n.push({kind:"code",text:M.text}),s=M.next;continue}if(l.trim().startsWith("|")&&s+1<t.length&&o(t[s+1]).every(M=>/^:?-+:?$/.test(M))){const M=[o(l)];for(s+=2;s<t.length&&t[s].trim().startsWith("|");)M.push(o(t[s++]));n.push({kind:"table",rows:M});continue}const p=lo.exec(l);if(p){const M=p[2]===void 0?void 0:Number(p[2]),w=M!==void 0,b=[];for(;s<t.length;){const R=lo.exec(t[s]);if(!R||!!R[2]!==w)break;const k={text:R[3]};s++;const $=ro.exec(t[s]??""),q=R[1].length+(R[2]?R[2].length+2:2);if($&&$[1].length>=q){const j=ao(t,s,$[1].length);k.code=j.text,s=j.next}b.push(k)}n.push({kind:"list",start:M,items:b});continue}const v=[l];for(s++;s<t.length&&t[s].trim()&&!r(t[s]);)v.push(t[s++]);n.push({kind:"paragraph",text:v.join(" ")})}return n}function Zc(e,t){const n=[],s=/(`[^`]+`|\*\*[^*]+\*\*|\[([^\]]+)\]\(([^)]+)\))/g;let i=0;for(const o of e.matchAll(s))n.push(e.slice(i,o.index)),o[0].startsWith("`")?n.push(Ee("code",o[0].slice(1,-1))):o[0].startsWith("**")?n.push(Ee("strong",o[0].slice(2,-2))):/^https?:\/\//i.test(o[3])?n.push(Ee("a",{href:o[3],target:"_blank",rel:"noopener noreferrer"},o[2])):t&&Js(o[3])?n.push(Ee("button",{type:"button",class:"reader-document-link",onClick:()=>t(o[3])},o[2])):n.push(o[2]),i=o.index+o[0].length;return n.push(e.slice(i)),n}const Jc=We({emits:["document"],props:{source:{type:String,required:!0}},setup(e,{emit:t}){const n=ee(()=>Yc(e.source)),s=i=>Zc(i,o=>t("document",o));return()=>Ee("div",{class:"markdown-body"},n.value.map(i=>{if(i.kind==="image")return Ee("figure",[Ee("img",{src:i.src,alt:i.alt}),Ee("figcaption",i.alt)]);if(i.kind==="heading")return Ee("h"+i.level,{id:i.id},s(i.text));if(i.kind==="paragraph")return Ee("p",s(i.text));if(i.kind==="code")return Ee("pre",[Ee("code",i.text)]);if(i.kind==="list")return Ee(i.start===void 0?"ul":"ol",{start:i.start},i.items.map(o=>Ee("li",[...s(o.text),o.code===void 0?null:Ee("pre",[Ee("code",o.code)])])));if(i.kind==="table")return Ee("div",{class:"reader-table",tabindex:0,role:"region","aria-label":"学生记录表，可横向滚动"},[Ee("table",[Ee("thead",[Ee("tr",i.rows[0].map(o=>Ee("th",{scope:"col"},s(o))))]),Ee("tbody",i.rows.slice(1).map(o=>Ee("tr",o.map(r=>Ee("td",s(r))))))])])}))}}),Rr=It(Jc,[["__scopeId","data-v-9997b722"]]),zc=`# 装置与接线

九门实验的整机工作过程如下。测量步骤与记录表分别见[α 学生实验](alpha.md)、[β 学生实验](beta.md)、[放射性计数统计](counting.md)、[康普顿散射](compton.md)、[卢瑟福散射](rutherford.md)、[相对论电子的动量与动能](relativistic.md)、[闪烁探测器的 γ 射线测量](scintillation.md)、[X 射线能谱与衰减](xray.md)和[穆斯堡尔透射谱](mossbauer.md)。

## α 能量损失
<!-- course: alpha -->

源座固定 α 三峰参考源，箔架位于源和硅探测器之间。空箔架用于采集参考谱；加入纯铝箔后，同一可见谱线的峰位随厚度非线性降低，超过射程时 α 粒子被阻停、谱峰消失。硅探测器将粒子沉积的能量转换为幅度电脉冲，经电缆送入多道谱仪分道累计成能谱。

本仿真在固定几何下忽略空气路径损失（真实 α 能损实验须在真空靶室中进行）。硅探测器输出开关与多道谱仪采集门分别控制：关闭输出不清除已有计数，门仍开时继续累计实际曝光而新增计数为零。装置动画仅提示当前器材状态，画面中的环境短迹与粒子轨迹均不参与计数。

## β 吸收
<!-- course: beta -->

源座固定 β 源，箔架位于源和探测器之间。β 粒子具有连续能谱并在铝箔中发生多次散射，穿过铝箔后透射计数率随面密度增加而衰减。探测器将有效辐射转换为计数脉冲送入计数器；为便于对比统计涨落，本仿真在计数器内提供 A、B 双通道并行独立重复采样，两通道按相同平均响应各自独立抽样并可分别设单次曝光窗长，整机同步启停。

本仿真采用固定几何，不另计算空气路径损失。取下源并保持探测输出开启可测环境本底，关闭探测输出不能代替本底测量。保存、清空与载入均一次处理整台计数器，两通道分别保留各自曝光与计数。动画仅提示器材状态，画面环境短迹不代表实际本底。

## 放射性计数统计
<!-- course: counting -->

源座固定参考源与探测器的相对位置。保持空源可测环境本底与低计数分布，放入参考源后仍维持相同的几何与探测条件。辐射由源座指向固定效率的脉冲辐射探测器，探测器与计数器之间的信号电缆传输计数信号。

探测器输出开关控制送往计数器的信号，开始与暂停控制仪器的采集门。本仿真通过计数器左侧 A 窗与右侧 B 窗提供同一工况下的双通道并行独立重复观测，两窗分别设置曝光窗长，整机共同启停、保存、清空与载入。装置动画仅提示当前器材状态，源发射和环境短迹均与实际计数无关。

## 康普顿散射
<!-- course: compton -->

源座可在空源座、Cs-137 散射源与 γ 刻度参考源之间切换。选择 γ 刻度参考源时射线直接对准 NaI(Tl) 探测器，不受散射体与散射角影响，用于建立并检验多道谱仪的能量刻度。切换为 Cs-137 散射源且保持无散射体可测量无靶本底谱，装入铝散射柱后即可在 20° 至 135° 范围内旋转探测器观测不同散射角的康普顿散射全能峰。

NaI(Tl) 探测器将入射 γ 光子沉积的能量转换为幅度电脉冲，经信号电缆送入多道谱仪分道累计。探测器输出开关与多道谱仪采集门分别控制：关闭输出不清除已有计数，门仍开时继续累计实际曝光而新增计数为零，关闭输出不能代替本底测量。装置动画仅提示当前器材状态与转臂角度，画面中的示意束流与环境短迹均不参与计数。

## 卢瑟福散射
<!-- course: rutherford -->

真空散射室内的粒子路径为准直 α 源座、散射靶架与可旋转硅探测器，硅探测器输出的计数脉冲经信号电缆送入单窗散射计数器。新实验默认为空源座和无靶，开启探测输出可先测真空室本底；装入准直 α 源与 1.0 µm 金箔或铝箔后，在 10°–45° 整数角范围内转动探测器，即可记录不同散射角的散射计数与实际曝光。

硅探测器输出开关与散射计数器采集门分别控制，关闭输出不清除已有读数，门仍开时继续累计实际曝光而新增计数为零。建议每测完一个散射角先暂停保存并清空，再转动探测器测量下一角度；工作台只导出原始整数计数与实际曝光，本底扣除与角分布拟合在本地完成。装置动画仅用于辨认源、靶与转角状态，不代表真实粒子轨迹或计数率。

## 相对论电子的动量与动能
<!-- course: relativistic -->

源座可在空源座、Sr-90/Y-90 连续 β 源与 γ 能量刻度参考源之间切换。装入 Sr-90/Y-90 连续 β 源时，电子进入匀强磁谱仪偏转腔，由设定的磁感应强度与弯转半径按磁刚度选出特定动量的电子束进入能量探测器；选择 γ 能量刻度参考源时射线绕开磁谱仪直达探测器，不受磁感应强度与弯转半径影响，空源座且开启输出则可测环境本底。

能量探测器前端带有薄铝入口窗，将敏感区内沉积的能量转为幅度电脉冲经信号电缆送入多道谱仪分道累计，且能量刻度仅依赖探测器与谱仪电子学，切换磁感应强度或弯转半径后保持有效。探测器输出开关与多道谱仪采集门分别控制，关闭输出不清除已有计数，门仍开时继续累计实际曝光而新增计数为零；装置动画仅作器材与磁场状态提示，不代表真实电子轨迹或计数。

## 闪烁探测器的 γ 射线测量
<!-- course: scintillation -->

源座可在空源座、Cs-137 γ 源与 γ 刻度参考源之间切换。铅吸收片架位于源座与探测器之间，可放入 0 至 20 mm 整数厚度的铅吸收片，仅作用于 Cs-137 γ 源；选择 γ 刻度参考源时射线直接面向探测器，不受铅吸收片影响，用于建立工作点能量刻度。空源座且探测输出开启时可测量环境本底与光电倍增管暗噪声。

NaI(Tl) 闪烁探测器可调节工作高压与积分甄别阈值，其单一输出开关同时控制送往多道谱仪的线性幅度脉冲与送往积分计数器的甄别计数脉冲，两台仪器各自独立启停、保存与导出。多道谱仪的能量刻度按所选谱记录的采集高压绑定：同一高压下保存的谱适用该刻度，改压新采或跨高压混采的谱自动不适用。装置动画仅作器材与开关状态提示，画面中的示意束流与环境短迹均不参与计数。

## X 射线能谱与衰减
<!-- course: xray -->

X 射线源座可在空源座、Mo 靶 X 射线源（35 kV）与 X 射线刻度参考源之间切换。金属吸收片架位于源座与探测器之间，可选择铝箔、铜箔或锆箔并放入 0 至 8 片，仅作用于 Mo 靶 X 射线源；选择 X 射线刻度参考源时吸收片架让开、射线直达探测器，用于建立多道谱仪的 keV 能量刻度，空源座且探测输出开启时可确认环境低计数本底。

硅 PIN X 射线探测器将入射光子沉积的能量转为脉冲幅度信号经电缆送入多道谱仪分道累计，固定增益下的 keV 能量刻度跨源模式、吸收材料与片数均保持适用。探测器输出开关与多道谱仪采集门分别控制，关闭输出不清除已有计数，门仍开时继续累计实际曝光而新增计数为零；装置动画仅作器材、吸收片与开关状态提示，画面中的示意束流与背景点均不参与计数。

## 穆斯堡尔透射谱
<!-- course: mossbauer -->

速度驱动源座可在空源座与 Co-57(Rh) 穆斯堡尔源之间切换，并调节最大驱动速度（2.0–12.0 mm/s）与单程或往返等加速度模式；吸收体支架位于源座与探测器之间，可切换空吸收体、α-Fe 金属铁箔、310 不锈钢箔、亚硝基铁氰化钠 SNP 与 α-Fe₂O₃ 赤铁矿。空源座且探测输出开启可核对环境本底，空吸收体用于采集参考基线以归一非均匀驻留与几何起伏。

14.4 keV 比例计数器将单道选能后的透射计数脉冲送入 512 道多道定标器，探测器输出开关与仪器采集门分别控制。多道定标器的速度刻度（mm/s）按所选谱的最大驱动速度与驱动模式绑定：同扫描工况下切换吸收体保持适用，改变速度范围或切换单程与往返模式后新谱自动退回道号。装置动画仅作装源、驱动与样品状态提示，示意束流与往复位移均不参与计数。
`,Gc=new Map(zc.split(/^## /m).slice(1).flatMap(e=>{const t=/^[^\r\n]+\r?\n<!-- course: (\S+) -->\r?\n/.exec(e);return t?[[t[1],e.slice(t[0].length).trim()]]:[]}));function Qc(e){return Gc.get(e.id)??""}class ti extends Error{constructor(t,n){super(n),this.status=t}status}async function Sr(e,t){const n=await fetch("/api/"+e,{cache:"no-store",...t===void 0?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)}});if(!n.ok){const s=await n.json().catch(()=>({}));throw new ti(n.status,s.error||"请求失败 ("+n.status+")")}return n}async function Qe(e,t){return(await Sr(e,t)).json()}async function Tr(e){const t=await Sr("download",e),n=t.headers.get("Content-Disposition")??"",s=n.match(/filename\*=UTF-8''([^;]+)/i)?.[1],i=n.match(/filename=(?:"([^"]+)"|([^;]+))/i),o=s?decodeURIComponent(s):i?.[1]??i?.[2]?.trim();if(!o)throw Error("服务未提供下载文件名，请重试。");const r=URL.createObjectURL(await t.blob()),l=document.createElement("a");l.href=r,l.download=o,l.click(),window.setTimeout(()=>URL.revokeObjectURL(r),3e4)}function xi(e,t){return Tr({session:e,scope:"experiment",confirmation_id:t})}async function us(e){const t=new Uint8Array(await e.arrayBuffer());let n="";for(let s=0;s<t.length;s+=32768)n+=String.fromCharCode(...t.subarray(s,s+32768));return btoa(n)}function Et(e){return e instanceof Error?e.message:String(e)}const ed={id:"setup",class:"page"},td={class:"rig"},nd={class:"apparatus-scene"},sd={class:"section-title"},id=["id","onClick"],od={key:1,class:"schematic-scene"},rd=["data-part","data-kind","aria-pressed","aria-label","onClick"],ld={class:"part-caption"},ad={key:0,class:"part-entry"},ud=["id","onClick"],cd={key:2,class:"unplaced-instruments",role:"group","aria-label":"仪器"},dd=["onClick"],fd={key:3,class:"flow-note"},md=["checked","disabled"],hd={id:"component",class:"setup-panel"},pd={class:"setup-tabs",role:"tablist","aria-label":"装置工具"},_d=["aria-selected","tabindex"],vd=["aria-selected","tabindex"],gd={id:"operation-panel",role:"tabpanel","aria-labelledby":"operation-tab"},bd=["name","value","onChange"],yd=["value"],xd=["name","value","onInput","min","max","step"],wd={key:2,class:"setting-conflict",role:"status"},kd={key:0,class:"foil-summary"},Md=["disabled"],Cd={key:1,class:"output-controls"},$d=["id","checked","onChange"],Rd={id:"introduction-panel",role:"tabpanel","aria-labelledby":"introduction-tab"},Sd={key:0,class:"part-description"},Td={key:1,class:"part-status"},Ad={key:1},Vd={key:0,class:"notice",role:"alert"},Ed={class:"connections-heading"},Nd={key:1,class:"connection-table"},Id={key:2},Od=We({__name:"SetupPage",props:{course:{},settings:{},act:{type:Function},outputEnabled:{},gates:{},particleFlow:{}},emits:["device","notice"],setup(e,{emit:t}){const n=e,s=window.matchMedia("(prefers-reduced-motion: reduce)"),i=z(s.matches),o=z(!0);function r(){i.value=s.matches}Vt(()=>s.addEventListener("change",r)),ft(()=>s.removeEventListener("change",r));const l=t,a=z(null),c=ee(()=>Qc(n.course)),d=ee(()=>n.course.components.find(C=>C.id===a.value)),p=z("operation"),v=ee(()=>$r(n.course.id)),M=ee(()=>v.value?.setup(n)),w=ee(()=>{const C=new Map;for(const T of n.course.components)C.set(T.label,(C.get(T.label)??0)+1);return new Map(n.course.components.map(T=>[T.id,C.get(T.label)>1?`${T.label}（${T.id}）`:T.label]))}),b=ee(()=>{const C=new Map;for(const T of n.course.bindings.instruments){const Y=C.get(T.component)??[];Y.push(T),C.set(T.component,Y)}return C}),R=ee(()=>n.course.bindings.switches),k=ee(()=>{const C=new Map;for(const T of R.value)T.component!==null&&C.set(T.component,[...C.get(T.component)??[],...T.outputs]);return C}),$=ee(()=>{const C=new Map;for(const Q of n.course.components)for(const ie of Q.parameters)C.has(ie)||C.set(ie,Q);const T=n.course.components.map(Q=>({part:Q,parameters:n.course.parameters.filter(ie=>C.get(ie.key)===Q)})).filter(Q=>Q.parameters.length),Y=n.course.parameters.filter(Q=>!C.has(Q.key));return Y.length&&T.push({part:null,parameters:Y}),T}),q=ee(()=>k.value.get("detector")?.some(C=>n.outputEnabled[C])??!1),j=ee(()=>n.course.connections.map(C=>{const T=k.value.get(C.source);return{...C,active:C.kind==="particle"||!T?.length||T.some(Y=>n.outputEnabled[Y])}}));function G(C){return w.value.get(C.id)??C.label}function W(C,T){return T&&b.value.get(T.id)?.length===1&&C.label===T.label?G(T):n.course.bindings.instruments.filter(Q=>Q.label===C.label).length>1?`${C.label}（${C.devices[0]}）`:C.label}function K(C){const T=M.value?.statuses[C.id],Y=k.value.get(C.id);if(Y?.length){const ie=Y.some(Ve=>n.outputEnabled[Ve])?"探测开启":"探测关闭";return T?T+" · "+ie:ie}if(T!==void 0)return T;const Q=b.value.get(C.id);return Q?.length?Q.some(ie=>ie.devices.some(Ve=>n.gates[Ve]))?"采集中":"待机":""}const E=z(new Map),te=z(null),ce=ee(()=>new Map([...E.value].filter(([C,T])=>n.settings[C]!==T.base).map(([C])=>[C,n.settings[C]]))),ge=z(""),Se=z(),pe=z(),we=z();let Oe;function ye(){pe.value?.clientWidth&&Ps(pe.value,j.value)}Vt(()=>{Se.value&&(Oe=new ResizeObserver(ye),Oe.observe(Se.value),ye())}),ft(()=>Oe?.disconnect()),Pe(j,ye,{flush:"post"}),Pe(()=>n.course.id,()=>{a.value=null,p.value="operation",E.value=new Map,te.value=null,ge.value="",we.value?.close()},{immediate:!0});function _e(C,T){const Y=T.target.value,Q=Y===""?"":Number(Y),ie=E.value.get(C)?.base??n.settings[C];!te.value?.has(C)&&Q===n.settings[C]?E.value.delete(C):E.value.set(C,{base:ie,value:Q})}function me(C){a.value=C.id,p.value="introduction"}async function de(C){["ArrowLeft","ArrowRight","Home","End"].includes(C.key)&&(C.preventDefault(),p.value=C.key==="Home"?"operation":C.key==="End"||p.value==="operation"?"introduction":"operation",await Fe(),document.getElementById(p.value+"-tab")?.focus())}async function D(C,T){try{await n.act("output",{output:C,enabled:T.target.checked})}catch(Y){ge.value=Et(Y)}}function L(C){return w.value.get(C)??C}function oe(C){const T=C.component===null?C.label:L(C.component);return C.label.trimEnd().endsWith("输出")?T:T+"输出"}function ve(C){const T=ce.value.get(C.key);return C.options?.find(Y=>Y.value===T)?.label??[T,C.unit].filter(Y=>Y!=="").join(" ")}async function ue(){if(te.value||!E.value.size)return;const C=E.value,T=new Map(C),Y=Object.fromEntries([...T].map(([ie,Ve])=>[ie,Ve.value])),Q=Object.fromEntries([...T].map(([ie,Ve])=>[ie,ce.value.get(ie)??Ve.base]));te.value=T,ge.value="";try{if(await n.act("configure",{values:Y,expected:Q}),await Fe(),C!==E.value)return;for(const[ie,Ve]of T){const f=C.get(ie);f===Ve||f?.value===n.settings[ie]?C.delete(ie):f&&C.set(ie,{base:n.settings[ie],value:f.value})}l("notice","已更新装置工况。")}catch(ie){if(C===E.value){ge.value=Et(ie);for(const[Ve,f]of C)f.value===n.settings[Ve]&&C.delete(Ve)}}finally{C===E.value&&(te.value=null)}}return(C,T)=>(m(),_("section",ed,[u("div",td,[u("div",nd,[u("div",sd,[T[5]||(T[5]=u("h2",null,"装置示意",-1)),c.value||e.course.components.length?(m(),_("button",{key:0,id:"show-connections",type:"button",onClick:T[0]||(T[0]=Y=>we.value?.showModal())},"装置与接线")):J("",!0)]),M.value?(m(),it(Uc,{key:0,scene:M.value.scene,parts:e.course.components,selection:a.value,label:G,status:K,powered:q.value,animate:o.value&&!i.value,onSelect:me},{entry:zn(({part:Y})=>[(m(!0),_(ne,null,he(b.value.get(Y.id),(Q,ie)=>(m(),_("button",{key:Q.id,id:ie===0?"open-instrument":void 0,type:"button",onClick:Ve=>l("device",Q.devices[0])},"打开"+V(W(Q,Y)),9,id))),128))]),_:1},8,["scene","parts","selection","powered","animate"])):(m(),_("div",od,[u("div",{id:"apparatus",ref_key:"diagram",ref:Se,class:"apparatus schematic-apparatus",style:bt({"--part-count":e.course.components.length}),onLoadCapture:ye},[u("canvas",{class:"wiring",ref_key:"wiring",ref:pe,"aria-hidden":"true"},null,512),(m(!0),_(ne,null,he(e.course.components,Y=>(m(),_("div",{key:Y.id,class:"apparatus-part"},[u("button",{type:"button",class:"part-select","data-part":Y.id,"data-kind":Y.kind,"aria-pressed":Y.id===a.value,"aria-label":[G(Y),K(Y)].filter(Boolean).join(" · "),onClick:Q=>me(Y)},[Ae(Mr,{parts:[Y],labels:w.value},null,8,["parts","labels"]),u("span",ld,[be(V(H(wr)(Y.illustration)?G(Y):""),1),u("small",null,V(K(Y)),1)])],8,rd),Y.id===a.value&&b.value.has(Y.id)?(m(),_("div",ad,[(m(!0),_(ne,null,he(b.value.get(Y.id),(Q,ie)=>(m(),_("button",{key:Q.id,id:ie===0?"open-instrument":void 0,type:"button",onClick:Ve=>l("device",Q.devices[0])},"打开"+V(W(Q,Y)),9,ud))),128))])):J("",!0)]))),128))],36)])),b.value.has(null)?(m(),_("div",cd,[(m(!0),_(ne,null,he(b.value.get(null),Y=>(m(),_("button",{key:Y.id,type:"button",onClick:Q=>l("device",Y.devices[0])},"打开"+V(W(Y)),9,dd))),128))])):J("",!0),M.value?(m(),_("div",fd,[u("label",null,[u("input",{type:"checkbox",checked:o.value&&!i.value,disabled:i.value,onChange:T[1]||(T[1]=Y=>o.value=!o.value)},null,40,md),T[6]||(T[6]=be("动画",-1))])])):J("",!0)]),u("aside",hd,[u("div",pd,[u("button",{id:"operation-tab",role:"tab","aria-selected":p.value==="operation",tabindex:p.value==="operation"?0:-1,"aria-controls":"operation-panel",onClick:T[2]||(T[2]=Y=>p.value="operation"),onKeydown:de},"操作面板",40,_d),u("button",{id:"introduction-tab",role:"tab","aria-selected":p.value==="introduction",tabindex:p.value==="introduction"?0:-1,"aria-controls":"introduction-panel",onClick:T[3]||(T[3]=Y=>p.value="introduction"),onKeydown:de},"装置介绍",40,vd)]),Ne(u("div",gd,[$.value.length?(m(),_("form",{key:0,onSubmit:lt(ue,["prevent"])},[(m(!0),_(ne,null,he($.value,Y=>(m(),_("fieldset",{key:Y.part?.id},[u("legend",null,V(Y.part?G(Y.part):"实验参数"),1),(m(!0),_(ne,null,he(Y.parameters,Q=>(m(),_("label",{key:Q.key},[be(V(Q.label)+V(Q.unit?" / "+Q.unit:"")+" ",1),Q.options?.length?(m(),_("select",{key:0,name:Q.key,value:E.value.get(Q.key)?.value??e.settings[Q.key],onChange:ie=>_e(Q.key,ie)},[(m(!0),_(ne,null,he(Q.options,ie=>(m(),_("option",{key:ie.value,value:ie.value},V(ie.label),9,yd))),128))],40,bd)):(m(),_("input",{key:1,name:Q.key,value:E.value.get(Q.key)?.value??e.settings[Q.key],onInput:ie=>_e(Q.key,ie),type:"number",min:Q.minimum,max:Q.maximum,step:Q.integer?1:"any",required:""},null,40,xd)),ce.value.has(Q.key)?(m(),_("small",wd,"当前值已改为 "+V(ve(Q))+"，应用参数将使用你的输入。",1)):J("",!0)]))),128)),Y.part&&M.value?.summaries?.[Y.part.id]?.length?(m(),_("dl",kd,[(m(!0),_(ne,null,he(M.value.summaries[Y.part.id],Q=>(m(),_("div",{key:Q.label},[u("dt",null,V(Q.label),1),u("dd",null,V(Q.value),1)]))),128))])):J("",!0)]))),128)),u("button",{disabled:!!te.value||!E.value.size},"应用参数",8,Md)],32)):J("",!0),R.value.length?(m(),_("div",Cd,[(m(!0),_(ne,null,he(R.value,Y=>(m(),_("label",{key:Y.id,class:"output-switch"},[u("input",{id:"output-"+Y.id,type:"checkbox",role:"switch",checked:e.outputEnabled[Y.id],onChange:Q=>D(Y.id,Q)},null,40,$d),u("span",null,V(oe(Y)),1)]))),128))])):J("",!0)],512),[[rt,p.value==="operation"]]),Ne(u("div",Rd,[d.value?(m(),_(ne,{key:0},[u("h2",null,V(G(d.value)),1),d.value.description?(m(),_("p",Sd,V(d.value.description),1)):J("",!0),K(d.value)?(m(),_("p",Td,V(K(d.value)),1)):J("",!0)],64)):(m(),_("p",Ad,"点击装置展示详情"))],512),[[rt,p.value==="introduction"]]),ge.value?(m(),_("p",Vd,V(ge.value),1)):J("",!0)])]),u("dialog",{ref_key:"help",ref:we,id:"connections","aria-labelledby":"connections-title"},[u("header",Ed,[T[7]||(T[7]=u("h2",{id:"connections-title"},"装置与接线",-1)),u("button",{id:"close-connections",type:"button",onClick:T[4]||(T[4]=Y=>we.value?.close())},"关闭")]),c.value?(m(),it(Rr,{key:0,source:c.value},null,8,["source"])):e.course.connections.length?(m(),_("table",Nd,[T[8]||(T[8]=u("thead",null,[u("tr",null,[u("th",{scope:"col"},"起点"),u("th",{scope:"col"},"终点"),u("th",{scope:"col"},"类型"),u("th",{scope:"col"},"连接")])],-1)),u("tbody",null,[(m(!0),_(ne,null,he(e.course.connections,(Y,Q)=>(m(),_("tr",{key:Q},[u("td",null,V(L(Y.source)),1),u("td",null,V(L(Y.target)),1),u("td",null,V(Y.kind==="particle"?"粒子路径":"信号线"),1),u("td",null,V(Y.label),1)]))),128))])])):(m(),_("p",Id,"这套装置没有接线。"))],512)]))}}),Pd=It(Od,[["__scopeId","data-v-36a2f5ba"]]),Fd=new Intl.NumberFormat("zh-CN",{maximumFractionDigits:3}),Bd=new Intl.NumberFormat("zh-CN",{maximumSignificantDigits:3});function Te(e){return(e!==0&&Math.abs(e)<.001?Bd:Fd).format(e)}function Kd(e){return e.end_s-e.start_s}function Ld(e,t){return"测量 "+e.acquisition+" · 段 "+(t+1)}function Dd(e,t){const n=e.options?.find(s=>s.value===t);return n?n.label:Te(t)+(e.unit?" "+e.unit:"")}function jd(e,t){return e.parameters.map(n=>n.label+" "+Dd(n,t[n.key])).join(" · ")}function wi(e){return e.target.value}function cn(e,t){const n=e.bindings.instruments.find(s=>s.devices.includes(t));return{component:n,devices:n.devices.map(s=>e.devices.find(i=>i.id===s))}}function Hd(e){return e.bindings.instruments.flatMap(t=>t.devices.map(n=>e.devices.find(s=>s.id===n)))}function xs(e,t){const n=cn(e,t);if(n.devices.length<2)return null;const s=n.devices.findIndex(i=>i.id===t);return`窗 ${s<26?String.fromCharCode(65+s):s+1}`}function yt(e,t){const{component:n}=cn(e,t),s=e.devices.find(a=>a.id===t),i=n.label,r=e.bindings.instruments.some(a=>a.id!==n.id&&a.label===i)?`${i}（${n.id}）`:i,l=s.kind==="counter"?xs(e,t):null;return l?`${r} · ${l}`:r}const Xd=["data-device","aria-label"],qd=["data-running"],Wd={class:"window-reading"},Ud={key:0,class:"counter-total"},Yd={key:1,class:"counter-history"},Zd={key:2,class:"window-setting"},Jd=["id","value","disabled","onInput","onChange"],zd=["aria-label","onScroll"],Gd={key:0,class:"unfinished-window"},Qd={key:0},ef=We({__name:"CounterPanel",props:{course:{},device:{},state:{}},emits:["windowChange"],setup(e,{emit:t}){const n=e,s=t,i=ee(()=>cn(n.course,n.device.id)),o=ee(()=>i.value.devices.length>1?i.value.component:void 0),r=ee(()=>i.value.devices.filter(b=>b.kind==="counter").map(b=>{const R=n.state.instruments[b.id],k=n.state.counter_windows[b.id]??[],$=k.at(-1),q=$?.complete===!1?k.at(-2):$;return{device:b,instrument:R,label:xs(n.course,b.id)??yt(n.course,b.id),windows:k,latest:q,running:n.state.gates[b.id]}}));function l(b){return b.end_exposure_s-b.start_exposure_s}function a(b){return b.counts.reduce((R,k)=>R+k,0)}const c=ln({});function d(b,R){const k=n.state.instruments[b],$=c[b]?.expected??k.next_window_s??k.window_s;c[b]={value:R,expected:$}}function p(b,R){const k=R.target,$=c[b];$&&k.reportValidity()&&(delete c[b],s("windowChange",b,Number(k.value),$.expected))}const v=new Map,M=new Map;function w(b,R){const k=R.target;M.set(b,k.scrollHeight-k.scrollTop-k.clientHeight<24)}return Pe(()=>r.value.map(b=>b.windows.length).join("/"),async()=>{await Fe();for(const[b,R]of v)M.get(b)!==!1&&(R.scrollTop=R.scrollHeight)}),(b,R)=>(m(),_("div",{id:"counter",class:tt(["counter-console",{"single-counter":r.value.length===1}])},[(m(!0),_(ne,null,he(r.value,k=>(m(),_("section",{key:k.device.id,class:"counter-window","data-device":k.device.id,"aria-label":k.label},[u("header",null,[u("h2",null,V(k.label),1),u("span",{class:"window-state","data-running":k.running},V(k.running?"采集中":["time_limit","count_limit"].includes(e.state?.instruments[k.device.id]?.stop_reason??"")?"到限暂停":e.state?.instruments[k.device.id]?.acquisition?"暂停":"等待开始"),9,qd)]),R[10]||(R[10]=u("p",{class:"window-caption"},"最近完整窗",-1)),u("div",Wd,[u("strong",null,V(k.latest?a(k.latest).toLocaleString("zh-CN"):"—"),1),R[0]||(R[0]=u("span",null,"次",-1))]),k.instrument&&k.instrument.readable_exposure_s>0?(m(),_("p",Ud,[R[1]||(R[1]=be("累计读数：",-1)),u("strong",null,V(k.instrument.counts.reduce(($,q)=>$+q,0).toLocaleString("zh-CN")),1),R[2]||(R[2]=be(" 次 / ",-1)),u("span",null,V(H(Te)(k.instrument.readable_exposure_s)),1),R[3]||(R[3]=be(" s",-1))])):J("",!0),k.instrument?.window_prefix_exposure_s?(m(),_("p",Yd,[R[4]||(R[4]=be("含历史累计：",-1)),u("strong",null,V((k.instrument.window_prefix_counts??[]).reduce(($,q)=>$+q,0).toLocaleString("zh-CN")),1),R[5]||(R[5]=be(" 次 / ",-1)),u("span",null,V(H(Te)(k.instrument.window_prefix_exposure_s)),1),R[6]||(R[6]=be(" s（无逐窗明细）",-1))])):J("",!0),o.value?(m(),_("label",Zd,[R[7]||(R[7]=be("单次曝光 / s ",-1)),u("input",{id:"window-size-"+k.device.id,type:"number",min:"0.000001",step:"any",value:c[k.device.id]?.value??k.instrument?.next_window_s??k.instrument?.window_s,disabled:k.instrument?.clearing,onInput:$=>d(k.device.id,$.target.value),onChange:$=>p(k.device.id,$)},null,40,Jd)])):J("",!0),u("div",{ref_for:!0,ref:$=>{$&&H(v).set(k.device.id,$)},class:"window-ledger",tabindex:"0",role:"region","aria-label":k.label+" 逐窗数据",onScroll:$=>w(k.device.id,$)},[u("table",null,[R[9]||(R[9]=u("thead",null,[u("tr",null,[u("th",null,"窗号"),u("th",null,"实际曝光 / s"),u("th",null,"计数 / 次")])],-1)),u("tbody",null,[(m(!0),_(ne,null,he(k.windows,$=>(m(),_("tr",{key:$.number},[u("td",null,[be(V($.number),1),$.complete?J("",!0):(m(),_("small",Gd,V(k.running?"未满窗":"未满窗 · 已暂停"),1))]),u("td",null,V(H(Te)(l($))),1),u("td",null,V(a($).toLocaleString("zh-CN")),1)]))),128)),k.windows.length?J("",!0):(m(),_("tr",Qd,[...R[8]||(R[8]=[u("td",{colspan:"3"},"暂无逐窗读数",-1)])]))])])],40,zd)],8,Xd))),128))],2))}}),tf=It(ef,[["__scopeId","data-v-7d54cd5b"]]),nf={id:"spectrum"},sf={class:"menu-fields spectrum-selection"},of=["value"],rf={key:0,label:"已保存道谱"},lf=["value"],af=["value"],uf=["value"],cf={key:0,label:"已保存道谱"},df=["value"],ff=["value"],mf=["disabled","checked"],hf=["checked"],pf={key:0,id:"scan-directions",class:"scan-directions"},_f=["aria-label","aria-describedby"],vf={id:"legend",class:"legend"},gf={key:1,id:"reference-axis-notice",class:"notice",role:"status"},bf=["max"],yf=["max"],xf={id:"roi-result","aria-live":"polite"},wf={key:0},kf={key:0,class:"calibration-tools"},Mf={key:0,class:"notice"},Cf={key:1,class:"notice"},$f=["name","onUpdate:modelValue","disabled"],Rf=["disabled"],Sf={class:"calibration-file-actions"},Tf=["disabled"],Af=["disabled"],Vf=["disabled"],Ef={key:2,id:"calibration-notice",role:"status"},Nf={id:"calibration-save-title"},If=["disabled"],Of={key:0,id:"calibration-save-error",role:"alert"},Pf={class:"dialog-actions"},Ff=["disabled"],Bf=["disabled"],Kf=We({__name:"SpectrumPanel",props:{course:{},device:{},session:{},segments:{},index:{},analysis:{},calibration:{},calibrationContext:{},act:{type:Function},roiResult:{},roiContext:{},referenceCalibration:{},instrument:{},savedMeasurements:{},selectedItemId:{},referenceItemId:{},selectedObservation:{},referenceObservation:{}},emits:["task"],setup(e,{emit:t}){const n=e,s=t;function i(x){const y=x===null?null:n.segments[x];return y&&x!==null?{counts:y.readings[n.device.id],exposure_s:Kd(y),title:Ld(y,x)}:null}const o=ee(()=>i(n.index)),r=ee(()=>i(n.analysis.reference)),l=ee(()=>n.selectedObservation??o.value??(n.instrument?{counts:n.instrument.counts,exposure_s:n.instrument.readable_exposure_s,title:"本轮累计谱"}:null)),a=ee(()=>n.referenceObservation??r.value),c=ee(()=>n.savedMeasurements.filter(x=>x.device===n.device.id)),d=ee(()=>n.selectedItemId??(n.index==null?"":"segment:"+n.index)),p=ee(()=>n.referenceItemId??(n.analysis.reference==null?"":"segment:"+n.analysis.reference));function v(x,y=!1){const N=x.target.value;y?f("analysis",N.startsWith("segment:")?{reference:Number(N.slice(8)),reference_item_id:null}:{reference_item_id:N||null}):f("select",N.startsWith("segment:")?{index:Number(N.slice(8))}:N?{item_id:N}:{index:null})}const M=new Map([["energy","能量"],["velocity","速度"]]);function w(x){return M.get(x)??x}const b=ee(()=>n.device.axis?w(n.device.axis.quantity)+" / "+n.device.axis.unit:""),R=ee(()=>{const x=n.device.axis,y=w(x.quantity);return["参考道 1",y+" 1 / "+x.unit,"参考道 2",y+" 2 / "+x.unit]}),k=ee(()=>{if(n.course.id!=="mossbauer")return!1;const x=n.calibrationContext.settings;if(x)return x.drive_mode===1;const y=n.selectedObservation?.segments??n.segments.filter(N=>N.acquisition===n.instrument?.acquisition&&n.device.id in N.readings);return y.length>0&&y.every(N=>N.settings.drive_mode===1)}),$=ee(()=>k.value?n.device.channels/2:void 0),q=ee(()=>!k.value&&n.calibrationContext.settings!==null),j=ee(()=>k.value?null:n.calibration),G=ee(()=>{const x=j.value;return!x||!n.analysis.physical_axis?null:{label:b.value,...Ci(x)}}),W=ee(()=>{if(!G.value||!a.value)return"";const x=j.value,y=n.referenceCalibration;return!y||n.course.id==="mossbauer"&&y.conditions.drive_mode===1?"参考谱没有适用的刻度。切回道号轴可叠加两张谱。":x.quantity!==y.quantity||x.unit!==y.unit?"参考谱的物理量或单位不同。切回道号轴可叠加两张谱。":""}),K=ee(()=>{const x=[],y=l.value,N=a.value;if(y?.counts&&y.exposure_s>0&&x.push({label:"当前谱："+y.title,counts:y.counts,splitAt:$.value,divisor:n.analysis.rate_axis?y.exposure_s:1}),N?.counts&&!W.value){const re=G.value,A=n.referenceCalibration,g=re&&A?Ci(A).coordinate:null,B=n.referenceObservation?.segments??[n.segments[n.analysis.reference??-1]],ae=n.course.id==="mossbauer"&&B.length>0&&B.every(Ce=>Ce?.settings.drive_mode===1)?n.device.channels/2:void 0;x.push({label:"参考谱："+N.title,counts:N.counts,reference:!0,splitAt:ae,divisor:n.analysis.rate_axis?N.exposure_s:1,channelPosition:re&&g?Ce=>re.channel(g(Ce)):void 0})}return x}),E=z(),te=ee(()=>Er(K.value,n.device.channels)),ce=z(null),ge=ee(()=>ce.value??(k.value?[0,n.device.channels-1]:te.value.range));function Se(){f("calculate_roi",{roi:[Oe.value,ye.value],roi_context:n.roiContext})}let pe;function we(){E.value?.clientWidth&&Ar(E.value,K.value,n.device.channels,n.analysis.roi,G.value,n.analysis.rate_axis?"每道计数率 / s⁻¹":"每道计数",ge.value,te.value.maximum,$.value)}Pe([K,G,ge,$,()=>n.analysis.roi,()=>n.analysis.rate_axis],we,{flush:"post"}),Vt(()=>{pe=new ResizeObserver(we),pe.observe(E.value),document.fonts.ready.then(we)}),ft(()=>pe.disconnect());const Oe=z(0),ye=z(0);Pe(()=>n.analysis.roi.join("/"),(x,y)=>{(y===void 0||[Oe.value,ye.value].join("/")===y)&&([Oe.value,ye.value]=n.analysis.roi)},{immediate:!0});const _e=z([]),me=z(),de=z(""),D=z(),L=z(""),oe=z(!1),ve=z("");let ue=null,C=null;function T(x){return{...x,settings:x.settings===null?null:{...x.settings}}}function Y(x){return x?[x.channel1,x.value1,x.channel2,x.value2]:["","","",""]}let Q,ie=null;Pe(()=>n.calibrationContext,x=>{de.value="",Q=T(x),_e.value=Y(j.value),C=null},{immediate:!0}),Pe(j,x=>{de.value="";const y=Y(x);(!C||!y.every((N,re)=>N===C[re]))&&(_e.value=y),C=null},{immediate:!0});function Ve(){if(!q.value)return;de.value="";const x=_e.value.map(Number),y=T(Q),N=n.session;C=x,s("task",async()=>{try{await n.act("calibrate",{points:x,calibration_context:y},N)}finally{C===x&&(C=null)}})}function f(x,y,N=n.device.id){const re=n.session;s("task",async()=>{await n.act(x,{device:N,...y},re)})}function h(x,y,N=n.device.id){f("analysis",{[x]:y},N)}function S(x){return x.target.checked}let F=null;function I(x){if(x.button!==0||!x.isPrimary)return;ce.value=ge.value;const y=Vr(E.value,ce.value);F={first:y(x.clientX),device:n.device.id,channelAt:y},E.value.setPointerCapture(x.pointerId)}function P(x){if(!x.isPrimary||F===null||!ce.value)return;const y=F.channelAt(x.clientX);h("roi",[Math.min(F.first,y),Math.max(F.first,y)],F.device),U()}function U(){F=null,ce.value=null}function Z(){q.value&&(ie={context:T(Q),session:n.session},me.value?.click())}function X(){if(!j.value)return;ve.value="";const x=new Date,y=N=>String(N).padStart(2,"0");L.value=`${n.course.short_code??n.course.id}_${x.getFullYear()}${y(x.getMonth()+1)}${y(x.getDate())}-${y(x.getHours())}${y(x.getMinutes())}${y(x.getSeconds())}_calibration`,ue={device:n.device.id,session:n.session,context:T(n.calibrationContext)},D.value?.showModal()}function O(){const x=ue,y=L.value.trim();!x||!y||oe.value||!j.value||(oe.value=!0,ve.value="",de.value="",s("task",async()=>{try{await n.act("cache_calibration",{device:x.device,calibration_context:x.context,title:y},x.session),de.value="刻度已保存到本场记录",D.value?.close()}catch(N){throw ve.value=Et(N),N}finally{oe.value=!1}}))}function se(x){const y=x.target,N=y.files?.[0],re=ie??{context:T(Q),session:n.session};ie=null,y.value="",N&&q.value&&s("task",async()=>{let A;try{A=JSON.parse(await N.text())}catch{throw Error("无法读取刻度文件，请选择有效的 JSON 文件。")}await n.act("load_calibration",{calibration:A,calibration_context:re.context},re.session)})}return(x,y)=>(m(),_("div",nf,[(m(),it(Oi,{defer:"",to:"#spectrum-analysis-tools"},[u("div",sf,[u("label",null,[y[11]||(y[11]=be("当前谱 ",-1)),u("select",{id:"sample",value:d.value,onChange:y[0]||(y[0]=N=>v(N))},[y[10]||(y[10]=u("option",{value:""},"本轮累计谱",-1)),c.value.length?(m(),_("optgroup",rf,[(m(!0),_(ne,null,he(c.value,N=>(m(),_("option",{key:N.id,value:N.id},V(N.title)+" · "+V(H(Te)(N.exposure_s))+" s",9,lf))),128))])):J("",!0),!e.selectedItemId&&o.value?(m(),_("option",{key:1,value:d.value},V(o.value.title),9,af)):J("",!0)],40,of)]),u("label",null,[y[13]||(y[13]=be("参考谱 ",-1)),u("select",{id:"reference",value:p.value,onChange:y[1]||(y[1]=N=>v(N,!0))},[y[12]||(y[12]=u("option",{value:""},"无参考谱",-1)),c.value.length?(m(),_("optgroup",cf,[(m(!0),_(ne,null,he(c.value,N=>(m(),_("option",{key:N.id,value:N.id},V(N.title)+" · "+V(H(Te)(N.exposure_s))+" s",9,df))),128))])):J("",!0),!e.referenceItemId&&r.value?(m(),_("option",{key:1,value:p.value},V(r.value.title),9,ff)):J("",!0)],40,uf)]),u("label",null,[u("input",{type:"checkbox",id:"energy",disabled:!j.value,checked:!!G.value,onChange:y[2]||(y[2]=N=>j.value&&h("physical_axis",S(N)))},null,40,mf),be(" "+V(e.device.axis?.unit)+" 横轴",1)]),u("label",null,[u("input",{type:"checkbox",id:"rate",checked:e.analysis.rate_axis,onChange:y[3]||(y[3]=N=>h("rate_axis",S(N)))},null,40,hf),y[14]||(y[14]=be(" 按曝光归一",-1))])])])),$.value?(m(),_("div",pf,[u("span",null,"0–"+V($.value-1)+" 道　正向扫描 · 速度递增",1),u("span",null,V($.value)+"–"+V(e.device.channels-1)+" 道　反向扫描 · 速度递减",1)])):J("",!0),u("canvas",{id:"plot",ref_key:"plot",ref:E,"aria-label":`道谱，显示 ${ge.value[0]} 至 ${ge.value[1]} 道。${G.value?"横轴为"+G.value.label+"。":""}可在谱分析中输入选区道号。`,"aria-describedby":k.value?"scan-directions":void 0,height:"420",onPointerdown:I,onLostpointercapture:U,onPointerup:P},null,40,_f),u("div",vf,[(m(!0),_(ne,null,he(K.value,N=>(m(),_("span",{key:N.label,class:tt({"reference-series":N.reference})},V(N.label),3))),128))]),W.value?(m(),_("p",gf,V(W.value),1)):J("",!0),(m(),it(Oi,{defer:"",to:"#spectrum-analysis-tools"},[u("form",{id:"roi",class:"menu-fields",onSubmit:lt(Se,["prevent"])},[y[17]||(y[17]=u("strong",null,"选区 ROI",-1)),u("label",null,[y[15]||(y[15]=be("起道 ",-1)),Ne(u("input",{id:"first","onUpdate:modelValue":y[4]||(y[4]=N=>Oe.value=N),type:"number",min:"0",max:e.device.channels-1,required:"",step:"1"},null,8,bf),[[gt,Oe.value,void 0,{number:!0}]])]),u("label",null,[y[16]||(y[16]=be("止道 ",-1)),Ne(u("input",{id:"last","onUpdate:modelValue":y[5]||(y[5]=N=>ye.value=N),type:"number",min:"0",max:e.device.channels-1,required:"",step:"1"},null,8,yf),[[gt,ye.value,void 0,{number:!0}]])]),y[18]||(y[18]=u("button",null,"计算 ROI 重心",-1))],32),Ne(u("output",xf,[e.roiResult?(m(),_(ne,{key:0},[u("strong",null,"ROI "+V(e.roiResult.roi[0])+"–"+V(e.roiResult.roi[1])+" 道 · 截止曝光 "+V(H(Te)(e.roiResult.exposure_s))+" s",1),u("span",null,"选区计数 "+V(H(Te)(e.roiResult.readout.roi_counts??0))+" 次",1),u("span",null,"重心 "+V(e.roiResult.readout.centroid==null?"无计数":H(Te)(e.roiResult.readout.centroid)+" 道"),1),!k.value&&e.roiResult.readout.coordinate!=null&&e.roiResult.readout.quantity?(m(),_("span",wf,V(w(e.roiResult.readout.quantity))+" "+V(Number(e.roiResult.readout.coordinate.toPrecision(7)))+" "+V(e.roiResult.readout.unit),1)):J("",!0)],64)):J("",!0)],512),[[rt,e.roiResult]]),e.device.axis?(m(),_("details",kf,[u("summary",null,"两点"+V(w(e.device.axis.quantity))+"刻度",1),k.value?(m(),_("p",Mf,"往返谱按原始道号显示。请导出后分程分析，或选择单程谱建立两点速度刻度。")):e.calibrationContext.settings===null?(m(),_("p",Cf,"这份读数包含不同刻度工况。请选择工况一致的读数进行刻度。")):J("",!0),u("form",{id:"calibrate",class:"menu-fields",onSubmit:lt(Ve,["prevent"])},[(m(!0),_(ne,null,he(R.value,(N,re)=>(m(),_("label",{key:N},[be(V(N)+" ",1),Ne(u("input",{name:["c1","e1","c2","e2"][re],"onUpdate:modelValue":A=>_e.value[re]=A,type:"number",step:"any",disabled:!q.value,required:""},null,8,$f),[[gt,_e.value[re],void 0,{number:!0}]])]))),128)),u("button",{disabled:!q.value},"应用刻度",8,Rf)],32),u("div",Sf,[u("button",{id:"load-calibration",type:"button",disabled:!q.value,onClick:Z},"载入刻度",8,Tf),u("button",{id:"save-calibration",type:"button",disabled:!j.value,onClick:X},"保存刻度",8,Af)]),u("input",{ref_key:"calibrationFile",ref:me,id:"cal-file",type:"file",accept:".json",disabled:!q.value,hidden:"",onCancel:y[6]||(y[6]=N=>Be(ie)?ie.value=null:ie=null),onChange:se},null,40,Vf),de.value?(m(),_("output",Ef,V(de.value),1)):J("",!0)])):J("",!0)])),u("dialog",{id:"calibration-save-dialog",ref_key:"calibrationSaveDialog",ref:D,"aria-labelledby":"calibration-save-title",onCancel:y[9]||(y[9]=N=>oe.value&&N.preventDefault())},[u("h2",Nf,"保存"+V(e.device.axis?w(e.device.axis.quantity):"")+"刻度",1),u("form",{class:"calibration-name-form",onSubmit:lt(O,["prevent"])},[u("label",null,[y[19]||(y[19]=be("名称 ",-1)),Ne(u("input",{id:"calibration-name","onUpdate:modelValue":y[7]||(y[7]=N=>L.value=N),required:"",autofocus:"",disabled:oe.value},null,8,If),[[gt,L.value]])]),ve.value?(m(),_("p",Of,V(ve.value),1)):J("",!0),u("div",Pf,[u("button",{id:"calibration-save-cancel",type:"button",disabled:oe.value,onClick:y[8]||(y[8]=N=>D.value?.close())},"取消",8,Ff),u("button",{id:"calibration-save-confirm",class:"primary",disabled:oe.value||!L.value.trim()},"保存刻度",8,Bf)])],32)],544)]))}}),Lf=It(Kf,[["__scopeId","data-v-6979dedc"]]),Df={key:0,class:"chassis-navigation","aria-label":"仪器"},jf=["data-instrument","aria-current","onClick"],Hf={class:"instrument-display"},Xf={key:2,class:"generic-readout"},qf={key:0},Wf={key:3,id:"readout-error",class:"notice",role:"status"},Uf=["aria-valuenow"],Yf={class:"instrument-controls","aria-label":"仪器操作"},Zf={key:0,class:"device-select"},Jf=["value"],zf=["value"],Gf={key:1,class:"instrument-status"},Qf=["data-running"],em={key:0},tm={id:"exposure"},nm={id:"current-readout"},sm={class:"target-readout"},im={class:"remaining-readout"},om={id:"remaining"},rm=["disabled"],lm=["disabled"],am=["tabindex","aria-selected"],um=["tabindex","aria-selected"],cm=["role","aria-labelledby"],dm={class:"snapshot-actions"},fm=["disabled"],mm=["disabled"],hm={key:1,class:"notice"},pm={key:2,id:"acquisition-error",role:"alert"},_m=["disabled"],vm={key:3},gm=["disabled"],bm={key:4},ym=["disabled"],xm={key:5},wm=["disabled"],km={class:"load-measurement"},Mm=["disabled"],Cm=["disabled"],$m={id:"spectrum-analysis-tools",class:"spectrum-analysis-tools",role:"tabpanel","aria-labelledby":"analysis-tool-tab"},Rm={key:0,id:"measurement-save-error",role:"alert"},Sm={class:"dialog-actions"},Tm=["disabled"],Am=["disabled"],Vm={key:1},Em={class:"dialog-actions"},Nm=["disabled"],Im=["disabled"],Om=["disabled"],Pm=We({__name:"InstrumentPage",props:{active:{type:Boolean},state:{},act:{type:Function}},emits:["task","acquisitionSettings","loadMeasurement"],setup(e,{expose:t,emit:n}){const s=e,i=n,o=z("manual"),r=z(10),l=z(100),a=z(1),c=z("acquisition"),d=z([]);function p(A){c.value=A}function v(A){["ArrowLeft","ArrowRight","Home","End"].includes(A.key)&&(A.preventDefault(),p(A.key==="Home"?"acquisition":A.key==="End"||c.value==="acquisition"?"analysis":"acquisition"),d.value[c.value==="acquisition"?0:1]?.focus())}const M=z(!1),w=z(),b=z(null),R=z(),k=z(),$=z(360);let q=null;function j(A){q={x:A.clientX,width:$.value},A.currentTarget.setPointerCapture(A.pointerId)}function G(A){q&&($.value=Math.max(280,Math.min(560,q.width+q.x-A.clientX)))}function W(A){(A.key==="ArrowLeft"||A.key==="ArrowRight")&&(A.preventDefault(),$.value=Math.max(280,Math.min(560,$.value+(A.key==="ArrowLeft"?20:-20))))}const K=z(),E=z(),te=z(""),ce=z(!1),ge=z(!1),Se=z(""),pe=z({});let we=null;function Oe(){const A=new Date,g=B=>String(B).padStart(2,"0");return`${s.state.definition.short_code??s.state.experiment}_${A.getFullYear()}${g(A.getMonth()+1)}${g(A.getDate())}-${g(A.getHours())}${g(A.getMinutes())}${g(A.getSeconds())}`}function ye(){if(ge.value)return;Se.value="";const A=s.state.id,g=D.value.component?.id,B=s.state.device,ae=Object.fromEntries(D.value.devices.map(Le=>[Le.id,s.state.instruments[Le.id]?.acquisition??null])),Ce=Oe();ge.value=!0,i("task",async()=>{try{const je=(await s.act("begin_snapshot_group",{component:g,device:B,acquisitions:ae},A))?.pending_snapshot;if(s.state.id!==A||!je)return;if(!s.active){await s.act("cancel_snapshot_group",{token:je.token},A);return}we={session:A,token:je.token},pe.value=je.exposures,te.value=Ce,E.value?.showModal()}finally{ge.value=!1}})}function _e(){const A=te.value.trim(),g=we;!A||ce.value||!g||(ce.value=!0,i("task",async()=>{try{await s.act("commit_snapshot_group",{token:g.token,title:A},g.session),E.value?.close(),we=null}catch(B){Se.value=Et(B)}finally{ce.value=!1}}))}function me(){const A=we;!A||ce.value||(ce.value=!0,i("task",async()=>{try{await s.act("cancel_snapshot_group",{token:A.token},A.session)}finally{E.value?.close(),we=null,ce.value=!1}}))}Pe(()=>s.active,A=>{!A&&E.value?.open&&(E.value.close(),me())}),ft(()=>{const A=we;A&&s.act("cancel_snapshot_group",{token:A.token},A.session).catch(()=>{})}),t({focusDevice:()=>(R.value??k.value)?.focus()});const de=ee(()=>s.state.definition.devices.find(A=>A.id===s.state.device)),D=ee(()=>cn(s.state.definition,de.value.id)),L=ee(()=>D.value.devices.length>1?D.value.component:void 0),oe=ee(()=>Hd(s.state.definition)),ve=ee(()=>s.state.definition.bindings.instruments),ue=ee(()=>L.value?L.value.devices.some(A=>s.state.gates[A]):s.state.running),C=ee(()=>D.value.component?s.state.instrument_groups?.[D.value.component.id]:void 0),T=ee(()=>L.value?L.value.devices.some(A=>(s.state.instruments[A]?.exposure_s??0)>0):!!s.state.instrument?.readable_exposure_s),Y=ee(()=>L.value?ue.value?"采集中":T.value?"暂停":"等待开始":s.state.running?"采集中":s.state.instrument?.clearing?"清空确认中":["time_limit","count_limit"].includes(s.state.instrument?.stop_reason??"")?"到限暂停":s.state.instrument?.acquisition?"手动暂停":"等待开始"),Q=z(!1),ie=z(!1),Ve=z(!1),f=z(""),h=z(!1);function S(){const A=D.value.devices.map(({id:B})=>{const{duration_s:ae,count_limit:Ce}=s.state.instruments[B];return{duration_s:ae,count_limit:Ce}}),g=A[0];return A.every(B=>B.duration_s===g.duration_s&&B.count_limit===g.count_limit)?g:A}const F=ee(()=>L.value?1:s.state.instrument?.next_window_s??s.state.instrument?.window_s??1);function I(A=!0){if(A&&(Q.value=ie.value=Ve.value=!1,f.value=""),!Q.value){const g=s.state.instrument;o.value=g?.count_limit!=null?"count":g?.duration_s!=null?"timed":"manual",r.value=g?.duration_s??10,l.value=g?.count_limit??100}ie.value||(a.value=F.value)}Pe([()=>s.state.device,()=>JSON.stringify(S()),F],(A,g)=>{if(A[0]!==g[0])return I();(Q.value&&A[1]!==g[1]||ie.value&&A[2]!==g[2])&&(Ve.value=!0),I(!1)},{immediate:!0});function P(){return{duration_s:o.value==="timed"?r.value:null,count_limit:o.value==="count"?l.value:null}}function U(A){if(A==="window")ie.value=a.value!==F.value;else{const g=S(),B=P();Q.value=Array.isArray(g)||g.duration_s!==B.duration_s||g.count_limit!==B.count_limit}!Q.value&&!ie.value&&(Ve.value=!1),f.value=""}function Z(A=!1){const g=S();if(L.value)return Q.value||A&&Array.isArray(g)?{component:L.value.id,...P(),expected:g}:null;const B=Q.value&&!s.state.running;if(!B&&!ie.value)return null;const ae=P();return{device:de.value.id,...B&&ae.duration_s!==s.state.instrument?.duration_s?{duration_s:ae.duration_s}:{},...B&&ae.count_limit!==s.state.instrument?.count_limit?{count_limit:ae.count_limit}:{},...ie.value?{window_s:a.value}:{},expected:{...B?g:{},...ie.value?{window_s:F.value}:{}}}}function X(A,g={}){const B=s.state.id;i("task",async()=>{await s.act(A,g,B)})}async function O(){if(h.value)return;if(Ve.value){f.value="采集设置已在其他页面更新，请先核对并应用当前输入。";return}if(o.value==="timed"&&K.value&&!K.value.validity.valid){i("acquisitionSettings"),await Fe(),K.value.focus(),K.value.reportValidity();return}const A=de.value.id,g=s.state.id,B=Z(),ae=L.value?.id;i("task",async()=>{try{let Ce={};if(B){const Le=await s.act(ae?"instrument_group_config":"instrument_config",B,g);if(!Le)return;const{duration_s:je,count_limit:Pn,window_s:Ue,next_window_s:Ge}=Le.instruments[A];Ce={expected:{duration_s:je,count_limit:Pn,...!ae&&{window_s:Ge??Ue}}}}ae?await s.act("start_group",{component:ae,...Ce},g):await s.act("start",{device:A,...Ce},g)}catch(Ce){if(!B)throw Ce;f.value=Et(Ce),Ve.value=!0;return}await Fe(),s.state.id===g&&s.state.device===A&&I()})}function se(){if(h.value)return;const A=L.value?.id,g=de.value.id,B=s.state.id,ae=Z(!0);ae&&(h.value=!0,i("task",async()=>{try{await s.act(A?"instrument_group_config":"instrument_config",ae,B),await Fe(),s.state.id===B&&s.state.device===g&&I()}finally{h.value=!1}}))}function x(){L.value?X("stop_group",{component:L.value.id,gate_cycles:Object.fromEntries(L.value.devices.map(A=>[A,s.state.instruments[A].cycle]))}):X("stop",{device:de.value.id,acquisition:s.state.active_acquisition,cycle:s.state.instrument?.cycle})}const y=ee(()=>{const A=s.state.clear_confirmation;return!s.active||!A?null:(A.component?A.component===D.value.component.id:A.device===s.state.device)?A:null});function N(){const A=y.value;if(!A||b.value||!w.value)return;const g=A.device??s.state.device;te.value=Oe(),b.value={session:s.state.id,device:g,token:A.token,exposure:A.exposure_s??0,component:A.component,exposures:A.exposures,label:yt(s.state.definition,g)},w.value.showModal()}Pe([w,()=>y.value?.token],()=>{if(b.value){w.value?.close(),b.value=null;return}N()},{flush:"post"});function re(A){const g=b.value;!g||M.value||(M.value=!0,i("task",async()=>{try{g.component?await s.act("finish_clear_group",{device:g.device,component:g.component,token:g.token,choice:A,...A==="save"?{title:te.value.trim()}:{}},g.session):await s.act("finish_clear",{device:g.device,token:g.token,choice:A},g.session),w.value?.close(),b.value=null}finally{M.value=!1}}))}return(A,g)=>(m(),_("section",{id:"instrument",ref_key:"workspace",ref:k,tabindex:"-1",class:"page"},[ve.value.length>1?(m(),_("nav",Df,[(m(!0),_(ne,null,he(ve.value,B=>(m(),_("button",{key:B.id,"data-instrument":B.id,"aria-current":D.value.component.id===B.id?"true":void 0,onClick:ae=>X("device",{device:B.devices[0]})},V(B.label),9,jf))),128))])):J("",!0),u("div",{class:tt(["instrument-workspace",{"spectrum-layout":de.value.kind==="spectrum"}]),style:bt({"--controls-width":$.value+"px"})},[u("main",Hf,[de.value.kind==="spectrum"?(m(),it(Lf,{key:de.value.id,course:e.state.definition,device:de.value,segments:e.state.product.segments,index:e.state.selected,analysis:e.state.analysis,calibration:e.state.calibration,"calibration-context":e.state.calibration_context,"reference-calibration":e.state.reference_calibration,"saved-measurements":e.state.saved_measurements,"selected-item-id":e.state.selected_item_id,"reference-item-id":e.state.reference_item_id,"selected-observation":e.state.selected_observation,"reference-observation":e.state.reference_observation,instrument:e.state.instrument,"roi-result":e.state.roi_result,"roi-context":e.state.roi_context,session:e.state.id,act:e.act,onTask:g[0]||(g[0]=B=>i("task",B))},null,8,["course","device","segments","index","analysis","calibration","calibration-context","reference-calibration","saved-measurements","selected-item-id","reference-item-id","selected-observation","reference-observation","instrument","roi-result","roi-context","session","act"])):de.value.kind==="counter"?(m(),it(tf,{key:1,course:e.state.definition,device:de.value,state:e.state,onWindowChange:g[1]||(g[1]=(B,ae,Ce)=>X("window_config",{component:L.value?.id,device:B,window_s:ae,expected:Ce}))},null,8,["course","device","state"])):e.state.instrument?(m(),_("section",Xf,[u("h2",null,V(de.value.label),1),de.value.axis?(m(),_("p",qf,V(de.value.axis.quantity)+" / "+V(de.value.axis.unit)+" · 原始道号",1)):J("",!0),u("p",null,"累计读数 · 实际曝光 "+V(H(Te)(e.state.instrument.readable_exposure_s))+" s",1),u("table",null,[g[24]||(g[24]=u("thead",null,[u("tr",null,[u("th",null,"道号"),u("th",null,"计数")])],-1)),u("tbody",null,[(m(!0),_(ne,null,he(e.state.instrument.counts,(B,ae)=>(m(),_("tr",{key:ae},[u("td",null,V(ae),1),u("td",null,V(B),1)]))),128))])])])):J("",!0),e.state.readout_error?(m(),_("p",Wf,V(e.state.readout_error),1)):J("",!0)]),de.value.kind==="spectrum"?(m(),_("div",{key:0,class:"controls-divider",role:"separator","aria-label":"调整仪器操作栏宽度","aria-orientation":"vertical","aria-valuenow":$.value,"aria-valuemin":280,"aria-valuemax":560,tabindex:"0",onPointerdown:j,onPointermove:G,onPointerup:g[2]||(g[2]=B=>Be(q)?q.value=null:q=null),onLostpointercapture:g[3]||(g[3]=B=>Be(q)?q.value=null:q=null),onKeydown:W},null,40,Uf)):J("",!0),u("aside",Yf,[!L.value&&e.state.definition.devices.length>1?(m(),_("label",Zf,[g[25]||(g[25]=be("操作仪器 ",-1)),u("select",{ref_key:"selector",ref:R,id:"device",value:e.state.device,onChange:g[4]||(g[4]=B=>X("device",{device:H(wi)(B)}))},[(m(!0),_(ne,null,he(oe.value,B=>(m(),_("option",{key:B.id,value:B.id},V(H(yt)(e.state.definition,B.id)),9,zf))),128))],40,Jf)])):J("",!0),L.value?J("",!0):(m(),_("div",Gf,[u("strong",{id:"gate-status","data-running":ue.value},V(Y.value),9,Qf),L.value?J("",!0):(m(),_("dl",em,[u("div",null,[g[27]||(g[27]=u("dt",null,"累计实际曝光",-1)),u("dd",tm,[be(V(H(Te)(e.state.exposure_s??0))+" ",1),g[26]||(g[26]=u("span",null,"s",-1))])]),u("div",null,[g[29]||(g[29]=u("dt",null,"可读计数",-1)),u("dd",nm,[be(V(H(Te)(e.state.instrument?.counts.reduce((B,ae)=>B+ae,0)??0))+" ",1),g[28]||(g[28]=u("span",null,"次",-1))])]),u("div",sm,[u("dt",null,V(e.state.instrument?.count_limit!=null?"目标计数":e.state.instrument?.duration_s!=null?"目标曝光":"采集方式"),1),u("dd",null,V(e.state.instrument?.count_limit!=null?H(Te)(e.state.instrument.count_limit)+" 次":e.state.instrument?.duration_s!=null?H(Te)(e.state.instrument.duration_s)+" s":"普通"),1)]),u("div",im,[e.state.instrument?.duration_s!=null?(m(),_(ne,{key:0},[g[30]||(g[30]=u("dt",null,"剩余曝光",-1)),u("dd",om,V(e.state.remaining_s==null?"—":H(Te)(e.state.remaining_s)+" s"),1)],64)):J("",!0)])]))])),u("form",{id:"acquisition",class:"fixed-acquisition",onSubmit:lt(O,["prevent"])},[u("button",{class:"primary",id:"start",disabled:h.value||(C.value?!C.value.can_start:e.state.running)||e.state.instrument?.clearing},V(L.value?T.value?"继续测量":"开始测量":e.state.instrument?.readable_exposure_s?"继续采集":"开始采集"),9,rm),u("button",{type:"button",id:"stop",disabled:C.value?!C.value.can_stop:!e.state.running,onClick:x},V(L.value?"暂停测量":"暂停采集"),9,lm)],32),de.value.kind==="spectrum"?(m(),_("div",{key:2,class:"instrument-tabs",role:"tablist","aria-label":"仪器工具",onKeydown:v},[u("button",{id:"acquisition-tool-tab",ref:B=>{B&&(d.value[0]=B)},role:"tab","aria-controls":"acquisition-fields",tabindex:c.value==="acquisition"?0:-1,"aria-selected":c.value==="acquisition",onClick:g[5]||(g[5]=B=>p("acquisition"))},"采集",8,am),u("button",{id:"analysis-tool-tab",ref:B=>{B&&(d.value[1]=B)},role:"tab","aria-controls":"spectrum-analysis-tools",tabindex:c.value==="analysis"?0:-1,"aria-selected":c.value==="analysis",onClick:g[6]||(g[6]=B=>p("analysis"))},"谱分析",8,um)],32)):J("",!0),Ne(u("div",{id:"acquisition-fields",class:"acquisition-fields",role:de.value.kind==="spectrum"?"tabpanel":void 0,"aria-labelledby":de.value.kind==="spectrum"?"acquisition-tool-tab":void 0},[u("div",dm,[u("button",{id:"save-current",disabled:ge.value||!T.value||e.state.instrument?.clearing,onClick:ye},"保存",8,fm),u("button",{id:"clear",disabled:e.state.instrument?.clearing,onClick:g[7]||(g[7]=B=>X("begin_clear_group",{component:D.value.component?.id,device:e.state.device}))},"清空",8,mm)]),y.value&&!b.value?(m(),_("button",{key:0,class:"review-clear",onClick:N},"查看"+V(D.value.component.label)+"的清空请求",1)):J("",!0),Array.isArray(S())?(m(),_("p",hm,"各窗目标不同，应用设置会同时更新各窗目标。")):J("",!0),Ve.value||f.value?(m(),_("p",pm,V(f.value||"采集设置已在其他页面更新，请核对后重新应用输入。"),1)):J("",!0),u("label",null,[g[32]||(g[32]=be("采集方式 ",-1)),Ne(u("select",{id:"mode","onUpdate:modelValue":g[8]||(g[8]=B=>o.value=B),disabled:ue.value,onChange:g[9]||(g[9]=B=>U("target"))},[...g[31]||(g[31]=[u("option",{value:"manual"},"普通",-1),u("option",{value:"timed"},"定时",-1),u("option",{value:"count"},"定计数",-1)])],40,_m),[[gi,o.value]])]),o.value==="timed"?(m(),_("label",vm,[g[33]||(g[33]=be("目标曝光 / s ",-1)),Ne(u("input",{ref_key:"durationInput",ref:K,id:"duration","onUpdate:modelValue":g[10]||(g[10]=B=>r.value=B),type:"number",min:"0.000001",step:"any",required:"",disabled:ue.value,onInput:g[11]||(g[11]=B=>U("target"))},null,40,gm),[[gt,r.value,void 0,{number:!0}]])])):J("",!0),o.value==="count"?(m(),_("label",bm,[g[34]||(g[34]=be("目标计数 / 次 ",-1)),Ne(u("input",{id:"count-limit","onUpdate:modelValue":g[12]||(g[12]=B=>l.value=B),type:"number",min:"1",step:"1",disabled:ue.value,onInput:g[13]||(g[13]=B=>U("target"))},null,40,ym),[[gt,l.value,void 0,{number:!0}]])])):J("",!0),L.value?J("",!0):(m(),_("label",xm,[g[35]||(g[35]=be("统计窗 / s ",-1)),Ne(u("input",{id:"window-size","onUpdate:modelValue":g[14]||(g[14]=B=>a.value=B),type:"number",min:"0.000001",step:"any",onInput:g[15]||(g[15]=B=>U("window"))},null,544),[[gt,a.value,void 0,{number:!0}]])])),u("button",{id:"apply-acquisition",disabled:h.value,onClick:se},"应用采集设置",8,wm),u("fieldset",km,[g[36]||(g[36]=u("legend",null,"载入测量数据",-1)),u("button",{disabled:e.state.instrument?.clearing,onClick:g[16]||(g[16]=B=>i("loadMeasurement",de.value.id,"cache"))},"从本场实验记录选择",8,Mm),u("button",{disabled:e.state.instrument?.clearing,onClick:g[17]||(g[17]=B=>i("loadMeasurement",de.value.id,"file"))},"从文件选择",8,Cm)])],8,cm),[[rt,c.value==="acquisition"||de.value.kind!=="spectrum"]]),Ne(u("div",$m,null,512),[[rt,de.value.kind==="spectrum"&&c.value==="analysis"]])])],6),u("dialog",{id:"measurement-save",ref_key:"saveDialog",ref:E,"aria-labelledby":"measurement-save-title",onCancel:lt(me,["prevent"])},[g[38]||(g[38]=u("h2",{id:"measurement-save-title"},"保存测量",-1)),u("form",{onSubmit:lt(_e,["prevent"])},[u("label",null,[g[37]||(g[37]=be("名称 ",-1)),Ne(u("input",{id:"measurement-name","onUpdate:modelValue":g[18]||(g[18]=B=>te.value=B),required:"",autofocus:""},null,512),[[gt,te.value]])]),(m(!0),_(ne,null,he(pe.value,(B,ae)=>(m(),_("p",{key:ae,class:"snapshot-cutoff"},V(H(yt)(e.state.definition,String(ae)))+"：本次保存截止曝光 "+V(H(Te)(B))+" s",1))),128)),Se.value?(m(),_("p",Rm,V(Se.value),1)):J("",!0),u("div",Sm,[u("button",{type:"button",disabled:ce.value,onClick:me},"取消",8,Tm),u("button",{id:"measurement-save-confirm",class:"primary",disabled:ce.value||!te.value.trim()},"保存",8,Am)])],32)],544),u("dialog",{id:"clear-confirm",ref_key:"clearDialog",ref:w,onCancel:g[23]||(g[23]=lt(B=>re("cancel"),["prevent"]))},[g[41]||(g[41]=u("h2",null,"清空前要保存当前读数吗？",-1)),b.value?.component?(m(),_(ne,{key:0},[g[39]||(g[39]=u("p",null,"本次清空整台仪器的读数。",-1)),(m(!0),_(ne,null,he(b.value.exposures,(B,ae)=>(m(),_("p",{key:ae},V(H(yt)(e.state.definition,String(ae)))+"："+V(H(Te)(B))+" s",1))),128))],64)):(m(),_("p",Vm,V(b.value?.label)+"，实际可读曝光 "+V(H(Te)(b.value?.exposure??0))+" s。",1)),u("label",null,[g[40]||(g[40]=be("保存名称 ",-1)),Ne(u("input",{id:"clear-name","onUpdate:modelValue":g[19]||(g[19]=B=>te.value=B)},null,512),[[gt,te.value]])]),u("div",Em,[u("button",{id:"clear-cancel",disabled:M.value,autofocus:"",onClick:g[20]||(g[20]=B=>re("cancel"))},"取消",8,Nm),u("button",{id:"clear-discard",disabled:M.value,onClick:g[21]||(g[21]=B=>re("discard"))},"否，直接清空",8,Im),u("button",{id:"clear-save",disabled:M.value||!te.value.trim(),class:"primary",onClick:g[22]||(g[22]=B=>re("save"))},"是，保存并清空",8,Om)])],544)],512))}}),Fm=It(Pm,[["__scopeId","data-v-ed2ecd3a"]]),Bm=["value"],Km={class:"dialog-actions"},Lm=["disabled"],Dm=We({__name:"ImportSaved",props:{session:{},course:{},act:{type:Function}},emits:["task","notice"],setup(e,{emit:t}){const n=e,s=t,i=z(),o=z(),r=z([]),l=z("");let a="",c="";function d(){a=n.session,i.value?.click()}function p(w){const b=k=>n.course.devices.some($=>$.id===k)?yt(n.course,k):"测量仪器";if(w.kind==="calibration"){const{quantity:k,unit:$}=w.axis;return`${w.title} · ${b(w.device)} · ${k==="energy"?"能量":k}刻度 (${$})`}if(w.group){const k=w.group.members.map($=>{const q=w.measurements?.find(j=>j.device===$);return`${b($)} · ${q?Te(q.exposure_s)+" s":"无读数"}`});return`${w.title} · ${k.join("；")}`}const R=xs(n.course,w.device)?" · 单窗读数":"";return`${w.title} · ${b(w.device)}${R} · ${Te(w.exposure_s??0)} s`}function v(w){const b=w.target,R=b.files?.[0],k=a;b.value="",R&&s("task",async()=>{const $=await Qe("inspect_import",{session:k,file:await us(R)});if(n.session!==k)throw Error("实验已变更，请重新选择文件。");a=k,c=$.token,r.value=$.items,l.value=$.items[0]?.id??"",await Fe(),o.value?.showModal()})}function M(){const w=a,b=c,R=l.value;s("task",async()=>{await n.act("import_item",{token:b,item_id:R},w),o.value?.close(),s("notice","已导入为独立记录，当前测量与原有缓存保留。")})}return(w,b)=>(m(),_(ne,null,[u("button",{id:"choose-import",onClick:d},"导入记录"),u("input",{ref_key:"fileInput",ref:i,id:"import-saved-file",type:"file",accept:".nuclemu,.json,.csv",hidden:"",onChange:v},null,544),u("dialog",{ref_key:"dialog",ref:o,id:"import-choice","aria-labelledby":"import-title"},[b[3]||(b[3]=u("h2",{id:"import-title"},"选择一份记录导入",-1)),u("label",null,[b[2]||(b[2]=be("记录 ",-1)),Ne(u("select",{id:"import-selection","onUpdate:modelValue":b[0]||(b[0]=R=>l.value=R)},[(m(!0),_(ne,null,he(r.value,R=>(m(),_("option",{key:R.id,value:R.id},V(p(R)),9,Bm))),128))],512),[[gi,l.value]])]),u("div",Km,[u("button",{id:"cancel-import",onClick:b[1]||(b[1]=R=>o.value?.close())},"取消"),u("button",{id:"confirm-import",class:"primary",disabled:!l.value,onClick:M},"导入所选记录",8,Lm)])],512)],64))}}),jm={id:"records",class:"page"},Hm={class:"section-title records-heading"},Xm={class:"records-actions"},qm={key:0,class:"product-selection"},Wm=["checked","indeterminate"],Um={"aria-live":"polite"},Ym=["disabled"],Zm={key:1,class:"product-table","aria-label":"可导出的实验记录"},Jm={id:"products"},zm=["data-key","data-device"],Gm={scope:"row"},Qm={class:"product-name"},e0=["checked","aria-label","onChange"],t0={class:"product-device"},n0={class:"product-measurement","data-label":"测量记录"},s0=["data-rename-record","onClick"],i0={class:"product-settings","data-label":"工况"},o0={class:"product-exposure","data-label":"实际曝光"},r0={class:"product-calibration","data-label":"刻度"},l0={class:"product-format","data-label":"格式"},a0=["value","aria-label","onChange"],u0=["value"],c0={key:2,id:"products",class:"product-empty"},d0={key:0,role:"alert"},f0={class:"dialog-actions"},m0=["disabled"],h0=["disabled"],p0=We({__name:"RecordsPage",props:{session:{},course:{},records:{},snapshots:{},calibrations:{},imported:{},act:{type:Function}},emits:["notice","task"],setup(e,{emit:t}){const n=e,s=t,i=ln(new Set),o=ln(new Map);function r(W,K){return K?W.calibration_id?n.calibrations.find(E=>E.id===W.calibration_id)?.title??"刻度 "+W.calibration_id:"未附刻度":"—"}const l=ee(()=>{const W=n.course,K=W.devices.map(E=>({...E,name:yt(W,E.id)}));return n.records.map(E=>{const te=K.find(pe=>pe.id===E.device),ce=n.snapshots.find(pe=>pe.item_id===E.id)??n.imported.find(pe=>pe.id===E.id)??{},ge=E.measurements??[{id:E.id,device:E.device,exposure_s:E.exposure_s}],Se=E.group?.members??[E.device];return{key:"r/"+E.id,device:E.device,name:E.group&&te?cn(W,E.device).component.label:te?.name??E.device,snapshot:E.id,kind:E.kind==="calibration"?"刻度":te?.kind==="spectrum"?"道谱":"计数记录",measurement:E.title,calibration:E.kind==="calibration"?E.title:r(ce,te?.kind==="spectrum"),conditions:ce.settings?.map(pe=>jd(W,pe)).join(" → ")??"",seconds:E.exposure_s,secondsLabel:E.kind==="calibration"?"—":Se.map(pe=>{const we=ge.find(Oe=>Oe.device===pe)?.exposure_s;return(Se.length>1?(xs(W,pe)??yt(W,pe))+"：":"")+(we==null?"—":Te(we)+" s")}).join(`
`),formats:E.kind==="calibration"?["json"]:["csv","json"]}})}),a=z(),c=z(""),d=z(!1),p=z("");let v=null;function M(W){p.value="",v={session:n.session,id:String(W.snapshot)},c.value=W.measurement,a.value?.showModal()}function w(){const W=v,K=c.value.trim();!W||!K||d.value||(d.value=!0,s("task",async()=>{try{await n.act("rename_record",{item_id:W.id,title:K},W.session),a.value?.close()}catch(E){p.value=Et(E)}finally{d.value=!1}}))}const b=ee(()=>l.value.filter(W=>i.has(W.key))),R=ee(()=>!!l.value.length&&b.value.length===l.value.length);function k(){R.value?i.clear():l.value.forEach(W=>i.add(W.key))}function $(W){return o.get(W.key)??W.formats[0]}function q(W){return[W.measurement,W.name,W.kind].filter(Boolean).join(" · ")}async function j(){const W=b.value.map(K=>({id:K.snapshot,format:$(K)}));W.length&&(await Tr({session:n.session,snapshots:W}),s("notice","已生成所选记录的下载。"))}async function G(){await xi(n.session),s("notice","已生成整场实验文件，包含全部已保存记录；请保留下载的 .nuclemu 文件。")}return(W,K)=>(m(),_("section",jm,[u("div",Hm,[K[6]||(K[6]=u("h2",{id:"records-title",tabindex:"-1"},"实验记录",-1)),u("div",Xm,[Ae(Dm,{session:e.session,course:e.course,act:e.act,onTask:K[0]||(K[0]=E=>s("task",E)),onNotice:K[1]||(K[1]=E=>s("notice",E))},null,8,["session","course","act"]),u("button",{id:"download-experiment",onClick:K[2]||(K[2]=E=>s("task",G))},"下载整场实验")])]),l.value.length?(m(),_("div",qm,[u("label",null,[u("input",{type:"checkbox",checked:R.value,indeterminate:b.value.length>0&&!R.value,onChange:k},null,40,Wm),K[7]||(K[7]=be(" 全选",-1))]),u("output",Um,"已选 "+V(b.value.length)+" / "+V(l.value.length)+" 项",1),u("button",{id:"export",class:"primary",disabled:!b.value.length,onClick:K[3]||(K[3]=E=>s("task",j))},"导出所选",8,Ym)])):J("",!0),l.value.length?(m(),_("table",Zm,[K[8]||(K[8]=u("thead",null,[u("tr",null,[u("th",{scope:"col"},"记录类型与设备"),u("th",{scope:"col"},"测量记录"),u("th",{scope:"col"},"工况"),u("th",{scope:"col"},"实际曝光"),u("th",{scope:"col"},"刻度"),u("th",{scope:"col"},"格式")])],-1)),u("tbody",Jm,[(m(!0),_(ne,null,he(l.value,E=>(m(),_("tr",{key:E.key,class:tt(["product",{"is-selected":i.has(E.key)}]),"data-key":E.key,"data-device":E.device},[u("th",Gm,[u("label",Qm,[u("input",{type:"checkbox",checked:i.has(E.key),"aria-label":q(E),onChange:te=>i.has(E.key)?i.delete(E.key):i.add(E.key)},null,40,e0),u("span",null,[u("strong",null,V(E.kind),1),u("span",t0,V(E.name),1)])])]),u("td",n0,[be(V(E.measurement||"—"),1),u("button",{"data-rename-record":E.snapshot,class:"rename-record",onClick:te=>M(E)},"改名",8,s0)]),u("td",i0,V(E.conditions||"—"),1),u("td",o0,V(E.secondsLabel),1),u("td",r0,V(E.calibration),1),u("td",l0,[u("select",{value:$(E),"aria-label":q(E)+"的导出格式",onChange:te=>o.set(E.key,H(wi)(te))},[(m(!0),_(ne,null,he(E.formats,te=>(m(),_("option",{key:te,value:te},V(te.toUpperCase()),9,u0))),128))],40,a0)])],10,zm))),128))])])):(m(),_("p",c0,"当前没有实验记录，请进行测量或在本页面导入")),u("dialog",{id:"record-rename",ref_key:"renameDialog",ref:a,"aria-labelledby":"record-rename-title"},[K[10]||(K[10]=u("h2",{id:"record-rename-title"},"记录改名",-1)),u("form",{onSubmit:lt(w,["prevent"])},[u("label",null,[K[9]||(K[9]=be("名称 ",-1)),Ne(u("input",{id:"record-name","onUpdate:modelValue":K[4]||(K[4]=E=>c.value=E),required:"",autofocus:""},null,512),[[gt,c.value]])]),p.value?(m(),_("p",d0,V(p.value),1)):J("",!0),u("div",f0,[u("button",{type:"button",disabled:d.value,onClick:K[5]||(K[5]=E=>a.value?.close())},"取消",8,m0),u("button",{id:"rename-confirm",class:"primary",disabled:d.value||!c.value.trim()},"保存名称",8,h0)])],32)],512)]))}}),_0=["id","aria-controls","aria-expanded","onClick","onKeydown"],v0=["id","aria-labelledby"],g0=We({__name:"CommandBar",setup(e,{expose:t}){const n=[{id:"file",label:"文件"},{id:"simulation",label:"仿真"}],s=z(null),i=z();function o(d=!1){const p=s.value;s.value=null,p&&d&&i.value?.querySelector("#menu-"+p)?.focus()}function r(d){s.value&&d.target instanceof Node&&!i.value?.contains(d.target)&&o()}async function l(d){s.value=d,await Fe(),i.value?.querySelector("#panel-"+d+" :is(button, input, select, summary):not(:disabled)")?.focus()}function a(d){d.key==="Escape"&&s.value&&(d.preventDefault(),o(!0))}Vt(()=>{document.addEventListener("pointerdown",r),document.addEventListener("focusin",r),document.addEventListener("keydown",a)}),ft(()=>{document.removeEventListener("pointerdown",r),document.removeEventListener("focusin",r),document.removeEventListener("keydown",a)});function c(d){s.value=d}return t({close:o,open:c}),(d,p)=>(m(),_("div",{ref_key:"root",ref:i,class:"command-bar",role:"group","aria-label":"实验菜单"},[(m(),_(ne,null,he(n,v=>u("div",{key:v.id,class:"command-group"},[u("button",{id:"menu-"+v.id,type:"button",class:"command-trigger","aria-controls":"panel-"+v.id,"aria-expanded":s.value===v.id,onClick:M=>s.value=s.value===v.id?null:v.id,onKeydown:tu(lt(M=>l(v.id),["prevent"]),["down"])},V(v.label),41,_0),Ne(u("section",{id:"panel-"+v.id,class:"command-panel","aria-labelledby":"menu-"+v.id},[Zo(d.$slots,v.id)],8,v0),[[rt,s.value===v.id]])])),64))],512))}}),b0={id:"student-page",class:"page","aria-labelledby":"student-page-title"},y0={class:"section-title student-page-heading"},x0={id:"student-page-title",tabindex:"-1"},w0={key:0,id:"student-page-status"},k0={key:0,"aria-label":"实验资料目录",class:"student-page-contents"},M0=["aria-current","onClick"],C0={key:1},$0=We({__name:"StudentPage",props:{course:{},status:{},active:{type:Boolean}},emits:["back"],setup(e,{emit:t}){const n=e,s=t,i=z(),o=z(),r=z("student-section-0"),l=z("");let a=0;async function c(k){Js(k)&&(l.value||(a=i.value?.scrollTop??0),l.value=k,await Fe(),i.value?.scrollTo(0,0),p())}async function d(){l.value="",await Fe(),i.value?.scrollTo(0,a),p()}function p(){if(!n.active)return;const k=i.value,$=[...o.value?.querySelectorAll("h2")??[]];if(!k||!$.length)return;const q=k.getBoundingClientRect().top+24,j=k.scrollTop>0&&k.scrollTop+k.clientHeight>=k.scrollHeight-2;r.value=(j?$.at(-1):$.filter(G=>G.getBoundingClientRect().top<=q).at(-1)??$[0]).id}async function v(){await Fe(),p()}Vt(()=>{v(),window.addEventListener("resize",p)}),ft(()=>{window.removeEventListener("resize",p)});const M=ee(()=>Js(l.value)||wu(n.course)),w=ee(()=>l.value==="gui.md"?"图形操作说明":l.value&&l.value!==n.course.id+".md"?/^#\s+(.+)$/m.exec(M.value)?.[1]??"实验资料":"实验资料");Pe(M,v,{flush:"post"}),Pe(()=>n.active,k=>{k&&v()},{flush:"post"}),Pe(()=>n.course.id,()=>{l.value="",r.value="student-section-0",a=0,i.value?.scrollTo(0,0)});const b=ee(()=>ku(M.value));function R(k){r.value=k;const $=o.value?.querySelector("#"+k);if($&&i.value){const q=Math.max(0,i.value.scrollTop+$.getBoundingClientRect().top-i.value.getBoundingClientRect().top-16);i.value.scrollTo(0,q),$.tabIndex=-1,$.focus({preventScroll:!0})}}return(k,$)=>(m(),_("section",b0,[u("header",y0,[u("h2",x0,V(w.value),1),e.status?(m(),_("span",w0,V(e.status),1)):J("",!0),l.value?(m(),_("button",{key:1,id:"reader-back-to-lesson",onClick:d},"返回实验资料")):J("",!0),u("button",{id:"student-page-back",onClick:$[0]||($[0]=q=>s("back"))},"返回实验")]),u("div",{class:tt(["student-page-layout",{"text-materials":!b.value.length}])},[b.value.length?(m(),_("nav",k0,[(m(!0),_(ne,null,he(b.value,q=>(m(),_("button",{key:q.id,"aria-current":r.value===q.id?"location":void 0,type:"button",onClick:j=>R(q.id)},V(q.title),9,M0))),128))])):J("",!0),u("div",{ref_key:"scroller",ref:i,class:"student-page-scroll",onScrollPassive:p},[u("article",{ref_key:"body",ref:o,id:"student-page-body",class:"student-page-body"},[M.value?(m(),it(Rr,{key:0,source:M.value,onDocument:c},null,8,["source"])):(m(),_("p",C0,"这门课程暂无学生资料。"))],512)],544)],2)]))}}),R0=It($0,[["__scopeId","data-v-db546b13"]]),S0=["value"],T0={key:0,id:"measurement-overwrite"},A0={key:1},V0={key:2,id:"measurement-mode"},E0={key:3,id:"measurement-load-error",role:"alert"},N0={class:"dialog-actions"},I0=["disabled"],O0=["disabled"],P0=We({__name:"MeasurementLoader",props:{session:{},course:{},act:{type:Function}},emits:["task","notice"],setup(e,{expose:t,emit:n}){const s=e,i=n,o=z(),r=z();function l(G){return G.devices?G.devices.map(W=>yt(s.course,W)+"："+(G.exposures?.[W]==null?"—":Te(G.exposures[W])+" s")).join("；"):G.exposure_s==null?"":Te(G.exposure_s)+" s"}const a=z(null),c=z(""),d=z(!1),p=z(""),v=ee(()=>a.value?.items.find(G=>G.id===c.value)),M=ee(()=>v.value?.notice??a.value?.notice??""),w=ee(()=>v.value?.overwrite_required??a.value?.overwrite_required??!1);let b="",R="";async function k(G){const W=await Qe("inspect_measurement",{session:R,component:b,...G?{file:await us(G)}:{}});if(s.session!==R)throw Error("实验已改变，请重新选择测量数据。");a.value=W,c.value=W.items[0]?.id??"",p.value="",await Fe(),r.value?.showModal()}function $(G,W){b=cn(s.course,G).component?.id??"",R=s.session,W==="file"?o.value?.click():i("task",()=>k())}function q(G){const W=G.target,K=W.files?.[0];W.value="",K&&i("task",()=>k(K))}function j(){if(!a.value||d.value)return;const G=a.value,W=c.value,K=R,E=w.value,te=M.value;d.value=!0,i("task",async()=>{try{await s.act("load_measurement",{token:G.token,item_id:W,overwrite:E},K),r.value?.close(),i("notice",te||"测量数据已载入，可继续采集。")}catch(ce){p.value=Et(ce)}finally{d.value=!1}})}return t({open:$}),(G,W)=>(m(),_(ne,null,[u("input",{ref_key:"input",ref:o,id:"measurement-file",type:"file",accept:".nuclemu,.json,.csv",hidden:"",onChange:q},null,544),u("dialog",{ref_key:"dialog",ref:r,id:"measurement-load","aria-labelledby":"measurement-load-title"},[W[3]||(W[3]=u("h2",{id:"measurement-load-title"},"载入测量数据",-1)),u("label",null,[W[2]||(W[2]=be("测量记录 ",-1)),Ne(u("select",{id:"measurement-choice","onUpdate:modelValue":W[0]||(W[0]=K=>c.value=K)},[(m(!0),_(ne,null,he(a.value?.items,K=>(m(),_("option",{key:K.id,value:K.id},V(K.title)+" · "+V(l(K)),9,S0))),128))],512),[[gi,c.value]])]),w.value?(m(),_("p",T0,"载入将覆盖当前测量数据")):J("",!0),v.value?.historical_single?(m(),_("p",A0,"这是历史单窗读数，仅载入文件所记录的一窗，另一窗保持原样。")):J("",!0),M.value?(m(),_("p",V0,V(M.value),1)):J("",!0),p.value?(m(),_("p",E0,V(p.value),1)):J("",!0),u("div",N0,[u("button",{id:"measurement-cancel",disabled:d.value,autofocus:"",onClick:W[1]||(W[1]=K=>r.value?.close())},"取消",8,I0),u("button",{id:"measurement-confirm",class:"primary",disabled:d.value||!c.value,onClick:j},V(w.value?"确认覆盖并载入":"载入"),9,O0)])],512)],64))}});function tn(e,t){return JSON.stringify(e)===JSON.stringify(t)?e:t}function uo(e){return e==="instrument"||e==="records"||e==="materials"?e:"setup"}function F0(){const e=Rs(null),t=Rs(),n=z("setup"),s=z(""),i=z(""),o=Rs(null),r=ee(()=>o.value!==null),l=ee(()=>!!o.value?.file);let a=null,c=Promise.resolve(),d=0,p=0,v=!1,M,w="";function b(D){const L=e.value?.id===D.id?e.value:null;let oe=D.product;if(!oe){if(!L||!D.product_delta)throw Error("测量记录已变更，请刷新实验。");const{start:C,segments:T}=D.product_delta;oe=T.length||C!==L.product.segments.length?{...L.product,segments:L.product.segments.slice(0,C).concat(T)}:L.product}let ve=D.counter_windows;if(!ve){if(!L||!D.counter_windows_delta)throw Error("计数窗记录已改变，请刷新实验。");ve=L.counter_windows;for(const[C,T]of Object.entries(D.counter_windows_delta)){const Y=ve[C]??[];if(T.start<0||T.start>Y.length)throw Error("计数窗记录已改变，请刷新实验。");ve===L.counter_windows&&(ve={...ve}),ve[C]=Y.slice(0,T.start).concat(T.windows)}}L&&(D.definition=L.definition,D.settings=tn(L.settings,D.settings),D.analysis=tn(L.analysis,D.analysis),D.calibration=tn(L.calibration,D.calibration),D.calibration_context=tn(L.calibration_context,D.calibration_context),D.readout=tn(L.readout,D.readout),D.particle_flow=tn(L.particle_flow,D.particle_flow));const ue={...D,product:oe,counter_windows:ve};return e.value=ue,!D.frozen||D.confirmation_id===null?(o.value=null,a=null):o.value?.file&&o.value.id!==D.confirmation_id?(o.value=null,a=D.confirmation_id):!r.value&&D.confirmation_id!==a&&(o.value={id:D.confirmation_id}),ue}function R(D){d++,p++;const L=c.then(D).finally(()=>d--);return c=L.catch(()=>{}),L}async function k(D){s.value="";try{await D()}catch(L){s.value=Et(L)}}async function $(D,L={},oe=e.value?.id){const ve=e.value;if(!ve||ve.id!==oe)throw Error("实验已变更，请重新执行操作。");const ue=await Qe("action",{session:ve.id,product_cursor:ve.product_cursor,window_cursor:ve.window_cursor,action:D,...L});return ue?b(ue):null}const q=(D,L,oe=e.value?.id)=>R(()=>$(D,L,oe));function j(){return"/lab/"+encodeURIComponent(e.value.experiment)+"/#"+n.value}function G(D){n.value!==D&&(i.value=""),n.value=D,history.replaceState({id:e.value.id,page:D},"",j())}function W(D,L){b(D),n.value=L,s.value=i.value="",document.title=D.definition.title+" · Nuclemu"}async function K(){t.value=await Qe("catalog")}function E(D){return R(async()=>{if(e.value)return;const L=await Qe("open",D);W(L,"setup"),history.pushState({id:L.id,page:n.value},"",j())})}function te(D){return R(async()=>{if(e.value)throw Error("请先退出当前实验，再打开实验文件。");const L=await Qe("open_package",{file:await us(D)});W(L,"instrument"),history.pushState({id:L.id,page:"instrument"},"",j())})}function ce(D){const L=e.value?.id;return R(async()=>{if(!e.value||r.value)return;const oe=await $("freeze",{},L);oe?.confirmation_id!=null&&(a=null,o.value={id:oe.confirmation_id,file:D})})}async function ge(D,L,oe,ve){try{await $(D,{...L,confirmation_id:ve},oe)}catch(ue){if(ue instanceof ti&&ue.status===400&&oe&&e.value?.id===oe){const C=await Qe("state?session="+encodeURIComponent(oe)).catch(()=>null);C&&C.confirmation_id!==ve&&(b(C),a=C.confirmation_id,o.value=null)}throw ue}}async function Se(){const D=e.value?.id,L=o.value;return!D||!L?!1:(await xi(D,L.id),D===e.value?.id&&L===o.value)}function pe(){const D=e.value?.id,L=o.value;return R(async()=>{!L||L!==o.value||await ge("continue",{},D,L.id)})}function we(){const D=e.value?.id,L=o.value;return R(async()=>{if(!(!D||!L||L!==o.value)){if(L.file){const oe=await Qe("replace_package",{session:D,confirmation_id:L.id,save:!1,file:await us(L.file)});W(oe,"instrument"),history.replaceState({id:oe.id,page:"instrument"},"",j());return}await ge("discard",{},D,L.id),e.value=null,o.value=null,a=null,document.title="Nuclemu · 核物理实验台",history.replaceState(null,"","/"),await K()}})}async function Oe(){const[D,L]=await Promise.all([Qe("catalog"),Qe("state")]);if(L){const oe=uo(location.hash.slice(1));history.state?.id!==L.id&&history.replaceState(null,"","/"),W(L,oe),history.state?.id===L.id?G(oe):history.pushState({id:L.id,page:oe},"",j())}else location.pathname!=="/"&&history.replaceState(null,"","/");t.value=D}function ye(){e.value?location.pathname==="/lab/"+encodeURIComponent(e.value.experiment)+"/"?G(uo(location.hash.slice(1))):(history.pushState({id:e.value.id,page:n.value},"",j()),k(ce)):location.pathname!=="/"&&history.replaceState(null,"","/")}function _e(){e.value&&navigator.sendBeacon("/api/action",new Blob([JSON.stringify({action:"suspend",session:e.value.id})],{type:"application/json"}))}function me(D){D.persisted&&de()}async function de(){const D=e.value;if(!D||d||v||document.hidden)return;const L=p;v=!0;try{const oe=new URLSearchParams({session:D.id,product_cursor:D.product_cursor,window_cursor:D.window_cursor}),ve=await Qe("state?"+oe);p===L&&e.value?.id===D.id&&(b(ve),s.value===w&&(s.value=""),w="")}catch(oe){if(p===L&&(w=Et(oe),s.value=w,oe instanceof ti&&oe.status===400)){const ve=await Qe("state").catch(()=>{});ve!==void 0&&ve?.id!==D.id&&p===L&&(e.value=null,o.value=null,a=null,document.title="Nuclemu · 核物理实验台",history.replaceState(null,"","/"),await k(K),s.value="此实验已在其他页面退出。")}}finally{v=!1}}return Vt(()=>{k(()=>R(Oe)),window.addEventListener("popstate",ye),window.addEventListener("pageshow",me),window.addEventListener("pagehide",_e),M=window.setInterval(de,450)}),ft(()=>{window.clearInterval(M),window.removeEventListener("pagehide",_e),window.removeEventListener("pageshow",me),window.removeEventListener("popstate",ye)}),{state:e,catalog:t,page:n,confirming:r,replacing:l,message:i,error:s,act:q,report:k,open:E,openPackage:te,askExit:ce,downloadForExit:Se,cancelExit:pe,finish:we,setPage:G}}const B0={key:0,class:"mast"},K0=["hidden"],L0={class:"lab-topbar"},D0={class:"menu-fields clock-settings"},j0=["value"],H0=["value"],X0={class:"lab-rail","aria-label":"实验工作区"},q0=["data-page","aria-current","onClick"],W0={viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor","stroke-width":"1.5","aria-hidden":"true"},U0=["d"],Y0={class:"lab-main"},Z0={key:0,class:"notice",role:"alert"},J0={key:1,id:"portable-view",class:"notice"},z0={key:2,class:"notice"},G0={id:"exit-title"},Q0={key:0,id:"exit-message"},eh={key:1,id:"exit-download-status"},th=["hidden"],nh={class:"dialog-actions"},sh=["hidden"],ih=["hidden"],oh=We({__name:"App",setup(e){const{state:t,catalog:n,page:s,confirming:i,replacing:o,message:r,error:l,act:a,report:c,open:d,openPackage:p,askExit:v,downloadForExit:M,cancelExit:w,finish:b,setPage:R}=F0(),k=ee(()=>[{id:"setup",label:"实验装置"},{id:"instrument",label:ge.value==="spectrum"?"多道谱仪":ge.value==="counter"?"计数器":"仪器"},{id:"records",label:"实验记录"},{id:"materials",label:"实验资料"}]),$=z(),q=z(),j=z(),G=z(),W=z(),K=z("setup"),E=z();function te(ue,C){E.value?.open(ue,C)}const ce=z(),ge=ee(()=>t.value?.definition.devices.find(ue=>ue.id===t.value?.device)?.kind),Se=ee(()=>{const ue=t.value;if(!ue?.any_running)return;const C=Object.entries(ue.instruments).filter(([,T])=>T.running);return"采集中 · "+(C.length?C.map(([T,Y])=>yt(ue.definition,T)+" 实际曝光 "+Te(Y.exposure_s)+" s").join("；"):"实际曝光 "+Te(ue.exposure_s??0)+" s")}),pe=z(!1),we={setup:"M3 6h4v12H3z M10 9h4v6h-4z M17 4h4v16h-4z M7 12h3m4 0h3",instrument:"M3 4v16h18 M5 15h3l2-7 3 9 3-6 2 3h3",records:"M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",materials:"M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v16"};function Oe(ue){G.value?.close(),ue==="materials"&&s.value!=="materials"&&(K.value=s.value),R(ue)}async function ye(ue){await d(ue),await Fe(),s.value==="instrument"?j.value?.focusDevice():ce.value?.focus()}function _e(){G.value?.close(!0),c(v)}Pe(i,async ue=>{ue&&(pe.value=!1),ue&&G.value?.close(!0),await Fe(),ue&&!$.value?.open&&$.value?.showModal(),!ue&&$.value?.open&&$.value.close()});const me=ee(()=>!!t.value?.unsaved.measurements.length);function de(ue){c(async()=>{await a("device",{device:ue}),R("instrument"),await Fe(),j.value?.focusDevice()})}function D(ue){const C=t.value.experiment;if(ue){c(async()=>{pe.value=await M()});return}c(async()=>{await b(),await Fe(),q.value?.focusExperiment(C)})}function L(){c(async()=>{G.value?.close(!0),await xi(t.value.id),r.value="已发起整场实验文件下载。"})}function oe(ue){const C=ue.target,T=C.files?.[0];C.value="",T&&(t.value?c(()=>v(T)):c(async()=>{await p(T),await Fe(),j.value?.focusDevice()}))}function ve(){G.value?.close(),W.value?.click()}return(ue,C)=>(m(),_(ne,null,[H(t)?J("",!0):(m(),_("header",B0,[...C[13]||(C[13]=[va('<div class="wrap brand"><span class="mark" aria-hidden="true">N</span><span>Nuclemu</span><a class="github-link" href="https://github.com/msjs2333/Nuclemu" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 查看 Nuclemu 源码"><svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" fill="currentColor"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.12.68-3.78-1.33-3.78-1.33-.5-1.29-1.25-1.63-1.25-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.49-.28-5.11-1.25-5.11-5.54 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3.01 0 4.3-2.63 5.25-5.13 5.53.4.35.76 1.03.76 2.07v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"></path></svg></a></div>',1)])])),u("main",{class:tt(H(t)?"workbench-wrap":"wrap")},[u("p",{id:"error",role:"alert",hidden:!H(l)||H(i)},V(H(l)),9,K0),u("input",{ref_key:"experimentFile",ref:W,id:"open-package",type:"file",accept:".nuclemu",hidden:"",onChange:oe},null,544),H(n)&&!H(t)?(m(),it(Du,{key:0,ref_key:"menu",ref:q,catalog:H(n),onOpen:C[0]||(C[0]=T=>H(c)(()=>ye(T))),onLoad:ve},null,8,["catalog"])):J("",!0),H(t)?(m(),_("section",{id:"workspace",class:tt(["lab-shell",{"spectrum-workspace":H(s)==="instrument"&&ge.value==="spectrum","instrument-page-open":H(s)==="instrument","materials-page-open":H(s)==="materials"}]),key:H(t).id},[u("header",L0,[u("h1",{ref_key:"title",ref:ce,id:"lab-title",tabindex:"-1"},V(H(t).definition.title),513),Ae(g0,{ref_key:"commands",ref:G},{file:zn(()=>[u("button",{id:"load-experiment",onClick:ve},"载入实验"),u("button",{id:"save",onClick:L},"保存实验"),u("button",{id:"leave",class:"danger",onClick:_e},"退出实验")]),simulation:zn(()=>[u("div",D0,[u("label",null,[C[14]||(C[14]=be("仿真倍率 ",-1)),u("select",{id:"speed",value:H(t).speed,onChange:C[1]||(C[1]=T=>H(c)(()=>H(a)("speed",{speed:Number(H(wi)(T))})))},[(m(),_(ne,null,he([.25,1,2,5,10,60],T=>u("option",{key:T,value:T},V(T)+"×",9,H0)),64))],40,j0)])])]),_:1},512)]),u("nav",X0,[(m(!0),_(ne,null,he(k.value,T=>(m(),_("button",{key:T.id,"data-page":T.id,"aria-current":T.id===H(s)?"page":"false",onClick:Y=>Oe(T.id)},[(m(),_("svg",W0,[u("path",{d:we[T.id]},null,8,U0)])),u("span",null,V(T.label),1)],8,q0))),128))]),u("div",Y0,[H(t).clock_error?(m(),_("p",Z0,[be(V(H(t).clock_error)+" ",1),H(t).frozen?J("",!0):(m(),_("button",{key:0,onClick:C[2]||(C[2]=T=>H(c)(()=>H(a)("pause",{paused:!1})))},"恢复仿真"))])):J("",!0),H(t).portable_loaded&&(H(t).selected_item_id||H(t).selected!==null)?(m(),_("p",J0,"正在查看文件中已保存的读数。仪器当前门关闭，开始后建立新的测量轮次。")):J("",!0),H(t).portable_unresolved&&Object.keys(H(t).portable_unresolved).length?(m(),_("p",z0,"部分分析引用未对应完整保存的读数。请选择已保存的记录核对工况。")):J("",!0),Ne(Ae(Pd,{course:H(t).definition,settings:H(t).settings,act:H(a),"particle-flow":H(t).particle_flow,"output-enabled":H(t).output_enabled,gates:H(t).gates,onDevice:de,onNotice:C[3]||(C[3]=T=>r.value=T)},null,8,["course","settings","act","particle-flow","output-enabled","gates"]),[[rt,H(s)==="setup"]]),Ne(Ae(Fm,{ref_key:"instruments",ref:j,active:H(s)==="instrument",state:H(t),act:H(a),onTask:C[4]||(C[4]=T=>{r.value="",H(c)(T)}),onLoadMeasurement:te},null,8,["active","state","act"]),[[rt,H(s)==="instrument"]]),Ne(Ae(p0,{session:H(t).id,course:H(t).definition,records:H(t).records,snapshots:H(t).snapshots,calibrations:H(t).cached_calibrations,imported:H(t).imported_items,act:H(a),onTask:H(c),onNotice:C[5]||(C[5]=T=>r.value=T)},null,8,["session","course","records","snapshots","calibrations","imported","act","onTask"]),[[rt,H(s)==="records"]]),Ne(u("output",{id:"message",role:"status"},V(H(r)),513),[[rt,H(r)]]),Ne(Ae(R0,{active:H(s)==="materials",course:H(t).definition,status:Se.value,onBack:C[6]||(C[6]=T=>Oe(K.value))},null,8,["active","course","status"]),[[rt,H(s)==="materials"]]),Ae(P0,{ref_key:"measurementLoader",ref:E,session:H(t).id,course:H(t).definition,act:H(a),onTask:H(c),onNotice:C[7]||(C[7]=T=>r.value=T)},null,8,["session","course","act","onTask"])])],2)):J("",!0)],2),u("dialog",{id:"confirm",ref_key:"dialog",ref:$,"aria-labelledby":"exit-title",onCancel:C[12]||(C[12]=lt(T=>H(c)(H(w)),["prevent"]))},[u("h2",G0,V(H(o)?"载入前是否保存实验？":"退出前是否保存实验？"),1),!pe.value&&me.value?(m(),_("p",Q0,"尚有未保存的测量读数。")):J("",!0),pe.value?(m(),_("p",eh,"请确认文件已保存，再"+V(H(o)?"载入":"退出")+"。",1)):J("",!0),u("p",{id:"exit-error",role:"alert",hidden:!H(l)},V(H(l)),9,th),u("div",nh,[u("button",{id:"cancel",autofocus:"",onClick:C[8]||(C[8]=T=>H(c)(H(w)))},"取消"),u("button",{id:"discard",hidden:pe.value,onClick:C[9]||(C[9]=T=>D(!1))},"放弃",8,sh),u("button",{id:"save-exit",class:"primary",hidden:pe.value,onClick:C[10]||(C[10]=T=>D(!0))},"保存",8,ih),pe.value?(m(),_("button",{key:0,id:"exit-after-download",class:"primary",onClick:C[11]||(C[11]=T=>D(!1))},V(H(o)?"确认载入":"确认退出"),1)):J("",!0)])],544)],64))}});iu(oh).mount("#app");
