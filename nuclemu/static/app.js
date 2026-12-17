import{drawConnections as Bs,linearScale as Ri,drawSpectrum as Vr,pointerChannels as Nr,spectrumExtent as Er}from"/draw.js";function ii(e){const t=Object.create(null);for(const n of e.split(","))t[n]=1;return n=>n in t}const Ce={},Zt=[],kt=()=>{},fo=()=>!1,fs=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),ms=e=>e.startsWith("onUpdate:"),Le=Object.assign,oi=(e,t)=>{const n=e.indexOf(t);n>-1&&e.splice(n,1)},Ir=Object.prototype.hasOwnProperty,xe=(e,t)=>Ir.call(e,t),oe=Array.isArray,Dt=e=>In(e)==="[object Map]",en=e=>In(e)==="[object Set]",Ci=e=>In(e)==="[object Date]",fe=e=>typeof e=="function",Ie=e=>typeof e=="string",ut=e=>typeof e=="symbol",$e=e=>e!==null&&typeof e=="object",mo=e=>($e(e)||fe(e))&&fe(e.then)&&fe(e.catch),_o=Object.prototype.toString,In=e=>_o.call(e),Or=e=>In(e).slice(8,-1),ho=e=>In(e)==="[object Object]",ri=e=>Ie(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,yn=ii(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"),_s=e=>{const t=Object.create(null);return(n=>t[n]||(t[n]=e(n)))},Pr=/-\w/g,at=_s(e=>e.replace(Pr,t=>t.slice(1).toUpperCase())),Fr=/\B([A-Z])/g,qt=_s(e=>e.replace(Fr,"-$1").toLowerCase()),po=_s(e=>e.charAt(0).toUpperCase()+e.slice(1)),Ms=_s(e=>e?`on${po(e)}`:""),vt=(e,t)=>!Object.is(e,t),Xn=(e,...t)=>{for(let n=0;n<e.length;n++)e[n](...t)},vo=(e,t,n,s=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:s,value:n})},On=e=>{const t=parseFloat(e);return isNaN(t)?e:t};let Si;const hs=()=>Si||(Si=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function yt(e){if(oe(e)){const t={};for(let n=0;n<e.length;n++){const s=e[n],i=Ie(s)?Kr(s):yt(s);if(i)for(const o in i)t[o]=i[o]}return t}else if(Ie(e)||$e(e))return e}const Br=/;(?![^(]*\))/g,Lr=/:([^]+)/,Dr=/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;function Kr(e){const t={};return e.replace(Dr,n=>n.startsWith("/*")?"":n).split(Br).forEach(n=>{if(n){const s=n.split(Lr);s.length>1&&(t[s[0].trim()]=s[1].trim())}}),t}function Qe(e){let t="";if(Ie(e))t=e;else if(oe(e))for(let n=0;n<e.length;n++){const s=Qe(e[n]);s&&(t+=s+" ")}else if($e(e))for(const n in e)e[n]&&(t+=n+" ");return t.trim()}const Hr="itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly",jr=ii(Hr);function go(e){return!!e||e===""}function qr(e,t,n){if(e.length!==t.length)return!1;let s=!0;for(let i=0;s&&i<e.length;i++)s=Ht(e[i],t[i],n);return s}function Ti(e,t,n){if(e.size!==t.size)return!1;const s=Array.from(t),i=new Uint8Array(s.length);for(const o of e){let r=-1;for(let l=0;l<s.length;l++)if(!i[l]&&Ht(o,s[l],n)){r=l;break}if(r<0)return!1;i[r]=1}return!0}function Xr(e,t,n){let s=Dt(e),i=Dt(t);if(s||i||(s=en(e),i=en(t),s||i))return s&&i?Ti(e,t,n):!1;const o=Object.keys(e).length,r=Object.keys(t).length;if(o!==r)return!1;for(const l in e){const a=e.hasOwnProperty(l),u=t.hasOwnProperty(l);if(a&&!u||!a&&u||!Ht(e[l],t[l],n))return!1}return String(e)===String(t)}function Ai(e,t,n,s){n||(n=[new Map,new Map]);const[i,o]=n;if(i.has(e)||o.has(t))return i.get(e)===t&&o.get(t)===e;i.set(e,t),o.set(t,e);const r=s(e,t,n);return i.delete(e),o.delete(t),r}function Ht(e,t,n){if(e===t)return!0;let s=Ci(e),i=Ci(t);return s||i?s&&i?e.getTime()===t.getTime():!1:(s=ut(e),i=ut(t),s||i?e===t:(s=oe(e),i=oe(t),s||i?s&&i?Ai(e,t,n,qr):!1:(s=$e(e),i=$e(t),s||i?!s||!i?!1:Ai(e,t,n,Xr):String(e)===String(t))))}function Wr(e,t){return e.findIndex(n=>Ht(n,t))}const bo=e=>!!(e&&e.__v_isRef===!0),N=e=>Ie(e)?e:e==null?"":oe(e)||$e(e)&&(e.toString===_o||!fe(e.toString))?bo(e)?N(e.value):JSON.stringify(e,yo,2):String(e),yo=(e,t)=>bo(t)?yo(e,t.value):Dt(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((n,[s,i],o)=>(n[$s(s,o)+" =>"]=i,n),{})}:en(t)?{[`Set(${t.size})`]:[...t.values()].map(n=>$s(n))}:ut(t)?$s(t):$e(t)&&!oe(t)&&!ho(t)?String(t):t,$s=(e,t="")=>{var n;return ut(e)?`Symbol(${(n=e.description)!=null?n:t})`:e};let Ke;class Ur{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this._warnOnRun=!0,this.__v_skip=!0,!t&&Ke&&(Ke.active?(this.parent=Ke,this.index=(Ke.scopes||(Ke.scopes=[])).push(this)-1):(this._active=!1,this._warnOnRun=!1))}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,n;if(this.scopes){const s=this.scopes.slice();for(t=0,n=s.length;t<n;t++)s[t].pause()}for(t=0,n=this.effects.length;t<n;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,n;if(this.scopes){const i=this.scopes.slice();for(t=0,n=i.length;t<n;t++)i[t].resume()}const s=this.effects.slice();for(t=0,n=s.length;t<n;t++)s[t].resume()}}run(t){if(this._active){const n=Ke;try{return Ke=this,t()}finally{Ke=n}}}on(){++this._on===1&&(this.prevScope=Ke,Ke=this)}off(){if(this._on>0&&--this._on===0){if(Ke===this)Ke=this.prevScope;else{let t=Ke;for(;t;){if(t.prevScope===this){t.prevScope=this.prevScope;break}t=t.prevScope}}this.prevScope=void 0}}stop(t){if(this._active){this._active=!1;let n,s;for(n=0,s=this.effects.length;n<s;n++)this.effects[n].stop();for(this.effects.length=0,n=0,s=this.cleanups.length;n<s;n++)this.cleanups[n]();if(this.cleanups.length=0,this.scopes){const i=this.scopes.slice();for(n=0,s=i.length;n<s;n++)i[n].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){const i=this.parent.scopes.pop();i&&i!==this&&(this.parent.scopes[this.index]=i,i.index=this.index)}this.parent=void 0}}}function Yr(){return Ke}let Te;const Rs=new WeakSet;class xo{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,Ke&&(Ke.active?Ke.effects.push(this):this.flags&=-2)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,Rs.has(this)&&(Rs.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||wo(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,Vi(this),Mo(this);const t=Te,n=ct;Te=this,ct=!0;try{return this.fn()}finally{$o(this),Te=t,ct=n,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)ci(t);this.deps=this.depsTail=void 0,Vi(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?Rs.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){Ls(this)&&this.run()}get dirty(){return Ls(this)}}let ko=0,xn,kn;function wo(e,t=!1){if(e.flags|=8,t){e.next=kn,kn=e;return}e.next=xn,xn=e}function li(){ko++}function ai(){if(--ko>0)return;if(kn){let t=kn;for(kn=void 0;t;){const n=t.next;t.next=void 0,t.flags&=-9,t=n}}let e;for(;xn;){let t=xn;for(xn=void 0;t;){const n=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(s){e||(e=s)}t=n}}if(e)throw e}function Mo(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function $o(e){let t,n=e.depsTail,s=n;for(;s;){const i=s.prevDep;s.version===-1?(s===n&&(n=i),ci(s),Gr(s)):t=s,s.dep.activeLink=s.prevActiveLink,s.prevActiveLink=void 0,s=i}e.deps=t,e.depsTail=n}function Ls(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(Ro(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function Ro(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===Cn)||(e.globalVersion=Cn,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!Ls(e))))return;e.flags|=2;const t=e.dep,n=Te,s=ct;Te=e,ct=!0;try{Mo(e);const i=e.fn(e._value);(t.version===0||vt(i,e._value))&&(e.flags|=128,e._value=i,t.version++)}catch(i){throw t.version++,i}finally{Te=n,ct=s,$o(e),e.flags&=-3}}function ci(e,t=!1){const{dep:n,prevSub:s,nextSub:i}=e;if(s&&(s.nextSub=i,e.prevSub=void 0),i&&(i.prevSub=s,e.nextSub=void 0),n.subs===e&&(n.subs=s,!s&&n.computed)){n.computed.flags&=-5;for(let o=n.computed.deps;o;o=o.nextDep)ci(o,!0)}!t&&!--n.sc&&n.map&&n.map.delete(n.key)}function Gr(e){const{prevDep:t,nextDep:n}=e;t&&(t.nextDep=n,e.prevDep=void 0),n&&(n.prevDep=t,e.nextDep=void 0)}let ct=!0;const Co=[];function Mt(){Co.push(ct),ct=!1}function $t(){const e=Co.pop();ct=e===void 0?!0:e}function Vi(e){const{cleanup:t}=e;if(e.cleanup=void 0,t){const n=Te;Te=void 0;try{t()}finally{Te=n}}}let Cn=0;class Zr{constructor(t,n){this.sub=t,this.dep=n,this.version=n.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}}class ui{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!Te||!ct||Te===this.computed)return;let n=this.activeLink;if(n===void 0||n.sub!==Te)n=this.activeLink=new Zr(Te,this),Te.deps?(n.prevDep=Te.depsTail,Te.depsTail.nextDep=n,Te.depsTail=n):Te.deps=Te.depsTail=n,So(n);else if(n.version===-1&&(n.version=this.version,n.nextDep)){const s=n.nextDep;s.prevDep=n.prevDep,n.prevDep&&(n.prevDep.nextDep=s),n.prevDep=Te.depsTail,n.nextDep=void 0,Te.depsTail.nextDep=n,Te.depsTail=n,Te.deps===n&&(Te.deps=s)}return n}trigger(t){this.version++,Cn++,this.notify(t)}notify(t){li();try{for(let n=this.subs;n;n=n.prevSub)n.sub.notify()&&n.sub.dep.notify()}finally{ai()}}}function So(e){if(e.dep.sc++,e.sub.flags&4){const t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let s=t.deps;s;s=s.nextDep)So(s)}const n=e.dep.subs;n!==e&&(e.prevSub=n,n&&(n.nextSub=e)),e.dep.subs=e}}const Ds=new WeakMap,zt=Symbol(""),Ks=Symbol(""),Sn=Symbol("");function Xe(e,t,n){if(ct&&Te){let s=Ds.get(e);s||Ds.set(e,s=new Map);let i=s.get(n);i||(s.set(n,i=new ui),i.map=s,i.key=n),i.track()}}function Vt(e,t,n,s,i,o){const r=Ds.get(e);if(!r){Cn++;return}const l=a=>{a&&a.trigger()};if(li(),t==="clear")r.forEach(l);else{const a=oe(e),u=a&&ri(n);if(a&&n==="length"){const d=Number(s);r.forEach((p,v)=>{(v==="length"||v===Sn||!ut(v)&&v>=d)&&l(p)})}else switch((n!==void 0||r.has(void 0))&&l(r.get(n)),u&&l(r.get(Sn)),t){case"add":a?u&&l(r.get("length")):(l(r.get(zt)),Dt(e)&&l(r.get(Ks)));break;case"delete":a||(l(r.get(zt)),Dt(e)&&l(r.get(Ks)));break;case"set":Dt(e)&&l(r.get(zt));break}}ai()}function tn(e){const t=we(e);return t===e||(Xe(t,"iterate",Sn),nt(e))?t:Rt(e)?Kt(e)?t.map(n=>jt(st(n))):t.map(jt):t.map(st)}function ps(e){return Xe(e=we(e),"iterate",Sn),e}function _t(e,t){return Rt(e)?jt(Kt(e)?st(t):t):st(t)}const Jr={__proto__:null,[Symbol.iterator](){return Cs(this,Symbol.iterator,e=>_t(this,e))},concat(...e){return tn(this).concat(...e.map(t=>oe(t)?tn(t):t))},entries(){return Cs(this,"entries",e=>(e[1]=_t(this,e[1]),e))},every(e,t){return Ct(this,"every",e,t,void 0,arguments)},filter(e,t){return Ct(this,"filter",e,t,n=>n.map(s=>_t(this,s)),arguments)},find(e,t){return Ct(this,"find",e,t,n=>_t(this,n),arguments)},findIndex(e,t){return Ct(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return Ct(this,"findLast",e,t,n=>_t(this,n),arguments)},findLastIndex(e,t){return Ct(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return Ct(this,"forEach",e,t,void 0,arguments)},includes(...e){return Ss(this,"includes",e)},indexOf(...e){return Ss(this,"indexOf",e)},join(e){return tn(this).join(e)},lastIndexOf(...e){return Ss(this,"lastIndexOf",e)},map(e,t){return Ct(this,"map",e,t,void 0,arguments)},pop(){return mn(this,"pop")},push(...e){return mn(this,"push",e)},reduce(e,...t){return Ei(this,"reduce",e,t)},reduceRight(e,...t){return Ei(this,"reduceRight",e,t)},shift(){return mn(this,"shift")},some(e,t){return Ct(this,"some",e,t,void 0,arguments)},splice(...e){return mn(this,"splice",e)},toReversed(){return tn(this).toReversed()},toSorted(e){return tn(this).toSorted(e)},toSpliced(...e){return tn(this).toSpliced(...e)},unshift(...e){return mn(this,"unshift",e)},values(){return Cs(this,"values",e=>_t(this,e))}};function Cs(e,t,n){const s=ps(e),i=s[t],o=i.call(s);if(s!==e&&!nt(e)){if(o[Symbol.toStringTag]==="Array Iterator"){const r=Object.create(Object.getPrototypeOf(o));return r.next=()=>Ni(o.next(),n),i!==To[t]&&Object.defineProperties(r,{return:{get(){const l=o.return;return typeof l=="function"?l.bind(o):l}},throw:{get(){const l=o.throw;return typeof l=="function"?l.bind(o):l}}}),r}o._next=o.next,o.next=()=>Ni(o._next(),n)}return o}function Ni(e,t){return e.done||(e.value=t(e.value)),e}const To=Array.prototype;function Ct(e,t,n,s,i,o){const r=ps(e),l=r!==e&&!nt(e),a=r[t];if(a!==To[t]){const p=a.apply(e,o);return l?st(p):p}let u=n;r!==e&&(l?u=function(p,v){return n.call(this,_t(e,p),v,e)}:n.length>2&&(u=function(p,v){return n.call(this,p,v,e)}));const d=a.call(r,u,s);return l&&i?i(d):d}function Ei(e,t,n,s){const i=ps(e),o=i!==e&&!nt(e);let r=n,l=!1;i!==e&&(o?(l=s.length===0,r=function(u,d,p){return l&&(l=!1,u=_t(e,u)),n.call(this,u,_t(e,d),p,e)}):n.length>3&&(r=function(u,d,p){return n.call(this,u,d,p,e)}));const a=i[t](r,...s);return l?_t(e,a):a}function Ss(e,t,n){const s=we(e);Xe(s,"iterate",Sn);const i=s[t](...n);return(i===-1||i===!1)&&mi(n[0])?(n[0]=we(n[0]),s[t](...n)):i}function mn(e,t,n=[]){Mt(),li();const s=we(e)[t].apply(e,n);return ai(),$t(),s}const zr=ii("__proto__,__v_isRef,__isVue"),Ao=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(ut));function Qr(e){ut(e)||(e=String(e));const t=we(this);return Xe(t,"has",e),t.hasOwnProperty(e)}class Vo{constructor(t=!1,n=!1){this._isReadonly=t,this._isShallow=n}get(t,n,s){if(n==="__v_skip")return t.__v_skip;const i=this._isReadonly,o=this._isShallow;if(n==="__v_isReactive")return!i;if(n==="__v_isReadonly")return i;if(n==="__v_isShallow")return o;if(n==="__v_raw")return s===(i?o?cl:Oo:o?Io:Eo).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(s)?t:void 0;const r=oe(t);if(!i){let a;if(r&&(a=Jr[n]))return a;if(n==="hasOwnProperty")return Qr}const l=Reflect.get(t,n,Be(t)?t:s);if((ut(n)?Ao.has(n):zr(n))||(i||Xe(t,"get",n),o))return l;if(Be(l)){const a=r&&ri(n)?l:l.value;return i&&$e(a)?js(a):a}return $e(l)?i?js(l):cn(l):l}}class No extends Vo{constructor(t=!1){super(!1,t)}set(t,n,s,i){let o=t[n];const r=oe(t)&&ri(n);if(!this._isShallow){const u=Rt(o);if(!nt(s)&&!Rt(s)&&(o=we(o),s=we(s)),!r&&Be(o)&&!Be(s))return u||(o.value=s),!0}const l=r?Number(n)<t.length:xe(t,n),a=Reflect.set(t,n,s,Be(t)?t:i);return t===we(i)&&a&&(l?vt(s,o)&&Vt(t,"set",n,s):Vt(t,"add",n,s)),a}deleteProperty(t,n){const s=xe(t,n);t[n];const i=Reflect.deleteProperty(t,n);return i&&s&&Vt(t,"delete",n,void 0),i}has(t,n){const s=Reflect.has(t,n);return(!ut(n)||!Ao.has(n))&&Xe(t,"has",n),s}ownKeys(t){return Xe(t,"iterate",oe(t)?"length":zt),Reflect.ownKeys(t)}}class el extends Vo{constructor(t=!1){super(!0,t)}set(t,n){return!0}deleteProperty(t,n){return!0}}const tl=new No,nl=new el,sl=new No(!0);const Hs=e=>e,Ln=e=>Reflect.getPrototypeOf(e);function il(e,t,n){return function(...s){const i=this.__v_raw,o=we(i),r=Dt(o),l=e==="entries"||e===Symbol.iterator&&r,a=e==="keys"&&r,u=i[e](...s),d=n?Hs:t?jt:st;return!t&&Xe(o,"iterate",a?Ks:zt),Le(Object.create(u),{next(){const{value:p,done:v}=u.next();return v?{value:p,done:v}:{value:l?[d(p[0]),d(p[1])]:d(p),done:v}}})}}function Dn(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function ol(e,t){const n={get(i){const o=this.__v_raw,r=we(o),l=we(i);e||(vt(i,l)&&Xe(r,"get",i),Xe(r,"get",l));const{has:a}=Ln(r),u=t?Hs:e?jt:st;if(a.call(r,i))return u(o.get(i));if(a.call(r,l))return u(o.get(l));o!==r&&o.get(i)},get size(){const i=this.__v_raw;return!e&&Xe(we(i),"iterate",zt),i.size},has(i){const o=this.__v_raw,r=we(o),l=we(i);return e||(vt(i,l)&&Xe(r,"has",i),Xe(r,"has",l)),i===l?o.has(i):o.has(i)||o.has(l)},forEach(i,o){const r=this,l=r.__v_raw,a=we(l),u=t?Hs:e?jt:st;return!e&&Xe(a,"iterate",zt),l.forEach((d,p)=>i.call(o,u(d),u(p),r))}};return Le(n,e?{add:Dn("add"),set:Dn("set"),delete:Dn("delete"),clear:Dn("clear")}:{add(i){const o=we(this),r=Ln(o),l=we(i),a=!t&&!nt(i)&&!Rt(i)?l:i;return r.has.call(o,a)||vt(i,a)&&r.has.call(o,i)||vt(l,a)&&r.has.call(o,l)||(o.add(a),Vt(o,"add",a,a)),this},set(i,o){!t&&!nt(o)&&!Rt(o)&&(o=we(o));const r=we(this),{has:l,get:a}=Ln(r);let u=l.call(r,i);u||(i=we(i),u=l.call(r,i));const d=a.call(r,i);return r.set(i,o),u?vt(o,d)&&Vt(r,"set",i,o):Vt(r,"add",i,o),this},delete(i){const o=we(this),{has:r,get:l}=Ln(o);let a=r.call(o,i);a||(i=we(i),a=r.call(o,i)),l&&l.call(o,i);const u=o.delete(i);return a&&Vt(o,"delete",i,void 0),u},clear(){const i=we(this),o=i.size!==0,r=i.clear();return o&&Vt(i,"clear",void 0,void 0),r}}),["keys","values","entries",Symbol.iterator].forEach(i=>{n[i]=il(i,e,t)}),n}function di(e,t){const n=ol(e,t);return(s,i,o)=>i==="__v_isReactive"?!e:i==="__v_isReadonly"?e:i==="__v_isShallow"?t:i==="__v_raw"?s:Reflect.get(xe(n,i)&&i in s?n:s,i,o)}const rl={get:di(!1,!1)},ll={get:di(!1,!0)},al={get:di(!0,!1)};const Eo=new WeakMap,Io=new WeakMap,Oo=new WeakMap,cl=new WeakMap;function ul(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function cn(e){return Rt(e)?e:fi(e,!1,tl,rl,Eo)}function dl(e){return fi(e,!1,sl,ll,Io)}function js(e){return fi(e,!0,nl,al,Oo)}function fi(e,t,n,s,i){if(!$e(e)||e.__v_raw&&!(t&&e.__v_isReactive)||e.__v_skip||!Object.isExtensible(e))return e;const o=i.get(e);if(o)return o;const r=ul(Or(e));if(r===0)return e;const l=new Proxy(e,r===2?s:n);return i.set(e,l),l}function Kt(e){return Rt(e)?Kt(e.__v_raw):!!(e&&e.__v_isReactive)}function Rt(e){return!!(e&&e.__v_isReadonly)}function nt(e){return!!(e&&e.__v_isShallow)}function mi(e){return e?!!e.__v_raw:!1}function we(e){const t=e&&e.__v_raw;return t?we(t):e}function fl(e){return!xe(e,"__v_skip")&&Object.isExtensible(e)&&vo(e,"__v_skip",!0),e}const st=e=>$e(e)?cn(e):e,jt=e=>$e(e)?js(e):e;function Be(e){return e?e.__v_isRef===!0:!1}function J(e){return Po(e,!1)}function Ts(e){return Po(e,!0)}function Po(e,t){return Be(e)?e:new ml(e,t)}class ml{constructor(t,n){this.dep=new ui,this.__v_isRef=!0,this.__v_isShallow=!1,this._rawValue=n?t:we(t),this._value=n?t:st(t),this.__v_isShallow=n}get value(){return this.dep.track(),this._value}set value(t){const n=this._rawValue,s=this.__v_isShallow||nt(t)||Rt(t);t=s?t:we(t),vt(t,n)&&(this._rawValue=t,this._value=s?t:st(t),this.dep.trigger())}}function D(e){return Be(e)?e.value:e}const _l={get:(e,t,n)=>t==="__v_raw"?e:D(Reflect.get(e,t,n)),set:(e,t,n,s)=>{const i=e[t];return Be(i)&&!Be(n)?(i.value=n,!0):Reflect.set(e,t,n,s)}};function Fo(e){return Kt(e)?e:new Proxy(e,_l)}class hl{constructor(t,n,s){this.fn=t,this.setter=n,this._value=void 0,this.dep=new ui(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=Cn-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!n,this.isSSR=s}notify(){if(this.flags|=16,!(this.flags&8)&&Te!==this)return wo(this,!0),!0}get value(){const t=this.dep.track();return Ro(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}}function pl(e,t,n=!1){let s,i;return fe(e)?s=e:(s=e.get,i=e.set),new hl(s,i,n)}const Kn={},Zn=new WeakMap;let Ut;function vl(e,t=!1,n=Ut){if(n){let s=Zn.get(n);s||Zn.set(n,s=[]),s.push(e)}}function gl(e,t,n=Ce){const{immediate:s,deep:i,once:o,scheduler:r,augmentJob:l,call:a}=n,u=V=>i?V:nt(V)||i===!1||i===0?Nt(V,1):Nt(V);let d,p,v,w,M=!1,x=!1;if(Be(e)?(p=()=>e.value,M=nt(e)):Kt(e)?(p=()=>u(e),M=!0):oe(e)?(x=!0,M=e.some(V=>Kt(V)||nt(V)),p=()=>e.map(V=>{if(Be(V))return V.value;if(Kt(V))return u(V);if(fe(V))return a?a(V,2):V()})):fe(e)?t?p=a?()=>a(e,2):e:p=()=>{if(v){Mt();try{v()}finally{$t()}}const V=Ut;Ut=d;try{return a?a(e,3,[w]):e(w)}finally{Ut=V}}:p=kt,t&&i){const V=p,Y=i===!0?1/0:i;p=()=>Nt(V(),Y)}const L=Yr(),T=()=>{d.stop(),L&&L.active&&oi(L.effects,d)};if(o&&t){const V=t;t=(...Y)=>{try{return V(...Y)}finally{T()}}}let y=x?new Array(e.length).fill(Kn):Kn;const R=V=>{if(!(!(d.flags&1)||!d.dirty&&!V))if(t){const Y=d.run();if(V||i||M||(x?Y.some((U,H)=>vt(U,y[H])):vt(Y,y))){const U=Ut;Mt();try{v&&v(),Ut=d;const H=[Y,y===Kn?void 0:x&&y[0]===Kn?[]:y,w];y=Y,a?a(t,3,H):t(...H)}finally{Ut=U,$t()}}}else d.run()};return l&&l(R),d=new xo(p),d.scheduler=r?()=>r(R,!1):R,w=V=>vl(V,!1,d),v=d.onStop=()=>{const V=Zn.get(d);if(V){if(a)a(V,4);else for(const Y of V)Y();Zn.delete(d)}},t?s?R(!0):y=d.run():r?r(R.bind(null,!0),!0):d.run(),T.pause=d.pause.bind(d),T.resume=d.resume.bind(d),T.stop=T,T}function Nt(e,t=1/0,n){if(t<=0||!$e(e)||e.__v_skip||(n=n||new Map,(n.get(e)||0)>=t))return e;if(n.set(e,t),t--,Be(e))Nt(e.value,t,n);else if(oe(e))for(let s=0;s<e.length;s++)Nt(e[s],t,n);else if(en(e)||Dt(e))e.forEach(s=>{Nt(s,t,n)});else if(ho(e)){for(const s in e)Nt(e[s],t,n);for(const s of Object.getOwnPropertySymbols(e))Object.prototype.propertyIsEnumerable.call(e,s)&&Nt(e[s],t,n)}return e}function Pn(e,t,n,s){try{return s?e(...s):e()}catch(i){vs(i,t,n)}}function dt(e,t,n,s){if(fe(e)){const i=Pn(e,t,n,s);return i&&mo(i)&&i.catch(o=>{vs(o,t,n,void 0,!0)}),i}if(oe(e)){const i=[];for(let o=0;o<e.length;o++)i.push(dt(e[o],t,n,s));return i}}function vs(e,t,n,s=!0,i=!1){const o=t?t.vnode:null,{errorHandler:r,throwUnhandledErrorInProduction:l}=t&&t.appContext.config||Ce;if(t){let a=t.parent;const u=t.proxy,d=`https://vuejs.org/error-reference/#runtime-${n}`;for(;a;){const p=a.ec;if(p&&!a.isUnmounted&&(!i||a.scope.active)){for(let v=0;v<p.length;v++)if(p[v](e,u,d)===!1)return}a=a.parent}if(r){Mt(),Pn(r,null,10,[e,u,d]),$t();return}}bl(e,n,o,s,l)}function bl(e,t,n,s=!0,i=!1){if(i)throw e;console.error(e)}const Ge=[];let ot=-1;const ht=[];let Lt=null,sn=0;const Bo=Promise.resolve();let Jn=null;function Fe(e){const t=Jn||Bo;return e?t.then(this?e.bind(this):e):t}function yl(e){let t=ot+1,n=Ge.length;for(;t<n;){const s=t+n>>>1,i=Ge[s],o=Tn(i);o<e||o===e&&i.flags&2?t=s+1:n=s}return t}function _i(e){if(!(e.flags&1)){const t=Tn(e),n=Ge[Ge.length-1];!n||!(e.flags&2)&&t>=Tn(n)?Ge.push(e):Ge.splice(yl(t),0,e),e.flags|=1,Lo()}}function Lo(){Jn||(Jn=Bo.then(Ho))}function xl(e){if(!oe(e))Lt&&e.id===-1?Lt.splice(sn+1,0,e):e.flags&1||(ht.push(e),e.flags|=1);else for(let t=0;t<e.length;t++)ht.push(e[t]);Lo()}function Do(e,t,n,s=ot+1){for(;s<Ge.length;s++){const i=Ge[s];if(i&&i.flags&2){if(e&&i.id!==e.uid||t!==void 0&&!(i.id>=t))continue;Ge.splice(s,1),s=e?s-1:ot,i.flags&4&&(i.flags&=-2),i(),i.flags&4||(i.flags&=-2)}}}function Ko(e,t,n=0){if(ht.length){let s=ht,i=0;if(t){s=[];for(let r=0;r<ht.length;r++){const l=ht[r];(l.i!==void 0?!l.i||l.i.uid<n:t.has(l))?ht[i++]=l:s.push(l)}}const o=[...new Set(s)].sort((r,l)=>Tn(r)-Tn(l));if(ht.length=i,Lt){for(let r=0;r<o.length;r++)Lt.push(o[r]);return}for(Lt=o,sn=0;sn<Lt.length;sn++){const r=Lt[sn];r.flags&4&&(r.flags&=-2),r.flags&8||r(),r.flags&=-2}Lt=null,sn=0}}let As=!1;function kl(e,t){if(As){e();return}const n=t===void 0?void 0:new Set(ht);e(),As=!0;try{Do(void 0,t),Ko(void 0,n,t)}finally{As=!1}}const Tn=e=>e.id==null?e.flags&2?-1:1/0:e.id;function Ho(e){try{for(ot=0;ot<Ge.length;ot++){const t=Ge[ot];t&&!(t.flags&8)&&(t.flags&4&&(t.flags&=-2),Pn(t,t.i,t.i?15:14),t.flags&4||(t.flags&=-2))}}finally{for(;ot<Ge.length;ot++){const t=Ge[ot];t&&(t.flags&=-2)}ot=-1,Ge.length=0,Ko(),Jn=null,(Ge.length||ht.length)&&Ho()}}let We=null,jo=null;function zn(e){const t=We;return We=e,jo=e&&e.type.__scopeId||null,t}function Qn(e,t=We,n){if(!t||e._n)return e;const s=(...i)=>{s._d&&ns(-1);const o=zn(t),r=Et.length;let l;try{l=e(...i)}finally{for(let a=Et.length;a>r;a--)bi();zn(o),s._d&&ns(1)}return l};return s._n=!0,s._c=!0,s._d=!0,s}function Ne(e,t){if(We===null)return e;const n=xs(We),s=e.dirs||(e.dirs=[]);for(let i=0;i<t.length;i++){let[o,r,l,a=Ce]=t[i];o&&(fe(o)&&(o={mounted:o,updated:o}),o.deep&&Nt(r),s.push({dir:o,instance:n,value:r,oldValue:void 0,arg:l,modifiers:a}))}return e}function Xt(e,t,n,s){let i=e;if(s==="beforeMount")e._mount=e;else if(s==="beforeUpdate"){const l=t&&t._mount;l&&(l._latest=e,e._mount=l)}else if(s==="mounted"){const l=e._latest;e._mount=e._latest=void 0,l&&(i=l,l._mount=void 0)}const o=i.dirs,r=t&&t.dirs;for(let l=0;l<o.length;l++){let a=o[l];r?a.oldValue=r[l].value:s==="mounted"&&a.oldValue!==void 0&&(a=Le({},a,{oldValue:void 0}));let u=a.dir[s];u&&(Mt(),dt(u,n,8,[e.el,a,i,t]),$t())}}function wl(e,t){if(Ze){let n=Ze.provides;const s=Ze.parent&&Ze.parent.provides;s===n&&(n=Ze.provides=Object.create(s)),n[e]=t}}function Wn(e,t,n=!1){const s=wa();if(s||an){let i=an?an._context.provides:s?s.parent==null||s.ce?s.vnode.appContext&&s.vnode.appContext.provides:s.parent.provides:void 0;if(i&&e in i)return i[e];if(arguments.length>1)return n&&fe(t)?t.call(s&&s.proxy):t}}const Ml=Symbol.for("v-scx"),$l=()=>Wn(Ml);function Pe(e,t,n){return qo(e,t,n)}function qo(e,t,n=Ce){const{immediate:s,deep:i,flush:o,once:r}=n,l=Le({},n),a=t&&s||!t&&o!=="post";let u;if(En){if(o==="sync"){const w=$l();u=w.__watcherHandles||(w.__watcherHandles=[])}else if(!a){const w=()=>{};return w.stop=kt,w.resume=kt,w.pause=kt,w}}const d=Ze;l.call=(w,M,x)=>dt(w,d,M,x);let p=!1;o==="post"?l.scheduler=w=>{w.i=d,qe(w,d&&d.suspense)}:o!=="sync"&&(p=!0,l.scheduler=(w,M)=>{M?w():_i(w)}),l.augmentJob=w=>{t&&(w.flags|=4),p&&(w.flags|=2,d&&(w.id=d.uid,w.i=d))};const v=gl(e,t,l);return En&&(u?u.push(v):a&&v()),v}function Rl(e,t,n){const s=this.proxy,i=Ie(e)?e.includes(".")?Xo(s,e):()=>s[e]:e.bind(s,s);let o;fe(t)?o=t:(o=t.handler,n=t);const r=Fn(this),l=qo(i,o.bind(s),n);return r(),l}function Xo(e,t){const n=t.split(".");return()=>{let s=e;for(let i=0;i<n.length&&s;i++)s=s[n[i]];return s}}const Bt=new WeakMap,Wo=Symbol("_vte"),gs=e=>e.__isTeleport,Yt=e=>e&&(e.disabled||e.disabled===""),Cl=e=>e&&(e.defer||e.defer===""),Ii=e=>typeof SVGElement<"u"&&e instanceof SVGElement,Oi=e=>typeof MathMLElement=="function"&&e instanceof MathMLElement,qs=(e,t)=>{const n=e&&e.to;return Ie(n)?t?t(n):null:n},Sl={name:"Teleport",__isTeleport:!0,process(e,t,n,s,i,o,r,l,a,u){const{mc:d,pc:p,pbc:v,o:{insert:w,querySelector:M,createText:x,createComment:L,parentNode:T}}=u,y=Yt(t.props);let{dynamicChildren:R}=t;const V=(H,O,te)=>{H.shapeFlag&16&&d(H.children,O,te,i,o,r,l,a)},Y=(H=t)=>{const O=Yt(H.props),te=H.target=qs(H.props,M),ce=Xs(te,H,x,w);te&&(r!=="svg"&&Ii(te)?r="svg":r!=="mathml"&&Oi(te)&&(r="mathml"),i&&i.isCE&&(i.ce._teleportTargets||(i.ce._teleportTargets=new Set)).add(te),O||(V(H,te,ce),pn(H,!1)))},U=H=>{const O=()=>{if(Bt.get(H)===O){if(Bt.delete(H),Yt(H.props)){const te=T(H.el)||n;V(H,te,H.anchor),pn(H,!0)}Y(H)}};Bt.set(H,O),qe(O,o)};if(e==null){const H=t.el=x(""),O=t.anchor=x("");if(w(H,n,s),w(O,n,s),Cl(t.props)||o&&o.pendingBranch){U(t);return}y&&(V(t,n,O),pn(t,!0)),Y()}else{t.el=e.el;const H=t.anchor=e.anchor,O=Bt.get(e);if(O){O.flags|=8,Bt.delete(e),U(t);return}t.targetStart=e.targetStart;const te=t.target=e.target,ce=t.targetAnchor=e.targetAnchor,ge=Yt(e.props),Re=ge?n:te,be=ge?H:ce;if(r==="svg"||Ii(te)?r="svg":(r==="mathml"||Oi(te))&&(r="mathml"),R?(v(e.dynamicChildren,R,Re,i,o,r,l),gi(e,t,!0)):a||p(e,t,Re,be,i,o,r,l,!1),y)ge?t.props&&e.props&&t.props.to!==e.props.to&&(t.props.to=e.props.to):Hn(t,n,H,u,1);else if((t.props&&t.props.to)!==(e.props&&e.props.to)){const pe=qs(t.props,M);pe&&(t.target=pe,Hn(t,pe,null,u,0))}else ge&&Hn(t,te,ce,u,1);pn(t,y)}},remove(e,t,n,{um:s,o:{remove:i}},o){const{shapeFlag:r,children:l,anchor:a,targetStart:u,targetAnchor:d,target:p,props:v}=e,w=Yt(v),M=o||!w,x=Bt.get(e);if(x&&(x.flags|=8,Bt.delete(e)),p&&(i(u),i(d)),o&&i(a),!x&&(w||p)&&r&16)for(let L=0;L<l.length;L++){const T=l[L];s(T,t,n,M,!!T.dynamicChildren)}},move:Hn,hydrate:Tl};function Hn(e,t,n,{o:{insert:s},m:i},o=2){o===0&&(e.targetStart&&s(e.targetStart,t,n),s(e.targetAnchor,t,n),n=e.targetAnchor);const{el:r,anchor:l,shapeFlag:a,children:u,props:d}=e,p=o===2;if(p&&s(r,t,n),!Bt.has(e)&&(!p||Yt(d))&&a&16)for(let v=0;v<u.length;v++)i(u[v],t,n,2);p&&s(l,t,n)}function Tl(e,t,n,s,i,o,{o:{nextSibling:r,parentNode:l,querySelector:a,insert:u,createText:d}},p){function v(L,T){let y=T;for(;y;){if(y&&y.nodeType===8){if(y.data==="teleport start anchor")t.targetStart=y;else if(y.data==="teleport anchor"){t.targetAnchor=y,L._lpa=t.targetAnchor&&r(t.targetAnchor);break}}y=r(y)}}function w(L,T){T.anchor=p(r(L),T,l(L),n,s,i,o)}const M=t.target=qs(t.props,a),x=Yt(t.props);if(M){const L=M._lpa||M.firstChild;t.shapeFlag&16&&(x?(w(e,t),v(M,L),t.targetAnchor||Xs(M,t,d,u,l(e)===M?e:null)):(t.anchor=r(e),v(M,L),t.targetAnchor||Xs(M,t,d,u),p(L&&r(L),t,M,n,s,i,o))),pn(t,x)}else x&&t.shapeFlag&16&&(w(e,t),t.targetStart=e,t.targetAnchor=r(e));return t.anchor&&r(t.anchor)}const Pi=Sl;function pn(e,t){const n=e.ctx;if(n&&n.ut){let s,i;for(t?(s=e.el,i=e.anchor):(s=e.targetStart,i=e.targetAnchor);s&&s!==i;)s.nodeType===1&&s.setAttribute("data-v-owner",n.uid),s=s.nextSibling;n.ut()}}function Xs(e,t,n,s,i=null){const o=t.targetStart=n(""),r=t.targetAnchor=n("");return o[Wo]=r,e&&(s(o,e,i),s(r,e,i)),r}const Vs=Symbol("_leaveCb");function Al(e){let t=e[0];if(e.length>1){for(const n of e)if(n.type!==it){t=n;break}}return t}function Uo(e){if(!hi(e))return gs(e.type)&&e.children?Al(e.children):e;if(e.component)return e.component.subTree;const{shapeFlag:t,children:n}=e;if(n){if(t&16)return n[0];if(t&32&&fe(n.default))return n.default()}}function wn(e,t){if(e.shapeFlag&6&&e.component){e.transition=t;const n=e.component.subTree;wn(gs(n.type)&&Uo(n)||n,t)}else if(e.shapeFlag&128){const n=e.suspense;if(n){const s=n.isHydrating?n.pendingBranch:n.activeBranch;s&&wn(s,t.clone(s))}else e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)}else if(e.transition=t,e.type===ne&&oe(e.children)){const n=nr(e.children,!1);n&&wn(n,t)}}function Ws(e){if(e.component)return Ws(e.component.subTree);if(e.type===ne){const t=oe(e.children)&&nr(e.children,!1);return t?Ws(t):void 0}if(e.type!==it)return e}function He(e,t){return fe(e)?Le({name:e.name},t,{setup:e}):e}function Yo(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}function Fi(e,t){let n;return!!((n=Object.getOwnPropertyDescriptor(e,t))&&!n.configurable)}const es=new WeakMap;function Mn(e,t,n,s,i=!1){if(oe(e)){e.forEach((x,L)=>Mn(x,t&&(oe(t)?t[L]:t),n,s,i));return}if(ln(s)&&!i){s.shapeFlag&512&&s.type.__asyncResolved&&s.component.subTree.component&&Mn(e,t,n,s.component.subTree);return}const o=s.shapeFlag&4?xs(s.component):s.el,r=i?null:o,{i:l,r:a}=e,u=t&&t.r,d=l.refs===Ce?l.refs={}:l.refs,p=l.setupState,v=we(p),w=p===Ce?fo:x=>Fi(d,x)?!1:xe(v,x),M=(x,L)=>!(L&&Fi(d,L));if(u!=null&&u!==a){if(Bi(t),Ie(u))d[u]=null,w(u)&&(p[u]=null);else if(Be(u)){const x=t;M(u,x.k)&&(u.value=null),x.k&&(d[x.k]=null)}}if(fe(a))Pn(a,l,12,[r,d]);else{const x=Ie(a),L=Be(a);if(x||L){const T=()=>{if(e.f){const y=x?w(a)?p[a]:d[a]:M()||!e.k?a.value:d[e.k];if(i)oe(y)&&oi(y,o);else if(oe(y))y.includes(o)||y.push(o);else if(x)d[a]=[o],w(a)&&(p[a]=d[a]);else{const R=[o];M(a,e.k)&&(a.value=R),e.k&&(d[e.k]=R)}}else x?(d[a]=r,w(a)&&(p[a]=r)):L&&(M(a,e.k)&&(a.value=r),e.k&&(d[e.k]=r))};if(r){const y=()=>{T(),es.delete(e)};y.id=-1,es.set(e,y),qe(y,n)}else Bi(e),T()}}}function Bi(e){const t=es.get(e);t&&(t.flags|=8,es.delete(e))}hs().requestIdleCallback;hs().cancelIdleCallback;const ln=e=>!!e.type.__asyncLoader,hi=e=>e.type.__isKeepAlive;function Vl(e,t){Go(e,"a",t)}function Nl(e,t){Go(e,"da",t)}function Go(e,t,n=Ze){const s=e.__wdc||(e.__wdc=()=>{let i=n;for(;i;){if(i.isDeactivated)return;i=i.parent}return e()});if(An(t,s,n),n){let i=n.parent;for(;i&&i.parent;)hi(i.parent.vnode)&&El(s,t,n,i),i=i.parent}}function El(e,t,n,s){const i=An(t,e,s,!0),o=An("um",()=>oi(s[t],i),n);o.flags=16}function An(e,t,n=Ze,s=!1){if(n){const i=n[e]||(n[e]=[]),o=t.__weh||(t.__weh=(...r)=>{Mt();const l=Fn(n),a=dt(t,n,e,r);return l(),$t(),a});return s?i.unshift(o):i.push(o),o}}const Pt=e=>(t,n=Ze)=>{(!En||e==="sp")&&An(e,(...s)=>t(...s),n)},Il=Pt("bm"),It=Pt("m"),Ol=Pt("bu"),Pl=Pt("u"),ft=Pt("bum"),Fl=Pt("um"),Bl=Pt("sp"),Ll=Pt("rtg"),Dl=Pt("rtc");function Kl(e,t=Ze){An("ec",e,t)}const Hl=Symbol.for("v-ndc");function de(e,t,n,s){let i;const o=n,r=oe(e);if(r||Ie(e)){const l=r&&Kt(e);let a=!1,u=!1;l&&(a=!nt(e),u=Rt(e),e=ps(e)),i=new Array(e.length);for(let d=0,p=e.length;d<p;d++)i[d]=t(a?u?jt(st(e[d])):st(e[d]):e[d],d,void 0,o)}else if(typeof e=="number")if(!Number.isInteger(e)||e<0)i=[];else{i=new Array(e);for(let l=0;l<e;l++)i[l]=t(l+1,l,void 0,o)}else if($e(e))if(e[Symbol.iterator])i=Array.from(e,(l,a)=>t(l,a,void 0,o));else{const l=Object.keys(e);i=new Array(l.length);for(let a=0,u=l.length;a<u;a++){const d=l[a];i[a]=t(e[d],d,a,o)}}else i=[];return i}function Zo(e,t,n,s,i,o){if(n==null&&(n={}),We.ce||We.parent&&ln(We.parent)&&We.parent.ce){const u=n,d=Object.keys(u).length>0;return t!=="default"&&(u.name=t),m(),Je(ne,null,[Ee("slot",u,s)],d?-2:64)}let r=e[t];r&&r._c&&(r._d=!1);const l=Et.length;m();let a;try{const u=r&&Jo(r(n)),d=n.key||o||u&&u.key;a=Je(ne,{key:(d&&!ut(d)?d:`_${t}`)+(!u&&s?"_fb":"")},u||(s?s():[]),u&&e._===1?64:-2)}catch(u){for(let d=Et.length;d>l;d--)bi();throw u}finally{r&&r._c&&(r._d=!0)}return!i&&a.scopeId&&(a.slotScopeIds=[a.scopeId+"-s"]),a}function Jo(e){return e.some(t=>un(t)?!(t.type===it||t.type===ne&&!Jo(t.children)):!0)?e:null}const Us=e=>e?vr(e)?xs(e):Us(e.parent):null,$n=Le(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>Us(e.parent),$root:e=>Us(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>Qo(e),$forceUpdate:e=>e.f||(e.f=()=>{_i(e.update)}),$nextTick:e=>e.n||(e.n=Fe.bind(e.proxy)),$watch:e=>Rl.bind(e)}),Ns=(e,t)=>e!==Ce&&!e.__isScriptSetup&&xe(e,t),jl={get({_:e},t){if(t==="__v_skip")return!0;const{ctx:n,setupState:s,data:i,props:o,accessCache:r,type:l,appContext:a}=e;if(t[0]!=="$"){const v=r[t];if(v!==void 0)switch(v){case 1:return s[t];case 2:return i[t];case 4:return n[t];case 3:return o[t]}else{if(Ns(s,t))return r[t]=1,s[t];if(i!==Ce&&xe(i,t))return r[t]=2,i[t];if(xe(o,t))return r[t]=3,o[t];if(n!==Ce&&xe(n,t))return r[t]=4,n[t];Ys&&(r[t]=0)}}const u=$n[t];let d,p;if(u)return t==="$attrs"&&Xe(e.attrs,"get",""),u(e);if((d=l.__cssModules)&&(d=d[t]))return d;if(n!==Ce&&xe(n,t))return r[t]=4,n[t];if(p=a.config.globalProperties,xe(p,t))return p[t]},set({_:e},t,n){const{data:s,setupState:i,ctx:o}=e;return Ns(i,t)?(i[t]=n,!0):s!==Ce&&xe(s,t)?(s[t]=n,!0):xe(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(o[t]=n,!0)},has({_:{data:e,setupState:t,accessCache:n,ctx:s,appContext:i,props:o,type:r}},l){let a;return!!(n[l]||e!==Ce&&l[0]!=="$"&&xe(e,l)||Ns(t,l)||xe(o,l)||xe(s,l)||xe($n,l)||xe(i.config.globalProperties,l)||(a=r.__cssModules)&&a[l])},defineProperty(e,t,n){return n.get!=null?e._.accessCache[t]=0:xe(n,"value")&&this.set(e,t,n.value,null),Reflect.defineProperty(e,t,n)}};function Li(e){return oe(e)?e.reduce((t,n)=>(t[n]=null,t),{}):e}let Ys=!0;function ql(e){const t=Qo(e),n=e.proxy,s=e.ctx;Ys=!1,t.beforeCreate&&Di(t.beforeCreate,e,"bc");const{data:i,computed:o,methods:r,watch:l,provide:a,inject:u,created:d,beforeMount:p,mounted:v,beforeUpdate:w,updated:M,activated:x,deactivated:L,beforeDestroy:T,beforeUnmount:y,destroyed:R,unmounted:V,render:Y,renderTracked:U,renderTriggered:H,errorCaptured:O,serverPrefetch:te,expose:ce,inheritAttrs:ge,components:Re,directives:be,filters:pe}=t;if(u&&Xl(u,s,null),r)for(const me in r){const ue=r[me];fe(ue)&&(s[me]=ue.bind(n))}if(i){const me=i.call(n,n);$e(me)&&(e.data=cn(me))}if(Ys=!0,o)for(const me in o){const ue=o[me],ae=fe(ue)?ue.bind(n,n):fe(ue.get)?ue.get.bind(n,n):kt,q=!fe(ue)&&fe(ue.set)?ue.set.bind(n):kt,K=ee({get:ae,set:q});Object.defineProperty(s,me,{enumerable:!0,configurable:!0,get:()=>K.value,set:re=>K.value=re})}if(l)for(const me in l)zo(l[me],s,n,me);if(a){const me=fe(a)?a.call(n):a;Reflect.ownKeys(me).forEach(ue=>{wl(ue,me[ue])})}d&&Di(d,e,"c");function ye(me,ue){oe(ue)?ue.forEach(ae=>me(ae.bind(n))):ue&&me(ue.bind(n))}if(ye(Il,p),ye(It,v),ye(Ol,w),ye(Pl,M),ye(Vl,x),ye(Nl,L),ye(Kl,O),ye(Dl,U),ye(Ll,H),ye(ft,y),ye(Fl,V),ye(Bl,te),oe(ce))if(ce.length){const me=e.exposed||(e.exposed={});ce.forEach(ue=>{Object.defineProperty(me,ue,{get:()=>n[ue],set:ae=>n[ue]=ae,enumerable:!0})})}else e.exposed||(e.exposed={});Y&&e.render===kt&&(e.render=Y),ge!=null&&(e.inheritAttrs=ge),Re&&(e.components=Re),be&&(e.directives=be),te&&Yo(e)}function Xl(e,t,n=kt){oe(e)&&(e=Gs(e));for(const s in e){const i=e[s];let o;$e(i)?"default"in i?o=Wn(i.from||s,i.default,!0):o=Wn(i.from||s):o=Wn(i),Be(o)?Object.defineProperty(t,s,{enumerable:!0,configurable:!0,get:()=>o.value,set:r=>o.value=r}):t[s]=o}}function Di(e,t,n){dt(oe(e)?e.map(s=>s.bind(t.proxy)):e.bind(t.proxy),t,n)}function zo(e,t,n,s){let i=s.includes(".")?Xo(n,s):()=>n[s];if(Ie(e)){const o=t[e];fe(o)&&Pe(i,o)}else if(fe(e))Pe(i,e.bind(n));else if($e(e))if(oe(e))e.forEach(o=>zo(o,t,n,s));else{const o=fe(e.handler)?e.handler.bind(n):t[e.handler];fe(o)&&Pe(i,o,e)}}function Qo(e){const t=e.type,{mixins:n,extends:s}=t,{mixins:i,optionsCache:o,config:{optionMergeStrategies:r}}=e.appContext,l=o.get(t);let a;return l?a=l:!i.length&&!n&&!s?a=t:(a={},i.length&&i.forEach(u=>ts(a,u,r,!0)),ts(a,t,r)),$e(t)&&o.set(t,a),a}function ts(e,t,n,s=!1){const{mixins:i,extends:o}=t;o&&ts(e,o,n,!0),i&&i.forEach(r=>ts(e,r,n,!0));for(const r in t)if(!(s&&r==="expose")){const l=Wl[r]||n&&n[r];e[r]=l?l(e[r],t[r]):t[r]}return e}const Wl={data:Ki,props:Hi,emits:Hi,methods:vn,computed:vn,beforeCreate:Ye,created:Ye,beforeMount:Ye,mounted:Ye,beforeUpdate:Ye,updated:Ye,beforeDestroy:Ye,beforeUnmount:Ye,destroyed:Ye,unmounted:Ye,activated:Ye,deactivated:Ye,errorCaptured:Ye,serverPrefetch:Ye,components:vn,directives:vn,watch:Yl,provide:Ki,inject:Ul};function Ki(e,t){return t?e?function(){return Le(fe(e)?e.call(this,this):e,fe(t)?t.call(this,this):t)}:t:e}function Ul(e,t){return vn(Gs(e),Gs(t))}function Gs(e){if(oe(e)){const t={};for(let n=0;n<e.length;n++)t[e[n]]=e[n];return t}return e}function Ye(e,t){return e?[...new Set([].concat(e,t))]:t}function vn(e,t){return e?Le(Object.create(null),e,t):t}function Hi(e,t){return e?oe(e)&&oe(t)?[...new Set([...e,...t])]:Le(Object.create(null),Li(e),Li(t??{})):t}function Yl(e,t){if(!e)return t;if(!t)return e;const n=Le(Object.create(null),e);for(const s in t)n[s]=Ye(e[s],t[s]);return n}function er(){return{app:null,config:{isNativeTag:fo,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}let Gl=0;function Zl(e,t){return function(s,i=null){fe(s)||(s=Le({},s)),i!=null&&!$e(i)&&(i=null);const o=er(),r=new WeakSet,l=[];let a=!1;const u=o.app={_uid:Gl++,_component:s,_props:i,_container:null,_context:o,_instance:null,version:Ta,get config(){return o.config},set config(d){},use(d,...p){return r.has(d)||(d&&fe(d.install)?(r.add(d),d.install(u,...p)):fe(d)&&(r.add(d),d(u,...p))),u},mixin(d){return o.mixins.includes(d)||o.mixins.push(d),u},component(d,p){return p?(o.components[d]=p,u):o.components[d]},directive(d,p){return p?(o.directives[d]=p,u):o.directives[d]},mount(d,p,v){if(!a){const w=u._ceVNode||Ee(s,i);return w.appContext=o,v===!0?v="svg":v===!1&&(v=void 0),e(w,d,v),a=!0,u._container=d,d.__vue_app__=u,xs(w.component)}},onUnmount(d){l.push(d)},unmount(){a&&(dt(l,u._instance,16),e(null,u._container),delete u._container.__vue_app__)},provide(d,p){return o.provides[d]=p,u},runWithContext(d){const p=an;an=u;try{return d()}finally{an=p}}};return u}}let an=null;const Jl=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${at(t)}Modifiers`]||e[`${qt(t)}Modifiers`];function zl(e,t,...n){if(e.isUnmounted)return;const s=e.vnode.props||Ce;let i=n;const o=t.startsWith("update:"),r=o&&Jl(s,t.slice(7));r&&(r.trim&&(i=n.map(d=>Ie(d)?d.trim():d)),r.number&&(i=i.map(On)));let l,a=s[l=Ms(t)]||s[l=Ms(at(t))];!a&&o&&(a=s[l=Ms(qt(t))]),a&&dt(a,e,6,i);const u=s[l+"Once"];if(u){if(!e.emitted)e.emitted={};else if(e.emitted[l])return;e.emitted[l]=!0,dt(u,e,6,i)}}const Ql=new WeakMap;function tr(e,t,n=!1){const s=n?Ql:t.emitsCache,i=s.get(e);if(i!==void 0)return i;const o=e.emits;let r={},l=!1;if(!fe(e)){const a=u=>{const d=tr(u,t,!0);d&&(l=!0,Le(r,d))};!n&&t.mixins.length&&t.mixins.forEach(a),e.extends&&a(e.extends),e.mixins&&e.mixins.forEach(a)}return!o&&!l?($e(e)&&s.set(e,null),null):(oe(o)?o.forEach(a=>r[a]=null):Le(r,o),$e(e)&&s.set(e,r),r)}function bs(e,t){return!e||!fs(t)?!1:(t=t.slice(2),t=t==="Once"?t:t.replace(/Once$/,""),xe(e,t[0].toLowerCase()+t.slice(1))||xe(e,qt(t))||xe(e,t))}function ji(e){const{type:t,vnode:n,proxy:s,withProxy:i,propsOptions:[o],slots:r,attrs:l,emit:a,render:u,renderCache:d,props:p,data:v,setupState:w,ctx:M,inheritAttrs:x}=e,L=zn(e);let T,y;try{if(n.shapeFlag&4){const V=i||s,Y=V;T=pt(u.call(Y,V,d,p,w,v,M)),y=l}else{const V=t;T=pt(V.length>1?V(p,{attrs:l,slots:r,emit:a}):V(p,null)),y=t.props?l:ea(l)}}catch(V){Et.length=0,vs(V,e,1),T=Ee(it)}let R=T;if(y&&x!==!1){const V=Object.keys(y),{shapeFlag:Y}=R;V.length&&Y&7&&(o&&V.some(ms)&&(y=ta(y,o)),R=dn(R,y,!1,!0))}if(n.dirs&&(R=dn(R,null,!1,!0),R.dirs=R.dirs?R.dirs.concat(n.dirs):n.dirs),n.transition){const V=gs(R.type)&&Uo(R)||R;wn(V,n.transition)}return T=R,zn(L),T}function nr(e,t=!0){let n;for(let s=0;s<e.length;s++){const i=e[s];if(un(i)){if(i.type!==it||i.children==="v-if"){if(n)return;n=i}}else return}return n}const ea=e=>{let t;for(const n in e)(n==="class"||n==="style"||fs(n))&&((t||(t={}))[n]=e[n]);return t},ta=(e,t)=>{const n={};for(const s in e)(!ms(s)||!(s.slice(9)in t))&&(n[s]=e[s]);return n};function na(e,t,n){const{props:s,children:i,component:o}=e,{props:r,children:l,patchFlag:a}=t,u=o.emitsOptions;if(t.dirs||t.transition)return!0;if(n&&a>=0){if(a&1024)return!0;if(a&16)return s?qi(s,r,u):!!r;if(a&8){const d=t.dynamicProps;for(let p=0;p<d.length;p++){const v=d[p];if(sr(r,s,v)&&!bs(u,v))return!0}}}else return(i||l)&&(!l||!l.$stable)?!0:s===r?!1:s?r?qi(s,r,u):!0:!!r;return!1}function qi(e,t,n){const s=Object.keys(t);if(s.length!==Object.keys(e).length)return!0;for(let i=0;i<s.length;i++){const o=s[i];if(!xe(e,o)||sr(t,e,o)&&!bs(n,o))return!0}return!1}function sr(e,t,n){const s=e[n],i=t[n];return n==="style"&&$e(s)&&$e(i)?!Ht(s,i):s!==i}function sa({vnode:e,parent:t,suspense:n},s){for(;t;){const i=t.subTree;if(i.suspense&&i.suspense.activeBranch===e&&(i.suspense.vnode.el=i.el=s,e=i),i===e)(e=t.vnode).el=s,t=t.parent;else break}n&&n.activeBranch===e&&(n.vnode.el=s)}const ir={},or=()=>Object.create(ir),rr=e=>Object.getPrototypeOf(e)===ir;function ia(e,t,n,s=!1){const i={},o=or();e.propsDefaults=Object.create(null),lr(e,t,i,o);for(const r in e.propsOptions[0])r in i||(i[r]=void 0);n?e.props=s?i:dl(i):e.type.props?e.props=i:e.props=o,e.attrs=o}function oa(e,t,n,s){const{props:i,attrs:o,vnode:{patchFlag:r}}=e,l=we(i),[a]=e.propsOptions;let u=!1;if((s||r>0)&&!(r&16)){if(r&8){const d=e.vnode.dynamicProps;for(let p=0;p<d.length;p++){let v=d[p];if(bs(e.emitsOptions,v))continue;const w=t[v];if(a)if(xe(o,v))w!==o[v]&&(o[v]=w,u=!0);else{const M=at(v);i[M]=Zs(a,l,M,w,e,!1)}else w!==o[v]&&(o[v]=w,u=!0)}}}else{lr(e,t,i,o)&&(u=!0);let d;for(const p in l)(!t||!xe(t,p)&&((d=qt(p))===p||!xe(t,d)))&&(a?n&&(n[p]!==void 0||n[d]!==void 0)&&(i[p]=Zs(a,l,p,void 0,e,!0)):delete i[p]);if(o!==l)for(const p in o)(!t||!xe(t,p))&&(delete o[p],u=!0)}u&&Vt(e.attrs,"set","")}function lr(e,t,n,s){const[i,o]=e.propsOptions;let r=!1,l;if(t)for(let a in t){if(yn(a))continue;const u=t[a];let d;i&&xe(i,d=at(a))?!o||!o.includes(d)?n[d]=u:(l||(l={}))[d]=u:bs(e.emitsOptions,a)||(!(a in s)||u!==s[a])&&(s[a]=u,r=!0)}if(o){const a=we(n),u=l||Ce;for(let d=0;d<o.length;d++){const p=o[d];n[p]=Zs(i,a,p,u[p],e,!xe(u,p))}}return r}function Zs(e,t,n,s,i,o){const r=e[n];if(r!=null){const l=xe(r,"default");if(l&&s===void 0){const a=r.default;if(r.type!==Function&&!r.skipFactory&&fe(a)){const{propsDefaults:u}=i;if(n in u)s=u[n];else{const d=Fn(i);s=u[n]=a.call(null,t),d()}}else s=a;i.ce&&i.ce._setProp(n,s)}r[0]&&(o&&!l?s=!1:r[1]&&(s===""||s===qt(n))&&(s=!0))}return s}const ra=new WeakMap;function ar(e,t,n=!1){const s=n?ra:t.propsCache,i=s.get(e);if(i)return i;const o=e.props,r={},l=[];let a=!1;if(!fe(e)){const d=p=>{a=!0;const[v,w]=ar(p,t,!0);Le(r,v),w&&l.push(...w)};!n&&t.mixins.length&&t.mixins.forEach(d),e.extends&&d(e.extends),e.mixins&&e.mixins.forEach(d)}if(!o&&!a)return $e(e)&&s.set(e,Zt),Zt;if(oe(o))for(let d=0;d<o.length;d++){const p=at(o[d]);Xi(p)&&(r[p]=Ce)}else if(o)for(const d in o){const p=at(d);if(Xi(p)){const v=o[d],w=r[p]=oe(v)||fe(v)?{type:v}:Le({},v),M=w.type;let x=!1,L=!0;if(oe(M))for(let T=0;T<M.length;++T){const y=M[T],R=fe(y)&&y.name;if(R==="Boolean"){x=!0;break}else R==="String"&&(L=!1)}else x=fe(M)&&M.name==="Boolean";w[0]=x,w[1]=L,(x||xe(w,"default"))&&l.push(p)}}const u=[r,l];return $e(e)&&s.set(e,u),u}function Xi(e){return e[0]!=="$"&&!yn(e)}const pi=e=>e==="_"||e==="_ctx"||e==="$stable",vi=e=>oe(e)?e.map(pt):[pt(e)],la=(e,t,n)=>{if(t._n)return t;const s=Qn((...i)=>vi(t(...i)),n);return s._c=!1,s},cr=(e,t,n)=>{const s=e._ctx;for(const i in e){if(pi(i))continue;const o=e[i];if(fe(o))t[i]=la(i,o,s);else if(o!=null){const r=vi(o);t[i]=()=>r}}},ur=(e,t)=>{const n=vi(t);e.slots.default=()=>n},dr=(e,t,n)=>{for(const s in t)(n||!pi(s))&&(e[s]=t[s])},aa=(e,t,n)=>{const s=e.slots=or();if(e.vnode.shapeFlag&32){const i=t._;i?(dr(s,t,n),n&&vo(s,"_",i,!0)):cr(t,s)}else t&&ur(e,t)},ca=(e,t,n)=>{const{vnode:s,slots:i}=e;let o=!0,r=Ce;if(s.shapeFlag&32){const l=t._;l?n&&l===1?o=!1:dr(i,t,n):(o=!t.$stable,cr(t,i)),r=t}else t&&(ur(e,t),r={default:1});if(o)for(const l in i)!pi(l)&&r[l]==null&&delete i[l]},qe=ha;function ua(e){return da(e)}function da(e,t){const n=hs();n.__VUE__=!0;const{insert:s,remove:i,patchProp:o,createElement:r,createText:l,createComment:a,setText:u,setElementText:d,parentNode:p,nextSibling:v,setScopeId:w=kt,insertStaticContent:M}=e,x=(f,h,S,j=null,P=null,F=null,G=void 0,Z=null,W=!!h.dynamicChildren)=>{if(f===h)return;f&&!_n(f,h)&&(j=E(f),re(f,P,F,!0),f=null),h.patchFlag===-2&&(W=!1,h.dynamicChildren=null),h.dynamicChildren&&f&&f.dynamicChildren&&f.dynamicChildren.hasOnce&&(h.dynamicChildren===Zt&&(h.dynamicChildren=[]),h.dynamicChildren.hasOnce=!0);const{type:g,ref:k,shapeFlag:$}=h;switch(g){case ys:L(f,h,S,j);break;case it:T(f,h,S,j);break;case Un:f==null&&y(h,S,j,G);break;case ne:Re(f,h,S,j,P,F,G,Z,W);break;default:$&1?Y(f,h,S,j,P,F,G,Z,W):$&6?be(f,h,S,j,P,F,G,Z,W):($&64||$&128)&&g.process(f,h,S,j,P,F,G,Z,W,ie)}k!=null&&P?Mn(k,f&&f.ref,F,h||f,!h):k==null&&f&&f.ref!=null&&Mn(f.ref,null,F,f,!0)},L=(f,h,S,j)=>{if(f==null)s(h.el=l(h.children),S,j);else{const P=h.el=f.el;h.children!==f.children&&u(P,h.children)}},T=(f,h,S,j)=>{f==null?s(h.el=a(h.children||""),S,j):h.el=f.el},y=(f,h,S,j)=>{[f.el,f.anchor]=M(f.children,h,S,j,f.el,f.anchor)},R=({el:f,anchor:h},S,j)=>{let P;for(;f&&f!==h;)P=v(f),s(f,S,j),f=P;s(h,S,j)},V=({el:f,anchor:h})=>{let S;for(;f&&f!==h;)S=v(f),i(f),f=S;i(h)},Y=(f,h,S,j,P,F,G,Z,W)=>{if(h.type==="svg"?G="svg":h.type==="math"&&(G="mathml"),f==null)U(h,S,j,P,F,G,Z,W);else{const g=f.el&&f.el._isVueCE?f.el:null;try{g&&g._beginPatch(),te(f,h,P,F,G,Z,W)}finally{g&&g._endPatch()}}},U=(f,h,S,j,P,F,G,Z)=>{let W,g;const{props:k,shapeFlag:$,transition:z,dirs:se}=f;if(W=f.el=r(f.type,F,k&&k.is,k),$&8?d(W,f.children):$&16&&O(f.children,W,null,j,P,Es(f,F),G,Z),se&&Xt(f,null,j,"created"),H(W,f,f.scopeId,G,j),k){for(const I in k)I!=="value"&&!yn(I)&&o(W,I,null,k[I],F,j);"value"in k&&o(W,"value",null,k.value,F),(g=k.onVnodeBeforeMount)&&mt(g,j,f)}se&&Xt(f,null,j,"beforeMount");const _e=fa(P,z);_e?z.beforeEnter(W):z&&!z.persisted&&(W[_a]=!0),s(W,h,S),((g=k&&k.onVnodeMounted)||_e||se)&&qe(()=>{g&&mt(g,j,f),_e&&z.enter(W),se&&Xt(f,null,j,"mounted")},P)},H=(f,h,S,j,P)=>{if(S&&w(f,S),j)for(let F=0;F<j.length;F++)w(f,j[F]);if(P){let F=P.subTree;if(h===F||mr(F.type)&&(F.ssContent===h||F.ssFallback===h)){const G=P.vnode;H(f,G,G.scopeId,G.slotScopeIds,P.parent)}}},O=(f,h,S,j,P,F,G,Z,W=0)=>{for(let g=W;g<f.length;g++){const k=f[g]=Z?At(f[g]):pt(f[g]);x(null,k,h,S,j,P,F,G,Z)}},te=(f,h,S,j,P,F,G)=>{const Z=h.el=f.el;let{patchFlag:W,dynamicChildren:g,dirs:k}=h;W|=f.patchFlag&16;const $=f.props||Ce,z=h.props||Ce;let se;if(S&&Wt(S,!1),(se=z.onVnodeBeforeUpdate)&&mt(se,S,h,f),k&&Xt(h,f,S,"beforeUpdate"),S&&Wt(S,!0),g&&(!f.dynamicChildren||f.dynamicChildren.length!==g.length)&&(W=0,G=!1,g=null),($.innerHTML&&z.innerHTML==null||$.textContent&&z.textContent==null)&&d(Z,""),g?ce(f.dynamicChildren,g,Z,S,j,Es(h,P),F):G||ue(f,h,Z,null,S,j,Es(h,P),F,!1),W>0){if(W&16)ge(Z,$,z,S,P);else if(W&2&&$.class!==z.class&&o(Z,"class",null,z.class,P),W&4&&o(Z,"style",$.style,z.style,P),W&8){const _e=h.dynamicProps;for(let I=0;I<_e.length;I++){const b=_e[I],B=$[b],le=z[b];(le!==B||b==="value")&&o(Z,b,B,le,P,S)}}W&1&&f.children!==h.children&&d(Z,h.children)}else!G&&g==null&&ge(Z,$,z,S,P);((se=z.onVnodeUpdated)||k)&&qe(()=>{se&&mt(se,S,h,f),k&&Xt(h,f,S,"updated")},j)},ce=(f,h,S,j,P,F,G)=>{for(let Z=0;Z<h.length;Z++){const W=f[Z],g=h[Z],k=W.el||Rn(W),$=k&&(W.type===ne||!_n(W,g)||W.shapeFlag&198)?p(k):S;x(W,g,$,null,j,P,F,G,!0)}},ge=(f,h,S,j,P)=>{if(h!==S){if(h!==Ce)for(const F in h)!yn(F)&&!(F in S)&&o(f,F,h[F],null,P,j);for(const F in S){if(yn(F))continue;const G=S[F],Z=h[F];G!==Z&&F!=="value"&&o(f,F,Z,G,P,j)}"value"in S&&o(f,"value",h.value,S.value,P)}},Re=(f,h,S,j,P,F,G,Z,W)=>{const g=h.el=f?f.el:l(""),k=h.anchor=f?f.anchor:l("");let{patchFlag:$,dynamicChildren:z,slotScopeIds:se}=h;se&&(Z=Z?Z.concat(se):se),f==null?(s(g,S,j),s(k,S,j),O(h.children||[],S,k,P,F,G,Z,W)):$>0&&$&64&&z&&f.dynamicChildren&&f.dynamicChildren.length===z.length?(ce(f.dynamicChildren,z,S,P,F,G,Z),(h.key!=null||P&&h===P.subTree)&&gi(f,h,!0)):ue(f,h,S,k,P,F,G,Z,W)},be=(f,h,S,j,P,F,G,Z,W)=>{h.slotScopeIds=Z,f==null?h.shapeFlag&512?P.ctx.activate(h,S,j,G,W):pe(h,S,j,P,F,G,W):Oe(f,h,W)},pe=(f,h,S,j,P,F,G)=>{const Z=f.component=ka(f,j,P);if(hi(f)&&(Z.ctx.renderer=ie),Ma(Z,!1,G),Z.asyncDep){if(P&&P.registerDep(Z,ye,G,F),!f.el){const W=Z.subTree=Ee(it);T(null,W,h,S),f.placeholder=W.el}}else ye(Z,f,h,S,P,F,G)},Oe=(f,h,S)=>{const j=h.component=f.component;if(na(f,h,S))if(j.asyncDep&&!j.asyncResolved){h.el=f.el,h.placeholder=f.placeholder,me(j,h,S);return}else j.next=h,j.update();else h.el=f.el,h.placeholder=f.placeholder,j.vnode=h},ye=(f,h,S,j,P,F,G)=>{const Z=()=>{if(f.isMounted){let{next:$,bu:z,u:se,parent:_e,vnode:I}=f;{const De=fr(f);if(De){$&&($.el=I.el,me(f,$,G)),De.asyncDep.then(()=>{const je=()=>{f.job.flags&8||(P&&P.pendingBranch?qe(je,P):g())};je.flags=48,qe(je,P)});return}}let b=$,B;Wt(f,!1),$?($.el=I.el,me(f,$,G)):$=I,z&&Xn(z),(B=$.props&&$.props.onVnodeBeforeUpdate)&&mt(B,_e,$,I),Wt(f,!0);const le=ji(f),Ae=f.subTree;f.subTree=le,x(Ae,le,p(Ae.el||Rn(Ae)),E(Ae),f,P,F),$.el=le.el,b===null&&sa(f,le.el),se&&qe(se,P),(B=$.props&&$.props.onVnodeUpdated)&&qe(()=>mt(B,_e,$,I),P)}else{let $;const{el:z,props:se}=h,{bm:_e,m:I,parent:b,root:B,type:le}=f,Ae=ln(h);Wt(f,!1),_e&&Xn(_e),!Ae&&($=se&&se.onVnodeBeforeMount)&&mt($,b,h),Wt(f,!0);{B.ce&&B.ce._hasShadowRoot()&&B.ce._injectChildStyle(le,f.parent?f.parent.type:void 0);const De=f.subTree=ji(f);x(null,De,S,j,f,P,F),h.el=De.el}if(I&&qe(I,P),!Ae&&($=se&&se.onVnodeMounted)){const De=h;qe(()=>mt($,b,De),P)}(h.shapeFlag&256||b&&ln(b.vnode)&&b.vnode.shapeFlag&256)&&f.a&&qe(f.a,P),f.isMounted=!0,h=S=j=null}};f.scope.on();const W=f.effect=new xo(Z);f.scope.off();const g=f.update=W.run.bind(W),k=f.job=W.runIfDirty.bind(W);k.i=f,k.id=f.uid,W.scheduler=()=>_i(k),Wt(f,!0),g()},me=(f,h,S)=>{h.component=f;const j=f.vnode.props;f.vnode=h,f.next=null,oa(f,h.props,j,S),ca(f,h.children,S),Mt(),Do(f),$t()},ue=(f,h,S,j,P,F,G,Z,W=!1)=>{const g=f&&f.children,k=f?f.shapeFlag:0,$=h.children,{patchFlag:z,shapeFlag:se}=h;if(z>0){if(z&128){q(g,$,S,j,P,F,G,Z,W);return}else if(z&256){ae(g,$,S,j,P,F,G,Z,W);return}}se&8?(k&16&&C(g,P,F),$!==g&&d(S,$)):k&16?se&16?q(g,$,S,j,P,F,G,Z,W):C(g,P,F,!0):(k&8&&d(S,""),se&16&&O($,S,j,P,F,G,Z,W))},ae=(f,h,S,j,P,F,G,Z,W)=>{f=f||Zt,h=h||Zt;const g=f.length,k=h.length,$=Math.min(g,k);let z;for(z=0;z<$;z++){const se=h[z]=W?At(h[z]):pt(h[z]);x(f[z],se,S,null,P,F,G,Z,W)}g>k?C(f,P,F,!0,!1,$):O(h,S,j,P,F,G,Z,W,$)},q=(f,h,S,j,P,F,G,Z,W)=>{let g=0;const k=h.length;let $=f.length-1,z=k-1;for(;g<=$&&g<=z;){const se=f[g],_e=h[g]=W?At(h[g]):pt(h[g]);if(_n(se,_e))x(se,_e,S,null,P,F,G,Z,W);else break;g++}for(;g<=$&&g<=z;){const se=f[$],_e=h[z]=W?At(h[z]):pt(h[z]);if(_n(se,_e))x(se,_e,S,null,P,F,G,Z,W);else break;$--,z--}if(g>$){if(g<=z){const se=z+1,_e=se<k?h[se].el:j;for(;g<=z;)x(null,h[g]=W?At(h[g]):pt(h[g]),S,_e,P,F,G,Z,W),g++}}else if(g>z)for(;g<=$;)re(f[g],P,F,!0),g++;else{const se=g,_e=g,I=new Map;for(g=_e;g<=z;g++){const Ue=h[g]=W?At(h[g]):pt(h[g]);Ue.key!=null&&I.set(Ue.key,g)}let b,B=0;const le=z-_e+1;let Ae=!1,De=0;const je=new Array(le);for(g=0;g<le;g++)je[g]=0;for(g=se;g<=$;g++){const Ue=f[g];if(B>=le){re(Ue,P,F,!0);continue}let et;if(Ue.key!=null)et=I.get(Ue.key);else for(b=_e;b<=z;b++)if(je[b-_e]===0&&_n(Ue,h[b])){et=b;break}et===void 0?re(Ue,P,F,!0):(je[et-_e]=g+1,et>=De?De=et:Ae=!0,x(Ue,h[et],S,null,P,F,G,Z,W),B++)}const Bn=Ae?ma(je):Zt;for(b=Bn.length-1,g=le-1;g>=0;g--){const Ue=_e+g,et=h[Ue],Mi=h[Ue+1],$i=Ue+1<k?Mi.el||Rn(Mi):j;je[g]===0?x(null,et,S,$i,P,F,G,Z,W):Ae&&(b<0||g!==Bn[b]?K(et,S,$i,2):b--)}}},K=(f,h,S,j,P=null)=>{const{el:F,type:G,transition:Z,children:W,shapeFlag:g}=f;if(g&6){K(f.component.subTree,h,S,j);return}if(g&128){f.suspense.move(h,S,j);return}if(g&64){G.move(f,h,S,ie);return}if(G===ne){s(F,h,S);for(let $=0;$<W.length;$++)K(W[$],h,S,j);s(f.anchor,h,S);return}if(G===Un){R(f,h,S);return}if(j!==2&&g&1&&Z)if(j===0)Z.persisted&&!F[Vs]?s(F,h,S):(Z.beforeEnter(F),s(F,h,S),qe(()=>Z.enter(F),P));else{const{leave:$,delayLeave:z,afterLeave:se}=Z,_e=()=>{f.ctx.isUnmounted?i(F):s(F,h,S)},I=()=>{const b=F._isLeaving||!!F[Vs];F._isLeaving&&F[Vs](!0),Z.persisted&&!b?_e():$(F,()=>{_e(),se&&se()})};z?z(F,_e,I):I()}else s(F,h,S)},re=(f,h,S,j=!1,P=!1)=>{const{type:F,props:G,ref:Z,children:W,dynamicChildren:g,shapeFlag:k,patchFlag:$,dirs:z,cacheIndex:se,memo:_e}=f;if(($===-2||g&&g.hasOnce)&&(P=!1),Z!=null&&(Mt(),Mn(Z,null,S,f,!0),$t()),se!=null&&(!f.ctx||f.ctx===h)&&(h.renderCache[se]=void 0),k&256&&h.ctx.deactivate(f))return;const I=k&1&&z,b=!ln(f);let B;if(b&&(B=G&&G.onVnodeBeforeUnmount)&&mt(B,h,f),k&6)A(f.component,S,j);else{if(k&128){f.suspense.unmount(S,j);return}I&&Xt(f,null,h,"beforeUnmount"),k&64?f.type.remove(f,h,S,ie,j):g&&!g.hasOnce&&(F!==ne||$>0&&$&64)?C(g,h,S,!1,!0):(F===ne&&$&384||!P&&k&16)&&C(W,h,S),j&&he(f)}const le=_e!=null&&se==null;(b&&(B=G&&G.onVnodeUnmounted)||I||le)&&qe(()=>{B&&mt(B,h,f),I&&Xt(f,null,h,"unmounted"),le&&(f.el=null)},S)},he=f=>{const{type:h,el:S,anchor:j,transition:P}=f,F=h===ne;if(F&&!P){Me(S,j);return}if(h===Un){V(f),P&&!P.persisted&&P.afterLeave&&P.afterLeave();return}const G=F?Ws(f):f,Z=()=>{F?p(S)&&Me(S,j):i(S),P&&!P.persisted&&P.afterLeave&&P.afterLeave()};if(G&&G.shapeFlag&1&&P&&!P.persisted){const{leave:W,delayLeave:g}=P,k=G.el,$=()=>W(k,Z);g?g(k,Z,$):$()}else Z()},Me=(f,h)=>{let S;for(;f!==h;)S=v(f),i(f),f=S;i(h)},A=(f,h,S)=>{const{bum:j,scope:P,job:F,subTree:G,um:Z,m:W,a:g}=f;Wi(W),Wi(g),j&&Xn(j),P.stop(),F?(F.flags|=8,re(G,f,h,S)):G&&(G.transition=f.vnode.transition,re(G,f,h,S)),Z&&qe(Z,h);const k=()=>{f.isUnmounted=!0};k.flags=16,qe(k,h)},C=(f,h,S,j=!1,P=!1,F=0)=>{for(let G=F;G<f.length;G++)re(f[G],h,S,j,P)},E=f=>{if(f.shapeFlag&6)return E(f.component.subTree);if(f.shapeFlag&128)return f.suspense.next();const h=v(f.anchor||f.el),S=h&&h[Wo];return S?v(S):h},Q=(f,h,S)=>{const j=f&&h._vnode?void 0:f&&f.component?f.component.uid:xa();kl(()=>{f==null?h._vnode&&re(h._vnode,null,null,!0):x(h._vnode||null,f,h,null,null,null,S),h._vnode=f},j)},ie={p:x,um:re,m:K,r:he,mt:pe,mc:O,pc:ue,pbc:ce,n:E,o:e};return{render:Q,hydrate:void 0,createApp:Zl(Q)}}function Es({type:e,props:t},n){return n==="svg"&&e==="foreignObject"||n==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:n}function Wt({effect:e,job:t},n){n?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function fa(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function gi(e,t,n=!1){const s=e.children,i=t.children;if(oe(s)&&oe(i))for(let o=0;o<s.length;o++){const r=s[o];let l=i[o];l.shapeFlag&1&&!l.dynamicChildren&&((l.patchFlag<=0||l.patchFlag===32)&&(l=i[o]=At(i[o]),l.el=r.el),!n&&l.patchFlag!==-2&&gi(r,l)),l.type===ys&&(l.patchFlag===-1&&(l=i[o]=At(l)),l.el=r.el),l.type===it&&!l.el&&(l.el=r.el)}}function ma(e){const t=e.slice(),n=[0];let s,i,o,r,l;const a=e.length;for(s=0;s<a;s++){const u=e[s];if(u!==0){if(i=n[n.length-1],e[i]<u){t[s]=i,n.push(s);continue}for(o=0,r=n.length-1;o<r;)l=o+r>>1,e[n[l]]<u?o=l+1:r=l;u<e[n[o]]&&(o>0&&(t[s]=n[o-1]),n[o]=s)}}for(o=n.length,r=n[o-1];o-- >0;)n[o]=r,r=t[r];return n}function fr(e){const t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:fr(t)}function Wi(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}function Rn(e){if(e.placeholder)return e.placeholder;const t=e.component;if(t)return Rn(t.subTree);const n=e.suspense;return n&&n.activeBranch?Rn(n.activeBranch):null}const mr=e=>e.__isSuspense,_a=Symbol("_deferredEnter");function ha(e,t){t&&t.pendingBranch?oe(e)?t.effects.push(...e):t.effects.push(e):xl(e)}const ne=Symbol.for("v-fgt"),ys=Symbol.for("v-txt"),it=Symbol.for("v-cmt"),Un=Symbol.for("v-stc"),Et=[];let ze=null;function m(e=!1){Et.push(ze=e?null:[])}function bi(){Et.pop(),ze=Et[Et.length-1]||null}let Vn=1;function ns(e,t=!1){Vn+=e,e<0&&ze&&t&&(ze.hasOnce=!0)}function _r(e){return e.dynamicChildren=Vn>0?ze||Zt:null,bi(),Vn>0&&ze&&ze.push(e),e}function _(e,t,n,s,i,o){return _r(c(e,t,n,s,i,o,!0))}function Je(e,t,n,s,i){return _r(Ee(e,t,n,s,i,!0))}function un(e){return e?e.__v_isVNode===!0:!1}function _n(e,t){return e.type===t.type&&e.key===t.key}const hr=({key:e})=>e??null,Yn=({ref:e,ref_key:t,ref_for:n})=>(typeof e=="number"&&(e=""+e),e!=null?Ie(e)||Be(e)||fe(e)?{i:We,r:e,k:t,f:!!n}:e:null);function c(e,t=null,n=null,s=0,i=null,o=e===ne?0:1,r=!1,l=!1){const a={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&hr(t),ref:t&&Yn(t),scopeId:jo,slotScopeIds:null,children:n,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:o,patchFlag:s,dynamicProps:i,dynamicChildren:null,appContext:null,ctx:We};return l?(ss(a,n),o&128&&e.normalize(a)):n&&(a.shapeFlag|=Ie(n)?8:16),Vn>0&&!r&&ze&&(a.patchFlag>0||o&6)&&a.patchFlag!==32&&ze.push(a),a}const Ee=pa;function pa(e,t=null,n=null,s=0,i=null,o=!1){if((!e||e===Hl)&&(e=it),un(e)){const l=dn(e,t,!0);return n&&ss(l,n),Vn>0&&!o&&ze&&(l.shapeFlag&6?ze[ze.indexOf(e)]=l:ze.push(l)),l.patchFlag=-2,l}if(Sa(e)&&(e=e.__vccOpts),t){t=va(t);let{class:l,style:a}=t;l&&!Ie(l)&&(t.class=Qe(l)),$e(a)&&(mi(a)&&!oe(a)&&(a=Le({},a)),t.style=yt(a))}const r=Ie(e)?1:mr(e)?128:gs(e)?64:$e(e)?4:fe(e)?2:0;return c(e,t,n,s,i,r,o,!0)}function va(e){return e?mi(e)?Le({},e):rr(e)?Le({},e[br]||e):e:null}function dn(e,t,n=!1,s=!1){const{props:i,ref:o,patchFlag:r,children:l,transition:a}=e,u=t?ba(i||{},t):i,d={__v_isVNode:!0,__v_skip:!0,type:e.type,props:u,key:u&&hr(u),ref:t&&t.ref?n&&o?oe(o)?o.concat(Yn(t)):[o,Yn(t)]:Yn(t):o,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:l,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==ne?r===-1?16:r|16:r,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:a,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&dn(e.ssContent),ssFallback:e.ssFallback&&dn(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce,cacheIndex:e.cacheIndex};return a&&s&&wn(d,a.clone(d)),d}function ve(e=" ",t=0){return Ee(ys,null,e,t)}function ga(e,t){const n=Ee(Un,null,e);return n.staticCount=t,n}function X(e="",t=!1){return t?(m(),Je(it,null,e)):Ee(it,null,e)}function pt(e){return e==null||typeof e=="boolean"?Ee(it):oe(e)?Ee(ne,null,e.slice()):un(e)?At(e):Ee(ys,null,String(e))}function At(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:dn(e)}function ss(e,t){let n=0;const{shapeFlag:s}=e;if(t==null)t=null;else if(oe(t))n=16;else if(typeof t=="object")if(s&65){const i=t.default;i&&(i._c&&(i._d=!1),ss(e,i()),i._c&&(i._d=!0));return}else{n=32;const i=t._;!i&&!rr(t)?t._ctx=We:i===3&&We&&(We.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else if(fe(t)){if(s&65){ss(e,{default:t});return}t={default:t,_ctx:We},n=32}else t=String(t),s&64?(n=16,t=[ve(t)]):n=8;e.children=t,e.shapeFlag|=n}function ba(...e){const t={};for(let n=0;n<e.length;n++){const s=e[n];for(const i in s)if(i==="class")t.class!==s.class&&(t.class=Qe([t.class,s.class]));else if(i==="style")t.style=yt([t.style,s.style]);else if(fs(i)){const o=t[i],r=s[i];r&&o!==r&&!(oe(o)&&o.includes(r))?t[i]=o?[].concat(o,r):r:r==null&&o==null&&!ms(i)&&(t[i]=r)}else i!==""&&(t[i]=s[i])}return t}function mt(e,t,n,s=null){dt(e,t,7,[n,s])}const ya=er();let pr=0;function xa(){return pr}function ka(e,t,n){const s=e.type,i=(t?t.appContext:e.appContext)||ya,o={uid:pr++,vnode:e,type:s,parent:t,appContext:i,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new Ur(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(i.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:ar(s,i),emitsOptions:tr(s,i),emit:null,emitted:null,propsDefaults:Ce,inheritAttrs:s.inheritAttrs,ctx:Ce,data:Ce,props:Ce,attrs:Ce,slots:Ce,refs:Ce,setupState:Ce,setupContext:null,suspense:n,suspenseId:n?n.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return o.ctx={_:o},o.root=t?t.root:o,o.emit=zl.bind(null,o),e.ce&&e.ce(o),o}let Ze=null;const wa=()=>Ze||We;let is,Nn;{const e=hs(),t=(n,s)=>{let i;return(i=e[n])||(i=e[n]=[]),i.push(s),o=>{i.length>1?i.forEach(r=>r(o)):i[0](o)}};is=t("__VUE_INSTANCE_SETTERS__",n=>Ze=n),Nn=t("__VUE_SSR_SETTERS__",n=>En=n)}const Fn=e=>{const t=Ze;return is(e),e.scope.on(),()=>{e.scope.off(),is(t)}},Ui=()=>{Ze&&Ze.scope.off(),is(null)};function vr(e){return e.vnode.shapeFlag&4}let En=!1;function Ma(e,t=!1,n=!1){t&&Nn(t);const{props:s,children:i}=e.vnode,o=vr(e);ia(e,s,o,t),aa(e,i,n||t);const r=o?$a(e,t):void 0;return t&&Nn(!1),r}function $a(e,t){const n=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,jl);const{setup:s}=n;if(s){Mt();const i=e.setupContext=s.length>1?Ca(e):null,o=Fn(e),r=Pn(s,e,0,[e.props,i]),l=mo(r);if($t(),o(),(l||e.sp)&&!ln(e)&&Yo(e),l){if(r.then(Ui,Ui),t)return r.then(a=>{Nn(!0);try{Yi(e,a,t)}finally{Nn(!1)}}).catch(a=>{vs(a,e,0,void 0,!0),e.ssrRender=(u,d)=>d("<!---->")});e.asyncDep=r}else Yi(e,r)}else gr(e)}function Yi(e,t,n){fe(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:$e(t)&&(e.setupState=Fo(t)),gr(e)}function gr(e,t,n){const s=e.type;e.render||(e.render=s.render||kt);{const i=Fn(e);Mt();try{ql(e)}finally{$t(),i()}}}const br=Symbol(),Ra={get(e,t){return Xe(e,"get",""),t===br?e:e[t]}};function Ca(e){const t=n=>{e.exposed=n||{}};return{attrs:new Proxy(e.attrs,Ra),slots:e.slots,emit:e.emit,expose:t}}function xs(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(Fo(fl(e.exposed)),{get(t,n){if(n in t)return t[n];if(n in $n)return $n[n](e)},has(t,n){return n in t||n in $n}})):e.proxy}function Sa(e){return fe(e)&&"__vccOpts"in e}const ee=(e,t)=>pl(e,t,En);function Ve(e,t,n){try{ns(-1);const s=arguments.length;return s===2?$e(t)&&!oe(t)?un(t)?Ee(e,null,[t]):Ee(e,t):Ee(e,null,t):(s>3?n=Array.prototype.slice.call(arguments,2):s===3&&un(n)&&(n=[n]),Ee(e,t,n))}finally{ns(1)}}const Ta="3.5.45";let Js;const Gi=typeof window<"u"&&window.trustedTypes;if(Gi)try{Js=Gi.createPolicy("vue",{createHTML:e=>e})}catch{}const yr=Js?e=>Js.createHTML(e):e=>e,Aa="http://www.w3.org/2000/svg",Va="http://www.w3.org/1998/Math/MathML",Tt=typeof document<"u"?document:null,Zi=Tt&&Tt.createElement("template"),Na={insert:(e,t,n)=>{t.insertBefore(e,n||null)},remove:e=>{const t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,n,s)=>{const i=t==="svg"?Tt.createElementNS(Aa,e):t==="mathml"?Tt.createElementNS(Va,e):n?Tt.createElement(e,{is:n}):Tt.createElement(e);return e==="select"&&s&&s.multiple!=null&&i.setAttribute("multiple",s.multiple),i},createText:e=>Tt.createTextNode(e),createComment:e=>Tt.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>Tt.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,n,s,i,o){const r=n?n.previousSibling:t.lastChild;if(i&&(i===o||i.nextSibling))for(;t.insertBefore(i.cloneNode(!0),n),!(i===o||!(i=i.nextSibling)););else{Zi.innerHTML=yr(s==="svg"?`<svg>${e}</svg>`:s==="mathml"?`<math>${e}</math>`:e);const l=Zi.content;if(s==="svg"||s==="mathml"){const a=l.firstChild;for(;a.firstChild;)l.appendChild(a.firstChild);l.removeChild(a)}t.insertBefore(l,n)}return[r?r.nextSibling:t.firstChild,n?n.previousSibling:t.lastChild]}},Ea=Symbol("_vtc");function Ia(e,t,n){const s=e[Ea];s&&(t=(t?[t,...s]:[...s]).join(" ")),t==null?e.removeAttribute("class"):n?e.setAttribute("class",t):e.className=t}const os=Symbol("_vod"),xr=Symbol("_vsh"),rt={name:"show",beforeMount(e,{value:t},{transition:n}){e[os]=e.style.display==="none"?"":e.style.display,n&&t?n.beforeEnter(e):hn(e,t)},mounted(e,{value:t},{transition:n}){n&&t&&n.enter(e)},updated(e,{value:t,oldValue:n},{transition:s}){!t!=!n&&(s?t?(s.beforeEnter(e),hn(e,!0),s.enter(e)):s.leave(e,()=>{hn(e,!1)}):hn(e,t))},beforeUnmount(e,{value:t}){hn(e,t)}};function hn(e,t){e.style.display=t?e[os]:"none",e[xr]=!t}const Oa=Symbol(""),Pa=/(?:^|;)\s*display\s*:/;function Fa(e,t,n){const s=e.style,i=Ie(n);let o=!1;if(n&&!i){if(t)if(Ie(t))for(const r of t.split(";")){const l=r.slice(0,r.indexOf(":")).trim();n[l]==null&&gn(s,l,"")}else for(const r in t)n[r]==null&&gn(s,r,"");for(const r in n){r==="display"&&(o=!0);const l=n[r];l!=null?La(e,r,!Ie(t)&&t?t[r]:void 0,l)||gn(s,r,l):gn(s,r,"")}}else if(i){if(t!==n){const r=s[Oa];r&&(n+=";"+r),s.cssText=n,o=Pa.test(n)}}else t&&e.removeAttribute("style");os in e&&((!i||t!==n)&&(e[os]=o?s.display:""),e[xr]&&(s.display="none"))}const jn=/\s*!important$/;function gn(e,t,n){if(oe(n))n.forEach(s=>gn(e,t,s));else if(n==null&&(n=""),t.startsWith("--"))jn.test(n)?e.setProperty(t,n.replace(jn,""),"important"):e.setProperty(t,n);else{const s=Ba(e,t);jn.test(n)?e.setProperty(qt(s),n.replace(jn,""),"important"):e[s]=n}}const Ji=["Webkit","Moz","ms"],Is={};function Ba(e,t){const n=Is[t];if(n)return n;let s=at(t);if(s!=="filter"&&s in e)return Is[t]=s;s=po(s);for(let i=0;i<Ji.length;i++){const o=Ji[i]+s;if(o in e)return Is[t]=o}return t}function La(e,t,n,s){return e.tagName==="TEXTAREA"&&(t==="width"||t==="height")&&Ie(s)&&n===s}const zi="http://www.w3.org/1999/xlink";function Qi(e,t,n,s,i,o=jr(t)){s&&t.startsWith("xlink:")?n==null?e.removeAttributeNS(zi,t.slice(6,t.length)):e.setAttributeNS(zi,t,n):n==null||o&&!go(n)?e.removeAttribute(t):e.setAttribute(t,o?"":ut(n)?String(n):n)}function eo(e,t,n,s,i){if(t==="innerHTML"||t==="textContent"){n!=null&&(e[t]=t==="innerHTML"?yr(n):n);return}const o=e.tagName;if(t==="value"&&o!=="PROGRESS"&&!o.includes("-")){const l=o==="OPTION"?e.getAttribute("value")||"":e.value,a=n==null?e.type==="checkbox"?"on":"":String(n);(l!==a||!("_value"in e))&&(e.value=a),n==null&&e.removeAttribute(t),e._value=n;return}let r=!1;if(n===""||n==null){const l=typeof e[t];l==="boolean"?n=go(n):n==null&&l==="string"?(n="",r=!0):l==="number"&&(n=0,r=!0)}try{e[t]=n}catch{}r&&e.removeAttribute(i||t)}function Gt(e,t,n,s){e.addEventListener(t,n,s)}function Da(e,t,n,s){e.removeEventListener(t,n,s)}const to=Symbol("_vei");function Ka(e,t,n,s,i=null){const o=e[to]||(e[to]={}),r=o[t];if(s&&r)r.value=s;else{const[l,a]=qa(t);if(s){const u=o[t]=Ua(s,i);Gt(e,l,u,a)}else r&&(Da(e,l,r,a),o[t]=void 0)}}const Ha=/(Once|Passive|Capture)$/,ja=/^on:?(?:Once|Passive|Capture)$/;function qa(e){let t,n;for(;(n=e.match(Ha))&&!ja.test(e);)t||(t={}),e=e.slice(0,e.length-n[1].length),t[n[1].toLowerCase()]=!0;return[e[2]===":"?e.slice(3):qt(e.slice(2)),t]}let Os=0;const Xa=Promise.resolve(),Wa=()=>Os||(Xa.then(()=>Os=0),Os=Date.now());function Ua(e,t){const n=s=>{if(!s._vts)s._vts=Date.now();else if(s._vts<=n.attached)return;const i=n.value;if(oe(i)){const o=s.stopImmediatePropagation;s.stopImmediatePropagation=()=>{o.call(s),s._stopped=!0};const r=i.slice(),l=[s];for(let a=0;a<r.length&&!s._stopped;a++){const u=r[a];u&&dt(u,t,5,l)}}else dt(i,t,5,[s])};return n.value=e,n.attached=Wa(),n}const no=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,Ya=(e,t,n,s,i,o)=>{const r=i==="svg";t==="class"?Ia(e,s,r):t==="style"?Fa(e,n,s):fs(t)?ms(t)||Ka(e,t,n,s,o):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):Ga(e,t,s,r))?(eo(e,t,s),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&Qi(e,t,s,r,o,t!=="value")):e._isVueCE&&(Za(e,t)||e._def.__asyncLoader&&(/[A-Z]/.test(t)||!Ie(s)))?eo(e,at(t),s,o,t):(t==="true-value"?e._trueValue=s:t==="false-value"&&(e._falseValue=s),Qi(e,t,s,r))};function Ga(e,t,n,s){if(s)return!!(t==="innerHTML"||t==="textContent"||t in e&&no(t)&&fe(n));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="sandbox"&&e.tagName==="IFRAME"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){const i=e.tagName;if(i==="IMG"||i==="VIDEO"||i==="CANVAS"||i==="SOURCE")return!1}return no(t)&&Ie(n)?!1:t in e}function Za(e,t){const n=e._def.props;if(!n)return!1;const s=at(t);return Array.isArray(n)?n.some(i=>at(i)===s):Object.keys(n).some(i=>at(i)===s)}const rs=e=>{const t=e.props["onUpdate:modelValue"]||!1;return oe(t)?n=>Xn(t,n):t};function Ja(e){e.target.composing=!0}function so(e){const t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}const Jt=Symbol("_assign"),qn=Symbol("_initialValue");function Ps(e,t,n){return t&&(e=e.trim()),n&&(e=On(e)),e}const gt={created(e,{modifiers:{lazy:t,trim:n,number:s}},i){e.parentNode&&(e.type==="text"?e[qn]=e.defaultValue.replace(/[\r\n]/g,""):e.type==="textarea"&&(e[qn]=e.defaultValue.replace(/\r\n?/g,`
`))),e[Jt]=rs(i);const o=s||i.props&&i.props.type==="number";Gt(e,t?"change":"input",r=>{r.target.composing||e[Jt](Ps(e.value,n,o))}),(n||o)&&Gt(e,"change",()=>{e.value=Ps(e.value,n,o)}),t||(Gt(e,"compositionstart",Ja),Gt(e,"compositionend",so),Gt(e,"change",so))},mounted(e,{value:t,modifiers:{trim:n,number:s}}){const i=t??"",o=e[qn];delete e[qn],o!==void 0&&(e.type==="text"||e.type==="textarea")&&e.value!==o?e[Jt](Ps(e.value,n,s)):e.value=i},beforeUpdate(e,{value:t,oldValue:n,modifiers:{lazy:s,trim:i,number:o}},r){if(e[Jt]=rs(r),e.composing)return;const l=(o||e.type==="number")&&!/^0\d/.test(e.value)?On(e.value):e.value,a=t??"";if(l===a)return;const u=e.getRootNode();(u instanceof Document||u instanceof ShadowRoot)&&u.activeElement===e&&e.type!=="range"&&(s&&t===n||i&&e.value.trim()===a)||(e.value=a)}},yi={deep:!0,created(e,{value:t,modifiers:{number:n}},s){e._modelValue=t,Gt(e,"change",()=>{const i=Array.prototype.filter.call(e.options,a=>a.selected).map(a=>n?On(ls(a)):ls(a)),o=e.multiple,r=o?en(e._modelValue)?new Set(i):i:i[0],l=e._pendingValue=[o,o?oe(r)?i.slice():i:r];try{e[Jt](r)}finally{Fe(()=>{e._pendingValue===l&&(e._pendingValue=void 0)})}}),e[Jt]=rs(s)},mounted(e,{value:t,modifiers:{number:n}}){io(e,t,n)},beforeUpdate(e,{value:t},n){e._modelValue=t,e[Jt]=rs(n)},updated(e,{value:t,modifiers:{number:n}}){const s=e._pendingValue;e._pendingValue=void 0,(!s||s[0]!==e.multiple||!za(t,s[1],s[0]))&&io(e,t,n)}};function za(e,t,n){if(!n||oe(e))return Ht(e,t);if(en(e)){if(e.size!==t.length)return!1;for(const s of t)if(!e.has(s))return!1;return!0}return!1}function io(e,t,n=!1){const s=e.multiple,i=oe(t);if(!(s&&!i&&!en(t))){for(let o=0,r=e.options.length;o<r;o++){const l=e.options[o],a=ls(l);if(s)if(i){const u=typeof a;u==="string"||u==="number"?l.selected=t.some(d=>String(d)===String(a)):l.selected=Wr(t,a)>-1}else l.selected=t.has(a)||n&&typeof a=="string"&&t.has(On(a));else if(Ht(ls(l),t)){e.selectedIndex!==o&&(e.selectedIndex=o);return}}!s&&e.selectedIndex!==-1&&(e.selectedIndex=-1)}}function ls(e){return"_value"in e?e._value:e.value}const Qa=["ctrl","shift","alt","meta"],ec={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>Qa.some(n=>e[`${n}Key`]&&!t.includes(n))},lt=(e,t)=>{if(!e)return e;const n=e._withMods||(e._withMods={}),s=t.join(".");return n[s]||(n[s]=((i,...o)=>{for(let r=0;r<t.length;r++){const l=ec[t[r]];if(l&&l(i,t))return}return e(i,...o)}))},tc={esc:"escape",space:" ",up:"arrow-up",left:"arrow-left",right:"arrow-right",down:"arrow-down",delete:"backspace"},nc=(e,t)=>{const n=e._withKeys||(e._withKeys={}),s=t.join(".");return n[s]||(n[s]=(i=>{if(!("key"in i))return;const o=qt(i.key);if(t.some(r=>r===o||tc[r]===o))return e(i)}))},sc=Le({patchProp:Ya},Na);let oo;function ic(){return oo||(oo=ua(sc))}const oc=((...e)=>{const t=ic().createApp(...e),{mount:n}=t;return t.mount=s=>{const i=lc(s);if(!i)return;const o=t._component;!fe(o)&&!o.render&&!o.template&&(o.template=i.innerHTML),i.nodeType===1&&(i.textContent="");const r=n(i,!1,rc(i));return i instanceof Element&&(i.removeAttribute("v-cloak"),i.setAttribute("data-v-app","")),r},t});function rc(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function lc(e){return Ie(e)?document.querySelector(e):e}const kr={source:{port:{inX:.36,outX:.65,beamY:.255,outY:.255},bounds:[420,480,43,34,366,444],alignBeam:!0},foil:{port:{inX:.31,outX:.72,beamY:.48,outY:.48},bounds:[442,480,28,18,409,463],alignBeam:!0},silicon:{port:{inX:.085,outX:.945,beamY:.42,outY:.325},bounds:[496,430,22,55,469,388],alignBeam:!0},"beta-probe":{port:{inX:.06,outX:.97,beamY:.45,outY:.35},bounds:[510,450,16,63,495,415],alignBeam:!0},mca:{port:{inX:.025,outX:.95,beamY:.6,outY:.52},bounds:[560,416,7,56,533,361]},counter:{port:{inX:.05,outX:.94,beamY:.53,outY:.53},bounds:[426,480,12,47,403,428]},"counter-dual":{port:{inX:12/426,outX:399/426,beamY:.53,outY:.53},bounds:[426,480,11,46,399,426]}};function wr(e){return typeof e=="string"&&Object.hasOwn(kr,e)}function Mr(e){return{...kr[e],illustration:e}}const ac=["data-node","data-illustration","data-asset","data-in-x","data-out-x","data-beam-y","data-out-y","data-bounds","data-align-beam","src"],cc=["data-node"],Fs=new WeakMap;function uc(e,t){let n=Fs.get(e);if(!n){let s=0;const i=()=>{s||(s=requestAnimationFrame(()=>{s=0,dc(e)}))},o=new ResizeObserver(i);o.observe(e),n={observer:o,schedule:i,cancel:()=>cancelAnimationFrame(s),users:0},Fs.set(e,n)}return n.users++,n.observer.observe(t),n.schedule(),{schedule:n.schedule,release:()=>{n.observer.unobserve(t),--n.users===0&&(n.observer.disconnect(),n.cancel(),Fs.delete(e))}}}function dc(e){const n=Array.from(e.querySelectorAll(".rig-cell img")).map(a=>{const u=a.parentElement,[d,p,v,w,M,x]=a.dataset.bounds.split(",").map(Number),L=u.clientWidth,T=u.clientHeight,y=a.dataset.alignBeam==="true",R=Math.min(L*.9/(M-v),T*.82/(x-w));return{image:a,cellWidth:L,cellHeight:T,width:d,height:p,left:v,top:w,right:M,foot:x,scale:R,physical:y,beam:x-p*Number(a.dataset.beamY)}}),s=n.filter(a=>a.physical),i=s.length?Math.min(...s.map(a=>a.beam*a.scale)):0,o=Array.from(e.querySelectorAll(".rig-symbol")).map(a=>({symbol:a,height:a.parentElement.clientHeight}));for(const a of n){const u=a.physical?i/a.beam:a.scale,d=a.cellHeight*.9-a.foot*u;Object.assign(a.image.style,{width:`${a.width*u}px`,height:`${a.height*u}px`,left:`${(a.cellWidth-(a.right+a.left)*u)/2}px`,top:`${d}px`})}for(const{symbol:a,height:u}of o)a.style.top=`${s.length?u*.9-i:u*.5}px`;const r=e.querySelector("canvas.wiring");r&&r.dispatchEvent(new Event("rig-layout"));const l=e.querySelector("canvas.rig-lines");l&&l.dispatchEvent(new Event("rig-layout"))}const $r=He({__name:"ApparatusFigure",props:{parts:{},edges:{},labels:{}},setup(e){const t=e,n=ee(()=>t.parts.map(l=>({part:l,image:wr(l.illustration)?Mr(l.illustration):void 0}))),s=J(),i=J();let o;function r(){o?.schedule()}return It(()=>{const l=s.value.closest(".apparatus")??s.value;o=uc(l,s.value),i.value&&t.edges&&Bs(i.value,t.edges)}),ft(()=>o?.release()),Pe(n,r,{flush:"post"}),Pe(()=>t.edges,l=>{i.value&&l&&Bs(i.value,l)},{flush:"post"}),(l,a)=>(m(),_("div",{ref_key:"figure",ref:s,class:"rig-figure","aria-hidden":"true",onLoadCapture:r},[e.edges?.length?(m(),_("canvas",{key:0,ref_key:"wiring",ref:i,class:"rig-lines"},null,512)):X("",!0),(m(!0),_(ne,null,de(n.value,({part:u,image:d})=>(m(),_("div",{key:u.id,class:"rig-cell"},[d?(m(),_("img",{key:0,"data-node":u.id,"data-illustration":d.illustration,"data-asset":d.illustration,"data-in-x":d.port.inX,"data-out-x":d.port.outX,"data-beam-y":d.port.beamY,"data-out-y":d.port.outY,"data-bounds":d.bounds.join(","),"data-align-beam":d.alignBeam,src:"/rig-"+d.illustration+".webp",alt:"",draggable:"false"},null,8,ac)):(m(),_("div",{key:1,class:"rig-symbol","data-node":u.id},N(e.labels?.get(u.id)??u.label),9,cc))]))),128))],544))}}),fc=`# 活化与半衰期

## 实验简介与目的

用稳定中子源照射银箔时，银核俘获中子产生短寿命放射性核素：在照射工位内，放射性核的生成与自身衰变同时进行，活度随照射时间趋向饱和；离开照射工位后生成停止，样品仅按指数规律衰变。富集 ¹⁰⁹Ag 箔在理想化条件下表现为单组分衰变，而天然银箔同时含 ¹⁰⁹Ag 与 ¹⁰⁷Ag 两种稳定同位素，活化后形成快、慢两种短寿命放射性组分叠加的复合衰变曲线。

本实验独立测量空架环境本底，再分别对照射后的富集 ¹⁰⁹Ag 箔与天然银箔在等长时间窗内连续计数，以照射结束时刻为时间原点分析分窗净计数率随时间的变化，测定单组分与双组分半衰期，并通过对比不同等待时间、重复照射以及关门与暂停操作，深入理解活化生成、延迟衰减与时间序列计数分析。

## 认识装置

在实验目录进入活化与半衰期实验，先查看“实验装置”。装置包含固定 **照射工位**、可换位 **银箔样品架**（含富集 ¹⁰⁹Ag 箔与天然银箔两片独立样品）、带 GM 管的 **计数工位（GM 探测器）** 与单窗 **计数器**，GM 探测器经单根信号电缆向计数器输出总计数脉冲。新实验默认样品为富集 ¹⁰⁹Ag 箔、位置为移出（计数工位空架）、照射预设 120 s、转移时长 3 s、等待时长 2 s、计数器统计窗长 10 s。

| 器材 | 作用与本课可观察量 |
|---|---|
| 照射工位 | 为进入工位的银箔提供恒定中子通量照射（照射预设范围 1–900 s）。到达预设照射时长后自动停止生成，样品仍停留在照射位并开始衰变；提前离开照射位则按实际照射时长结算。 |
| 银箔样品 | 持有富集 ¹⁰⁹Ag 箔与天然银箔两片独立银箔，各自保留独立的放射性库存；样品位置可在“移出”“照射位”“转移至计数工位”间切换，并设定转移预设（0–30 s）与就位前等待（0–600 s）。移出时计数工位为空架，用于测量环境本底；切换样品时旧箔回到储存位并继续自行衰变。 |
| GM 探测器 | 位于计数工位，统计进入计数几何的活化银箔发出的射线与环境本底总脉冲；输出开关控制送往计数器的电信号通断。 |
| 计数器 | 单窗积分计数器（默认统计窗长 10 s），在采集门开启期间按时间顺序逐窗记录窗号、实际曝光、绝对实验室时间起止与整数总计数，支持手动、定时与定计数模式。 |

**真实实验与仿真对照**：真实的中子活化银箔实验还会涉及长寿命亚稳态核素、靶核微弱耗减、照射室串扰以及计数器的计数率效应。本仿真采用恒定有效生成率与无串扰理想几何，只保留 ¹¹⁰Ag（快组分）与 ¹⁰⁸Ag（慢组分）两种短寿命基态产物及平稳随机本底，并将富集 ¹⁰⁹Ag 箔理想化为仅含快组分的单组分样品，以突出照射生成、独立衰变与双组分分解的核心规律。

装置动画与阶段提示仅用于辨认当前样品、工位与阶段（移出、照射进行、照射结束待移位、转移、等待、计数就绪），画面中的示意束流与粒子轨迹不代表真实计数，数据分析必须以计数器记录的原始整数计数、**实际曝光**（即有效测量时间）及实验室时间边界为准。

### 关键操作与时钟行为

| 操作或工况 | 样品活度与计时行为 | 对计数器读数的影响 |
|---|---|---|
| 移出工位，探测器输出开，采集门开 | 计数工位无样品（储存位上的银箔仍自行衰变） | 仅测得平稳环境本底，供独立本底扣除 |
| 转移与等待阶段（未到“计数就绪”） | 样品已离开照射位，转移与等待全程持续衰变 | 提前开门在就位前仅计本底；跨就位时刻的统计窗前段无样品、后段有样品，形成不均匀跨就位窗 |
| 暂停采集（关闭采集门） | 实验室时钟与样品衰变**继续推进** | 停止计数且不计实际曝光；按“继续采集”续采后形成的跨门分段窗保留各实际曝光子段、首尾实验室跨度大于实际曝光，不得直接当作连续等宽窗代入中点直线拟合 |
| 探测器输出关闭，采集门开 | 实验室时钟与样品衰变**继续推进** | 计数器仍累计实际曝光，但新增计数为零；不能代替本底测量 |
| 暂停仿真（顶栏暂停） | **冻结**实验室时钟、照射、转移、等待与衰变 | 物理过程与采集同步冻结，恢复后从原状态接续 |
| 重复照射同一银箔 | 再次提交“照射位”不会重新触发；须先离开照射位再重新进入，且以当前残余活度为起点继续生成 | 慢组分残余较明显时会抬高后续初段计数；只有重新开启新实验会话才会获得零活度初始银箔 |

## 原理与测量量

### 1. 照射期间的生成与饱和规律

在恒定中子通量下，核素以恒定有效生成率产生，同时以衰变常数 λ = ln 2 / T（T 为半衰期）按指数规律衰变。若某组分在进入照射工位时的等效净计数率为 q(0)，持续照射时长 Δt 后，其等效净计数率演化为：

\`\`\`text
q(Δt) = q(0) × exp(−λ × Δt) + S × [1 − exp(−λ × Δt)]
\`\`\`

其中 S 为该组分在当前照射通量与固定探测几何下的饱和净计数率。当银箔从零活度开始照射（q(0) = 0）时，活度按 1 − exp(−λ × Δt) 单调增长并逐渐趋近饱和值 S；短寿命快组分在数个半衰期内即可接近饱和，而长寿命慢组分在同一照射时长下仅达到部分饱和。因此，当原有银箔未完全衰变完毕便再次进入照射工位时，残余活度 q(0) > 0 会叠加在新的生成项上，使照射结束时的初始活度高于从零开始的同条件照射。

### 2. 照射后时间原点与单/双组分分窗积分

样品离开照射工位（或达到预设照射时长自动停止生成）的时刻记为 t_end（照射结束后可在装置页直接读取“停止照射时刻”），此后不再有新核素生成。分析半衰期时，必须以**照射结束后的经过时间 τ = t − t_end** 作为统一时间原点，而不能把不同轮次各自的开门时刻混当作零点。

在计数器开启采集门的一段连续实际曝光区间 [τ_a, τ_b)（由该窗的绝对实验室时间起止减去 t_end 换算得到，有效曝光时长 Δt = τ_b − τ_a）内，若样品全程已处于计数就绪状态，单组分与双组分样品的期望总计数为精确分窗积分与本底之和：

\`\`\`text
单组分（富集 ¹⁰⁹Ag 箔）：
  μ_k = b × Δt_k + q₁(0) × [exp(−λ₁ × τ_a) − exp(−λ₁ × τ_b)] / λ₁

双组分（天然银箔）：
  μ_k = b × Δt_k + q₁(0) × [exp(−λ₁ × τ_a) − exp(−λ₁ × τ_b)] / λ₁
                 + q₂(0) × [exp(−λ₂ × τ_a) − exp(−λ₂ × τ_b)] / λ₂
\`\`\`

其中 b 为环境本底率，q₁(0)、q₂(0) 分别为快组分（¹¹⁰Ag）与慢组分（¹⁰⁸Ag）在照射结束时刻（τ = 0）的等效净计数率。若在样品尚未到达计数就绪时刻 τ_ready 前提前开门导致某个统计窗跨越就位时刻（τ_a < τ_ready < τ_b），则该窗中本底按完整区间 [τ_a, τ_b) 计入，而样品仅从 τ_ready 积分至 τ_b；因此常规分组测量应等待状态变为“计数就绪”后再开门，以保证所有完整窗处于一致几何条件。若某统计窗在中途曾按下“暂停采集”关门后再按“继续采集”续采，则该窗由若干不连续的实际曝光子段 [τ_a,m, τ_b,m) 组成（首尾实验室跨度大于实际曝光 Δt），其期望总计数为各实际曝光子段精确积分之和（每段分别按就绪时刻截断）。

仅当各窗处于**同工况、连续等宽（无闭门间断，即单一连续曝光段 τ_b − τ_a = Δt）且全程“计数就绪”**时，单组分分窗平均净计数率 R_net,k = (N_k / Δt) − R_b 与窗口中点时刻 τ_mid = (τ_a + τ_b) / 2 才满足严格同斜率的指数衰减关系：

\`\`\`text
ln R_net,k = 常数 − λ₁ × τ_mid        （同工况、连续等宽且全程就绪的完整窗，R_net,k > 0）
T₁ = ln 2 / λ₁
\`\`\`

对于中途关门续采形成的**跨门分段窗**（即使累计实际曝光仍满 10 s 且各段均已就绪），其有效积分与同首尾中点的连续等宽窗之比随关门间断长度及前后各段时长变化，不存在通用的单一中点修正因子；此类窗口须如实保留原始整数计数，在本地按导出交换数据中记录的各实际曝光子段逐项积分后求和，或将其从中点半对数直线拟合中排除。

对双组分天然银箔，后期（快组分基本衰变殆尽后）总净计数率由慢组分 ¹⁰⁸Ag 主导，同工况、连续等宽且全程就绪各窗的半对数曲线趋于平缓直线；可先由后段数据拟合慢组分衰变常数 λ₂（得 T₂ = ln 2 / λ₂）及外推至 τ = 0 的慢组分贡献，再从早段净计数率中扣除慢组分贡献得到快组分净率并拟合 λ₁（剥离法）；也可直接对全段各窗实际起止区间（含跨门分段窗的各实际曝光子段）作双组分精确分窗积分拟合。

### 3. 独立本底扣除、共享本底误差与非正净率处理

记独立空架本底记录的总计数与实际曝光为 N_b、t_b，本底率为 R_b = N_b / t_b；第 k 个统计窗的整数总计数与实际曝光为 N_k、Δt_k。该窗的带符号净计数率与标准不确定度为：

\`\`\`text
R_net,k = N_k / Δt_k − N_b / t_b        （s⁻¹）
u(R_net,k) = sqrt(N_k / Δt_k² + N_b / t_b²)        （s⁻¹）
u(ln R_net,k) = u(R_net,k) / R_net,k        （仅当 R_net,k > 0）
\`\`\`

由于同一轮衰变序列的所有统计窗共用同一份独立本底记录，各窗净计数率共享由本底测时有限引入的共同不确定度分量 u(R_b) = sqrt(N_b) / t_b；充分延长独立本底测时（如 60–120 s）可显著压低这一共同误差对后段低计数窗拟合的影响。若末段低计数窗因泊松涨落出现非正净率（R_net,k ≤ 0），须如实保留该窗的原始整数计数、带符号净率与 u(R_net,k)，不得强制补零或改号，对该窗不计算 ln R_net,k 与 u(ln R_net,k)，也不纳入半对数线性拟合（若采用全段总计数分窗积分拟合，则仍可保留全部原始整数总计数）。

## 测量步骤

1. **测量独立空架本底**：新实验默认样品位置为“移出”（计数工位空架）。在装置页开启 GM 探测器输出，进入“计数器”，设统计窗长为 10 s，使用定时采集 **60–120 s**（建议 120 s 以减小共享本底误差）；到达定时后主动**保存**为本底记录，并**清空**计数器。
2. **单组分衰变测量（富集 ¹⁰⁹Ag 箔）**：
   - 在装置页将银箔样品设为 **富集 ¹⁰⁹Ag 箔**，照射预设保持 **120 s**，转移预设保持 **3 s**、就位前等待保持 **2 s**；将样品位置切至 **照射位**，启动照射（可通过顶栏适当提高仿真倍率加快照射进度，待阶段变为“照射结束待移位”并记下装置页显示的“停止照射时刻” t_end）。
   - 将样品位置切至 **转移至计数工位**，观察状态依次经过“转移中”“等待就位”直至显示 **计数就绪**（共经过 5 s）。在“计数就绪”后立刻进入“计数器”（保持 10 s 窗长），按“开始采集”定时采集 **120 s**（共 12 个连续 10 s 窗），到限后主动**保存**并**清空**。
3. **双组分衰变测量（天然银箔）**：
   - 在装置页将银箔样品切换为 **天然银箔**（与富集 ¹⁰⁹Ag 箔拥有独立库存，此时为全新零活度），照射预设 **120 s**、转移预设 **3 s**、就位前等待 **2 s**，切至 **照射位** 并在照射结束时记下新的“停止照射时刻” t_end。
   - 切至 **转移至计数工位**，待状态变为 **计数就绪** 后立刻在“计数器”（10 s 窗长）定时采集 **360–480 s**（推荐 480 s，以便后半段充分显现慢组分直线尾），到限后主动**保存**并**清空**。
4. **等待时间对照与重复照射检验**：
   - **等待对照**：为保证与上轮具有相同零初始状态，可重新开启一轮新实验（或等待前一次天然银箔残余充分衰变后），以相同 120 s 照射天然银箔，将就位前等待由 **2 s** 改为 **32 s**（使转移加等待共 **35 s**，对照前面 **5 s** 就位工况），就绪后按 10 s 窗采集至少 60 s 并保存，对比两轮首个 10 s 窗的净计数与快慢比例变化。
   - **重复照射与关门/暂停对照**：留在当前会话中保留原天然银箔（不再新建会话），在刚结束计数仍存残余活度时，先将样品位置移出再重新切至 **照射位** 执行第二次 120 s 照射，同样 3 + 2 s 就绪后采 10 s 窗，对比首次与二次照射首窗净计数；另可在某次采集中尝试一次短时“暂停采集”（关门 20 s 后再按“继续采集”）与一次“暂停仿真”，对比两者对样品衰变与窗口绝对时间边界的影响。
5. **导出原始数据**：在“实验记录”导出本底与各轮计数器记录（CSV 或 JSON），或通过“下载整场实验”保存 \`.nuclemu\` 文件。

计数器每次保存保留逐窗窗号、实际曝光、绝对实验室时间起止与通道 0 的整数总计数；分析时请使用各已保存记录的逐窗原始数据与对应照射结束时刻 t_end，不自动扣除本底。保存截止点、清空确认与重开存档等通用操作见[图形实验台](gui.md)。

## 原始记录表

日期：________　记录人：________　仪器：计数器（统计窗长 Δt = 10 s）

独立空架本底记录名：________　总计数 N_b：________　实际曝光 t_b / s：________　本底率 R_b / s⁻¹：________　u(R_b) / s⁻¹：________

### 表 1a：单组分原始分窗记录（富集 ¹⁰⁹Ag 箔，照射 120 s，转移 3 s + 等待 2 s）

已保存记录名：________　停止照射时刻 t_end / s：________　就绪时刻 t_ready / s：________

| 窗号 | 实验室起止 / s | 照射后区间 / s | 实际曝光 / s | 原始总计数 N | 窗状态 |
|---:|---|---|---:|---:|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |
| 7 | | | | | |
| 8 | | | | | |
| 9 | | | | | |
| 10 | | | | | |
| 11 | | | | | |
| 12 | | | | | |

表注：照射后区间为 [τ_a, τ_b)（由实验室起止时刻减去 t_end 换算）；窗状态标明“连续就绪”“跨就位”或“跨门分段”（跨门分段窗须另记交换数据中的各实际曝光子段）。

### 表 1b：单组分净率与半对数处理（对应表 1a 各窗）

| 窗号 | 中点 τ_mid / s | 净率 R_net / s⁻¹ | u(R_net) / s⁻¹ | ln R_net |
|---:|---:|---:|---:|---:|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |
| 11 | | | | |
| 12 | | | | |

表注：净率 R_net 保留符号；仅同工况、连续等宽且全程就绪的完整窗填写中点 τ_mid 并在 R_net > 0 时计算 ln R_net 纳入半对数直线拟合；跨门分段窗与跨就位窗留空 ln R_net，不纳入中点直线拟合。

### 表 2a：双组分代表窗原始记录（天然银箔，照射 120 s，转移 3 s + 等待 2 s）

已保存记录名：________　停止照射时刻 t_end / s：________　就绪时刻 t_ready / s：________　总采集窗数：________

（可按导出 CSV 全部连续 10 s 窗本地作图拟合，下表节选代表窗用于核对关键时段变化）

| 代表窗号 | 照射后区间 / s | 中点 τ_mid / s | 实际曝光 / s | 原始总计数 N | 窗状态 |
|---:|---|---:|---:|---:|---|
| 1 | | | | | |
| 2 | | | | | |
| 4 | | | | | |
| 6 | | | | | |
| 10 | | | | | |
| 15 | | | | | |
| 21 | | | | | |
| 24 | | | | | |
| 30 | | | | | |
| 36 | | | | | |
| 42 | | | | | |
| 48 | | | | | |

### 表 2b：双组分净率与剥离计算（对应表 2a 代表窗）

| 代表窗号 | 净率 R_net / s⁻¹ | u(R_net) / s⁻¹ | 外推慢率 / s⁻¹ | 剥离快率 / s⁻¹ |
|---:|---:|---:|---:|---:|
| 1 | | | | |
| 2 | | | | |
| 4 | | | | |
| 6 | | | | |
| 10 | | | | |
| 15 | | | | |
| 21 | | | | |
| 24 | | | | |
| 30 | | | | |
| 36 | | | | |
| 42 | | | | |
| 48 | | | | |

表注：净率 R_net 保留符号；“外推慢率”为后段慢组分拟合外推至对应窗的贡献率，“剥离快率”为 R_net 扣除该外推慢率所得快组分净率；仅连续等宽且全程就绪的完整窗用于中点直线拟合。

### 表 3a：等待时间与重复照射对照工况（天然银箔，照射 120 s，窗长 10 s）

| 对照工况 | 已保存记录名 | 照射前状态 | 转移+等待 / s | 首窗区间 / s |
|---|---|---|---|---|
| 短等待基准（3+2 s） | | 零活度 | 5 | |
| 延长等待（3+32 s） | | 零活度 | 35 | |
| 留箔重复照射（3+2 s） | | 有残余 | 5 | |

表注：照射前状态记“零活度”或“有残余”；首窗区间为首窗照射后区间 [τ_a, τ_b) / s。

### 表 3b：对照首窗计数与净率（对应表 3a）

| 对照工况 | 实际曝光 / s | 首窗总计数 N | 首窗净率 / s⁻¹ | u(R_net) / s⁻¹ |
|---|---:|---:|---:|---:|
| 短等待基准（3+2 s） | | | | |
| 延长等待（3+32 s） | | | | |
| 留箔重复照射（3+2 s） | | | | |

填表时须使用各已保存记录的截止曝光与各窗实际实验室时间起止，不能混填后续曝光。若个别低计数窗出现 R_net ≤ 0，须如实保留原始整数计数、带符号净率与 u(R_net)，不填 ln R_net 且不纳入对数拟合；若因提前开门出现跨就位时刻统计窗，或因中途“暂停采集”再“继续采集”产生跨门分段窗，均须如实保留原始整数计数并在窗状态中标明，改按交换数据中各实际曝光子段（跨就位窗取有效就位区间）逐项积分后求和，切勿当作连续等宽完整窗直接代入中点半对数直线拟合。未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. **单组分半衰期测定（富集 ¹⁰⁹Ag 箔）**：用表 1a、表 1b 中同工况、连续等宽且全程就绪的完整窗数据绘制 R_net 随照射后中点时间 τ_mid 变化的半对数图（或 ln R_net 对 τ_mid 的线性图），作线性拟合求得衰变常数 λ₁ 与 ¹¹⁰Ag 半衰期 T₁（亦可用交换数据中各窗实际曝光起止或各实际曝光子段对原始总计数作分窗积分拟合加以对照），将结果与公开核数据表核对。
2. **双组分衰变分解与半衰期测定（天然银箔）**：用全部连续等宽且全程就绪的导出窗绘制天然银箔净计数率随 τ_mid 变化的半对数图（若含跨门分段窗或跨就位窗，须先从中点直线拟合中排除或改用分窗子段积分拟合），说明为何整条曲线并非单一直线而是前陡后缓。选取后段慢组分主导区间拟合慢组分 ¹⁰⁸Ag 的 λ₂ 与半衰期 T₂，再将慢组分外推至前段并扣除，拟合快组分 ¹¹⁰Ag 的 λ₁ 与半衰期 T₁（或直接对全段各窗实际曝光起止与子段作双组分分窗积分拟合），比较天然银箔与富集 ¹⁰⁹Ag 箔测得的快组分半衰期是否一致。
3. **等待时间、重复照射与时钟行为分析**：
   - 比较表 3a、表 3b 中转移加等待 5 s 与 35 s 两种工况的首窗净计数率变化，解释为何等待时间主要压缩快组分贡献并改变了早段的快慢比例。
   - 比较首次照射与留箔重复照射后的首窗净计数率，结合照射生成方程说明为何两片银箔的独立残余库存会使慢组分在二次照射后显著抬升。
   - 若在采集过程中按下“暂停采集”关门 20 s 后再按“继续采集”，重新开门后的计数率为何比关门前明显降低？跨门分段窗为何不能直接代入连续等宽中点半对数直线拟合？这与顶栏“暂停仿真”有何本质区别？
   - 如果在样品尚未达到“计数就绪”时提前打开采集门，跨越就位时刻的那个统计窗对半对数作图会造成什么异常？为什么分析半衰期时必须以照射结束时刻而非开门时刻为时间原点？

## 公开参考

- [IAEA-TECDOC-1340, Section 2](https://www-pub.iaea.org/MTCD/Publications/PDF/te_1340_web.pdf#page=13)（中子活化生成率、饱和活度与照射后衰变方程）
- [Harvard Natural Sciences Lecture Demonstrations: Neutron Activation of Silver](https://sciencedemonstrations.fas.harvard.edu/presentations/neutron-activation-silver)（天然银双组分活化衰变教学演示）
- [JAEA Table of Nuclides (Z = 47, Ag)](https://wwwndc.jaea.go.jp/cgi-bin/nucltab14?47=) · [NNDC ENSDF ¹⁰⁸Ag Adopted Levels](https://www.nndc.bnl.gov/ensnds/108/Ag/adopted.pdf)（¹¹⁰Ag 与 ¹⁰⁸Ag 半衰期公开评估值）
`,mc=`# α 粒子在铝箔中的能量损失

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
`,_c=`# β 射线吸收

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
`,hc="# 放射性计数统计\n\n## 实验简介与目的\n\n本实验在固定装置中重复测量放射性计数，观察相同工况下逐窗读数的统计涨落。你将在空源低计数区与有源高计数区分别绘制计数频数分布，通过样本均值、方差及方差与均值之比检验泊松统计规律，并改变曝光窗长，比较单窗相对涨落与平均计数率估计精度的变化。\n\n## 原理与测量量\n\n每个曝光窗记录整数计数 `N` 与实际曝光 `T`（即该窗的有效测量时间，单位 s）。单窗计数率为 `N/T`，单位为 `s⁻¹`。\n\n放射性衰变是随机的独立事件。若源中含有 `N₀` 个同类放射性核，单个核在测量时间 `T` 内衰变并被探测到的概率为 `p`，则窗内总计数严格服从二项分布 `B(N₀, p)`，期望为 `λ = N₀p`。当满足以下三个物理条件时，二项分布趋近于泊松分布 `P(N; λ) = λᴺ e⁻λ / N!`：\n\n1. 源内放射性核总数极大（`N₀ ≫ 1`）；\n2. 测量时间远小于核素半衰期（`T ≪ T₁/₂`），使单核衰变概率 `p ≪ 1` 且平均计数率 `R` 在测量期间保持恒定；\n3. 测量期间装置几何与探测条件保持稳定，各次探测事件彼此独立。\n\n泊松分布的期望与方差相等，均为 `λ = RT`，标准差为 `σ = √λ`。延长曝光窗长 `T` 会使单窗绝对计数涨落 `√(RT)` 增大，但相对涨落 `σ/λ = 1/√(RT)` 随之减小。参见 [NIST 泊松分布说明](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm)。\n\n随着期望计数 `λ` 增大，泊松分布的形态会从明显右偏逐渐过渡到对称的高斯分布：\n\n- **低计数区（`λ ≈ 1–5`）**：分布明显右偏，零计数概率 `P(0) = e⁻λ` 不可忽略；\n- **高计数区（`λ ≳ 20–100`）**：分布趋近于均值为 `λ`、方差为 `λ` 的对称高斯分布 `N(λ, λ)`。\n\n真实实验中，若测量条件不稳定（如仪器漂移、干扰或源明显衰变）或高计数率下脉冲互相干扰，实测计数的方差会明显偏离均值；本仿真采用条件稳定的理想模型，重点研究统计涨落本身。\n\n有限样本的均值 `N̄` 和样本方差 `s²` 都是估计值，通常不会恰好相等。零计数完整窗同样包含有效曝光，应正常保留；比较同一条件下的全体完整窗时，不能只挑选接近平均值的读数。\n\n两个独立泊松过程之和（本课中有源信号与环境本底之和）仍服从泊松分布，其期望等于两者期望之和；但扣除独立本底后得到的净计数率是两个随机量之差，不再服从泊松分布，估算其不确定度时须同时计入样品与本底的方差。此外，在固定工况下，当总测量时间相同时，平均计数率的统计精度取决于总曝光而非单窗长短；改变单窗窗长改变的是**单窗**读数的相对涨落。\n\n## 器材与接线\n\n辐射路径为 **源座 → 探测器**，信号电缆将探测器输出送到**一台双窗计数器**。源座与探测器的相对几何及探测效率固定；探测器输出开关与计数器采集门分别控制。\n\n计数器左侧为窗 A，右侧为窗 B。本仿真通过 A、B 两窗提供同一工况下的双通道并行独立重复采样教学机制：两路按相同平均计数率各自独立抽样，可分别设定单次曝光窗长，便于在一次采集中同时获取两种窗长的对照样本。整机共用“开始测量／继续测量”“暂停测量”、保存、清空和载入操作。\n\n| 器材 | 作用与本课可观察量 |\n|---|---|\n| 源座与参考源 | 源座固定参考源与探测器的相对位置。空源座用于测环境本底；放入参考源后读数同时包含源信号与环境本底。 |\n| 探测器 | 固定几何与探测效率的脉冲辐射探测器，将探测到的辐射转换为计数信号；输出开关控制送往计数器的信号。 |\n| 计数器（A/B 双窗） | 在采集门开启期间按实际曝光累计整数计数。A、B 两窗分别设置窗长，逐行记录窗号、实际曝光与整数计数。 |\n\n装置动画仅用于提示当前器材状态，画面中散开的源束与空气中的背景点均为视觉示意，与实际计数完全无关。本底与源计数均以计数器读数为准，不能通过观察动画点数估计计数。\n\n| 状态 | 如何解释读数 |\n|---|---|\n| 空源，探测器输出开，采集门开 | 测得环境本底；低计数率下常见零计数完整窗，应正常保留。 |\n| 参考源，探测器输出开，采集门开 | 测得参考源信号与本底之和，逐窗计数仍服从泊松分布。 |\n| 探测器输出关，采集门开 | 实际曝光继续累计，但无探测输入（新增计数为零）；不能代替本底测量。 |\n| 整机暂停 | 两窗同时停止累计，已有计数与实际曝光保留；继续时先补完原窗。 |\n\n## 测量步骤\n\n1. **空源本底与低计数区测量**：在装置页保持空源座，开启探测器输出。打开计数器，设窗 A 为 `1 s`、窗 B 为 `5 s`，用普通采集连续测量约 `60–100 s`（例如 `60 s` 可得 A 窗 60 个、B 窗 12 个完整窗；时间允许可适当延长）。暂停后保存整机记录并命名。该轮既用于估计环境本底率，也提供低计数区样本：空源 `1 s` 窗主要用来观察右偏泊松分布与零计数现象，`5 s` 窗在这组测量时长内未出现零计数属于正常现象。\n2. **有源高计数区双窗测量**：清空仪器后放入参考源，保持探测器输出开启。设窗 A 为 `1 s`、窗 B 为 `5 s`，在固定工况下连续采集（建议至少取得 30–60 个 B 窗完整窗，对应约 `150–300 s` 模拟曝光，A 窗同步获得 150–300 个完整窗）。暂停后检查逐窗表，保存并命名整机记录。\n3. **核对部分窗与快照**：暂停或保存时末尾可能出现不足设定窗长的部分窗，其实际曝光与计数仍有测量意义，但不能直接混入等长完整窗分组。若继续采集后再次保存，前后两个快照包含重叠累计窗，分析时以选定快照为准，不要重复累加同一窗。\n4. **导出与筛选样本**：在“实验记录”勾选并导出所选记录（CSV 或 JSON），核对 A/B、窗号、以 s 记录的实际曝光及每窗整数计数。保留原文件，另建表格作图与计算。若运行中更改过源状态或窗长，先根据导出文件中的工况与实际曝光辨认固定工况的完整窗，再纳入统计样本。\n\n采集中更改某侧窗长时，该侧当前窗仍按原定长度完成，下一窗才采用新设置。手动暂停保留已取得的计数和曝光，继续时补完原窗。为获得清晰的等长样本，建议每完成一组条件先保存、清空，再开始下一组采集。\n\n## 原始记录与处理\n\n每行填写一个窗，按实际导出结果增行，不能把未测或未保存的值填为零。固定工况的等长分析按 A、B 分组，只纳入实际曝光相同的完整窗；部分窗和跨工况窗另记并注明未纳入原因。\n\n| 记录名称 | 源座状态 | 窗 A/B | 窗号 | 设定窗长 / s | 实际曝光 / s | 整数计数 / 次 | 完整窗及工况备注 |\n| --- | --- | --- | ---: | ---: | ---: | ---: | --- |\n| | | | | | | | |\n| | | | | | | | |\n| | | | | | | | |\n\n1. **样本均值、方差与比值检验**：对每组至少两个等长完整窗（窗数 `m`），由整数计数 `Nᵢ` 计算样本均值 `N̄ = ΣNᵢ / m` 与样本方差 `s² = Σ(Nᵢ − N̄)² / (m − 1)`，再计算**方差与均值之比 `s² / N̄`**。泊松分布下 `s² / N̄` 应在 `1` 附近涨落，正常波动幅度约为 `√(2/(m − 1))`。\n2. **低计数区逐整数作图**：对空源 `1 s`（及 `5 s`）等低计数样本，以**单个整数计数**为横轴、出现窗数为纵轴绘制频数柱状图，叠加理论预期频数 `m · P(N; N̄)`。重点用空源 `1 s` 窗对比实测零计数占比与理论值 `e⁻ᴺ̄`，观察低计数区的右偏特征；`5 s` 窗在较短总时长内没有测出零计数同样正常。\n3. **高计数区等宽分箱作图**：有源 B 窗 `5 s` 等高计数组，每组按箱宽 `5` 或 `10` 绘制频数直方图，纵轴为「出现窗数」。泊松理论柱高为 `m × 箱内各整数的理论概率之和`；用高斯近似时，先求正态分布 `N(N̄, N̄)` 在同一箱内的概率，再乘以 `m`，画成阶梯线或在箱中心标出理论窗数。对包含整数 `a` 到 `b − 1` 的箱，正态近似取 `a − 0.5` 到 `b − 0.5` 的面积（连续性修正）。若另画平滑曲线，在等宽且箱宽相对标准差较小时，可用 `m × 箱宽 × 高斯概率密度` 近似；不能直接叠加原始概率密度。所有图均须标注源状态、实际窗长与样本数 `m`。\n4. **单窗相对涨落与平均率精度**：比较有源 `1 s` 与 `5 s` 两组窗。用 `N̄/T` 估计平均计数率（单位 `s⁻¹`），用 `s/T` 估计单窗计数率标准差；均值大于零时，用 `s/N̄` 比较单窗相对涨落，并与理论值 `1/√N̄` 对照，检验 `5 s` 与 `1 s` 单窗相对涨落之比是否接近 `1/√5 ≈ 0.447`。若报告整组平均计数率的标准误，在组内独立等长条件下用 `s/(T√m)`，并与单窗标准差分开标注。\n5. **本底扣除与净计数率**：用空源样本估计本底率 `R_b = N_b / T_b`。从有源总率 `R_s = N_s / T_s` 减去独立测得的本底率得参考源净率 `R_net = R_s − R_b`，其标准不确定度近似为 `u(R_net) ≈ √(N_s/T_s² + N_b/T_b²)`。分析逐窗计数的泊松性质时，一律使用未扣本底的原始整数计数。\n\n## 结果讨论与思考题\n\n1. 空源低计数窗与有源高计数窗的频数分布形态有何明显差异？均值较大的 B 窗为什么需要采用等宽分箱绘制直方图？\n2. 各组样本的均值 `N̄`、方差 `s²` 以及比值 `s²/N̄` 分别是多少？结合样本数 `m` 判断是否与泊松分布相符，并讨论为什么有限样本下 `s²` 通常不会恰好等于 `N̄`。\n3. 有源 `5 s` 与 `1 s` 相比，单窗计数的标准差 `s` 和单窗计数率的相对涨落 `s/N̄` 分别怎样变化？实测比值与 `1/√5` 是否吻合？若总曝光时间同为 `300 s`，用 300 个 `1 s` 窗和用 60 个 `5 s` 窗估计平均计数率，精度有何异同？\n4. 为什么源信号与本底之和仍服从泊松分布，而扣除本底后的净计数率不服从泊松分布？\n5. 暂停、继续或采集中换源可能怎样改变最终选入统计的窗？说明如何根据导出文件辨认部分窗和跨工况窗。\n\n## 保存、载入与带走数据\n\n仪器“保存”保留按键时两窗可读的逐窗快照，续采不改写旧记录。可在“实验记录”导出单项 CSV/JSON，或下载整场 `.nuclemu` 文件带走数据。重开整场会恢复已存记录和预设，探测器输出与采集门关闭；需从旧读数续采时，先在仪器“载入测量数据”并开启输出再继续。更多操作见 [图形实验台](gui.md)。\n",pc=`# 康普顿散射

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
`,vc=`# 相对论电子的动量与动能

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
`,gc=`# 卢瑟福散射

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
`,bc=`# 闪烁探测器的 γ 射线测量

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
`,yc=`# 穆斯堡尔透射谱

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
`,xc=`# 正电子湮没寿命谱

## 实验简介与目的

正电子进入凝聚态物质后迅速热化，并与周围电子发生正负电子湮没放出 γ 光子，其存活时间敏感地反映材料内部的电子密度与微观空位或自由体积尺寸。在 ²²Na 放射源的 β⁺ 衰变中，正电子发射几乎同时伴随一条 1274.5 keV 的提示 γ 射线，随后该正电子在样品中湮没产生一对约 511 keV 的湮没光子；利用快定时符合技术测量同一衰变事件中“起始提示光子”与“停止湮没光子”的时间差分布，即可得到正电子湮没寿命谱（PALS）。

本实验使用双快闪烁探测臂、双能窗定时链路与三台独立多道谱仪（起始臂能谱仪、停止臂能谱仪、时间差谱仪），完成四项核心测量：分别观测两臂独立能谱并理解同对双能窗筛选对偶然符合本底的抑制作用；用已知 0 ns 与 4 ns 提示延迟建立两点线性时间刻度，区分道宽与系统时间分辨率；对比铝金属的短寿命峰与聚甲基丙烯酸甲酯（PMMA）、聚乙烯（PE）的长正电子素尾部，通过负时间侧带估算偶然符合本底并在有限拟合区间内检验拟合边界稳定性。

## 认识装置

在实验目录进入正电子湮没寿命谱实验，先查看“实验装置”。在 ²²Na 寿命测量工况下，源和样品共同构成中心辐射源位，两条辐射通路分别指向 **起始臂探头** 与 **停止臂探头**；切至“提示参考”时，保留相同装置示意，源和样品位置切换为**共同参考脉冲发生器**，以非辐射方式向起始臂与停止臂送出共同参考脉冲（停止参考延迟由 **定时链路** 施加）；本底（源移出）时无源辐射。两臂输出一方面分别送往 **起始臂能谱仪** 与 **停止臂能谱仪**，另一方面经 **起始能窗** 与 **停止能窗** 送入 **定时链路**，由定时链路将通过同对双门筛选的时间差信号送往 **时间差谱仪**。新实验默认为本底（源移出）、样品铝、起始与停止能窗全开（0–1536 keV）、停止参考延迟 0 ns、快定时预设。

| 器材 | 作用与本课可观察量 |
|---|---|
| 源和样品 | 切换信号来源（本底（源移出）、²²Na 寿命测量或提示参考）并选择夹持在源两侧的待测样品：铝、聚甲基丙烯酸甲酯（PMMA）或聚乙烯（PE）。本底工况用于核对无源环境计数与偶然本底；切至提示参考时，该位置切换为共同参考脉冲发生器，向两臂送出非辐射的共同参考脉冲（无放射源辐射或样品湮没），配合定时链路施加的已知停止参考延迟用于时间刻度与系统时间分辨率测量。 |
| 起始臂探头、起始能窗与起始臂能谱仪 | 探测 1274.5 keV 提示 γ 光子，起始臂能谱仪将本臂全部脉冲按幅度分入 512 道（道号 0–511，覆盖 0–1536 keV）。起始能窗可设置起始能窗中心与半宽；改变能窗只筛选进入定时链路的符合事件对，不会剪切起始臂能谱仪记录的全能谱。 |
| 停止臂探头、停止能窗与停止臂能谱仪 | 探测 511 keV 湮没 γ 光子，停止臂能谱仪将本臂全部脉冲按幅度分入 512 道（道号 0–511，覆盖 0–1536 keV）。停止能窗可设置停止能窗中心与半宽；同样只用于符合筛选，不剪切停止臂能谱仪记录的全能谱。 |
| 定时链路 | 汇总两臂经过能窗筛选的同一事件对，记录停止减起始的相对时间差；可设置停止参考延迟（0–8 ns，仅在提示参考工况生效，由定时链路对停止支路施加已知延迟）与定时响应（快定时或宽响应）。定时链路上的单一输出开关同时控制送往三台谱仪的电信号通断。 |
| 时间差谱仪 | 将同时满足起始和停止双能窗且落入记录量程内的时间差脉冲分入 1024 道（道号 0–1023，原生横轴为时间，单位 ns），支持 ROI 选峰与两点线性时间刻度。 |

**真实实验与仿真对照**：真实的 PALS 快-慢符合装置由两支快闪烁探头、恒比定时甄别器、时间-幅度转换器及多道分析器组成，并涉及真实探测立体角、源包封箔吸收与复杂电子学响应。本仿真将快-慢符合链路简化为两臂独立能谱、同对连续能量双门筛选、高斯系统时间响应、源包封与样品指数寿命组分以及平坦偶然符合本底，以便聚焦能窗选择、时间刻度与多组分寿命谱分析。

装置动画仅用于直观辨认信号来源状态（本底源移出、²²Na 成对辐射，或源和样品位置切换为共同参考脉冲发生器后的非辐射双臂参考信号）、样品类型与链路开关状态；提示参考工况下两条蓝色参考线示意源位参考脉冲发生器送往两臂的共同参考电信号（非辐射，停止参考延迟由定时链路施加），画面中的示意束流与脉冲符号均不代表真实光子轨迹、电缆延迟或计数，定量判断必须以三台谱仪读数为准。定时链路输出开关同时启闭三路电信号，但三台谱仪各自保有独立的采集门、**实际曝光**（即有效测量时间）、保存、清空与载入控制：输出关闭而某台谱仪采集门仍开时，该谱仪继续累计实际曝光且新增计数为零（合法零计数）；临时暂停某一台谱仪只停止该仪器的采集，其余已开门的谱仪继续工作。能窗更改仅作用于本次及后续采集，不会回算已采集的时间差谱。

## 原理与测量量

### 1. ²²Na 衰变与正电子湮没寿命

²²Na 经 β⁺ 衰变生成处于 1274.537 keV 激发态的 ²²Ne，该激发态在数皮秒内退激放出一条 1274.537 keV 的提示 γ 光子，可视作正电子诞生的“起始”时刻标记。射入样品的正电子在皮秒量级内热化并与样品中的电子湮没，通常放出两条能量约 511 keV 的反方向湮没 γ 光子，其中一条被停止臂探测到即作为“停止”时刻标记。

正电子在不同固体中的湮没寿命直接反映局部电子微观环境：
- **金属（如铝）**：传导电子密度高且无正电子素束缚态，热化后的正电子直接与自由电子或缺陷处电子湮没，寿命极短（百皮秒量级），在时间谱上表现为紧邻零点的尖锐短寿命峰（夹层源包封材料还会引入少量中等寿命贡献）。
- **绝缘聚合物（如 PMMA、PE）**：除较短寿命的自由湮没与仲正电子素贡献外，部分正电子与电子结合形成邻正电子素（o-Ps）并局域在分子链间的纳米级自由体积孔穴中，经周围分子电子的“拾取湮没（pick-off annihilation）”退激，在 511 keV 停止道中呈现出持续数纳秒的明显指数长尾。孔穴越大、电子云重叠越小，邻正电子素长寿命分量越长。

### 2. 两臂独立能谱、同对双门与偶然符合

两支闪烁探头记录的能谱均包含全能峰及其低能侧的康普顿连续谱。由于同一 ²²Na 衰变伴随 1274.5 keV 提示光子与 511 keV 湮没光子，且两支探头都会接收到大量彼此无关的单光子脉冲，因此两臂单臂能谱中往往同时出现 511 keV 与 1274.5 keV 两个峰。

时间差谱仪只接受**同一事件对**中起始脉冲落在起始能窗内（|E_起始 − 中心| ≤ 半宽）**且**停止脉冲落在停止能窗内（|E_停止 − 中心| ≤ 半宽）的符合事件。因为双门作用于逐对关联脉冲的连续能量，而起始臂、停止臂两台能谱仪记录的是未经能窗剪切的各自单臂直方图，所以无法仅凭两张单臂能谱在离线状态下重新配对出双门时间谱。

在固定记录时间窗宽内，来自不同衰变事件的无关起始脉冲与无关停止脉冲也会随机落入同一记录窗，形成在时间轴上均匀平坦分布的**偶然符合本底**。当两臂能窗全开（宽窗）时，大量无关单光子与康普顿散射脉冲都会进入定时链路，使偶然本底显著抬高；将起始能窗收紧至 1274.5 keV 全能峰附近（推荐 1275 ± 80 keV）、将停止能窗收紧至 511 keV 全能峰附近（推荐 511 ± 45 keV）后，既能保留绝大多数真符合全能峰事件，又能大幅剔除无关单光子与康普顿事件，显著提高真符合与偶然符合之比（真偶比）。

### 3. 提示延迟时间刻度、道宽与时间分辨率

在提示参考模式下，中心源位切换为共同参考脉冲发生器，以非辐射方式向两臂送出共同参考脉冲，并由定时链路对停止支路施加已知停止参考延迟（0–8 ns），无样品衰变且无偶然符合。利用两个已知延迟 t₁ = 0 ns 与 t₂ = 4 ns 分别采集提示峰，由 ROI 重心测得峰心道号 c₁、c₂，即可建立时间差谱仪的两点线性时间刻度（单位 ns）：

\`\`\`text
b = (t₂ − t₁) / (c₂ − c₁)        （ns/道）
t(c) = t₁ + b × (c − c₁)
\`\`\`

本课三台谱仪的映射均不随样品、能窗、提示延迟或定时响应预设改变；在时间差谱仪建立并保存时间刻度后，切换样品、收紧能窗或切换快定时／宽响应预设，该时间刻度均保持适用。

必须严格区分**分箱道宽**与**系统时间分辨率**：
- **道宽 b**：每个时间道对应的时间间隔（ns/道），由两点延迟刻度斜率给出，切换快定时与宽响应预设时道宽保持不变。
- **系统时间分辨率（FWHM）**：同一固定延迟下提示峰的半高全宽（用道宽换算为 ns），反映定时电子学与探测器的综合时间展宽。若提示峰近似高斯分布，其标准差 σ 与半高全宽满足 FWHM ≈ 2.355 × σ。宽响应预设会使提示峰明显展宽，但时间道宽不变。

### 4. 负时间侧带本底估算与有限区间拟合

时间差谱以提示零延迟处为 t = 0 ns 相对原点，左侧保留一段负时间区间，右侧延伸至二十余纳秒。真实正电子寿命始终非负（τ ≥ 0），不会在发射前湮没；负时间道内的计数主要来自系统高斯时间展宽的左侧翼以及均匀平坦的偶然符合本底。在充分远离提示峰左侧的负时间侧带（推荐 −3 ns 至 −1 ns），真符合提示翼已衰减至可忽略，区内平均每道计数即给出常量偶然符合本底的直接估计：

\`\`\`text
b_每道 = N_侧带 / M_侧带        （次/道，换算计数率则再除以实际曝光 t_曝）
\`\`\`

其中 N_侧带 为 −3 ns 至 −1 ns 选区内的总计数，M_侧带 为该选区包含的道数。

实际测得的时间差谱是高斯提示响应函数 G(t; σ) 与各样品指数衰减组分（按强度加权）的卷积，再叠加平坦偶然符合本底，并在各时间道的实际箱边内积分：

- **短寿命样品（如铝）**：寿命与系统时间分辨率处于同一量级，直接对主峰右侧作纯单指数拟合会受提示展宽严重失真。本实验允许直接以有限区间（如 −1 ns 至 +2 ns，避免远端数百个空道的本底涨落放大质心误差）内扣除平坦偶然本底后相对 0 ns 提示峰心的质心右移量 Δ⟨t⟩ 单独交付铝的有效寿命估计值，并说明夹层源包封的中等寿命贡献与有限统计区间截断使该估计值并不等同于纯金属的单一本征寿命；若进一步选用指数模型在本地拟合铝谱，则必须结合实测快定时提示响应做高斯-指数卷积拟合（在有限区间内按实际箱边积分）。
- **聚合物长尾（PMMA、PE）**：在半对数图（ln 净计数对时间 t）上，远离开端提示峰的长尾区呈现近似直线衰减。可先对 t ≥ 1.5 ns 区间尝试“单指数加常数本底”模型（或先扣除 −3 至 −1 ns 估算的常量本底后再做单指数拟合），并**逐步右移拟合左边界**（例如分别取 t ≥ 1.5、2.0、2.5 ns）观察拟合得到的长寿命是否趋于稳定，从而检验短、中等寿命成分在该左边界处是否已可忽略。

## 测量与刻度

**规范切换原则**：每次改变源模式、样品、能窗、提示延迟或定时预设前，都应先对需要保留数据的谱仪执行**暂停、保存并清空**，防止不同工况的数据混采在同一份谱中。注意三台谱仪各自独立启停与保存，保存前请核对当前仪器名称与实际曝光。

1. **两臂宽窗能谱观测与单臂谱性质检验**：
   - 在装置页选择“²²Na 寿命测量”、样品“铝”、保持默认宽能窗（0–1536 keV），开启定时链路输出。
   - 分别打开“起始臂能谱仪”与“停止臂能谱仪”，各采集 10 s 并保存（也可同时开启两台谱仪同步采集），识别 1274.5 keV 提示峰与 511 keV 湮没峰及其低能康普顿连续谱；可利用 511 keV 与 1274.5 keV 两峰在各自能谱仪上建立两点 keV 能量刻度便于读数。
   - 将起始能窗收紧至 **1275 ± 80 keV**、停止能窗收紧至 **511 ± 45 keV**，清空后重新采集 10 s 起始臂与停止臂能谱，确认两台单臂能谱仪显示的仍是未经能窗剪切的完整单臂能谱（等曝光下保留完整全能峰与康普顿连续谱，谱形与总计数率在统计涨落内一致）。
2. **提示延迟时间刻度与时间分辨率测定**：
   - 先保存并清空时间差谱仪，在装置页将源模式切至“提示参考”、定时预设保持“快定时”、提示延迟设为 **0 ns**（能窗可保持宽窗或推荐紧窗），在“时间差谱仪”采集 10 s 并保存、清空。
   - 将提示延迟改为 **4 ns**，采集 10 s 并保存。
   - 在时间差谱仪右栏“谱分析”中分别对 0 ns 与 4 ns 两份提示谱的孤立峰选定 ROI 读取峰心道号 c₀、c₄，在“两点时间刻度”中填入 (c₀, 0) 与 (c₄, 4)，应用并保存时间刻度（单位 ns）；由导出数据求出快定时提示峰的半高全宽（FWHM，单位 ns）。
   - 清空当前谱，将定时预设切至“宽响应”、提示延迟设回 **0 ns**，采集 10 s 并保存，确认同一时间刻度保持适用、道宽未变，而提示峰宽显著增大；随后将定时预设切回“快定时”。
3. **能窗筛选对照与本底核对**：
   - 保持“快定时”与已保存的时间刻度，切回“²²Na 寿命测量”、样品“铝”。
   - 先在**宽窗**（起始 1275 ± 1536 keV、停止 511 ± 1536 keV）下用时间差谱仪采集 60 s 并保存、清空；再收紧至**推荐紧窗**（起始 1275 ± 80 keV、停止 511 ± 45 keV）采集 60 s 并保存、清空（可选再测仅收紧单臂能窗的对照谱，验证收紧任一门均不会增加符合计数）。
   - 保持推荐紧窗，将源模式切至“本底（源移出）”，采集 60 s 本底对照谱并保存、清空，确认移出放射源后环境偶然符合计数极低。
4. **三种样品寿命谱采集（60 s 紧窗）**：
   - 保持“²²Na 寿命测量”、“快定时”、推荐紧窗（起始 1275 ± 80 keV、停止 511 ± 45 keV）与同一时间刻度，除上面已保存的 60 s **铝**紧窗谱外，依次将样品切换为 **PMMA** 与 **PE**，各在时间差谱仪采集 60 s 并逐一暂停、保存与清空。
   - 从“实验记录”导出全部所需道谱（CSV/JSON）与时间刻度，或下载整场 \`.nuclemu\` 文件用于本地拟合。**注意单项交换 CSV 的跨窗汇总**：从“实验记录”勾选单项道谱导出的交换 CSV 按采样窗逐道写出（每个采样窗列出全部道并重复标注该窗的 \`exposure_s\`），本地分析时须先按道号（\`channel\`）跨全部采样窗（\`window\`）累加 \`counts\`，而每个 \`window\` 的 \`exposure_s\` 只计一次再求和为总实际曝光。

两台能谱仪覆盖 0–511 道（keV），时间差谱仪覆盖 0–1023 道（ns），导出均包含全道及零计数道。多仪器独立启停、保存截止点、载入与重开通用操作见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页设为“²²Na 寿命测量”、样品“铝”、默认宽窗、快定时，开启定时链路输出。分别在“起始臂能谱仪”与“停止臂能谱仪”定时采集 10 s，保存为 \`START-WIDE\` 与 \`STOP-WIDE\` 并清空。
2. 将起始能窗设为 \`1275 ± 80 keV\`、停止能窗设为 \`511 ± 45 keV\`，再次在两台能谱仪各采集 10 s（\`START-TIGHT\`、\`STOP-TIGHT\`），确认等曝光下两臂完整峰与连续谱形未被能窗截断、总计数率在泊松统计误差内一致；清空。
3. 将源模式切至“提示参考”、保持快定时，在“时间差谱仪”分别于提示延迟 **0 ns** 和 **4 ns** 各定时采集 10 s，保存为 \`PROMPT-0-FAST\` 与 \`PROMPT-4-FAST\`（每谱测完先保存再清空）。由两峰 ROI 重心建立并保存时间刻度 \`TCAL\`。
4. 将定时预设切至“宽响应”、提示延迟设为 **0 ns**，定时采集 10 s 保存为 \`PROMPT-0-BROAD\` 并清空，对比快定时与宽响应的提示峰宽；随后切回“快定时”。
5. 将源模式切回“²²Na 寿命测量”、样品“铝”，先在默认宽窗下用时间差谱仪定时采集 60 s 保存为 \`AL-WIDE\` 并清空；再将能窗设为推荐紧窗（起始 \`1275 ± 80 keV\`、停止 \`511 ± 45 keV\`），定时采集 60 s 保存为 \`AL-TIGHT\` 并清空。
6. 保持推荐紧窗与快定时，将源模式切至“本底（源移出）”，定时采集 60 s 保存为 \`BG-TIGHT\` 并清空。
7. 切回“²²Na 寿命测量”、推荐紧窗、快定时，依次切换样品为“PMMA”与“PE”，在时间差谱仪各定时采集 60 s，分别保存为 \`PMMA-TIGHT\` 与 \`PE-TIGHT\`（切换前先保存再清空）。
8. 从“实验记录”导出全部道谱（CSV/JSON）与时间刻度 \`TCAL\`，并下载整场 \`.nuclemu\` 存档用于课后本地分析（若使用单项导出 CSV，须按 \`channel\` 跨 \`window\` 累加 \`counts\`，每窗 \`exposure_s\` 只计一次）。

不同次采集存在泊松统计涨落，不要求复现同一组随机整数；重开实验后应以已保存记录的截止曝光与导出原始道谱填表。

## 原始记录表

日期：________　记录人：________　设备：________

时间刻度名称（\`TCAL\`）：________　刻度斜率（道宽 b） / (ns/道)：________　零点道号 c₀：________

### 表 1：提示延迟时间刻度与系统时间分辨率记录（提示参考，10 s）

| 记录名 | 定时预设 | 提示延迟 / ns | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算时间 / ns | 提示峰 FWHM / ns |
|---|---|---:|---:|---|---:|---:|---:|---:|
| PROMPT-0-FAST | 快定时 | 0 | | | | | | |
| PROMPT-4-FAST | 快定时 | 4 | | | | | | |
| PROMPT-0-BROAD | 宽响应 | 0 | | | | | | |

### 表 2：双能窗筛选与本底对照记录（快定时，60 s）

| 记录名 | 源模式与样品 | 起始能窗 / keV | 停止能窗 / keV | 实际曝光 / s | 时间谱总计数 | 时间谱总率 / s⁻¹ | −3 至 −1 ns 侧带总计数 | 每道偶然本底 / (次/道) |
|---|---|---|---|---:|---:|---:|---:|---:|
| AL-WIDE | ²²Na · 铝 | 1275 ± 1536 | 511 ± 1536 | | | | | |
| AL-TIGHT | ²²Na · 铝 | 1275 ± 80 | 511 ± 45 | | | | | |
| BG-TIGHT | 本底（源移出） | 1275 ± 80 | 511 ± 45 | | | | | |

### 表 3：三种样品寿命谱分析记录（²²Na，快定时，推荐紧窗 1275 ± 80 / 511 ± 45 keV，60 s）

| 记录名 | 样品 | 实际曝光 / s | 时间谱总计数 | −3 至 −1 ns 每道本底 | 扣本底后质心偏移 / ns | 长尾拟合寿命 τ_长（t ≥ 1.5 / 2.0 / 2.5 ns） / ns | 卷积拟合或备注 |
|---|---|---:|---:|---:|---:|---|---|
| AL-TIGHT | 铝 | | | | | —（短寿命，可用质心偏移单独交付，或补做提示卷积拟合） | |
| PMMA-TIGHT | PMMA | | | | | ____ / ____ / ____ | |
| PE-TIGHT | PE | | | | | ____ / ____ / ____ | |

填表时须使用各已保存记录的截止曝光与导出数据；未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. **两臂能谱与双能窗效果**：绘制 \`START-WIDE\` 与 \`STOP-WIDE\` 能谱图，标出 1274.5 keV 提示峰、511 keV 湮没峰及其康普顿边，并在相同曝光下比较 \`START-TIGHT\`、\`STOP-TIGHT\` 与宽窗单臂谱是否保留完整全能峰与康普顿连续谱、谱形与计数率在泊松统计误差内一致（先后两次顺序独立重采存在正常泊松涨落，不要求逐道整数相等）。结合表 2 中 \`AL-WIDE\`、\`AL-TIGHT\` 与 \`BG-TIGHT\` 的总计数率及 −3 至 −1 ns 侧带偶然本底，定量说明收紧双能窗如何在保留核心全能峰符合事件的同时大幅压低偶然符合本底。
2. **时间刻度、道宽与分辨率分辨**：给出 0 ns 与 4 ns 提示谱建立的线性时间刻度方程及道宽 b（ns/道）；由 \`PROMPT-0-FAST\` 与 \`PROMPT-0-BROAD\` 分别拟合高斯提示峰求得两种定时预设的 FWHM 与 σ（单位 ns），说明为什么改变定时响应预设只影响时间分辨率而不改变道宽。
3. **三样品半对数寿命谱对照与负时间侧带本底**：将 \`AL-TIGHT\`、\`PMMA-TIGHT\`、\`PE-TIGHT\` 按实际曝光归一后绘制在同一张半对数图（纵轴为对数每道计数率，横轴为时间 ns）上，并叠加 \`PROMPT-0-FAST\` 提示峰作参考。说明负时间区域为何会出现计数，以及用 −3 至 −1 ns 侧带估算每道偶然本底的物理前提与统计不确定度：
   \`\`\`text
   u(b_每道) = sqrt(N_侧带) / M_侧带        （次/道）
   \`\`\`
4. **短寿命分析与聚合物长尾拟合稳定性**：
   - 对铝样品（\`AL-TIGHT\`），允许仅用质心偏移法单独交付：在包含主峰的有限区间（如 −1 ns 至 +2 ns）内计算扣除平坦偶然本底后的时间谱质心相对 0 ns 提示峰心的偏移量，给出含源包封贡献的有效正电子寿命估计及不确定度，并说明源包封与有限区间截断对结果的影响；若选用指数模型进一步拟合铝谱，则必须结合实测快定时提示响应做高斯-指数卷积拟合（有限区间内按实际箱边积分），不得跳过提示响应直接作纯指数拟合；
   - 对 PMMA 与 PE，先以 t ≥ 1.5 ns 区间作单指数加常数本底拟合（或扣除侧带本底后作加权单指数拟合），再依次将拟合左边界移至 t ≥ 2.0 ns 与 t ≥ 2.5 ns，记录拟合长寿命的变化趋势与不确定度，解释为何左边界过靠前时表观长寿命会偏短，并比较 PMMA 与 PE 的邻正电子素长寿命大小顺序。
5. **物理思考**：
   - 为什么不能只分别记录起始臂能谱和停止臂能谱，再事后从这两张直方图里扣出 1275 keV 和 511 keV 区域来构造双门时间差谱？如果把起始能窗错设在 511 keV 附近、把停止能窗错设在 1275 keV 附近，时间差谱中还会出现真寿命峰吗？
   - 结合自由电子密度与自由体积孔穴的物理图像，解释为什么铝样品几乎只见紧邻零点的短寿命峰，而 PMMA 与 PE 呈现长达数纳秒的指数尾巴；为什么真实测量中样品外的源包封材料也会引入额外的中等寿命贡献？

## 公开参考

- [DDEP — ²²Na Decay Data Evaluation](https://www.bipm.org/documents/20126/53814638/Monographie%20BIPM-5%20-%20Volume%205%20%282010%29.pdf/16dbe6ec-914a-9228-ed5a-8dcb9cea7de0#page=29)（²²Na 的 1274.537 keV 提示 γ 射线衰变数据）
- [NIST Positron Annihilation Lifetime Spectrometer](https://www.nist.gov/laboratories/tools-instruments/positron-annihilation-lifetime-spectrometer)（台式 PALS 系统时间分辨率与 Kapton 包封源参考背景）
- [ORTEC Model 567 TAC/SCA Manual §5.1（印刷第 9 页）](https://www.manualslib.com/manual/1875886/Ortec-567.html?page=15)（利用已知停止延迟峰位差建立时间刻度及由提示峰宽求系统时间分辨率）
- [NC State Positron User Facility](https://nrp.ne.ncsu.edu/user-facilities-services/positron-user-facility/) · [Polyethylene PALS Study (PMC10857360)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10857360/) · [Al and Reference Materials PALS Study](https://bamsjournal.com/article/549091/en)（金属直接湮没与聚合物正电子素拾取湮没寿命物理背景）
`,kc=`# X 射线能谱与衰减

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
`,wc=`# 本地浏览器实验台

在仓库目录运行 \`python -m nuclemu gui\`，本机服务会打开浏览器实验目录。保持终端打开，结束时按 Ctrl+C 停止服务；已安装的包也可直接运行 \`nuclemu gui\`。

## 选择课程与装置

先在目录页阅读实验简介，再点击卡底“进入实验”开始新实验；完整学生手册可随时从实验内左栏“实验资料”阅读。新实验默认为空源座；有箔架、吸收体支架、散射体或散射靶架的实验默认为空箔架、空吸收体、无散射体或无靶，源与样品分别装入。左栏依次切换装置、绑定仪器、实验记录和实验资料；右栏“操作面板”用于修改开放参数，“装置介绍”用于查看所选器材说明，右上“装置与接线”提供整机连接概览。选择探测器后仍停留在装置页，选择读出仪器后可点击“打开仪器”。

探测输出开关控制送往仪器的电信号，仪器自身的“开始／继续”与“暂停”控制采集门。输出关闭但采集门开启时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；β 吸收、放射性计数统计、康普顿散射、卢瑟福散射、相对论电子的动量与动能、闪烁探测器的 γ 射线测量、X 射线能谱与衰减、穆斯堡尔透射谱与正电子湮没寿命谱中空源座（或源移出）而探测输出开启用于测量本底（康普顿散射与卢瑟福散射亦可装源无靶核对本底），活化与半衰期中样品处于“移出”空架位置且探测器输出开启用于测量本底。顶栏“仿真”可调整仿真倍率（每现实秒推进的仿真秒数），所有数据分析均以仪器记录的实际曝光为准。

装置动画仅用于直观辨认当前器材状态，转臂角度按装置设置显示。粒子与环境短迹仅作定性示意，不参与测量抽样；开闭动画不会改变任何测量读数。

## 采集与查看资料

同一装置可接入多台仪器。切换仪器只改变当前查看的面板，其他已经开门的仪器仍会采集。保存前请核对仪器名称和实际曝光。没有专用教材时，“实验资料”显示这门课的说明和操作步骤。

如果工作台提示统计窗过短或一次需要结算的采样区间过多，仿真会暂停，已结算的读数保留。可以延长统计窗、降低仿真倍率或暂停相应仪器，再点“恢复仿真”。也可以先保存读数并下载整场实验。

仪器默认普通采集模式，空数据时按“开始测量”，已有曝光时按“继续测量”，暂停后已有读数保留。定时与定计数模式在当前仪器面板设置目标，针对本轮累计曝光或累计计数；定计数在完整统计窗末判断，最终计数可能略高于目标，分析须使用实际读数。暂停或到达目标上限时均不会自动保存。

多道谱仪右栏可在“采集”和“谱分析”间切换，采集状态与暂停按钮始终可达。选定当前谱或已保存谱后，输入 ROI 起止道（含两端）并点击“计算 ROI 重心”。重心按区内计数加权，区内计数为零时无法求出。结果对应本次所选谱、道界、截止曝光与刻度；续采或更改选区、刻度后，请主动重算。需要重开后复算时，请先保存原谱。

建立两点刻度时，按道号从小到大填写两点，物理值使用谱仪标出的单位。α 实验、康普顿散射、相对论电子的动量与动能与闪烁探测器的 γ 射线测量的横轴均为能量，单位为 MeV；X 射线能谱与衰减的横轴同样为能量，单位为 keV；穆斯堡尔透射谱的多道定标器使用 0–511 道，横轴为速度，单位为 mm/s；正电子湮没寿命谱配备三台独立谱仪，起始臂能谱仪与停止臂能谱仪使用 0–511 道、横轴为能量（keV），时间差谱仪使用 0–1023 道、横轴为时间（ns）。应用后手动保存刻度，尚未关联刻度且适用的已保存谱会关联本次刻度。有效刻度将整个道号范围映射为物理坐标；没有适用刻度时，仍可读取道谱和 ROI 道重心。

在相对论电子的动量与动能实验中，磁谱仪选动量与多道能量谱仪为两套独立观测，能量刻度仅取决于探测器与多道电子学，切换磁感应强度或弯转半径后原刻度保持有效。在闪烁探测器的 γ 射线测量中，能量刻度按所选谱本身记录的采集高压判断是否适用：在 900 V 下新采的谱不适用 800 V 刻度并自动退回道号显示，而此前在 800 V 保存的谱即便面板旋钮已改至 900 V 仍适用该 800 V 刻度；若同一份谱混采了多个不同高压，即便再把旋钮切回 800 V 也仍无有效刻度。在 X 射线能谱与衰减中，能量刻度以 keV 为单位，仅取决于固定增益的硅 PIN 探测器与多道电子学，切换源模式、吸收材料或片数后原刻度保持适用（取决于所选谱是否已关联或应用有效刻度）。在穆斯堡尔透射谱中，两点线性速度刻度仅用于单程等加速度谱，并按所选谱记录的最大驱动速度与驱动模式绑定：同一单程扫描工况下切换不同吸收体保持适用，改变最大驱动速度或切换至往返模式后，新谱自动退回道号显示而原工况已保存的历史谱仍保留各自绑定的刻度；仪器同时仅维护一份当前生效刻度，若在另一速度范围应用了新刻度后再切回原范围采集新谱，须先从“实验记录”导出原刻度 JSON 并点击“载入刻度”（或重新填写两点并点击“应用刻度”）；往返谱按原始道号显示供导出分程分析。此外，穆斯堡尔共振呈现透射低谷而非正峰，应先导出空吸收体谱与样品谱在本地基线归一并定位谷心，再回填道号完成两点速度刻度。在正电子湮没寿命谱中，三台谱仪（起始臂能谱仪、停止臂能谱仪、时间差谱仪）均使用空条件固定映射刻度，切换样品、能窗、停止参考延迟或定时响应预设后已建刻度保持适用；定时链路的单一输出开关同时启闭三路信号，三台谱仪各自独立启停、累计实际曝光、保存与导出，且收紧双能窗只筛选时间差谱中的同一事件对、不剪切两台单臂能谱仪的全能谱。叠加的参考谱按其自身的刻度和工况判断。前五门能谱课与正电子湮没寿命谱的时间差谱仪使用 0–1023 道，穆斯堡尔透射谱与正电子湮没寿命谱的两台单臂能谱仪使用 0–511 道，导出均包含全道及零计数道。具体步骤见[α学生章](alpha.md)、[康普顿散射学生章](compton.md)、[相对论电子学生章](relativistic.md)、[闪烁探测器 γ 测量学生章](scintillation.md)、[X 射线能谱与衰减学生章](xray.md)、[穆斯堡尔透射谱学生章](mossbauer.md)和[正电子湮没寿命谱学生章](pals.md)。

在 β 吸收与放射性计数统计中，计数器面板左侧为 A 通道、右侧为 B 通道，是仿真提供的同工况并行独立重复采样教学机制。每通道大读数下方设置本通道单次曝光窗长，大读数显示最近一个完整曝光窗的计数（尚无完整窗时显示“—”），下方列表逐行记录窗号、实际曝光与整数计数。整机共用一组“开始测量／继续测量”“暂停测量”控制与右栏共同采集模式/目标，保存、清空和载入均一次作用于整台计数器。运行中修改窗长时，当前窗按原长收完，下一窗启用新值；采集中换源或（适用时）换箔会使跨越变更时刻的窗包含前后工况。工作台只保存原始整数计数与实际曝光，本底扣除在本地完成。具体测量步骤见[β学生章](beta.md)和[计数统计学生章](counting.md)。

在卢瑟福散射中，散射计数器采用单窗计数模式，同样显示最近完整曝光窗的大读数及逐窗实际曝光与整数计数，支持手动、定时与定计数采集。建议每完成一个散射角先暂停保存并清空后再转动探测器；若在采集中途改角，跨变更时刻的统计窗会混合前后角度工况。工作台同样仅导出原始整数计数与实际曝光，本底扣除与角分布分析在本地完成。具体测量步骤见[卢瑟福散射学生章](rutherford.md)。

在闪烁探测器的 γ 射线测量中，同一台 NaI(Tl) 闪烁探测器的单一输出开关同时向“多道谱仪”与“积分计数器”供出同批脉冲信号，两台仪器分别拥有独立的采集门、模式设置、保存、清空与载入控制。高压扫描与甄别阈值扫描在积分计数器上逐点完成，能谱标定与铅吸收衰减在多道谱仪上完成；切换查看另一台仪器不会暂停已经开门的仪器，保存前请核对仪器名称与工况。

在活化与半衰期中，富集 ¹⁰⁹Ag 箔与天然银箔两片银箔保留独立库存，样品依次经历照射、转移、等待并进入“计数就绪”几何；单窗计数器（默认 10 s 窗）逐窗记录窗号、实际曝光、绝对实验室时间起止与通道 0 整数总计数。请区分顶栏“暂停仿真”（冻结实验室时钟与照射/转移/等待/衰变）与仪器“暂停采集”（仅关采集门，样品继续衰变）；常规分组计数应待“计数就绪”后再开门，本底扣除与半衰期拟合在本地完成。具体测量步骤见[活化与半衰期学生章](activation.md)。

从左栏“实验资料”可随时阅读与独立手册一致的正文；采集中切去阅读不会暂停仪器，返回后请注意核对新增曝光与当前操作对象。键盘焦点位于“采集／谱分析”页签时，可用左右方向键或 Home、End 键切换。同一实验若在多个页面打开，未修改的采集设置会跟随已应用值；正在编辑时若另一页更新了设置，应先核对并重新应用，再开始采集。

## 保存、清空和载入测量

点击仪器“保存”会打开命名窗口，预填实验短码与时间，可接受、修改或取消。命名窗口显示按“保存”那一刻的截止曝光，命名期间仪器可继续采集；稍后确认仍保留按键时的截止快照，取消则不新增记录。后续续采不会改写已保存记录，同一轮在 3 s 与 5 s 分别保存得到的是共享前 3 s 的重叠累计快照，不能当作独立曝光相加。β 吸收与计数统计的计数器一次保存 A、B 两通道读数，允许两侧行数不同；表中已有计数的部分曝光窗按实际值保留，不补成完整窗，真正 0 s 且无读数的一侧留空不造记录。

在“实验记录”中可为记录改名（同名记录按内部稳定身份区分，改名不影响刻度或来源关联）。清空仪器时，若存在未保存读数，系统提供“保存并清空”“直接清空”“取消”三个选项；零计数但已有实际曝光也属于有效测量数据。β 吸收与计数统计的清空同时作用于 A、B 两通道，保留各通道窗长与预设。

点击仪器“载入测量数据”可从本场记录或本地文件恢复相符的仪器读数，再从恢复值继续测量。若目标已有曝光，系统会先询问是否覆盖，取消或文件无效时保留原读数。整机计数记录一次恢复 A、B，缺测侧留空；若有部分曝光窗，先按原定窗长收完该窗，再采用仪器已应用的后续窗长。只需对照时可用“叠加参考谱”；只需换算道号时用“载入刻度”。

## 下载与重开

“实验记录”的“导入记录”仅将文件加入本场缓存，不改变当前仪器读数。每条记录按类型、仪器与实际曝光标识，可展开核对工况；勾选后点击“导出所选”，单项导出为 CSV 或 JSON（刻度为 JSON），多项打包为 ZIP。β 吸收与计数统计的整机记录在导入列表中显示为一条记录，同时保留 A、B 两通道数据。

道谱 CSV 的 \`quantity\`、\`unit\`、\`coordinate\` 分别记录物理量、单位和该道的物理坐标。没有适用刻度时，坐标留空，原道号和计数仍可用于分析；纯计数记录的三列均留空。导入时请使用“导出所选”生成的单项文件。当前工作台只接受当前格式的实验、测量记录和刻度，早期版本文件会被拒绝。

通过“下载整场实验”或顶部“文件 → 保存实验”可下载 \`.nuclemu\` 文件，包含本场全部已保存记录、装置末态、采集轮次与设置变更历史（勾选框仅影响单项导出）。未手动保存的采集轮次仅留存曝光元数据，没有原始读数，不能补零。默认下载文件名带实验短码（α 能损为 \`AEL\`，β 吸收为 \`BABS\`，放射性计数统计为 \`RCS\`，康普顿散射为 \`COMP\`，卢瑟福散射为 \`RUTH\`，相对论电子的动量与动能为 \`REL\`，闪烁探测器的 γ 射线测量为 \`GSC\`，X 射线能谱与衰减为 \`XSA\`，穆斯堡尔透射谱为 \`MOSS\`，活化与半衰期为 \`AHL\`，正电子湮没寿命谱为 \`PALS\`）与现实保存时间；导入按文件内容校验，不依赖文件名。

文件菜单依次提供“载入实验”“保存实验”“退出实验”。退出时若存在未下载数据会询问“退出前是否保存实验？”，提供“保存”“放弃”“取消”；取消返回当前实验；若取消保存或软件报告写入失败，当前实验不会退出。发起下载后请确认文件已下载到手，再按“确认退出”。重新载入 \`.nuclemu\` 后仪器处于待机状态、当前曝光从 0 s 开始，可先浏览已保存记录。例如 3 s 保存后续采至 5 s 但未保存，重开只保留 3 s 测量与这一轮曾到 5 s 的元数据，不会自动载入快照；若需在旧读数基础上续采，请在仪器界面显式执行“载入测量数据”。
`,xi=new Map([["activation",fc],["alpha",mc],["beta",_c],["counting",hc],["compton",pc],["rutherford",gc],["relativistic",vc],["scintillation",bc],["mossbauer",yc],["pals",xc],["xray",kc]]),Mc=new Map([...[...xi].map(([e,t])=>[`${e}.md`,t]),["gui.md",wc]]);function zs(e){return Mc.get(e)??""}function $c(e){return xi.get(e.id)??[...new Set([e.description,...e.guide].filter(t=>t.trim()))].join(`

`)}function Rc(e){return[...e.matchAll(/^(#{2,6})\s+(.+)$/gm)].flatMap((t,n)=>t[1].length===2?[{id:"student-section-"+n,title:t[2]}]:[])}function Cc(e){const t=(xi.get(e.id)??"").split(/\r?\n/),n=t.findIndex(i=>/^##\s+(?:实验)?简介与目的\s*$/.test(i));if(n<0)return"";const s=t.findIndex((i,o)=>o>n&&/^##\s/.test(i));return t.slice(n+1,s<0?void 0:s).join(`
`).trim().replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[`*]/g,"")}const Sc=new Map([["energy","能量"],["velocity","速度"],["time","时间"]]);function on(e){return Sc.get(e)??e}const Tc=new Intl.NumberFormat("zh-CN",{maximumFractionDigits:3}),Ac=new Intl.NumberFormat("zh-CN",{maximumSignificantDigits:3});function ke(e){return(e!==0&&Math.abs(e)<.001?Ac:Tc).format(e)}function Vc(e){return e.end_s-e.start_s}function Nc(e,t){return"测量 "+e.acquisition+" · 段 "+(t+1)}function Ec(e,t){const n=e.options?.find(s=>s.value===t);return n?n.label:ke(t)+(e.unit?" "+e.unit:"")}function Ic(e,t){return e.parameters.map(n=>n.label+" "+Ec(n,t[n.key])).join(" · ")}function ki(e){return e.target.value}function bt(e,t,n,s,i,o=e,r=0){return{x:e,y:t,width:n,height:s,angle:r,caption:{x:o,y:i}}}function Qt(e,t,n){const s=t*Math.PI/180;return{x:e.x+n*Math.cos(s),y:e.y-n*Math.sin(s)}}const as={width:256,height:232,beamX:248,axis:80,foot:223},cs={width:256,height:160,beamX:248,axis:80},Gn={width:128,height:320,beamX:64,axis:156,foot:313,slot:[20,45,108,267]},Qs={width:320,height:136,beamX:8,axis:52,foot:126,cableX:312},ei={width:320,height:104,beamX:8,axis:52,cableX:312},Oc={"source-side":as,"source-empty-side":as,"holder-side":Gn,"detector-side":Qs,"source-top":cs,"source-empty-top":cs,"detector-top":ei};function wt(e,t,n,s,i=n.x,o=0){const r=Oc[e],l=n.y+(r.height/2-r.axis)*t,a=u=>Qt(n,o,(u-r.width/2)*t);return{...bt(n.x,l,r.width*t,r.height*t,s,i,o),image:"/part-"+e+".webp",beam:a(r.beamX),cable:"cableX"in r?a(r.cableX):void 0}}function ks(e,t,n,s,i,o,r){const{source:l,detector:a}=i;for(const u of o){const d=o.length>1,p=u==="mca",v=p?d?230:250:d?144:196,w=v*(p?416/560:480/426),M=d?p?108:374:248;i[p?"mca":"counter"]=bt(849,M,v,w,d?M+108:415)}return{plane:e,particle:t,loaded:n,direct:s,parts:i,readouts:o,label:r,window:l.beam,entrance:a.beam,outlet:a.cable}}function bn(e,t,n,s){const i=s?.kind==="mossbauer"?s.sample:void 0,o=i!==void 0,r=e==="xray",l=e==="gamma"&&!o,a=t===2,u=248,d=.6,p=415,v=wt(t?"source-side":"source-empty-side",d,{x:113,y:u},p),w=wt("detector-side",d,{x:548,y:u},p),M=u+(as.foot-as.axis)*d,x=u+(Qs.foot-Qs.axis)*d,L=(M-u)/(Gn.foot-Gn.axis),T=wt("holder-side",L,{x:318,y:a?101:u},p),[y,R,V,Y]=Gn.slot,U=(V-y)*L,H=i!==void 0?i:s?.kind==="xray"?s.material:l?"Pb":"Al",O=n===void 0&&!o?void 0:{material:H,count:n??+!!i,center:T.beam,height:(Y-R)*L,width:i?22:n?Math.min(U-2,6+(l?2*n:6*Math.sqrt(n))):0},te=l?["mca","counter"]:[o||r||e==="alpha"?"mca":"counter-dual"];let ce;return o?ce=t?"穆斯堡尔源经吸收体支架照射比例计数器":"空源座":r?ce=t?a?"X 射线刻度参考源直达硅 PIN 探测器":"Mo 靶 X 射线经吸收片架照射硅 PIN 探测器":"空源座，无入射 X 射线束":l&&(ce=t?a?"γ 刻度参考源直达 NaI(Tl) 探测器":"Cs-137 γ 源经铅吸收片架照射 NaI(Tl) 探测器":"空源座"),ks({kind:"linear-bench",sheet:O,rail:M,saddle:x,axialDrive:o},e,!!t,a,{source:v,detector:w,...O?{[e==="gamma"||r?"absorber":"foil"]:T}:{}},te,ce)}function Pc(e,t){const s=wt("source-side",.63,{x:140,y:232},391),i=wt("detector-side",.58,{x:621,y:232},391),r=bt({removed:380,irradiating:265,irradiated:265,transferring:394,waiting:433,ready:475}[e],e==="removed"?154:232,65,90,391),l=e==="irradiating",a=ks({kind:"activation-bench",phase:e},l?"pulse":"electron",l||e==="ready",!1,{source:s,irradiator:s,detector:i,sample:r},["counter"],t),u={x:r.x,y:r.y};return l?a.entrance=u:a.window=u,a}function ti(e,t,n,s){const i=t===2,o=i?0:s,r={x:342,y:290},l=176,a=.4,u=Qt(r,o,l),d=e?void 0:i?"γ 刻度参考源直达 NaI(Tl) 探测器":t?n?`入射 γ 光子经铝散射柱散射，探测角 ${o}°`:`入射 γ 光子到达空靶位，探测臂 ${o}°`:`空源座，探测臂 ${o}°`;return ks({kind:"rotary-plane",chamber:e,target:n,center:r,angle:o,track:l},e?"alpha":"gamma",!!t,i,{source:wt(t?"source-top":"source-empty-top",a,{x:147,y:r.y},529,100),target:bt(r.x,r.y+(i?54:0),60,66,424),detector:wt("detector-top",a,u,529,598,o)},[e?"counter":"mca"],d)}function Fc(e,t,n){const s=e===2,i=31*t,o={x:338,y:286},r=.48,l=s?176:i,a=o.y+28,u=e?s?"γ 能量刻度参考源直达能量探测器":`β 电子经磁谱仪偏转，弯转半径 ${t} cm`:"空源座，无入射束";return ks({kind:"magnetic-plane",center:o,radius:i,field:n},s?"gamma":"electron",!!e,s,{source:wt(e?"source-top":"source-empty-top",r,{x:o.x-l,y:s?392:a+(cs.beamX-cs.width/2)*r},531,o.x-l,s?0:90),magnet:bt(o.x,o.y-104,460,208,38),detector:wt("detector-top",r,{x:o.x+l,y:s?392:a+(ei.width/2-ei.beamX)*r},531,o.x+l,s?0:-90)},["mca"],u)}function Bc(e,t){const n={x:135,y:289},s=(u,d)=>{const v=Math.atan2(n.y-u,359-n.x)*180/Math.PI;return wt("detector-top",.47,{x:359,y:u},d,359,v)},i=s(153,217),o=s(431,490),r=u=>bt(863,u,147,109,u+65),l=bt(652,289,138,62,362,687),a={source:bt(n.x,n.y,120,113,372),start_detector:i,stop_detector:o,start_gate:bt(535,199,116,45,257,500),stop_gate:bt(535,379,116,45,437,500),timing:l,start_mca:r(96),time_mca:r(289),stop_mca:r(478)};return{plane:{kind:"coincidence-plane",mode:e,sample:t,arms:[{id:"start",entrance:i.beam,outlet:i.cable},{id:"stop",entrance:o.beam,outlet:o.cable}],readoutPorts:{start_mca:i.cable,stop_mca:o.cable,time_mca:{x:l.x+l.width/2,y:l.y}}},parts:a,readouts:[],particle:"gamma",loaded:e===1,direct:e===2,window:n,entrance:i.beam,outlet:i.cable,label:e===1?"同一源和样品位置分别向起始臂与停止臂送出光子":e===2?"共同提示参考向两条定时链路送出信号":"源移出，测量本底"}}function Lc(e,t){const{plane:n,outlet:s}=e,i=`M${s.x} ${s.y}`;if(n.kind==="rotary-plane"){const l=Qt(n.center,n.angle,243),a=Qt(n.center,n.angle-3,243),u=Qt(n.center,-8,243);return`${i} Q${l.x} ${l.y} ${a.x} ${a.y} A243 243 0 0 1 ${u.x} ${u.y} Q582 343 608 343 C661 343 663 ${t.y} ${t.x} ${t.y}`}if(n.kind==="magnetic-plane"&&!e.direct)return`${i} C${s.x} 506 650 465 650 371 Q650 ${t.y} ${t.x} ${t.y}`;const o=(s.x+t.x)/2;return`${i} C${o} ${s.y} ${o} ${t.y} ${t.x} ${t.y}`}function ni(e){return e?"已装源":"空源座"}function St(e,t){return e.course.parameters.find(n=>n.key===t)?.options?.find(n=>n.value===e.settings[t])?.label??""}function Rr(e,t){const n=t?.thickness_um,s=t?.areal_density_g_cm2;if(n==null)return[];const i=[{label:"样品",value:e},{label:"总厚度",value:`${n} µm`}];return s!=null&&i.push({label:"面密度",value:`${Number((s*1e3).toPrecision(5))} mg/cm²`}),i}function ro({settings:e,particleFlow:t},n){const s=e.source_present!==0,i=e.foil_count,o=i===0?"空箔架":`铝箔（Al）· ${i} 片`;return{statuses:{source:ni(s),foil:o},summaries:{foil:Rr(o,t)},scene:bn(n?"alpha":"electron",Number(s),i)}}const Dc=[null,"α-Fe","SS-310","SNP","α-Fe₂O₃"],Kc=new Map([["activation",{cover:{src:"/cover-activation-half-life.webp",alt:"金色中子射向银箔。箭头表示同一银箔移至 GM 计数工位，红色小球表示衰变发出的电子。定性示意，非按比例。"},setup:e=>{const t=e.particleFlow,n=t?.phase??"removed",s={removed:"已移出",irradiating:"照射中",irradiated:"照射结束待移位",transferring:"转移中",waiting:"等待就位",ready:"计数就绪"},i=[{label:"样品状态",value:s[n]}];return t?.phase_remaining_s&&i.push({label:"当前阶段剩余",value:`${ke(t.phase_remaining_s)} s`}),t?.irradiation_end_s!=null&&i.push({label:"停止照射时刻",value:`${ke(t.irradiation_end_s)} s`}),t?.cooling_s!=null&&i.push({label:"停止照射后",value:`${ke(t.cooling_s)} s`}),{statuses:{irradiator:n==="irradiating"?"照射中":"待机",sample:St(e,"sample"),detector:n==="ready"?"样品已就位":"空计数位"},summaries:{sample:i},scene:Pc(n,s[n])}}}],["alpha",{cover:{src:"/cover-alpha-energy-loss.webp",alt:"α 粒子符号进入铝原子结构，跨尺度示意，非按比例。"},setup:e=>ro(e,!0)}],["beta",{cover:{src:"/cover-beta-absorption.webp",alt:"β 粒子穿过铝吸收片，跨尺度定性示意，非按比例，点数和路径不代表实测计数。"},setup:e=>ro(e,!1)}],["counting",{cover:{src:"/cover-counting-statistics.webp",alt:"间隔不均的脉冲射向圆形接收面，表面各处分别闪光。定性示意，非按比例。"},setup:({settings:e})=>{const t=e.source_present!==0;return{statuses:{source:ni(t)},scene:bn("pulse",Number(t))}}}],["compton",{cover:{src:"/cover-compton-scattering.webp",alt:"γ 光子向上散射，波长变长，电子向下反冲。定性示意，非按比例。"},setup:e=>{const{source_mode:t,target_present:n,scattering_angle_deg:s}=e.settings,i=n===1;return{statuses:{source:St(e,"source_mode"),target:i?"铝散射柱":"无散射体",detector:t===2?"刻度直达":`${s}°`},scene:ti(!1,t,i?"Al":null,s)}}}],["mossbauer",{cover:{src:"/cover-mossbauer-spectroscopy.webp",alt:"源沿光轴往复运动。γ 射线穿过铁吸收体后，到达探测器的光子减少。定性示意，非按比例。"},setup:e=>{const{source_mode:t,absorber:n}=e.settings;return{statuses:{source:St(e,"source_mode"),absorber:St(e,"absorber")},scene:bn("gamma",t,void 0,{kind:"mossbauer",sample:Dc[n]??null})}}}],["pals",{cover:{src:"/cover-positron-annihilation-lifetime.webp",alt:"探测臂分别记录提示与湮没光子产生的脉冲，用两次脉冲的时间差测量寿命。"},setup:e=>{const{source_mode:t,sample:n,start_center_kev:s,start_half_width_kev:i,stop_center_kev:o,stop_half_width_kev:r,reference_delay_ns:l}=e.settings;return{statuses:{source:St(e,"source_mode"),start_gate:`${s} ± ${i} keV`,stop_gate:`${o} ± ${r} keV`,timing:t===2?`${l} ns 延迟`:St(e,"timing_profile")},scene:Bc(t,n)}}}],["relativistic",{cover:{src:"/cover-relativistic-electrons.webp",alt:"电子在磁场中沿圆弧飞向探测器表面。定性示意，非按比例。"},setup:e=>{const{source_mode:t,magnetic_field_mt:n,bend_radius_cm:s}=e.settings;return{statuses:{source:St(e,"source_mode"),magnet:`${n} mT · R = ${s} cm`,detector:"Al 窗 · "+(t===2?"刻度直达":t===1?"选动量束":"本底")},scene:Fc(t,s,n)}}}],["rutherford",{cover:{src:"/cover-rutherford-scattering.webp",alt:"多数 α 粒子从金原子核之间近乎直线穿过，一颗在靠近金核时发生大角偏转。跨尺度定性示意，非按比例。"},setup:e=>{const{source_present:t,target:n,scattering_angle_deg:s}=e.settings;return{statuses:{source:ni(!!t),target:St(e,"target"),detector:`${s}°`},scene:ti(!0,t,n===1?"Au":n===2?"Al":null,s)}}}],["scintillation",{cover:{src:"/cover-gamma-scintillation.webp",alt:"穿过铅板的 γ 光子变少，其中一个进入晶体，晶体内发出蓝白色闪光。定性示意，非按比例。"},setup:e=>{const{source_mode:t,lead_mm:n}=e.settings;return{statuses:{source:St(e,"source_mode"),absorber:n?`铅片 · ${n} mm`:"空片架"},scene:bn("gamma",t,n)}}}],["xray",{cover:{src:"/cover-xray-spectroscopy.webp",alt:"Mo Kα X 射线穿过薄铝箔后强度减弱，透射光到达硅探测器。定性示意，非按比例。"},setup:({settings:e,particleFlow:t})=>{const{source_mode:n,foil_count:s}=e,i=t?.material??"Al",r=`${{Al:"铝箔",Cu:"铜箔",Zr:"锆箔"}[i]}（${i}）· ${s} 片`;return{statuses:{source:n===2?"刻度参考源":n===1?"Mo 靶 · 35 kV":"空源座",absorber:n===2?"已让开光路":s?r:"空片架"},summaries:{absorber:Rr(r,t)},scene:bn("xray",n,s,{kind:"xray",material:i})}}}]]);function Cr(e){return Kc.get(e)}const Hc={id:"catalog"},jc={class:"heading"},qc={key:0,class:"catalog-empty"},Xc={id:"catalog-list"},Wc={class:"catalog-list"},Uc=["src","alt"],Yc={class:"course-body"},Gc={class:"course-question course-intro"},Zc={class:"course-actions"},Jc=["data-experiment","onClick"],zc=He({__name:"CatalogPage",props:{catalog:{}},emits:["open","load"],setup(e,{expose:t,emit:n}){const s=e,i=ee(()=>{const a=s.catalog.experiments.map(d=>({course:d,adapter:Cr(d.id),intro:Cc(d)})),u=new Map;for(const d of a){const{course:p}=d,v=p.course||"核物理实验";u.has(v)||u.set(v,[]),u.get(v).push(d)}return u}),o=n,r=J([]);function l(a){(r.value.find(d=>d.dataset.experiment===a)??r.value[0])?.focus()}return t({focusExperiment:l}),(a,u)=>(m(),_("section",Hc,[c("div",jc,[u[1]||(u[1]=c("h1",null,"实验目录",-1)),c("button",{id:"catalog-load",onClick:u[0]||(u[0]=d=>o("load"))},"从文件加载实验")]),e.catalog.experiments.length?X("",!0):(m(),_("p",qc,"没有可用实验。")),c("div",Xc,[(m(!0),_(ne,null,de(i.value,([d,p])=>(m(),_("section",{key:d},[c("h2",null,N(d),1),c("div",Wc,[(m(!0),_(ne,null,de(p,({course:v,adapter:w,intro:M})=>(m(),_("article",{key:v.id,class:"course"},[w||v.components.length?(m(),_("div",{key:0,class:Qe(["illustration",{"schematic-preview":!w}]),style:yt(w?void 0:{"--part-count":v.components.length})},[w?(m(),_("img",{key:0,src:w.cover.src,alt:w.cover.alt},null,8,Uc)):(m(),Je($r,{key:1,parts:v.components,edges:v.connections},null,8,["parts","edges"]))],6)):X("",!0),c("div",Yc,[c("h3",null,N(v.title),1),c("p",Gc,N(M||v.question),1)]),c("div",Zc,[c("button",{ref_for:!0,ref_key:"entryButtons",ref:r,class:"primary","data-experiment":v.id,onClick:x=>o("open",{experiment:v.id})},"进入实验",8,Jc)])]))),128))])]))),128))])]))}}),Ft=(e,t)=>{const n=e.__vccOpts||e;for(const[s,i]of t)n[s]=i;return n},Qc=Ft(zc,[["__scopeId","data-v-3a0d7c46"]]),eu={fill:"none",stroke:"#95a4af","stroke-width":"1.2","stroke-linejoin":"round"},tu={key:0},nu=["y"],su=["transform"],iu=["transform"],ou=["height"],ru=["y"],lu=["d"],au=["transform","data-sheet"],cu=["transform"],uu=["d"],du=["data-material"],fu=["x","width","y","height","fill"],mu={key:0},_u=["d"],hu={y:"-41",class:"material"},pu=["data-phase"],vu=["cx"],gu=["d"],bu=["transform"],yu=["transform"],xu=["fill"],ku=["transform","d","stroke"],wu=["transform"],Mu={y:"5"},$u=["d"],Ru=["d"],Cu={key:0,d:"M-16 0v54M16 0v54",class:"axis"},Su=["d"],Tu=["transform","data-angle"],Au=["width"],Vu=["transform"],Nu=["y","height"],Eu={key:2,r:"8",fill:"#f6f9fa"},Iu=["transform","data-target"],Ou={key:0,r:"17",fill:"url(#foil)"},Pu=["fill","stroke"],Fu={key:2,d:"M-11 0h22M0 -11v22"},Bu=["transform"],Lu=["opacity"],Du=["transform"],Ku=["transform"],Hu={key:0},ju=["d","data-radius"],qu=["transform"],Xu=["d"],Wu=He({__name:"BenchDrawing",props:{scene:{}},setup(e){const t=e,n=ee(()=>t.scene.plane),s=ee(()=>t.scene.parts.detector),i={Al:"url(#foil)",Cu:"#c78b68",Zr:"#8298ad",Pb:"#687484","α-Fe":"#485662","SS-310":"#d5dde2",SNP:"#8e4c35","α-Fe₂O₃":"#ad513f"};function o(l){return`translate(${l.x} ${l.y}) rotate(${-l.angle})`}function r(l,a,u){const d={x:0,y:0},p=Qt(d,a,l),v=Qt(d,u,l);return`M${p.x} ${p.y} A${l} ${l} 0 0 0 ${v.x} ${v.y}`}return(l,a)=>(m(),_("g",eu,[a[11]||(a[11]=c("defs",null,[c("linearGradient",{id:"porcelain",x2:".3",y2:"1"},[c("stop",{"stop-color":"#fbfaf7"}),c("stop",{offset:"1","stop-color":"#e5e8e9"})]),c("linearGradient",{id:"foil"},[c("stop",{"stop-color":"#eff4f8"}),c("stop",{offset:"1","stop-color":"#b7c8d5"})])],-1)),n.value.kind==="linear-bench"?(m(),_("g",tu,[c("rect",{x:"26",y:n.value.rail,width:"629",height:"6",rx:"3",fill:"#e7ecef",stroke:"#bac6cd"},null,8,nu),n.value.axialDrive?(m(),_("g",{key:0,"data-axial-drive":"",transform:`translate(${e.scene.parts.source.x} ${n.value.rail})`},[...a[0]||(a[0]=[c("rect",{x:"-68",y:"-1",width:"136",height:"9",rx:"3",fill:"#d2dde4",stroke:"#8097a7"},null,-1),c("path",{d:"M-52 16H52M-46 12l-6 4 6 4m92-8 6 4-6 4",stroke:"#647f92","stroke-width":"1.6"},null,-1)])],8,su)):X("",!0),c("g",{transform:`translate(${s.value.x-7} ${n.value.saddle})`},[c("rect",{x:"-12",width:"24",height:n.value.rail-n.value.saddle,fill:"url(#porcelain)"},null,8,ou),a[1]||(a[1]=c("rect",{x:"-40",width:"80",height:"5",rx:"2",fill:"#ebeff1"},null,-1)),c("rect",{x:"-41",y:n.value.rail-n.value.saddle-5,width:"82",height:"5",rx:"2",fill:"url(#porcelain)"},null,8,ru)],8,iu),c("path",{d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,lu),n.value.sheet?(m(),_("g",{key:1,transform:`translate(${n.value.sheet.center.x} ${n.value.sheet.center.y})`,"data-sheet":n.value.sheet.count},[e.scene.direct?(m(),_("g",{key:0,transform:`translate(0 ${n.value.rail-e.scene.window.y})`},[c("path",{d:`M-31 0V${e.scene.window.y-n.value.sheet.center.y}M31 0V${e.scene.window.y-n.value.sheet.center.y}`,stroke:"#b4c1ca","stroke-width":"3"},null,8,uu),a[2]||(a[2]=c("rect",{x:"-36",width:"72",height:"5",rx:"2",fill:"url(#porcelain)"},null,-1))],8,cu)):X("",!0),n.value.sheet.material&&n.value.sheet.count?(m(),_("g",{key:1,"data-material":n.value.sheet.material},[c("rect",{x:-n.value.sheet.width/2,width:n.value.sheet.width,y:1-n.value.sheet.height/2,height:n.value.sheet.height-2,fill:i[n.value.sheet.material]},null,8,fu),!n.value.axialDrive&&n.value.sheet.material!=="Pb"?(m(),_("g",mu,[(m(!0),_(ne,null,de(Math.min(n.value.sheet.count,12)-1,u=>(m(),_("path",{key:u,d:`M${n.value.sheet.width*(u/Math.min(n.value.sheet.count,12)-.5)} ${1-n.value.sheet.height/2}v${n.value.sheet.height-2}`,stroke:"#9aabba","stroke-width":"1"},null,8,_u))),128))])):X("",!0),c("text",hu,N(n.value.sheet.material),1)],8,du)):X("",!0)],8,au)):X("",!0)])):n.value.kind==="activation-bench"?(m(),_("g",{key:1,"data-phase":n.value.phase},[a[4]||(a[4]=c("rect",{x:"40",y:"326",width:"275",height:"9",rx:"3",fill:"#d4dfe6"},null,-1)),a[5]||(a[5]=c("rect",{x:"446",y:"326",width:"271",height:"9",rx:"3",fill:"#d4dfe6"},null,-1)),a[6]||(a[6]=c("path",{d:"M315 330H446",class:"axis"},null,-1)),(m(),_(ne,null,de([265,475],u=>c("circle",{key:u,cx:u,cy:"232",r:"11","stroke-dasharray":"3 3"},null,8,vu)),64)),e.scene.loaded?(m(),_("path",{key:0,d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,gu)):X("",!0),c("g",{transform:o(e.scene.parts.sample)},[...a[3]||(a[3]=[c("rect",{x:"-14",y:"-27",width:"28",height:"54",rx:"3",fill:"url(#foil)",stroke:"#657e90"},null,-1),c("text",{y:"5",class:"material"},"Ag",-1)])],8,bu)],8,pu)):n.value.kind==="rotary-plane"?(m(),_("g",{key:2,transform:`translate(${n.value.center.x} ${n.value.center.y})`},[a[8]||(a[8]=c("circle",{r:"275",fill:"#eef1f3",stroke:"#c4cfd6"},null,-1)),c("circle",{r:"245",fill:n.value.chamber?"#f1f7fa":"#fcfdfe",stroke:"#d3dee4"},null,8,xu),(m(),_(ne,null,de(12,u=>c("path",{key:u,transform:`rotate(${-(u-1)*15})`,d:u%2?"M245 0h6":"M245 0h3",stroke:u%2?"#8396a5":"#c1cdd3"},null,8,ku)),64)),(m(),_(ne,null,de(6,u=>c("g",{key:u,transform:`rotate(${-(u-1)*30}) translate(262) rotate(${(u-1)*30})`},[c("text",Mu,N((u-1)*30)+"°",1)],8,wu)),64)),c("path",{d:r(n.value.track,-5,n.value.chamber?59:145),stroke:"#d6e1e8","stroke-width":"9","stroke-linecap":"round"},null,8,$u),c("path",{d:r(n.value.track,-5,n.value.chamber?59:145),stroke:"#a0b3bf"},null,8,Ru),a[9]||(a[9]=c("path",{d:"M-154 0H245",class:"axis"},null,-1)),e.scene.direct?(m(),_("path",Cu)):X("",!0),n.value.angle?(m(),_("path",{key:1,d:r(78,0,n.value.angle),stroke:"#7c9eb4","stroke-width":"1.6"},null,8,Su)):X("",!0),c("g",{transform:`rotate(${-n.value.angle})`,"data-angle":n.value.angle},[c("rect",{x:"0",y:"-6",width:n.value.track,height:"12",fill:"#e1eaf0",stroke:"#a2b5c2"},null,8,Au),c("g",{transform:`translate(${n.value.track})`},[c("rect",{x:"-17",y:-s.value.height/2-7,width:"34",height:s.value.height+14,rx:"6",fill:"#c2d3de"},null,8,Nu)],8,Vu)],8,Tu),e.scene.direct?(m(),_("circle",Eu)):X("",!0),c("g",{transform:`translate(0 ${e.scene.parts.target.y-n.value.center.y})`,"data-target":n.value.target??"empty"},[a[7]||(a[7]=c("circle",{r:"27",fill:"url(#porcelain)"},null,-1)),!n.value.chamber&&n.value.target?(m(),_("circle",Ou)):X("",!0),n.value.chamber&&n.value.target?(m(),_("rect",{key:1,x:"-9",y:"-21",width:"18",height:"42",rx:"2",fill:n.value.target==="Au"?"#f1cd75":"url(#foil)",stroke:n.value.target==="Au"?"#bf9a4e":"#99aaba"},null,8,Pu)):X("",!0),n.value.target?X("",!0):(m(),_("path",Fu))],8,Iu)],8,yu)):n.value.kind==="magnetic-plane"?(m(),_("g",{key:3,transform:o(e.scene.parts.magnet)},[a[10]||(a[10]=c("rect",{x:"-230",y:"-104",width:"460",height:"208",rx:"20",fill:"#edf5fa",stroke:"#b0c7d5"},null,-1)),c("g",{stroke:"#6090ab","stroke-linecap":"round",opacity:.21+n.value.field/800},[(m(),_(ne,null,de([-1,0,1],u=>c("g",{key:u,transform:`translate(0 ${u*68})`},[(m(),_(ne,null,de(6,d=>c("path",{key:d,transform:`translate(${(d-3.5)*74})`,d:"M-4 -4l8 8m0 -8-8 8"},null,8,Ku)),64))],8,Du)),64))],8,Lu),e.scene.direct?X("",!0):(m(),_("g",Hu,[c("path",{d:`M${-n.value.radius} ${e.scene.window.y-n.value.center.y+104}V104a${n.value.radius} ${n.value.radius} 0 0 1 ${2*n.value.radius} 0V${e.scene.entrance.y-n.value.center.y+104}`,"data-radius":n.value.radius,stroke:"#84adc1","stroke-width":"1.6","stroke-dasharray":"6 5"},null,8,ju),(m(!0),_(ne,null,de([-n.value.radius,n.value.radius],u=>(m(),_("path",{key:u,transform:`translate(${u} 104)`,d:"M-21 0h16M5 0h16",stroke:"#91a9b7","stroke-width":"4","stroke-linecap":"round"},null,8,qu))),128))]))],8,Bu)):X("",!0),e.scene.direct&&n.value.kind==="magnetic-plane"?(m(),_("path",{key:4,d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,Xu)):X("",!0)]))}}),Uu=Ft(Wu,[["__scopeId","data-v-b03ab2b5"]]),Yu={fill:"none","stroke-linecap":"round","stroke-linejoin":"round"},Gu={stroke:"#afbec9","stroke-width":"1.2"},Zu=["x","y"],Ju=["data-sample","transform"],zu=["fill"],Qu=["fill"],ed=["transform"],td=["data-arm"],nd=["d","data-radiation"],sd={key:1,r:"4",fill:"#e4ad53"},id=["path"],od=["d","data-reference"],rd=["d","data-gate-wire","stroke","stroke-dasharray"],ld=["transform"],ad=["transform"],cd=He({__name:"PalsDrawing",props:{plane:{},parts:{},source:{},powered:{type:Boolean},animate:{type:Boolean}},setup(e){const t=e,n=["#b3c1ce","#a3c8cc","#d0bea2"];function s(o,r){return`M${o.x} ${o.y}L${r.x} ${r.y}`}function i(o){const r=t.parts[`${o.id}_gate`],l=t.parts.timing,a=l.y+(o.id==="start"?-17:17),u=`M${o.outlet.x} ${o.outlet.y} Q${r.x-r.width/2-23} ${r.y} ${r.x-r.width/2} ${r.y} M${r.x+r.width/2} ${r.y} Q${l.x-l.width/2} ${r.y} ${l.x-l.width/2} ${a}`;return{gate:r,cable:u}}return(o,r)=>(m(),_("g",Yu,[c("g",Gu,[r[2]||(r[2]=c("rect",{x:"58",y:"334",width:"155",height:"9",rx:"3",fill:"#e1e8ed"},null,-1)),e.plane.mode!==2?(m(),_("rect",{key:0,x:e.source.x-32,y:e.source.y-38,width:"64",height:"76",rx:"12",fill:"#eef3f6"},null,8,Zu)):X("",!0),e.plane.mode===1?(m(),_("g",{key:1,"data-sample":e.plane.sample,transform:`translate(${e.source.x} ${e.source.y})`},[c("rect",{x:"-21",y:"-27",width:"42",height:"23",rx:"4",fill:n[e.plane.sample]},null,8,zu),c("rect",{x:"-21",y:"4",width:"42",height:"23",rx:"4",fill:n[e.plane.sample]},null,8,Qu),r[0]||(r[0]=c("circle",{r:"4.5",fill:"#c48b42",stroke:"#996b33"},null,-1))],8,Ju)):e.plane.mode===2?(m(),_("g",{key:2,transform:`translate(${e.source.x} ${e.source.y})`},[...r[1]||(r[1]=[c("rect",{x:"-36",y:"-31",width:"72",height:"62",rx:"7",fill:"#e5edf5"},null,-1),c("path",{d:"M-23 9h13v-18h20v18h13",stroke:"#527c9e","stroke-width":"3"},null,-1)])],8,ed)):X("",!0)]),(m(!0),_(ne,null,de(e.plane.arms,l=>(m(),_("g",{key:l.id,"data-arm":l.id},[e.plane.mode===1?(m(),_("path",{key:0,d:s(e.source,l.entrance),"data-radiation":l.id,stroke:"#b6823e","stroke-width":"2.2","stroke-dasharray":"6 5"},null,8,nd)):X("",!0),e.plane.mode===1&&e.animate?(m(),_("circle",sd,[c("animateMotion",{path:s(e.source,l.entrance),dur:"1.8s",repeatCount:"indefinite"},null,8,id)])):X("",!0),e.plane.mode===2?(m(),_("path",{key:2,d:s(e.source,l.entrance),"data-reference":l.id,stroke:"#6c95b6","stroke-width":"2.2","stroke-dasharray":"4 5"},null,8,od)):X("",!0),c("path",{d:i(l).cable,"data-gate-wire":l.id,stroke:e.powered?"#647e91":"#a4b2bd","stroke-width":"2.2","stroke-dasharray":e.powered?void 0:"8 5"},null,8,rd),c("g",{transform:`translate(${i(l).gate.x} ${i(l).gate.y})`},[...r[3]||(r[3]=[c("rect",{x:"-58",y:"-22.5",width:"116",height:"45",rx:"6",fill:"#dbe6ee",stroke:"#95aaba"},null,-1),c("path",{d:"M-32 8h17v-16h30v16h17",stroke:"#4c728d","stroke-width":"2.2"},null,-1)])],8,ld)],8,td))),128)),c("g",{transform:`translate(${e.parts.timing.x} ${e.parts.timing.y})`},[...r[4]||(r[4]=[c("rect",{x:"-69",y:"-31",width:"138",height:"62",rx:"7",fill:"#dce9f1",stroke:"#95aaba"},null,-1),c("path",{d:"M-41 5h15v-15h20V5h15m7 0h15v-15h10",stroke:"#4c728d","stroke-width":"2.2"},null,-1)])],8,ad)]))}}),rn=Math.PI*2;class us{tracks=[];traces=[];random;nextSource;nextTrace;constructor(t=Math.random){this.random=t,this.nextSource=this.delay(10),this.nextTrace=this.delay(5);for(let n=0;n<5;n++)this.background(this.random())}delay(t){return-Math.log(Math.max(1e-8,this.random()))/t}background(t){const n=.82+.58*this.random();this.traces.push({x:60+this.random()*532,y:70+this.random()*302,direction:rn*this.random(),length:16+23*this.random(),age:t*n,lifetime:n})}emit(t){const{plane:n,window:s,entrance:i,direct:o}=t,r=(this.random()-.5)*4,l={x:s.x,y:s.y+r,direction:0,distance:0,speed:204+this.random()*60,remaining:i.x-s.x,event:"end",scattered:!1,fade:!1};if(o)return l;if(n.kind==="magnetic-plane")l.x+=r,l.y=s.y,l.direction=-Math.PI/2,l.remaining=s.y-n.center.y,l.event="bend";else if(n.kind==="rotary-plane")l.remaining=n.center.x-l.x,n.target?l.event="impact":(l.remaining+=n.track,l.fade=!0);else if(n.kind==="linear-bench"){const a=t.particle==="electron"&&n.sheet?.count?10:17;l.direction=Math.atan2((2*this.random()-1)*a-r,l.remaining),n.sheet?.count&&(l.remaining=n.sheet.center.x-s.x-n.sheet.width/2,l.event="sheet"),l.remaining/=Math.cos(l.direction)}return l}transition(t,n){const{plane:s,entrance:i}=n,o=t.event;if(t.distance=0,t.event="end",o==="impact"&&s.kind==="rotary-plane"){if(s.chamber&&this.random()<.65){t.remaining=s.track,t.fade=!0;return}if(t.scattered=!0,this.random()<.55){const r=i.x-t.x,l=i.y-t.y;t.direction=Math.atan2(l,r),t.remaining=Math.hypot(r,l)}else t.direction=this.random()*rn,t.remaining=62+this.random()*60,t.fade=!0}else if(s.kind==="linear-bench"&&s.sheet){const r=s.sheet.width;this.random()<.18+r/76?(t.remaining=r*(.3+.65*this.random()),t.fade=!0):(n.particle==="electron"&&(t.direction+=(this.random()-.5)*.09),t.remaining=(i.x-t.x)/Math.cos(t.direction))}else s.kind==="magnetic-plane"&&(o==="bend"?(t.event="exit",t.remaining=Math.PI*s.radius):t.remaining=i.y-t.y)}travel(t,n,s){for(;s>0;){const i=Math.min(s,t.remaining);if(t.event==="exit"&&n.plane.kind==="magnetic-plane"){const o=n.plane.radius,r=t.direction+i/o;t.x+=o*(Math.sin(r)-Math.sin(t.direction)),t.y+=o*(Math.cos(t.direction)-Math.cos(r)),t.direction=r}else t.x+=Math.cos(t.direction)*i,t.y+=Math.sin(t.direction)*i;if(s-=i,t.distance+=i,t.remaining-=i,t.remaining>0)break;if(t.event==="end")return!1;this.transition(t,n)}return!0}advance(t,n){const s=Math.min(.05,n);for(this.traces=this.traces.filter(i=>(i.age+=s)<i.lifetime),this.nextTrace-=s;this.nextTrace<=0;)this.background(0),this.nextTrace+=this.delay(5);if(t.loaded)for(this.tracks=this.tracks.filter(i=>this.travel(i,t,s*i.speed)),this.nextSource-=s;this.nextSource<=0;){const i=this.emit(t);this.travel(i,t,-this.nextSource*i.speed),this.tracks.push(i),this.nextSource+=this.delay(t.particle==="gamma"||t.particle==="xray"?6:t.plane.kind==="magnetic-plane"?5:12)}}static reference(t){let n=90;const s=new us(()=>(n=n*16807%2147483647)/2147483647);if(t.loaded){const{plane:i}=t,o=i.kind==="magnetic-plane"&&!t.direct?Math.PI*i.radius+t.window.y+t.entrance.y-2*i.center.y:i.kind==="rotary-plane"&&!t.direct?i.center.x-t.window.x+(i.target?Math.hypot(t.entrance.x-i.center.x,t.entrance.y-i.center.y):i.track):t.entrance.x-t.window.x;for(const r of[.07,.19,.34,.42,.58,.71,.84,.96]){const l=s.emit(t);s.travel(l,t,o*r)&&s.tracks.push(l)}}return s}}function ud(e,t,n){e.lineCap="round";for(const s of n.traces){const i=s.age/s.lifetime;e.save(),e.translate(s.x,s.y),e.rotate(s.direction),e.translate(i*s.length,0),e.globalAlpha=.65*Math.sin(Math.PI*i),e.strokeStyle=e.fillStyle="#506f82",e.lineWidth=1.7,e.beginPath(),e.moveTo(-s.length*.58,0),e.lineTo(0,0),e.stroke(),e.beginPath(),e.arc(0,0,2.25,0,rn),e.fill(),e.restore()}for(const s of n.tracks){if(e.save(),e.translate(s.x,s.y),e.rotate(s.direction),e.globalAlpha=s.fade?Math.min(1,s.remaining/20):1,t.particle==="gamma"||t.particle==="xray"){e.strokeStyle=t.particle==="xray"?"#087f9c":s.scattered?"#087d7b":"#bc780c",e.lineWidth=2.4,e.beginPath();const i=s.scattered?24:19;for(let o=0;o<=Math.min(i,s.distance);o++){const r=o/i;e.lineTo(-o,Math.sin(r*rn*2)*Math.sin(r*Math.PI)*6)}e.stroke()}else{const i=t.particle==="alpha",o=i?"#e55221":t.particle==="electron"?"#0086ac":"#397aad",r=Math.min(s.distance,i?10:19);e.strokeStyle=e.fillStyle=o,e.lineWidth=i?3:2,e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-r/2,0,-r,i?0:2.3),e.globalAlpha*=.55,e.stroke(),e.globalAlpha/=.55,e.beginPath(),e.arc(0,0,i?3.8:3.1,0,rn),e.fill(),e.globalAlpha*=.17,e.beginPath(),e.arc(0,0,6.5,0,rn),e.fill()}e.restore()}}const dd=["role","aria-label","aria-hidden"],fd=He({__name:"ParticleFlow",props:{scene:{},enabled:{type:Boolean}},setup(e){const t=e,n=J();let s=0,i=0,o=!1,r,l,a;function u(v){const w=n.value,M=w.getContext("2d");t.enabled&&i&&r.advance(t.scene,(v-i)/1e3),i=v,M.setTransform(w.width/1e3,0,0,w.height/580,0,0),M.clearRect(0,0,1e3,580),ud(M,t.scene,r),t.enabled&&o&&!document.hidden&&(s=requestAnimationFrame(u))}function d(){cancelAnimationFrame(s),i=0,u(0)}function p(){r=t.enabled?new us:us.reference(t.scene),d()}return Pe([()=>t.scene,()=>t.enabled],p,{flush:"post"}),It(()=>{const v=n.value;p(),l=new ResizeObserver(([w])=>{const{width:M,height:x}=w.contentRect;!M||!x||(v.width=Math.round(M*window.devicePixelRatio),v.height=Math.round(x*window.devicePixelRatio),d())}),l.observe(v),a=new IntersectionObserver(([w])=>{o=w.isIntersecting,d()}),a.observe(v),document.addEventListener("visibilitychange",d)}),ft(()=>{cancelAnimationFrame(s),l.disconnect(),a.disconnect(),document.removeEventListener("visibilitychange",d)}),(v,w)=>(m(),_("canvas",{ref_key:"canvas",ref:n,class:"particle-flow",role:e.scene.label?"img":void 0,"aria-label":e.scene.label,"aria-hidden":!e.scene.label},null,8,dd))}}),md=["data-plane","data-direct","role","aria-label"],_d={class:"stage"},hd={class:"hardware",viewBox:"0 0 1000 580","aria-hidden":"true"},pd=["data-wire","data-powered"],vd=["d"],gd=["d","stroke","stroke-dasharray"],bd={key:0,r:"3",fill:"#a4d7ea",stroke:"#5d8298"},yd=["path"],xd=["data-part","data-kind","aria-pressed","onClick"],kd=["src","data-loaded"],wd=["src","data-asset","data-in-x","data-beam-y"],Md=He({__name:"ApparatusScene",props:{scene:{},parts:{},selection:{},animate:{type:Boolean},powered:{type:Boolean},label:{type:Function},status:{type:Function}},emits:["select"],setup(e,{emit:t}){const n=e,s=t,i=J(),o=ee(()=>n.animate&&n.scene.loaded&&n.scene.plane.kind==="linear-bench"&&n.scene.plane.axialDrive);let r=0;const l=ee(()=>{const{plane:v,loaded:w}=n.scene;return v.kind!=="rotary-plane"||i.value===void 0?n.scene:ti(v.chamber,Number(w),v.target,i.value)});Pe([()=>n.scene,()=>n.animate],([v,w],[M])=>{cancelAnimationFrame(r);const{plane:x}=v,L=i.value??(M.plane.kind==="rotary-plane"?M.plane.angle:0);if(i.value=void 0,!w||x.kind!=="rotary-plane"||M.direct||v.direct||x.angle===L)return;const T=x.angle,y=performance.now();function R(V){const Y=Math.min(1,Math.max(0,(V-y)/350));i.value=Y===1?void 0:L+(T-L)*Y*Y*(3-2*Y),Y<1&&(r=requestAnimationFrame(R))}R(y)}),ft(()=>cancelAnimationFrame(r));const a=ee(()=>{const v=l.value,w=v.plane.kind==="coincidence-plane"?v.plane.readoutPorts:null,M=w?Object.keys(w).map(x=>({id:x,asset:"mca"})):v.readouts.map(x=>({id:x==="mca"?"mca":"counter",asset:x}));return Object.fromEntries(M.map(({id:x,asset:L})=>{const T=Mr(L).port,y=v.parts[x],R={x:y.x+y.width*(T.inX-.5),y:y.y+y.height*(T.beamY-.5)},V=w?.[x],Y=V?`M${V.x} ${V.y} C${V.x+58} ${V.y} ${R.x-60} ${R.y} ${R.x} ${R.y}`:Lc(v,R);return[x,{asset:L,port:T,path:Y}]}))});function u(v){return{left:v.x/10+"%",top:v.y/5.8+"%"}}function d(v){return{left:50+(v.caption.x-v.x)*100/v.width+"%",top:50+(v.caption.y-v.y)*100/v.height+"%"}}function p(v){return{width:v.width/10+"%",height:v.height/5.8+"%",left:(v.x-v.width/2)/10+"%",top:(v.y-v.height/2)/5.8+"%"}}return(v,w)=>(m(),_("div",{id:"apparatus",class:"scene","data-plane":e.scene.plane.kind,"data-direct":e.scene.direct,role:e.scene.plane.kind==="coincidence-plane"?"group":void 0,"aria-label":e.scene.plane.kind==="coincidence-plane"?e.scene.label:void 0},[c("div",_d,[(m(),_("svg",hd,[l.value.plane.kind==="coincidence-plane"?(m(),Je(cd,{key:0,plane:l.value.plane,parts:l.value.parts,source:l.value.window,animate:e.animate,powered:e.powered},null,8,["plane","parts","source","animate","powered"])):(m(),Je(Uu,{key:1,scene:l.value},null,8,["scene"])),(m(!0),_(ne,null,de(a.value,({path:M},x)=>(m(),_("g",{key:x,"data-wire":x,"data-powered":e.powered},[c("path",{d:M,fill:"none",stroke:"#fff","stroke-width":"4"},null,8,vd),c("path",{d:M,fill:"none",stroke:e.powered?"#647e91":"#a4b2bd","stroke-width":"2.2","stroke-dasharray":e.powered?void 0:"8 5","stroke-linecap":"round"},null,8,gd),e.powered&&e.animate?(m(),_("circle",bd,[c("animateMotion",{dur:"2.4s",repeatCount:"indefinite",path:M},null,8,yd)])):X("",!0)],8,pd))),128))])),e.scene.plane.kind!=="coincidence-plane"?(m(),Je(fd,{key:0,scene:e.scene,enabled:e.animate},null,8,["scene","enabled"])):X("",!0),(m(!0),_(ne,null,de(e.parts,M=>(m(),_(ne,{key:M.id},[c("button",{class:"part-select",type:"button",style:yt(p(l.value.parts[M.id])),"data-part":M.id,"data-kind":M.kind,"aria-pressed":e.selection===M.id,onClick:x=>s("select",M)},[c("span",{class:"part-caption",style:yt(d(l.value.parts[M.id]))},[ve(N(e.label(M)),1),c("small",null,N(e.status(M)),1)],4),c("span",{class:"hit",style:yt({transform:`rotate(${-l.value.parts[M.id].angle}deg)`})},[l.value.parts[M.id].image?(m(),_("img",{key:0,src:l.value.parts[M.id].image,class:Qe({"axial-motion":M.id==="source"&&o.value}),"data-loaded":M.id==="source"?e.scene.loaded:void 0,alt:"",draggable:"false"},null,10,kd)):a.value[M.id]?(m(),_("img",{key:1,src:"/rig-"+a.value[M.id].asset+".webp","data-asset":a.value[M.id].asset,"data-in-x":a.value[M.id].port.inX,"data-beam-y":a.value[M.id].port.beamY,alt:"",draggable:"false"},null,8,wd)):X("",!0)],4)],12,xd),e.selection===M.id&&a.value[M.id]?(m(),_("div",{key:0,class:"entry",style:yt(u(l.value.parts[M.id].caption))},[Zo(v.$slots,"entry",{part:M},void 0,!0)],4)):X("",!0)],64))),128))])],8,md))}}),$d=Ft(Md,[["__scopeId","data-v-baa610f4"]]),lo=/^(\s*)```/,ao=/^(\s*)(?:(\d+)\. |[-*] )(.+)$/;function co(e,t,n){const s=[];let i=t+1;for(;i<e.length&&!/^\s*```\s*$/.test(e[i]);){const o=e[i++];s.push(o.slice(Math.min(n,/^\s*/.exec(o)[0].length)))}return{text:s.join(`
`),next:Math.min(i+1,e.length)}}function Rd(e){const t=e.split(/\r?\n/),n=[];let s=0,i=0;const o=l=>l.trim().replace(/^\||\|$/g,"").split("|").map(a=>a.trim()),r=l=>/^(#{1,6}\s|!\[|\s*(?:```|[-*] |\d+\. )|\|)/.test(l);for(;s<t.length;){const l=t[s];if(!l.trim()){s++;continue}const a=/^!\[([^\]]*)\]\(([^)]+)\)\s*$/.exec(l);if(a&&/^(?:https?:\/\/|\/(?!\/))/.test(a[2])){n.push({kind:"image",alt:a[1],src:a[2]}),s++;continue}const u=/^(#{1,6})\s+(.+)$/.exec(l);if(u){u[1].length>1&&n.push({kind:"heading",level:u[1].length,text:u[2],id:"student-section-"+i++}),s++;continue}const d=lo.exec(l);if(d){const w=co(t,s,d[1].length);n.push({kind:"code",text:w.text}),s=w.next;continue}if(l.trim().startsWith("|")&&s+1<t.length&&o(t[s+1]).every(w=>/^:?-+:?$/.test(w))){const w=[o(l)];for(s+=2;s<t.length&&t[s].trim().startsWith("|");)w.push(o(t[s++]));n.push({kind:"table",rows:w});continue}const p=ao.exec(l);if(p){const w=p[2]===void 0?void 0:Number(p[2]),M=w!==void 0,x=[];for(;s<t.length;){const L=ao.exec(t[s]);if(!L||!!L[2]!==M)break;const T={text:L[3]};s++;const y=lo.exec(t[s]??""),R=L[1].length+(L[2]?L[2].length+2:2);if(y&&y[1].length>=R){const V=co(t,s,y[1].length);T.code=V.text,s=V.next}x.push(T)}n.push({kind:"list",start:w,items:x});continue}const v=[l];for(s++;s<t.length&&t[s].trim()&&!r(t[s]);)v.push(t[s++]);n.push({kind:"paragraph",text:v.join(" ")})}return n}function Cd(e,t){const n=[],s=/(`[^`]+`|\*\*[^*]+\*\*|\[([^\]]+)\]\(([^)]+)\))/g;let i=0;for(const o of e.matchAll(s))n.push(e.slice(i,o.index)),o[0].startsWith("`")?n.push(Ve("code",o[0].slice(1,-1))):o[0].startsWith("**")?n.push(Ve("strong",o[0].slice(2,-2))):/^https?:\/\//i.test(o[3])?n.push(Ve("a",{href:o[3],target:"_blank",rel:"noopener noreferrer"},o[2])):t&&zs(o[3])?n.push(Ve("button",{type:"button",class:"reader-document-link",onClick:()=>t(o[3])},o[2])):n.push(o[2]),i=o.index+o[0].length;return n.push(e.slice(i)),n}const Sd=He({emits:["document"],props:{source:{type:String,required:!0}},setup(e,{emit:t}){const n=ee(()=>Rd(e.source)),s=i=>Cd(i,o=>t("document",o));return()=>Ve("div",{class:"markdown-body"},n.value.map(i=>{if(i.kind==="image")return Ve("figure",[Ve("img",{src:i.src,alt:i.alt}),Ve("figcaption",i.alt)]);if(i.kind==="heading")return Ve("h"+i.level,{id:i.id},s(i.text));if(i.kind==="paragraph")return Ve("p",s(i.text));if(i.kind==="code")return Ve("pre",[Ve("code",i.text)]);if(i.kind==="list")return Ve(i.start===void 0?"ul":"ol",{start:i.start},i.items.map(o=>Ve("li",[...s(o.text),o.code===void 0?null:Ve("pre",[Ve("code",o.code)])])));if(i.kind==="table")return Ve("div",{class:"reader-table",tabindex:0,role:"region","aria-label":"学生记录表，可横向滚动"},[Ve("table",[Ve("thead",[Ve("tr",i.rows[0].map(o=>Ve("th",{scope:"col"},s(o))))]),Ve("tbody",i.rows.slice(1).map(o=>Ve("tr",o.map(r=>Ve("td",s(r))))))])])}))}}),Sr=Ft(Sd,[["__scopeId","data-v-9997b722"]]),Td=`# 装置与接线

十一门实验的整机工作过程如下。测量步骤与记录表分别见[α 学生实验](alpha.md)、[β 学生实验](beta.md)、[放射性计数统计](counting.md)、[康普顿散射](compton.md)、[卢瑟福散射](rutherford.md)、[相对论电子的动量与动能](relativistic.md)、[闪烁探测器的 γ 射线测量](scintillation.md)、[X 射线能谱与衰减](xray.md)、[穆斯堡尔透射谱](mossbauer.md)、[活化与半衰期](activation.md)和[正电子湮没寿命谱](pals.md)。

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

## 活化与半衰期
<!-- course: activation -->

装置由固定照射工位、银箔样品与工位以及带 GM 管的计数工位组成。富集 109Ag 箔与天然银箔两片银箔各自保留独立活度库存，可在移出、照射与转移至计数工位之间切换：移出时计数工位为空架可测独立环境本底，照射期间生成与衰变并存，离开照射位后经转移与等待阶段进入计数就绪几何，全程持续衰变。

GM 探测器经单根信号电缆向单窗计数器输出总计数脉冲，探测器输出开关与计数器采集门各自独立控制。暂停采集仅关闭采集门而样品继续衰变，顶栏暂停仿真才冻结实验室时钟与全部物理演化；计数器逐窗记录窗号、实际曝光、绝对实验室时间起止与整数总计数，装置动画仅提示工位与阶段状态，不参与计数。

## 正电子湮没寿命谱
<!-- course: pals -->

源和样品位于中心事件位，可更换铝、PMMA 或 PE 样品。本底工况移出源。²²Na 寿命测量时，起始臂与停止臂分别检测提示光子与湮没光子。提示参考时，共同参考脉冲发生器从源位向两臂发送电信号，定时链路施加停止参考延迟。两台单臂能谱仪（各 512 道，keV）记录全能谱，定时链路仅将同时满足双能窗的同一事件对时间差记入时间差谱仪（1024 道，ns）。

定时链路上的单一输出开关同时启闭三路电信号，但三台谱仪各自保有独立的采集门、实际曝光、保存与清空控制；输出关闭而门仍开时累计合法零计数与实际曝光，更改能窗仅作用于后续采集。三台谱仪均采用固定映射刻度，切换样品、能窗、停止参考延迟或定时响应预设后已建时间刻度保持适用；装置动画仅作信号流与工况提示，示意光束不参与计数。
`,Ad=new Map(Td.split(/^## /m).slice(1).flatMap(e=>{const t=/^[^\r\n]+\r?\n<!-- course: (\S+) -->\r?\n/.exec(e);return t?[[t[1],e.slice(t[0].length).trim()]]:[]}));function Vd(e){return Ad.get(e.id)??""}class si extends Error{constructor(t,n){super(n),this.status=t}status}async function Tr(e,t){const n=await fetch("/api/"+e,{cache:"no-store",...t===void 0?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)}});if(!n.ok){const s=await n.json().catch(()=>({}));throw new si(n.status,s.error||"请求失败 ("+n.status+")")}return n}async function tt(e,t){return(await Tr(e,t)).json()}async function Ar(e){const t=await Tr("download",e),n=t.headers.get("Content-Disposition")??"",s=n.match(/filename\*=UTF-8''([^;]+)/i)?.[1],i=n.match(/filename=(?:"([^"]+)"|([^;]+))/i),o=s?decodeURIComponent(s):i?.[1]??i?.[2]?.trim();if(!o)throw Error("服务未提供下载文件名，请重试。");const r=URL.createObjectURL(await t.blob()),l=document.createElement("a");l.href=r,l.download=o,l.click(),window.setTimeout(()=>URL.revokeObjectURL(r),3e4)}function wi(e,t){return Ar({session:e,scope:"experiment",confirmation_id:t})}async function ds(e){const t=new Uint8Array(await e.arrayBuffer());let n="";for(let s=0;s<t.length;s+=32768)n+=String.fromCharCode(...t.subarray(s,s+32768));return btoa(n)}function Ot(e){return e instanceof Error?e.message:String(e)}const Nd={class:"rig"},Ed={class:"apparatus-scene"},Id={class:"section-title"},Od=["id","onClick"],Pd={key:1,class:"schematic-scene"},Fd=["data-part","data-kind","aria-pressed","aria-label","onClick"],Bd={class:"part-caption"},Ld={key:0,class:"part-entry"},Dd=["id","onClick"],Kd={key:2,class:"unplaced-instruments",role:"group","aria-label":"仪器"},Hd=["onClick"],jd={key:3,class:"flow-note"},qd=["checked","disabled"],Xd={id:"component",class:"setup-panel"},Wd={class:"setup-tabs",role:"tablist","aria-label":"装置工具"},Ud=["aria-selected","tabindex"],Yd=["aria-selected","tabindex"],Gd={id:"operation-panel",role:"tabpanel","aria-labelledby":"operation-tab"},Zd=["name","value","onChange"],Jd=["value"],zd=["name","value","onInput","min","max","step"],Qd={key:2,class:"setting-conflict",role:"status"},ef={key:0,class:"foil-summary"},tf=["disabled"],nf={key:1,class:"output-controls"},sf=["id","checked","onChange"],of={id:"introduction-panel",role:"tabpanel","aria-labelledby":"introduction-tab"},rf={key:0,class:"part-description"},lf={key:1,class:"part-status"},af={key:1},cf={key:0,class:"notice",role:"alert"},uf={class:"connections-heading"},df={key:1,class:"connection-table"},ff={key:2},mf=He({__name:"SetupPage",props:{course:{},settings:{},act:{type:Function},outputEnabled:{},gates:{},particleFlow:{},worldPaused:{type:Boolean}},emits:["device","notice"],setup(e,{emit:t}){const n=e,s=window.matchMedia("(prefers-reduced-motion: reduce)"),i=J(s.matches),o=J(!0);function r(){i.value=s.matches}It(()=>s.addEventListener("change",r)),ft(()=>s.removeEventListener("change",r));const l=t,a=J(null),u=ee(()=>Vd(n.course)),d=ee(()=>n.course.components.find(A=>A.id===a.value)),p=J("operation"),v=ee(()=>Cr(n.course.id)),w=ee(()=>v.value?.setup(n)),M=ee(()=>{const A=new Map;for(const C of n.course.components)A.set(C.label,(A.get(C.label)??0)+1);return new Map(n.course.components.map(C=>[C.id,A.get(C.label)>1?`${C.label}（${C.id}）`:C.label]))}),x=ee(()=>{const A=new Map;for(const C of n.course.bindings.instruments){const E=A.get(C.component)??[];E.push(C),A.set(C.component,E)}return A}),L=ee(()=>n.course.bindings.switches),T=ee(()=>{const A=new Map;for(const C of L.value)C.component!==null&&A.set(C.component,[...A.get(C.component)??[],...C.outputs]);return A}),y=ee(()=>{const A=new Map;for(const Q of n.course.components)for(const ie of Q.parameters)A.has(ie)||A.set(ie,Q);const C=n.course.components.map(Q=>({part:Q,parameters:n.course.parameters.filter(ie=>A.get(ie.key)===Q)})).filter(Q=>Q.parameters.length),E=n.course.parameters.filter(Q=>!A.has(Q.key));return E.length&&C.push({part:null,parameters:E}),C}),R=ee(()=>n.course.bindings.switches.some(A=>A.outputs.some(C=>n.outputEnabled[C]))),V=ee(()=>n.course.connections.map(A=>{const C=T.value.get(A.source);return{...A,active:A.kind==="particle"||!C?.length||C.some(E=>n.outputEnabled[E])}}));function Y(A){return M.value.get(A.id)??A.label}function U(A,C){return C&&x.value.get(C.id)?.length===1&&A.label===C.label?Y(C):n.course.bindings.instruments.filter(Q=>Q.label===A.label).length>1?`${A.label}（${A.devices[0]}）`:A.label}function H(A){const C=w.value?.statuses[A.id],E=T.value.get(A.id);if(E?.length){const ie=E.some(Se=>n.outputEnabled[Se])?"探测开启":"探测关闭";return C?C+" · "+ie:ie}if(C!==void 0)return C;const Q=x.value.get(A.id);return Q?.length?Q.some(ie=>ie.devices.some(Se=>n.gates[Se]))?"采集中":"待机":""}const O=J(new Map),te=J(null),ce=ee(()=>new Map([...O.value].filter(([A,C])=>n.settings[A]!==C.base).map(([A])=>[A,n.settings[A]]))),ge=J(""),Re=J(),be=J(),pe=J();let Oe;function ye(){be.value?.clientWidth&&Bs(be.value,V.value)}It(()=>{Re.value&&(Oe=new ResizeObserver(ye),Oe.observe(Re.value),ye())}),ft(()=>Oe?.disconnect()),Pe(V,ye,{flush:"post"}),Pe(()=>n.course.id,()=>{a.value=null,p.value="operation",O.value=new Map,te.value=null,ge.value="",pe.value?.close()},{immediate:!0});function me(A,C){const E=C.target.value,Q=E===""?"":Number(E),ie=O.value.get(A)?.base??n.settings[A];!te.value?.has(A)&&Q===n.settings[A]?O.value.delete(A):O.value.set(A,{base:ie,value:Q})}function ue(A){a.value=A.id,p.value="introduction"}async function ae(A){["ArrowLeft","ArrowRight","Home","End"].includes(A.key)&&(A.preventDefault(),p.value=A.key==="Home"?"operation":A.key==="End"||p.value==="operation"?"introduction":"operation",await Fe(),document.getElementById(p.value+"-tab")?.focus())}async function q(A,C){try{await n.act("output",{output:A,enabled:C.target.checked})}catch(E){ge.value=Ot(E)}}function K(A){return M.value.get(A)??A}function re(A){const C=A.component===null?A.label:K(A.component);return A.label.trimEnd().endsWith("输出")?C:C+"输出"}function he(A){const C=ce.value.get(A.key);return A.options?.find(E=>E.value===C)?.label??[C,A.unit].filter(E=>E!=="").join(" ")}async function Me(){if(te.value||!O.value.size)return;const A=O.value,C=new Map(A),E=Object.fromEntries([...C].map(([ie,Se])=>[ie,Se.value])),Q=Object.fromEntries([...C].map(([ie,Se])=>[ie,ce.value.get(ie)??Se.base]));te.value=C,ge.value="";try{if(await n.act("configure",{values:E,expected:Q}),await Fe(),A!==O.value)return;for(const[ie,Se]of C){const f=A.get(ie);f===Se||f?.value===n.settings[ie]?A.delete(ie):f&&A.set(ie,{base:n.settings[ie],value:f.value})}l("notice","已更新装置工况。")}catch(ie){if(A===O.value){ge.value=Ot(ie);for(const[Se,f]of A)f.value===n.settings[Se]&&A.delete(Se)}}finally{A===O.value&&(te.value=null)}}return(A,C)=>(m(),_("section",{id:"setup",class:Qe(["page",{"pals-setup":e.course.id==="pals"}])},[c("div",Nd,[c("div",Ed,[c("div",Id,[C[5]||(C[5]=c("h2",null,"装置示意",-1)),u.value||e.course.components.length?(m(),_("button",{key:0,id:"show-connections",type:"button",onClick:C[0]||(C[0]=E=>pe.value?.showModal())},"装置与接线")):X("",!0)]),w.value?(m(),Je($d,{key:0,scene:w.value.scene,parts:e.course.components,selection:a.value,label:Y,status:H,powered:R.value,animate:o.value&&!i.value&&!e.worldPaused,onSelect:ue},{entry:Qn(({part:E})=>[(m(!0),_(ne,null,de(x.value.get(E.id),(Q,ie)=>(m(),_("button",{key:Q.id,id:ie===0?"open-instrument":void 0,type:"button",onClick:Se=>l("device",Q.devices[0])},"打开"+N(U(Q,E)),9,Od))),128))]),_:1},8,["scene","parts","selection","powered","animate"])):(m(),_("div",Pd,[c("div",{id:"apparatus",ref_key:"diagram",ref:Re,class:"apparatus schematic-apparatus",style:yt({"--part-count":e.course.components.length}),onLoadCapture:ye},[c("canvas",{class:"wiring",ref_key:"wiring",ref:be,"aria-hidden":"true"},null,512),(m(!0),_(ne,null,de(e.course.components,E=>(m(),_("div",{key:E.id,class:"apparatus-part"},[c("button",{type:"button",class:"part-select","data-part":E.id,"data-kind":E.kind,"aria-pressed":E.id===a.value,"aria-label":[Y(E),H(E)].filter(Boolean).join(" · "),onClick:Q=>ue(E)},[Ee($r,{parts:[E],labels:M.value},null,8,["parts","labels"]),c("span",Bd,[ve(N(D(wr)(E.illustration)?Y(E):""),1),c("small",null,N(H(E)),1)])],8,Fd),E.id===a.value&&x.value.has(E.id)?(m(),_("div",Ld,[(m(!0),_(ne,null,de(x.value.get(E.id),(Q,ie)=>(m(),_("button",{key:Q.id,id:ie===0?"open-instrument":void 0,type:"button",onClick:Se=>l("device",Q.devices[0])},"打开"+N(U(Q,E)),9,Dd))),128))])):X("",!0)]))),128))],36)])),x.value.has(null)?(m(),_("div",Kd,[(m(!0),_(ne,null,de(x.value.get(null),E=>(m(),_("button",{key:E.id,type:"button",onClick:Q=>l("device",E.devices[0])},"打开"+N(U(E)),9,Hd))),128))])):X("",!0),w.value?(m(),_("div",jd,[c("label",null,[c("input",{type:"checkbox",checked:o.value&&!i.value,disabled:i.value,onChange:C[1]||(C[1]=E=>o.value=!o.value)},null,40,qd),C[6]||(C[6]=ve("动画",-1))])])):X("",!0)]),c("aside",Xd,[c("div",Wd,[c("button",{id:"operation-tab",role:"tab","aria-selected":p.value==="operation",tabindex:p.value==="operation"?0:-1,"aria-controls":"operation-panel",onClick:C[2]||(C[2]=E=>p.value="operation"),onKeydown:ae},"操作面板",40,Ud),c("button",{id:"introduction-tab",role:"tab","aria-selected":p.value==="introduction",tabindex:p.value==="introduction"?0:-1,"aria-controls":"introduction-panel",onClick:C[3]||(C[3]=E=>p.value="introduction"),onKeydown:ae},"装置介绍",40,Yd)]),Ne(c("div",Gd,[y.value.length?(m(),_("form",{key:0,onSubmit:lt(Me,["prevent"])},[(m(!0),_(ne,null,de(y.value,E=>(m(),_("fieldset",{key:E.part?.id},[c("legend",null,N(E.part?Y(E.part):"实验参数"),1),(m(!0),_(ne,null,de(E.parameters,Q=>(m(),_("label",{key:Q.key},[ve(N(Q.label)+N(Q.unit?" / "+Q.unit:"")+" ",1),Q.options?.length?(m(),_("select",{key:0,name:Q.key,value:O.value.get(Q.key)?.value??e.settings[Q.key],onChange:ie=>me(Q.key,ie)},[(m(!0),_(ne,null,de(Q.options,ie=>(m(),_("option",{key:ie.value,value:ie.value},N(ie.label),9,Jd))),128))],40,Zd)):(m(),_("input",{key:1,name:Q.key,value:O.value.get(Q.key)?.value??e.settings[Q.key],onInput:ie=>me(Q.key,ie),type:"number",min:Q.minimum,max:Q.maximum,step:Q.integer?1:"any",required:""},null,40,zd)),ce.value.has(Q.key)?(m(),_("small",Qd,"当前值已改为 "+N(he(Q))+"，应用参数将使用你的输入。",1)):X("",!0)]))),128)),E.part&&w.value?.summaries?.[E.part.id]?.length?(m(),_("dl",ef,[(m(!0),_(ne,null,de(w.value.summaries[E.part.id],Q=>(m(),_("div",{key:Q.label},[c("dt",null,N(Q.label),1),c("dd",null,N(Q.value),1)]))),128))])):X("",!0)]))),128)),c("button",{disabled:!!te.value||!O.value.size},"应用参数",8,tf)],32)):X("",!0),L.value.length?(m(),_("div",nf,[(m(!0),_(ne,null,de(L.value,E=>(m(),_("label",{key:E.id,class:"output-switch"},[c("input",{id:"output-"+E.id,type:"checkbox",role:"switch",checked:e.outputEnabled[E.id],onChange:Q=>q(E.id,Q)},null,40,sf),c("span",null,N(re(E)),1)]))),128))])):X("",!0)],512),[[rt,p.value==="operation"]]),Ne(c("div",of,[d.value?(m(),_(ne,{key:0},[c("h2",null,N(Y(d.value)),1),d.value.description?(m(),_("p",rf,N(d.value.description),1)):X("",!0),H(d.value)?(m(),_("p",lf,N(H(d.value)),1)):X("",!0)],64)):(m(),_("p",af,"点击装置展示详情"))],512),[[rt,p.value==="introduction"]]),ge.value?(m(),_("p",cf,N(ge.value),1)):X("",!0)])]),c("dialog",{ref_key:"help",ref:pe,id:"connections","aria-labelledby":"connections-title"},[c("header",uf,[C[7]||(C[7]=c("h2",{id:"connections-title"},"装置与接线",-1)),c("button",{id:"close-connections",type:"button",onClick:C[4]||(C[4]=E=>pe.value?.close())},"关闭")]),u.value?(m(),Je(Sr,{key:0,source:u.value},null,8,["source"])):e.course.connections.length?(m(),_("table",df,[C[8]||(C[8]=c("thead",null,[c("tr",null,[c("th",{scope:"col"},"起点"),c("th",{scope:"col"},"终点"),c("th",{scope:"col"},"类型"),c("th",{scope:"col"},"连接")])],-1)),c("tbody",null,[(m(!0),_(ne,null,de(e.course.connections,(E,Q)=>(m(),_("tr",{key:Q},[c("td",null,N(K(E.source)),1),c("td",null,N(K(E.target)),1),c("td",null,N(E.kind==="particle"?"粒子路径":"信号线"),1),c("td",null,N(E.label),1)]))),128))])])):(m(),_("p",ff,"这套装置没有接线。"))],512)],2))}}),_f=Ft(mf,[["__scopeId","data-v-77985d4e"]]);function fn(e,t){const n=e.bindings.instruments.find(s=>s.devices.includes(t));return{component:n,devices:n.devices.map(s=>e.devices.find(i=>i.id===s))}}function hf(e){return e.bindings.instruments.flatMap(t=>t.devices.map(n=>e.devices.find(s=>s.id===n)))}function ws(e,t){const n=fn(e,t);if(n.devices.length<2)return null;const s=n.devices.findIndex(i=>i.id===t);return`窗 ${s<26?String.fromCharCode(65+s):s+1}`}function xt(e,t){const{component:n}=fn(e,t),s=e.devices.find(a=>a.id===t),i=n.label,r=e.bindings.instruments.some(a=>a.id!==n.id&&a.label===i)?`${i}（${n.id}）`:i,l=s.kind==="counter"?ws(e,t):null;return l?`${r} · ${l}`:r}const pf=["data-device","aria-label"],vf=["data-running"],gf={class:"window-reading"},bf={key:0,class:"counter-total"},yf={key:1,class:"counter-history"},xf={key:2,class:"window-setting"},kf=["id","value","disabled","onInput","onChange"],wf=["aria-label","onScroll"],Mf={key:0},$f={key:0,class:"unfinished-window"},Rf={key:0},Cf={key:0},Sf=["colspan"],Tf=He({__name:"CounterPanel",props:{course:{},device:{},state:{}},emits:["windowChange"],setup(e,{emit:t}){const n=e,s=t,i=ee(()=>fn(n.course,n.device.id)),o=ee(()=>i.value.devices.length>1?i.value.component:void 0),r=ee(()=>i.value.devices.filter(T=>T.kind==="counter").map(T=>{const y=n.state.instruments[T.id],R=n.state.counter_windows[T.id]??[],V=R.at(-1),Y=V?.complete===!1?R.at(-2):V;return{device:T,instrument:y,label:ws(n.course,T.id)??xt(n.course,T.id),windows:R,latest:Y,running:n.state.gates[T.id]}}));function l(T){return T.end_exposure_s-T.start_exposure_s}function a(T){return T.counts.reduce((y,R)=>y+R,0)}const u=ee(()=>n.course.id==="activation");function d(T){const y=[];for(const R of T.parts){const V=y.at(-1);V?.end===R.start_s?V.end=R.end_s:y.push({start:R.start_s,end:R.end_s})}return y.map(({start:R,end:V})=>`${ke(R)}–${ke(V)}`)}const p=cn({});function v(T,y){const R=n.state.instruments[T],V=p[T]?.expected??R.next_window_s??R.window_s;p[T]={value:y,expected:V}}function w(T,y){const R=y.target,V=p[T];V&&R.reportValidity()&&(delete p[T],s("windowChange",T,Number(R.value),V.expected))}const M=new Map,x=new Map;function L(T,y){const R=y.target;x.set(T,R.scrollHeight-R.scrollTop-R.clientHeight<24)}return Pe(()=>r.value.map(T=>T.windows.length).join("/"),async()=>{await Fe();for(const[T,y]of M)x.get(T)!==!1&&(y.scrollTop=y.scrollHeight)}),(T,y)=>(m(),_("div",{id:"counter",class:Qe(["counter-console",{"single-counter":r.value.length===1}])},[(m(!0),_(ne,null,de(r.value,R=>(m(),_("section",{key:R.device.id,class:"counter-window","data-device":R.device.id,"aria-label":R.label},[c("header",null,[c("h2",null,N(R.label),1),c("span",{class:"window-state","data-running":R.running},N(R.running?"采集中":["time_limit","count_limit"].includes(e.state?.instruments[R.device.id]?.stop_reason??"")?"到限暂停":e.state?.instruments[R.device.id]?.acquisition?"暂停":"等待开始"),9,vf)]),y[11]||(y[11]=c("p",{class:"window-caption"},"最近完整窗",-1)),c("div",gf,[c("strong",null,N(R.latest?a(R.latest).toLocaleString("zh-CN"):"—"),1),y[0]||(y[0]=c("span",null,"次",-1))]),R.instrument&&R.instrument.readable_exposure_s>0?(m(),_("p",bf,[y[1]||(y[1]=ve("累计读数：",-1)),c("strong",null,N(R.instrument.counts.reduce((V,Y)=>V+Y,0).toLocaleString("zh-CN")),1),y[2]||(y[2]=ve(" 次 / ",-1)),c("span",null,N(D(ke)(R.instrument.readable_exposure_s)),1),y[3]||(y[3]=ve(" s",-1))])):X("",!0),R.instrument?.window_prefix_exposure_s?(m(),_("p",yf,[y[4]||(y[4]=ve("含历史累计：",-1)),c("strong",null,N((R.instrument.window_prefix_counts??[]).reduce((V,Y)=>V+Y,0).toLocaleString("zh-CN")),1),y[5]||(y[5]=ve(" 次 / ",-1)),c("span",null,N(D(ke)(R.instrument.window_prefix_exposure_s)),1),y[6]||(y[6]=ve(" s（无逐窗明细）",-1))])):X("",!0),o.value?(m(),_("label",xf,[y[7]||(y[7]=ve("单次曝光 / s ",-1)),c("input",{id:"window-size-"+R.device.id,type:"number",min:"0.000001",step:"any",value:p[R.device.id]?.value??R.instrument?.next_window_s??R.instrument?.window_s,disabled:R.instrument?.clearing,onInput:V=>v(R.device.id,V.target.value),onChange:V=>w(R.device.id,V)},null,40,kf)])):X("",!0),c("div",{ref_for:!0,ref:V=>{V&&D(M).set(R.device.id,V)},class:"window-ledger",tabindex:"0",role:"region","aria-label":R.label+" 逐窗数据",onScroll:V=>L(R.device.id,V)},[c("table",null,[c("thead",null,[c("tr",null,[y[8]||(y[8]=c("th",null,"窗号",-1)),y[9]||(y[9]=c("th",null,"实际曝光 / s",-1)),y[10]||(y[10]=c("th",null,"计数 / 次",-1)),u.value?(m(),_("th",Mf,"实验室时段 / s")):X("",!0)])]),c("tbody",null,[(m(!0),_(ne,null,de(R.windows,V=>(m(),_("tr",{key:V.number},[c("td",null,[ve(N(V.number),1),V.complete?X("",!0):(m(),_("small",$f,N(R.running?"未满窗":"未满窗 · 已暂停"),1))]),c("td",null,N(D(ke)(l(V))),1),c("td",null,N(a(V).toLocaleString("zh-CN")),1),u.value?(m(),_("td",Rf,[(m(!0),_(ne,null,de(d(V),Y=>(m(),_("div",{key:Y},N(Y),1))),128))])):X("",!0)]))),128)),R.windows.length?X("",!0):(m(),_("tr",Cf,[c("td",{colspan:u.value?4:3},"暂无逐窗读数",8,Sf)]))])])],40,wf)],8,pf))),128))],2))}}),Af=Ft(Tf,[["__scopeId","data-v-983c56d6"]]),Vf={id:"spectrum"},Nf={class:"menu-fields spectrum-selection"},Ef=["value"],If={key:0,label:"已保存道谱"},Of=["value"],Pf=["value"],Ff=["value"],Bf={key:0,label:"已保存道谱"},Lf=["value"],Df=["value"],Kf=["disabled","checked"],Hf=["checked"],jf={key:0,id:"scan-directions",class:"scan-directions"},qf=["aria-label","aria-describedby"],Xf={id:"legend",class:"legend"},Wf={key:1,id:"reference-axis-notice",class:"notice",role:"status"},Uf=["max"],Yf=["max"],Gf={id:"roi-result","aria-live":"polite"},Zf={key:0},Jf={key:0,class:"calibration-tools"},zf={key:0,class:"notice"},Qf={key:1,class:"notice"},em=["name","onUpdate:modelValue","disabled"],tm=["disabled"],nm={class:"calibration-file-actions"},sm=["disabled"],im=["disabled"],om=["disabled"],rm={key:2,id:"calibration-notice",role:"status"},lm={id:"calibration-save-title"},am=["disabled"],cm={key:0,id:"calibration-save-error",role:"alert"},um={class:"dialog-actions"},dm=["disabled"],fm=["disabled"],mm=He({__name:"SpectrumPanel",props:{course:{},device:{},session:{},segments:{},index:{},analysis:{},calibration:{},calibrationContext:{},act:{type:Function},roiResult:{},roiContext:{},referenceCalibration:{},instrument:{},savedMeasurements:{},selectedItemId:{},referenceItemId:{},selectedObservation:{},referenceObservation:{}},emits:["task"],setup(e,{emit:t}){const n=e,s=t;function i(g){const k=g===null?null:n.segments[g];return k&&g!==null?{counts:k.readings[n.device.id],exposure_s:Vc(k),title:Nc(k,g)}:null}const o=ee(()=>i(n.index)),r=ee(()=>i(n.analysis.reference)),l=ee(()=>n.selectedObservation??o.value??(n.instrument?{counts:n.instrument.counts,exposure_s:n.instrument.readable_exposure_s,title:"本轮累计谱"}:null)),a=ee(()=>n.referenceObservation??r.value),u=ee(()=>n.savedMeasurements.filter(g=>g.device===n.device.id)),d=ee(()=>n.selectedItemId??(n.index==null?"":"segment:"+n.index)),p=ee(()=>n.referenceItemId??(n.analysis.reference==null?"":"segment:"+n.analysis.reference));function v(g,k=!1){const $=g.target.value;k?ie("analysis",$.startsWith("segment:")?{reference:Number($.slice(8)),reference_item_id:null}:{reference_item_id:$||null}):ie("select",$.startsWith("segment:")?{index:Number($.slice(8))}:$?{item_id:$}:{index:null})}const w=ee(()=>n.device.axis?on(n.device.axis.quantity)+" / "+n.device.axis.unit:""),M=ee(()=>{const g=n.device.axis,k=on(g.quantity);return["参考道 1",k+" 1 / "+g.unit,"参考道 2",k+" 2 / "+g.unit]}),x=ee(()=>{if(n.course.id!=="mossbauer")return!1;const g=n.calibrationContext.settings;if(g)return g.drive_mode===1;const k=n.selectedObservation?.segments??n.segments.filter($=>$.acquisition===n.instrument?.acquisition&&n.device.id in $.readings);return k.length>0&&k.every($=>$.settings.drive_mode===1)}),L=ee(()=>x.value?n.device.channels/2:void 0),T=ee(()=>!x.value&&n.calibrationContext.settings!==null),y=ee(()=>x.value?null:n.calibration),R=ee(()=>{const g=y.value;return!g||!n.analysis.physical_axis?null:{label:w.value,...Ri(g)}}),V=ee(()=>{if(!R.value||!a.value)return"";const g=y.value,k=n.referenceCalibration;return!k||n.course.id==="mossbauer"&&k.conditions.drive_mode===1?"参考谱没有适用的刻度。切回道号轴可叠加两张谱。":g.quantity!==k.quantity||g.unit!==k.unit?"参考谱的物理量或单位不同。切回道号轴可叠加两张谱。":""}),Y=ee(()=>{const g=[],k=l.value,$=a.value;if(k?.counts&&k.exposure_s>0&&g.push({label:"当前谱："+k.title,counts:k.counts,splitAt:L.value,divisor:n.analysis.rate_axis?k.exposure_s:1}),$?.counts&&!V.value){const z=R.value,se=n.referenceCalibration,_e=z&&se?Ri(se).coordinate:null,I=n.referenceObservation?.segments??[n.segments[n.analysis.reference??-1]],b=n.course.id==="mossbauer"&&I.length>0&&I.every(B=>B?.settings.drive_mode===1)?n.device.channels/2:void 0;g.push({label:"参考谱："+$.title,counts:$.counts,reference:!0,splitAt:b,divisor:n.analysis.rate_axis?$.exposure_s:1,channelPosition:z&&_e?B=>z.channel(_e(B)):void 0})}return g}),U=J(),H=ee(()=>Er(Y.value,n.device.channels)),O=J(null),te=ee(()=>O.value??(x.value?[0,n.device.channels-1]:H.value.range));function ce(){ie("calculate_roi",{roi:[be.value,pe.value],roi_context:n.roiContext})}let ge;function Re(){U.value?.clientWidth&&Vr(U.value,Y.value,n.device.channels,n.analysis.roi,R.value,n.analysis.rate_axis?"每道计数率 / s⁻¹":"每道计数",te.value,H.value.maximum,L.value)}Pe([Y,R,te,L,()=>n.analysis.roi,()=>n.analysis.rate_axis],Re,{flush:"post"}),It(()=>{ge=new ResizeObserver(Re),ge.observe(U.value),document.fonts.ready.then(Re)}),ft(()=>ge.disconnect());const be=J(0),pe=J(0);Pe(()=>n.analysis.roi.join("/"),(g,k)=>{(k===void 0||[be.value,pe.value].join("/")===k)&&([be.value,pe.value]=n.analysis.roi)},{immediate:!0});const Oe=J([]),ye=J(),me=J(""),ue=J(),ae=J(""),q=J(!1),K=J("");let re=null,he=null;function Me(g){return{...g,settings:g.settings===null?null:{...g.settings}}}function A(g){return g?[g.channel1,g.value1,g.channel2,g.value2]:["","","",""]}let C,E=null;Pe(()=>n.calibrationContext,g=>{me.value="",C=Me(g),Oe.value=A(y.value),he=null},{immediate:!0}),Pe(y,g=>{me.value="";const k=A(g);(!he||!k.every(($,z)=>$===he[z]))&&(Oe.value=k),he=null},{immediate:!0});function Q(){if(!T.value)return;me.value="";const g=Oe.value.map(Number),k=Me(C),$=n.session;he=g,s("task",async()=>{try{await n.act("calibrate",{points:g,calibration_context:k},$)}finally{he===g&&(he=null)}})}function ie(g,k,$=n.device.id){const z=n.session;s("task",async()=>{await n.act(g,{device:$,...k},z)})}function Se(g,k,$=n.device.id){ie("analysis",{[g]:k},$)}function f(g){return g.target.checked}let h=null;function S(g){if(g.button!==0||!g.isPrimary)return;O.value=te.value;const k=Nr(U.value,O.value);h={first:k(g.clientX),device:n.device.id,channelAt:k},U.value.setPointerCapture(g.pointerId)}function j(g){if(!g.isPrimary||h===null||!O.value)return;const k=h.channelAt(g.clientX);Se("roi",[Math.min(h.first,k),Math.max(h.first,k)],h.device),P()}function P(){h=null,O.value=null}function F(){T.value&&(E={context:Me(C),session:n.session},ye.value?.click())}function G(){if(!y.value)return;K.value="";const g=new Date,k=$=>String($).padStart(2,"0");ae.value=`${n.course.short_code??n.course.id}_${g.getFullYear()}${k(g.getMonth()+1)}${k(g.getDate())}-${k(g.getHours())}${k(g.getMinutes())}${k(g.getSeconds())}_calibration`,re={device:n.device.id,session:n.session,context:Me(n.calibrationContext)},ue.value?.showModal()}function Z(){const g=re,k=ae.value.trim();!g||!k||q.value||!y.value||(q.value=!0,K.value="",me.value="",s("task",async()=>{try{await n.act("cache_calibration",{device:g.device,calibration_context:g.context,title:k},g.session),me.value="刻度已保存到本场记录",ue.value?.close()}catch($){throw K.value=Ot($),$}finally{q.value=!1}}))}function W(g){const k=g.target,$=k.files?.[0],z=E??{context:Me(C),session:n.session};E=null,k.value="",$&&T.value&&s("task",async()=>{let se;try{se=JSON.parse(await $.text())}catch{throw Error("无法读取刻度文件，请选择有效的 JSON 文件。")}await n.act("load_calibration",{calibration:se,calibration_context:z.context},z.session)})}return(g,k)=>(m(),_("div",Vf,[(m(),Je(Pi,{defer:"",to:"#spectrum-analysis-tools"},[c("div",Nf,[c("label",null,[k[11]||(k[11]=ve("当前谱 ",-1)),c("select",{id:"sample",value:d.value,onChange:k[0]||(k[0]=$=>v($))},[k[10]||(k[10]=c("option",{value:""},"本轮累计谱",-1)),u.value.length?(m(),_("optgroup",If,[(m(!0),_(ne,null,de(u.value,$=>(m(),_("option",{key:$.id,value:$.id},N($.title)+" · "+N(D(ke)($.exposure_s))+" s",9,Of))),128))])):X("",!0),!e.selectedItemId&&o.value?(m(),_("option",{key:1,value:d.value},N(o.value.title),9,Pf)):X("",!0)],40,Ef)]),c("label",null,[k[13]||(k[13]=ve("参考谱 ",-1)),c("select",{id:"reference",value:p.value,onChange:k[1]||(k[1]=$=>v($,!0))},[k[12]||(k[12]=c("option",{value:""},"无参考谱",-1)),u.value.length?(m(),_("optgroup",Bf,[(m(!0),_(ne,null,de(u.value,$=>(m(),_("option",{key:$.id,value:$.id},N($.title)+" · "+N(D(ke)($.exposure_s))+" s",9,Lf))),128))])):X("",!0),!e.referenceItemId&&r.value?(m(),_("option",{key:1,value:p.value},N(r.value.title),9,Df)):X("",!0)],40,Ff)]),c("label",null,[c("input",{type:"checkbox",id:"energy",disabled:!y.value,checked:!!R.value,onChange:k[2]||(k[2]=$=>y.value&&Se("physical_axis",f($)))},null,40,Kf),ve(" "+N(e.device.axis?.unit)+" 横轴",1)]),c("label",null,[c("input",{type:"checkbox",id:"rate",checked:e.analysis.rate_axis,onChange:k[3]||(k[3]=$=>Se("rate_axis",f($)))},null,40,Hf),k[14]||(k[14]=ve(" 按曝光归一",-1))])])])),L.value?(m(),_("div",jf,[c("span",null,"0–"+N(L.value-1)+" 道　正向扫描 · 速度递增",1),c("span",null,N(L.value)+"–"+N(e.device.channels-1)+" 道　反向扫描 · 速度递减",1)])):X("",!0),c("canvas",{id:"plot",ref_key:"plot",ref:U,"aria-label":`道谱，显示 ${te.value[0]} 至 ${te.value[1]} 道。${R.value?"横轴为"+R.value.label+"。":""}可在谱分析中输入选区道号。`,"aria-describedby":x.value?"scan-directions":void 0,height:"420",onPointerdown:S,onLostpointercapture:P,onPointerup:j},null,40,qf),c("div",Xf,[(m(!0),_(ne,null,de(Y.value,$=>(m(),_("span",{key:$.label,class:Qe({"reference-series":$.reference})},N($.label),3))),128))]),V.value?(m(),_("p",Wf,N(V.value),1)):X("",!0),(m(),Je(Pi,{defer:"",to:"#spectrum-analysis-tools"},[c("form",{id:"roi",class:"menu-fields",onSubmit:lt(ce,["prevent"])},[k[17]||(k[17]=c("strong",null,"选区 ROI",-1)),c("label",null,[k[15]||(k[15]=ve("起道 ",-1)),Ne(c("input",{id:"first","onUpdate:modelValue":k[4]||(k[4]=$=>be.value=$),type:"number",min:"0",max:e.device.channels-1,required:"",step:"1"},null,8,Uf),[[gt,be.value,void 0,{number:!0}]])]),c("label",null,[k[16]||(k[16]=ve("止道 ",-1)),Ne(c("input",{id:"last","onUpdate:modelValue":k[5]||(k[5]=$=>pe.value=$),type:"number",min:"0",max:e.device.channels-1,required:"",step:"1"},null,8,Yf),[[gt,pe.value,void 0,{number:!0}]])]),k[18]||(k[18]=c("button",null,"计算 ROI 重心",-1))],32),Ne(c("output",Gf,[e.roiResult?(m(),_(ne,{key:0},[c("strong",null,"ROI "+N(e.roiResult.roi[0])+"–"+N(e.roiResult.roi[1])+" 道 · 截止曝光 "+N(D(ke)(e.roiResult.exposure_s))+" s",1),c("span",null,"选区计数 "+N(D(ke)(e.roiResult.readout.roi_counts??0))+" 次",1),c("span",null,"重心 "+N(e.roiResult.readout.centroid==null?"无计数":D(ke)(e.roiResult.readout.centroid)+" 道"),1),!x.value&&e.roiResult.readout.coordinate!=null&&e.roiResult.readout.quantity?(m(),_("span",Zf,N(D(on)(e.roiResult.readout.quantity))+" "+N(Number(e.roiResult.readout.coordinate.toPrecision(7)))+" "+N(e.roiResult.readout.unit),1)):X("",!0)],64)):X("",!0)],512),[[rt,e.roiResult]]),e.device.axis?(m(),_("details",Jf,[c("summary",null,"两点"+N(D(on)(e.device.axis.quantity))+"刻度",1),x.value?(m(),_("p",zf,"往返谱按原始道号显示。请导出后分程分析，或选择单程谱建立两点速度刻度。")):e.calibrationContext.settings===null?(m(),_("p",Qf,"这份读数包含不同刻度工况。请选择工况一致的读数进行刻度。")):X("",!0),c("form",{id:"calibrate",class:"menu-fields",onSubmit:lt(Q,["prevent"])},[(m(!0),_(ne,null,de(M.value,($,z)=>(m(),_("label",{key:$},[ve(N($)+" ",1),Ne(c("input",{name:["c1","e1","c2","e2"][z],"onUpdate:modelValue":se=>Oe.value[z]=se,type:"number",step:"any",disabled:!T.value,required:""},null,8,em),[[gt,Oe.value[z],void 0,{number:!0}]])]))),128)),c("button",{disabled:!T.value},"应用刻度",8,tm)],32),c("div",nm,[c("button",{id:"load-calibration",type:"button",disabled:!T.value,onClick:F},"载入刻度",8,sm),c("button",{id:"save-calibration",type:"button",disabled:!y.value,onClick:G},"保存刻度",8,im)]),c("input",{ref_key:"calibrationFile",ref:ye,id:"cal-file",type:"file",accept:".json",disabled:!T.value,hidden:"",onCancel:k[6]||(k[6]=$=>Be(E)?E.value=null:E=null),onChange:W},null,40,om),me.value?(m(),_("output",rm,N(me.value),1)):X("",!0)])):X("",!0)])),c("dialog",{id:"calibration-save-dialog",ref_key:"calibrationSaveDialog",ref:ue,"aria-labelledby":"calibration-save-title",onCancel:k[9]||(k[9]=$=>q.value&&$.preventDefault())},[c("h2",lm,"保存"+N(e.device.axis?D(on)(e.device.axis.quantity):"")+"刻度",1),c("form",{class:"calibration-name-form",onSubmit:lt(Z,["prevent"])},[c("label",null,[k[19]||(k[19]=ve("名称 ",-1)),Ne(c("input",{id:"calibration-name","onUpdate:modelValue":k[7]||(k[7]=$=>ae.value=$),required:"",autofocus:"",disabled:q.value},null,8,am),[[gt,ae.value]])]),K.value?(m(),_("p",cm,N(K.value),1)):X("",!0),c("div",um,[c("button",{id:"calibration-save-cancel",type:"button",disabled:q.value,onClick:k[8]||(k[8]=$=>ue.value?.close())},"取消",8,dm),c("button",{id:"calibration-save-confirm",class:"primary",disabled:q.value||!ae.value.trim()},"保存刻度",8,fm)])],32)],544)]))}}),_m=Ft(mm,[["__scopeId","data-v-65adf3e5"]]),hm={key:0,class:"chassis-navigation","aria-label":"仪器"},pm=["data-instrument","aria-current","onClick"],vm={class:"instrument-display"},gm={key:2,class:"generic-readout"},bm={key:0},ym={key:3,id:"readout-error",class:"notice",role:"status"},xm=["aria-valuenow"],km={class:"instrument-controls","aria-label":"仪器操作"},wm={key:0,class:"device-select"},Mm=["value"],$m=["value"],Rm={key:1,class:"instrument-status"},Cm=["data-running"],Sm={key:0},Tm={id:"exposure"},Am={id:"current-readout"},Vm={class:"target-readout"},Nm={class:"remaining-readout"},Em={id:"remaining"},Im=["disabled"],Om=["disabled"],Pm=["tabindex","aria-selected"],Fm=["tabindex","aria-selected"],Bm=["role","aria-labelledby"],Lm={class:"snapshot-actions"},Dm=["disabled"],Km=["disabled"],Hm={key:1,class:"notice"},jm={key:2,id:"acquisition-error",role:"alert"},qm=["disabled"],Xm={key:3},Wm=["disabled"],Um={key:4},Ym=["disabled"],Gm={key:5},Zm=["disabled"],Jm={class:"load-measurement"},zm=["disabled"],Qm=["disabled"],e0={id:"spectrum-analysis-tools",class:"spectrum-analysis-tools",role:"tabpanel","aria-labelledby":"analysis-tool-tab"},t0={key:0,id:"measurement-save-error",role:"alert"},n0={class:"dialog-actions"},s0=["disabled"],i0=["disabled"],o0={key:1},r0={class:"dialog-actions"},l0=["disabled"],a0=["disabled"],c0=["disabled"],u0=He({__name:"InstrumentPage",props:{active:{type:Boolean},state:{},act:{type:Function}},emits:["task","acquisitionSettings","loadMeasurement"],setup(e,{expose:t,emit:n}){const s=e,i=n,o=J("manual"),r=J(10),l=J(100),a=J(1),u=J("acquisition"),d=J([]);function p(I){u.value=I}function v(I){["ArrowLeft","ArrowRight","Home","End"].includes(I.key)&&(I.preventDefault(),p(I.key==="Home"?"acquisition":I.key==="End"||u.value==="acquisition"?"analysis":"acquisition"),d.value[u.value==="acquisition"?0:1]?.focus())}const w=J(!1),M=J(),x=J(null),L=J(),T=J(),y=J(360);let R=null;function V(I){R={x:I.clientX,width:y.value},I.currentTarget.setPointerCapture(I.pointerId)}function Y(I){R&&(y.value=Math.max(280,Math.min(560,R.width+R.x-I.clientX)))}function U(I){(I.key==="ArrowLeft"||I.key==="ArrowRight")&&(I.preventDefault(),y.value=Math.max(280,Math.min(560,y.value+(I.key==="ArrowLeft"?20:-20))))}const H=J(),O=J(),te=J(""),ce=J(!1),ge=J(!1),Re=J(""),be=J({});let pe=null;function Oe(){const I=new Date,b=B=>String(B).padStart(2,"0");return`${s.state.definition.short_code??s.state.experiment}_${I.getFullYear()}${b(I.getMonth()+1)}${b(I.getDate())}-${b(I.getHours())}${b(I.getMinutes())}${b(I.getSeconds())}`}function ye(){if(ge.value)return;Re.value="";const I=s.state.id,b=q.value.component?.id,B=s.state.device,le=Object.fromEntries(q.value.devices.map(De=>[De.id,s.state.instruments[De.id]?.acquisition??null])),Ae=Oe();ge.value=!0,i("task",async()=>{try{const je=(await s.act("begin_snapshot_group",{component:b,device:B,acquisitions:le},I))?.pending_snapshot;if(s.state.id!==I||!je)return;if(!s.active){await s.act("cancel_snapshot_group",{token:je.token},I);return}pe={session:I,token:je.token},be.value=je.exposures,te.value=Ae,O.value?.showModal()}finally{ge.value=!1}})}function me(){const I=te.value.trim(),b=pe;!I||ce.value||!b||(ce.value=!0,i("task",async()=>{try{await s.act("commit_snapshot_group",{token:b.token,title:I},b.session),O.value?.close(),pe=null}catch(B){Re.value=Ot(B)}finally{ce.value=!1}}))}function ue(){const I=pe;!I||ce.value||(ce.value=!0,i("task",async()=>{try{await s.act("cancel_snapshot_group",{token:I.token},I.session)}finally{O.value?.close(),pe=null,ce.value=!1}}))}Pe(()=>s.active,I=>{!I&&O.value?.open&&(O.value.close(),ue())}),ft(()=>{const I=pe;I&&s.act("cancel_snapshot_group",{token:I.token},I.session).catch(()=>{})}),t({focusDevice:()=>(L.value??T.value)?.focus()});const ae=ee(()=>s.state.definition.devices.find(I=>I.id===s.state.device)),q=ee(()=>fn(s.state.definition,ae.value.id)),K=ee(()=>q.value.devices.length>1?q.value.component:void 0),re=ee(()=>hf(s.state.definition)),he=ee(()=>s.state.definition.bindings.instruments),Me=ee(()=>K.value?K.value.devices.some(I=>s.state.gates[I]):s.state.running),A=ee(()=>q.value.component?s.state.instrument_groups?.[q.value.component.id]:void 0),C=ee(()=>K.value?K.value.devices.some(I=>(s.state.instruments[I]?.exposure_s??0)>0):!!s.state.instrument?.readable_exposure_s),E=ee(()=>K.value?Me.value?"采集中":C.value?"暂停":"等待开始":s.state.running?"采集中":s.state.instrument?.clearing?"清空确认中":["time_limit","count_limit"].includes(s.state.instrument?.stop_reason??"")?"到限暂停":s.state.instrument?.acquisition?"手动暂停":"等待开始"),Q=J(!1),ie=J(!1),Se=J(!1),f=J(""),h=J(!1);function S(){const I=q.value.devices.map(({id:B})=>{const{duration_s:le,count_limit:Ae}=s.state.instruments[B];return{duration_s:le,count_limit:Ae}}),b=I[0];return I.every(B=>B.duration_s===b.duration_s&&B.count_limit===b.count_limit)?b:I}const j=ee(()=>K.value?1:s.state.instrument?.next_window_s??s.state.instrument?.window_s??1);function P(I=!0){if(I&&(Q.value=ie.value=Se.value=!1,f.value=""),!Q.value){const b=s.state.instrument;o.value=b?.count_limit!=null?"count":b?.duration_s!=null?"timed":"manual",r.value=b?.duration_s??10,l.value=b?.count_limit??100}ie.value||(a.value=j.value)}Pe([()=>s.state.device,()=>JSON.stringify(S()),j],(I,b)=>{if(I[0]!==b[0])return P();(Q.value&&I[1]!==b[1]||ie.value&&I[2]!==b[2])&&(Se.value=!0),P(!1)},{immediate:!0});function F(){return{duration_s:o.value==="timed"?r.value:null,count_limit:o.value==="count"?l.value:null}}function G(I){if(I==="window")ie.value=a.value!==j.value;else{const b=S(),B=F();Q.value=Array.isArray(b)||b.duration_s!==B.duration_s||b.count_limit!==B.count_limit}!Q.value&&!ie.value&&(Se.value=!1),f.value=""}function Z(I=!1){const b=S();if(K.value)return Q.value||I&&Array.isArray(b)?{component:K.value.id,...F(),expected:b}:null;const B=Q.value&&!s.state.running;if(!B&&!ie.value)return null;const le=F();return{device:ae.value.id,...B&&le.duration_s!==s.state.instrument?.duration_s?{duration_s:le.duration_s}:{},...B&&le.count_limit!==s.state.instrument?.count_limit?{count_limit:le.count_limit}:{},...ie.value?{window_s:a.value}:{},expected:{...B?b:{},...ie.value?{window_s:j.value}:{}}}}function W(I,b={}){const B=s.state.id;i("task",async()=>{await s.act(I,b,B)})}async function g(){if(h.value)return;if(Se.value){f.value="采集设置已在其他页面更新，请先核对并应用当前输入。";return}if(o.value==="timed"&&H.value&&!H.value.validity.valid){i("acquisitionSettings"),await Fe(),H.value.focus(),H.value.reportValidity();return}const I=ae.value.id,b=s.state.id,B=Z(),le=K.value?.id;i("task",async()=>{try{let Ae={};if(B){const De=await s.act(le?"instrument_group_config":"instrument_config",B,b);if(!De)return;const{duration_s:je,count_limit:Bn,window_s:Ue,next_window_s:et}=De.instruments[I];Ae={expected:{duration_s:je,count_limit:Bn,...!le&&{window_s:et??Ue}}}}le?await s.act("start_group",{component:le,...Ae},b):await s.act("start",{device:I,...Ae},b)}catch(Ae){if(!B)throw Ae;f.value=Ot(Ae),Se.value=!0;return}await Fe(),s.state.id===b&&s.state.device===I&&P()})}function k(){if(h.value)return;const I=K.value?.id,b=ae.value.id,B=s.state.id,le=Z(!0);le&&(h.value=!0,i("task",async()=>{try{await s.act(I?"instrument_group_config":"instrument_config",le,B),await Fe(),s.state.id===B&&s.state.device===b&&P()}finally{h.value=!1}}))}function $(){K.value?W("stop_group",{component:K.value.id,gate_cycles:Object.fromEntries(K.value.devices.map(I=>[I,s.state.instruments[I].cycle]))}):W("stop",{device:ae.value.id,acquisition:s.state.active_acquisition,cycle:s.state.instrument?.cycle})}const z=ee(()=>{const I=s.state.clear_confirmation;return!s.active||!I?null:(I.component?I.component===q.value.component.id:I.device===s.state.device)?I:null});function se(){const I=z.value;if(!I||x.value||!M.value)return;const b=I.device??s.state.device;te.value=Oe(),x.value={session:s.state.id,device:b,token:I.token,exposure:I.exposure_s??0,component:I.component,exposures:I.exposures,label:xt(s.state.definition,b)},M.value.showModal()}Pe([M,()=>z.value?.token],()=>{if(x.value){M.value?.close(),x.value=null;return}se()},{flush:"post"});function _e(I){const b=x.value;!b||w.value||(w.value=!0,i("task",async()=>{try{b.component?await s.act("finish_clear_group",{device:b.device,component:b.component,token:b.token,choice:I,...I==="save"?{title:te.value.trim()}:{}},b.session):await s.act("finish_clear",{device:b.device,token:b.token,choice:I},b.session),M.value?.close(),x.value=null}finally{w.value=!1}}))}return(I,b)=>(m(),_("section",{id:"instrument",ref_key:"workspace",ref:T,tabindex:"-1",class:"page"},[he.value.length>1?(m(),_("nav",hm,[(m(!0),_(ne,null,de(he.value,B=>(m(),_("button",{key:B.id,"data-instrument":B.id,"aria-current":q.value.component.id===B.id?"true":void 0,onClick:le=>W("device",{device:B.devices[0]})},N(B.label),9,pm))),128))])):X("",!0),c("div",{class:Qe(["instrument-workspace",{"spectrum-layout":ae.value.kind==="spectrum"}]),style:yt({"--controls-width":y.value+"px"})},[c("main",vm,[ae.value.kind==="spectrum"?(m(),Je(_m,{key:ae.value.id,course:e.state.definition,device:ae.value,segments:e.state.product.segments,index:e.state.selected,analysis:e.state.analysis,calibration:e.state.calibration,"calibration-context":e.state.calibration_context,"reference-calibration":e.state.reference_calibration,"saved-measurements":e.state.saved_measurements,"selected-item-id":e.state.selected_item_id,"reference-item-id":e.state.reference_item_id,"selected-observation":e.state.selected_observation,"reference-observation":e.state.reference_observation,instrument:e.state.instrument,"roi-result":e.state.roi_result,"roi-context":e.state.roi_context,session:e.state.id,act:e.act,onTask:b[0]||(b[0]=B=>i("task",B))},null,8,["course","device","segments","index","analysis","calibration","calibration-context","reference-calibration","saved-measurements","selected-item-id","reference-item-id","selected-observation","reference-observation","instrument","roi-result","roi-context","session","act"])):ae.value.kind==="counter"?(m(),Je(Af,{key:1,course:e.state.definition,device:ae.value,state:e.state,onWindowChange:b[1]||(b[1]=(B,le,Ae)=>W("window_config",{component:K.value?.id,device:B,window_s:le,expected:Ae}))},null,8,["course","device","state"])):e.state.instrument?(m(),_("section",gm,[c("h2",null,N(ae.value.label),1),ae.value.axis?(m(),_("p",bm,N(ae.value.axis.quantity)+" / "+N(ae.value.axis.unit)+" · 原始道号",1)):X("",!0),c("p",null,"累计读数 · 实际曝光 "+N(D(ke)(e.state.instrument.readable_exposure_s))+" s",1),c("table",null,[b[24]||(b[24]=c("thead",null,[c("tr",null,[c("th",null,"道号"),c("th",null,"计数")])],-1)),c("tbody",null,[(m(!0),_(ne,null,de(e.state.instrument.counts,(B,le)=>(m(),_("tr",{key:le},[c("td",null,N(le),1),c("td",null,N(B),1)]))),128))])])])):X("",!0),e.state.readout_error?(m(),_("p",ym,N(e.state.readout_error),1)):X("",!0)]),ae.value.kind==="spectrum"?(m(),_("div",{key:0,class:"controls-divider",role:"separator","aria-label":"调整仪器操作栏宽度","aria-orientation":"vertical","aria-valuenow":y.value,"aria-valuemin":280,"aria-valuemax":560,tabindex:"0",onPointerdown:V,onPointermove:Y,onPointerup:b[2]||(b[2]=B=>Be(R)?R.value=null:R=null),onLostpointercapture:b[3]||(b[3]=B=>Be(R)?R.value=null:R=null),onKeydown:U},null,40,xm)):X("",!0),c("aside",km,[!K.value&&e.state.definition.devices.length>1?(m(),_("label",wm,[b[25]||(b[25]=ve("操作仪器 ",-1)),c("select",{ref_key:"selector",ref:L,id:"device",value:e.state.device,onChange:b[4]||(b[4]=B=>W("device",{device:D(ki)(B)}))},[(m(!0),_(ne,null,de(re.value,B=>(m(),_("option",{key:B.id,value:B.id},N(D(xt)(e.state.definition,B.id)),9,$m))),128))],40,Mm)])):X("",!0),K.value?X("",!0):(m(),_("div",Rm,[c("strong",{id:"gate-status","data-running":Me.value},N(E.value),9,Cm),K.value?X("",!0):(m(),_("dl",Sm,[c("div",null,[b[27]||(b[27]=c("dt",null,"累计实际曝光",-1)),c("dd",Tm,[ve(N(D(ke)(e.state.exposure_s??0))+" ",1),b[26]||(b[26]=c("span",null,"s",-1))])]),c("div",null,[b[29]||(b[29]=c("dt",null,"可读计数",-1)),c("dd",Am,[ve(N(D(ke)(e.state.instrument?.counts.reduce((B,le)=>B+le,0)??0))+" ",1),b[28]||(b[28]=c("span",null,"次",-1))])]),c("div",Vm,[c("dt",null,N(e.state.instrument?.count_limit!=null?"目标计数":e.state.instrument?.duration_s!=null?"目标曝光":"采集方式"),1),c("dd",null,N(e.state.instrument?.count_limit!=null?D(ke)(e.state.instrument.count_limit)+" 次":e.state.instrument?.duration_s!=null?D(ke)(e.state.instrument.duration_s)+" s":"普通"),1)]),c("div",Nm,[e.state.instrument?.duration_s!=null?(m(),_(ne,{key:0},[b[30]||(b[30]=c("dt",null,"剩余曝光",-1)),c("dd",Em,N(e.state.remaining_s==null?"—":D(ke)(e.state.remaining_s)+" s"),1)],64)):X("",!0)])]))])),c("form",{id:"acquisition",class:"fixed-acquisition",onSubmit:lt(g,["prevent"])},[c("button",{class:"primary",id:"start",disabled:h.value||(A.value?!A.value.can_start:e.state.running)||e.state.instrument?.clearing},N(K.value?C.value?"继续测量":"开始测量":e.state.instrument?.readable_exposure_s?"继续采集":"开始采集"),9,Im),c("button",{type:"button",id:"stop",disabled:A.value?!A.value.can_stop:!e.state.running,onClick:$},N(K.value?"暂停测量":"暂停采集"),9,Om)],32),ae.value.kind==="spectrum"?(m(),_("div",{key:2,class:"instrument-tabs",role:"tablist","aria-label":"仪器工具",onKeydown:v},[c("button",{id:"acquisition-tool-tab",ref:B=>{B&&(d.value[0]=B)},role:"tab","aria-controls":"acquisition-fields",tabindex:u.value==="acquisition"?0:-1,"aria-selected":u.value==="acquisition",onClick:b[5]||(b[5]=B=>p("acquisition"))},"采集",8,Pm),c("button",{id:"analysis-tool-tab",ref:B=>{B&&(d.value[1]=B)},role:"tab","aria-controls":"spectrum-analysis-tools",tabindex:u.value==="analysis"?0:-1,"aria-selected":u.value==="analysis",onClick:b[6]||(b[6]=B=>p("analysis"))},"谱分析",8,Fm)],32)):X("",!0),Ne(c("div",{id:"acquisition-fields",class:"acquisition-fields",role:ae.value.kind==="spectrum"?"tabpanel":void 0,"aria-labelledby":ae.value.kind==="spectrum"?"acquisition-tool-tab":void 0},[c("div",Lm,[c("button",{id:"save-current",disabled:ge.value||!C.value||e.state.instrument?.clearing,onClick:ye},"保存",8,Dm),c("button",{id:"clear",disabled:e.state.instrument?.clearing,onClick:b[7]||(b[7]=B=>W("begin_clear_group",{component:q.value.component?.id,device:e.state.device}))},"清空",8,Km)]),z.value&&!x.value?(m(),_("button",{key:0,class:"review-clear",onClick:se},"查看"+N(q.value.component.label)+"的清空请求",1)):X("",!0),Array.isArray(S())?(m(),_("p",Hm,"各窗目标不同，应用设置会同时更新各窗目标。")):X("",!0),Se.value||f.value?(m(),_("p",jm,N(f.value||"采集设置已在其他页面更新，请核对后重新应用输入。"),1)):X("",!0),c("label",null,[b[32]||(b[32]=ve("采集方式 ",-1)),Ne(c("select",{id:"mode","onUpdate:modelValue":b[8]||(b[8]=B=>o.value=B),disabled:Me.value,onChange:b[9]||(b[9]=B=>G("target"))},[...b[31]||(b[31]=[c("option",{value:"manual"},"普通",-1),c("option",{value:"timed"},"定时",-1),c("option",{value:"count"},"定计数",-1)])],40,qm),[[yi,o.value]])]),o.value==="timed"?(m(),_("label",Xm,[b[33]||(b[33]=ve("目标曝光 / s ",-1)),Ne(c("input",{ref_key:"durationInput",ref:H,id:"duration","onUpdate:modelValue":b[10]||(b[10]=B=>r.value=B),type:"number",min:"0.000001",step:"any",required:"",disabled:Me.value,onInput:b[11]||(b[11]=B=>G("target"))},null,40,Wm),[[gt,r.value,void 0,{number:!0}]])])):X("",!0),o.value==="count"?(m(),_("label",Um,[b[34]||(b[34]=ve("目标计数 / 次 ",-1)),Ne(c("input",{id:"count-limit","onUpdate:modelValue":b[12]||(b[12]=B=>l.value=B),type:"number",min:"1",step:"1",disabled:Me.value,onInput:b[13]||(b[13]=B=>G("target"))},null,40,Ym),[[gt,l.value,void 0,{number:!0}]])])):X("",!0),K.value?X("",!0):(m(),_("label",Gm,[b[35]||(b[35]=ve("统计窗 / s ",-1)),Ne(c("input",{id:"window-size","onUpdate:modelValue":b[14]||(b[14]=B=>a.value=B),type:"number",min:"0.000001",step:"any",onInput:b[15]||(b[15]=B=>G("window"))},null,544),[[gt,a.value,void 0,{number:!0}]])])),c("button",{id:"apply-acquisition",disabled:h.value,onClick:k},"应用采集设置",8,Zm),c("fieldset",Jm,[b[36]||(b[36]=c("legend",null,"载入测量数据",-1)),c("button",{disabled:e.state.instrument?.clearing,onClick:b[16]||(b[16]=B=>i("loadMeasurement",ae.value.id,"cache"))},"从本场实验记录选择",8,zm),c("button",{disabled:e.state.instrument?.clearing,onClick:b[17]||(b[17]=B=>i("loadMeasurement",ae.value.id,"file"))},"从文件选择",8,Qm)])],8,Bm),[[rt,u.value==="acquisition"||ae.value.kind!=="spectrum"]]),Ne(c("div",e0,null,512),[[rt,ae.value.kind==="spectrum"&&u.value==="analysis"]])])],6),c("dialog",{id:"measurement-save",ref_key:"saveDialog",ref:O,"aria-labelledby":"measurement-save-title",onCancel:lt(ue,["prevent"])},[b[38]||(b[38]=c("h2",{id:"measurement-save-title"},"保存测量",-1)),c("form",{onSubmit:lt(me,["prevent"])},[c("label",null,[b[37]||(b[37]=ve("名称 ",-1)),Ne(c("input",{id:"measurement-name","onUpdate:modelValue":b[18]||(b[18]=B=>te.value=B),required:"",autofocus:""},null,512),[[gt,te.value]])]),(m(!0),_(ne,null,de(be.value,(B,le)=>(m(),_("p",{key:le,class:"snapshot-cutoff"},N(D(xt)(e.state.definition,String(le)))+"：本次保存截止曝光 "+N(D(ke)(B))+" s",1))),128)),Re.value?(m(),_("p",t0,N(Re.value),1)):X("",!0),c("div",n0,[c("button",{type:"button",disabled:ce.value,onClick:ue},"取消",8,s0),c("button",{id:"measurement-save-confirm",class:"primary",disabled:ce.value||!te.value.trim()},"保存",8,i0)])],32)],544),c("dialog",{id:"clear-confirm",ref_key:"clearDialog",ref:M,onCancel:b[23]||(b[23]=lt(B=>_e("cancel"),["prevent"]))},[b[41]||(b[41]=c("h2",null,"清空前要保存当前读数吗？",-1)),x.value?.component?(m(),_(ne,{key:0},[b[39]||(b[39]=c("p",null,"本次清空整台仪器的读数。",-1)),(m(!0),_(ne,null,de(x.value.exposures,(B,le)=>(m(),_("p",{key:le},N(D(xt)(e.state.definition,String(le)))+"："+N(D(ke)(B))+" s",1))),128))],64)):(m(),_("p",o0,N(x.value?.label)+"，实际可读曝光 "+N(D(ke)(x.value?.exposure??0))+" s。",1)),c("label",null,[b[40]||(b[40]=ve("保存名称 ",-1)),Ne(c("input",{id:"clear-name","onUpdate:modelValue":b[19]||(b[19]=B=>te.value=B)},null,512),[[gt,te.value]])]),c("div",r0,[c("button",{id:"clear-cancel",disabled:w.value,autofocus:"",onClick:b[20]||(b[20]=B=>_e("cancel"))},"取消",8,l0),c("button",{id:"clear-discard",disabled:w.value,onClick:b[21]||(b[21]=B=>_e("discard"))},"否，直接清空",8,a0),c("button",{id:"clear-save",disabled:w.value||!te.value.trim(),class:"primary",onClick:b[22]||(b[22]=B=>_e("save"))},"是，保存并清空",8,c0)])],544)],512))}}),d0=Ft(u0,[["__scopeId","data-v-ed2ecd3a"]]),f0=["value"],m0={class:"dialog-actions"},_0=["disabled"],h0=He({__name:"ImportSaved",props:{session:{},course:{},act:{type:Function}},emits:["task","notice"],setup(e,{emit:t}){const n=e,s=t,i=J(),o=J(),r=J([]),l=J("");let a="",u="";function d(){a=n.session,i.value?.click()}function p(M){const x=T=>n.course.devices.some(y=>y.id===T)?xt(n.course,T):"测量仪器";if(M.kind==="calibration"){const{quantity:T,unit:y}=M.axis;return`${M.title} · ${x(M.device)} · ${on(T)}刻度 (${y})`}if(M.group){const T=M.group.members.map(y=>{const R=M.measurements?.find(V=>V.device===y);return`${x(y)} · ${R?ke(R.exposure_s)+" s":"无读数"}`});return`${M.title} · ${T.join("；")}`}const L=ws(n.course,M.device)?" · 单窗读数":"";return`${M.title} · ${x(M.device)}${L} · ${ke(M.exposure_s??0)} s`}function v(M){const x=M.target,L=x.files?.[0],T=a;x.value="",L&&s("task",async()=>{const y=await tt("inspect_import",{session:T,file:await ds(L)});if(n.session!==T)throw Error("实验已变更，请重新选择文件。");a=T,u=y.token,r.value=y.items,l.value=y.items[0]?.id??"",await Fe(),o.value?.showModal()})}function w(){const M=a,x=u,L=l.value;s("task",async()=>{await n.act("import_item",{token:x,item_id:L},M),o.value?.close(),s("notice","已导入为独立记录，当前测量与原有缓存保留。")})}return(M,x)=>(m(),_(ne,null,[c("button",{id:"choose-import",onClick:d},"导入记录"),c("input",{ref_key:"fileInput",ref:i,id:"import-saved-file",type:"file",accept:".nuclemu,.json,.csv",hidden:"",onChange:v},null,544),c("dialog",{ref_key:"dialog",ref:o,id:"import-choice","aria-labelledby":"import-title"},[x[3]||(x[3]=c("h2",{id:"import-title"},"选择一份记录导入",-1)),c("label",null,[x[2]||(x[2]=ve("记录 ",-1)),Ne(c("select",{id:"import-selection","onUpdate:modelValue":x[0]||(x[0]=L=>l.value=L)},[(m(!0),_(ne,null,de(r.value,L=>(m(),_("option",{key:L.id,value:L.id},N(p(L)),9,f0))),128))],512),[[yi,l.value]])]),c("div",m0,[c("button",{id:"cancel-import",onClick:x[1]||(x[1]=L=>o.value?.close())},"取消"),c("button",{id:"confirm-import",class:"primary",disabled:!l.value,onClick:w},"导入所选记录",8,_0)])],512)],64))}}),p0={id:"records",class:"page"},v0={class:"section-title records-heading"},g0={class:"records-actions"},b0={key:0,class:"product-selection"},y0=["checked","indeterminate"],x0={"aria-live":"polite"},k0=["disabled"],w0={key:1,class:"product-table","aria-label":"可导出的实验记录"},M0={id:"products"},$0=["data-key","data-device"],R0={scope:"row"},C0={class:"product-name"},S0=["checked","aria-label","onChange"],T0={class:"product-device"},A0={class:"product-measurement","data-label":"测量记录"},V0=["data-rename-record","onClick"],N0={class:"product-settings","data-label":"工况"},E0={class:"product-exposure","data-label":"实际曝光"},I0={class:"product-calibration","data-label":"刻度"},O0={class:"product-format","data-label":"格式"},P0=["value","aria-label","onChange"],F0=["value"],B0={key:2,id:"products",class:"product-empty"},L0={key:0,role:"alert"},D0={class:"dialog-actions"},K0=["disabled"],H0=["disabled"],j0=He({__name:"RecordsPage",props:{session:{},course:{},records:{},snapshots:{},calibrations:{},imported:{},act:{type:Function}},emits:["notice","task"],setup(e,{emit:t}){const n=e,s=t,i=cn(new Set),o=cn(new Map);function r(U,H){return H?U.calibration_id?n.calibrations.find(O=>O.id===U.calibration_id)?.title??"刻度 "+U.calibration_id:"未附刻度":"—"}const l=ee(()=>{const U=n.course,H=U.devices.map(O=>({...O,name:xt(U,O.id)}));return n.records.map(O=>{const te=H.find(be=>be.id===O.device),ce=n.snapshots.find(be=>be.item_id===O.id)??n.imported.find(be=>be.id===O.id)??{},ge=O.measurements??[{id:O.id,device:O.device,exposure_s:O.exposure_s}],Re=O.group?.members??[O.device];return{key:"r/"+O.id,device:O.device,name:O.group&&te?fn(U,O.device).component.label:te?.name??O.device,snapshot:O.id,kind:O.kind==="calibration"?"刻度":te?.kind==="spectrum"?"道谱":"计数记录",measurement:O.title,calibration:O.kind==="calibration"?O.title:r(ce,te?.kind==="spectrum"),conditions:ce.settings?.map(be=>Ic(U,be)).join(" → ")??"",seconds:O.exposure_s,secondsLabel:O.kind==="calibration"?"—":Re.map(be=>{const pe=ge.find(Oe=>Oe.device===be)?.exposure_s;return(Re.length>1?(ws(U,be)??xt(U,be))+"：":"")+(pe==null?"—":ke(pe)+" s")}).join(`
`),formats:O.kind==="calibration"?["json"]:["csv","json"]}})}),a=J(),u=J(""),d=J(!1),p=J("");let v=null;function w(U){p.value="",v={session:n.session,id:String(U.snapshot)},u.value=U.measurement,a.value?.showModal()}function M(){const U=v,H=u.value.trim();!U||!H||d.value||(d.value=!0,s("task",async()=>{try{await n.act("rename_record",{item_id:U.id,title:H},U.session),a.value?.close()}catch(O){p.value=Ot(O)}finally{d.value=!1}}))}const x=ee(()=>l.value.filter(U=>i.has(U.key))),L=ee(()=>!!l.value.length&&x.value.length===l.value.length);function T(){L.value?i.clear():l.value.forEach(U=>i.add(U.key))}function y(U){return o.get(U.key)??U.formats[0]}function R(U){return[U.measurement,U.name,U.kind].filter(Boolean).join(" · ")}async function V(){const U=x.value.map(H=>({id:H.snapshot,format:y(H)}));U.length&&(await Ar({session:n.session,snapshots:U}),s("notice","已生成所选记录的下载。"))}async function Y(){await wi(n.session),s("notice","已生成整场实验文件，包含全部已保存记录；请保留下载的 .nuclemu 文件。")}return(U,H)=>(m(),_("section",p0,[c("div",v0,[H[6]||(H[6]=c("h2",{id:"records-title",tabindex:"-1"},"实验记录",-1)),c("div",g0,[Ee(h0,{session:e.session,course:e.course,act:e.act,onTask:H[0]||(H[0]=O=>s("task",O)),onNotice:H[1]||(H[1]=O=>s("notice",O))},null,8,["session","course","act"]),c("button",{id:"download-experiment",onClick:H[2]||(H[2]=O=>s("task",Y))},"下载整场实验")])]),l.value.length?(m(),_("div",b0,[c("label",null,[c("input",{type:"checkbox",checked:L.value,indeterminate:x.value.length>0&&!L.value,onChange:T},null,40,y0),H[7]||(H[7]=ve(" 全选",-1))]),c("output",x0,"已选 "+N(x.value.length)+" / "+N(l.value.length)+" 项",1),c("button",{id:"export",class:"primary",disabled:!x.value.length,onClick:H[3]||(H[3]=O=>s("task",V))},"导出所选",8,k0)])):X("",!0),l.value.length?(m(),_("table",w0,[H[8]||(H[8]=c("thead",null,[c("tr",null,[c("th",{scope:"col"},"记录类型与设备"),c("th",{scope:"col"},"测量记录"),c("th",{scope:"col"},"工况"),c("th",{scope:"col"},"实际曝光"),c("th",{scope:"col"},"刻度"),c("th",{scope:"col"},"格式")])],-1)),c("tbody",M0,[(m(!0),_(ne,null,de(l.value,O=>(m(),_("tr",{key:O.key,class:Qe(["product",{"is-selected":i.has(O.key)}]),"data-key":O.key,"data-device":O.device},[c("th",R0,[c("label",C0,[c("input",{type:"checkbox",checked:i.has(O.key),"aria-label":R(O),onChange:te=>i.has(O.key)?i.delete(O.key):i.add(O.key)},null,40,S0),c("span",null,[c("strong",null,N(O.kind),1),c("span",T0,N(O.name),1)])])]),c("td",A0,[ve(N(O.measurement||"—"),1),c("button",{"data-rename-record":O.snapshot,class:"rename-record",onClick:te=>w(O)},"改名",8,V0)]),c("td",N0,N(O.conditions||"—"),1),c("td",E0,N(O.secondsLabel),1),c("td",I0,N(O.calibration),1),c("td",O0,[c("select",{value:y(O),"aria-label":R(O)+"的导出格式",onChange:te=>o.set(O.key,D(ki)(te))},[(m(!0),_(ne,null,de(O.formats,te=>(m(),_("option",{key:te,value:te},N(te.toUpperCase()),9,F0))),128))],40,P0)])],10,$0))),128))])])):(m(),_("p",B0,"当前没有实验记录，请进行测量或在本页面导入")),c("dialog",{id:"record-rename",ref_key:"renameDialog",ref:a,"aria-labelledby":"record-rename-title"},[H[10]||(H[10]=c("h2",{id:"record-rename-title"},"记录改名",-1)),c("form",{onSubmit:lt(M,["prevent"])},[c("label",null,[H[9]||(H[9]=ve("名称 ",-1)),Ne(c("input",{id:"record-name","onUpdate:modelValue":H[4]||(H[4]=O=>u.value=O),required:"",autofocus:""},null,512),[[gt,u.value]])]),p.value?(m(),_("p",L0,N(p.value),1)):X("",!0),c("div",D0,[c("button",{type:"button",disabled:d.value,onClick:H[5]||(H[5]=O=>a.value?.close())},"取消",8,K0),c("button",{id:"rename-confirm",class:"primary",disabled:d.value||!u.value.trim()},"保存名称",8,H0)])],32)],512)]))}}),q0=["id","aria-controls","aria-expanded","onClick","onKeydown"],X0=["id","aria-labelledby"],W0=He({__name:"CommandBar",setup(e,{expose:t}){const n=[{id:"file",label:"文件"},{id:"simulation",label:"仿真"}],s=J(null),i=J();function o(d=!1){const p=s.value;s.value=null,p&&d&&i.value?.querySelector("#menu-"+p)?.focus()}function r(d){s.value&&d.target instanceof Node&&!i.value?.contains(d.target)&&o()}async function l(d){s.value=d,await Fe(),i.value?.querySelector("#panel-"+d+" :is(button, input, select, summary):not(:disabled)")?.focus()}function a(d){d.key==="Escape"&&s.value&&(d.preventDefault(),o(!0))}It(()=>{document.addEventListener("pointerdown",r),document.addEventListener("focusin",r),document.addEventListener("keydown",a)}),ft(()=>{document.removeEventListener("pointerdown",r),document.removeEventListener("focusin",r),document.removeEventListener("keydown",a)});function u(d){s.value=d}return t({close:o,open:u}),(d,p)=>(m(),_("div",{ref_key:"root",ref:i,class:"command-bar",role:"group","aria-label":"实验菜单"},[(m(),_(ne,null,de(n,v=>c("div",{key:v.id,class:"command-group"},[c("button",{id:"menu-"+v.id,type:"button",class:"command-trigger","aria-controls":"panel-"+v.id,"aria-expanded":s.value===v.id,onClick:w=>s.value=s.value===v.id?null:v.id,onKeydown:nc(lt(w=>l(v.id),["prevent"]),["down"])},N(v.label),41,q0),Ne(c("section",{id:"panel-"+v.id,class:"command-panel","aria-labelledby":"menu-"+v.id},[Zo(d.$slots,v.id)],8,X0),[[rt,s.value===v.id]])])),64))],512))}}),U0={id:"student-page",class:"page","aria-labelledby":"student-page-title"},Y0={class:"section-title student-page-heading"},G0={id:"student-page-title",tabindex:"-1"},Z0={key:0,id:"student-page-status"},J0={key:0,"aria-label":"实验资料目录",class:"student-page-contents"},z0=["aria-current","onClick"],Q0={key:1},e_=He({__name:"StudentPage",props:{course:{},status:{},active:{type:Boolean}},emits:["back"],setup(e,{emit:t}){const n=e,s=t,i=J(),o=J(),r=J("student-section-0"),l=J("");let a=0;async function u(T){zs(T)&&(l.value||(a=i.value?.scrollTop??0),l.value=T,await Fe(),i.value?.scrollTo(0,0),p())}async function d(){l.value="",await Fe(),i.value?.scrollTo(0,a),p()}function p(){if(!n.active)return;const T=i.value,y=[...o.value?.querySelectorAll("h2")??[]];if(!T||!y.length)return;const R=T.getBoundingClientRect().top+24,V=T.scrollTop>0&&T.scrollTop+T.clientHeight>=T.scrollHeight-2;r.value=(V?y.at(-1):y.filter(Y=>Y.getBoundingClientRect().top<=R).at(-1)??y[0]).id}async function v(){await Fe(),p()}It(()=>{v(),window.addEventListener("resize",p)}),ft(()=>{window.removeEventListener("resize",p)});const w=ee(()=>zs(l.value)||$c(n.course)),M=ee(()=>l.value==="gui.md"?"图形操作说明":l.value&&l.value!==n.course.id+".md"?/^#\s+(.+)$/m.exec(w.value)?.[1]??"实验资料":"实验资料");Pe(w,v,{flush:"post"}),Pe(()=>n.active,T=>{T&&v()},{flush:"post"}),Pe(()=>n.course.id,()=>{l.value="",r.value="student-section-0",a=0,i.value?.scrollTo(0,0)});const x=ee(()=>Rc(w.value));function L(T){r.value=T;const y=o.value?.querySelector("#"+T);if(y&&i.value){const R=Math.max(0,i.value.scrollTop+y.getBoundingClientRect().top-i.value.getBoundingClientRect().top-16);i.value.scrollTo(0,R),y.tabIndex=-1,y.focus({preventScroll:!0})}}return(T,y)=>(m(),_("section",U0,[c("header",Y0,[c("h2",G0,N(M.value),1),e.status?(m(),_("span",Z0,N(e.status),1)):X("",!0),l.value?(m(),_("button",{key:1,id:"reader-back-to-lesson",onClick:d},"返回实验资料")):X("",!0),c("button",{id:"student-page-back",onClick:y[0]||(y[0]=R=>s("back"))},"返回实验")]),c("div",{class:Qe(["student-page-layout",{"text-materials":!x.value.length}])},[x.value.length?(m(),_("nav",J0,[(m(!0),_(ne,null,de(x.value,R=>(m(),_("button",{key:R.id,"aria-current":r.value===R.id?"location":void 0,type:"button",onClick:V=>L(R.id)},N(R.title),9,z0))),128))])):X("",!0),c("div",{ref_key:"scroller",ref:i,class:"student-page-scroll",onScrollPassive:p},[c("article",{ref_key:"body",ref:o,id:"student-page-body",class:"student-page-body"},[w.value?(m(),Je(Sr,{key:0,source:w.value,onDocument:u},null,8,["source"])):(m(),_("p",Q0,"这门课程暂无学生资料。"))],512)],544)],2)]))}}),t_=Ft(e_,[["__scopeId","data-v-db546b13"]]),n_=["value"],s_={key:0,id:"measurement-overwrite"},i_={key:1},o_={key:2,id:"measurement-mode"},r_={key:3,id:"measurement-load-error",role:"alert"},l_={class:"dialog-actions"},a_=["disabled"],c_=["disabled"],u_=He({__name:"MeasurementLoader",props:{session:{},course:{},act:{type:Function}},emits:["task","notice"],setup(e,{expose:t,emit:n}){const s=e,i=n,o=J(),r=J();function l(Y){return Y.devices?Y.devices.map(U=>xt(s.course,U)+"："+(Y.exposures?.[U]==null?"—":ke(Y.exposures[U])+" s")).join("；"):Y.exposure_s==null?"":ke(Y.exposure_s)+" s"}const a=J(null),u=J(""),d=J(!1),p=J(""),v=ee(()=>a.value?.items.find(Y=>Y.id===u.value)),w=ee(()=>v.value?.notice??a.value?.notice??""),M=ee(()=>v.value?.overwrite_required??a.value?.overwrite_required??!1);let x="",L="";async function T(Y){const U=await tt("inspect_measurement",{session:L,component:x,...Y?{file:await ds(Y)}:{}});if(s.session!==L)throw Error("实验已改变，请重新选择测量数据。");a.value=U,u.value=U.items[0]?.id??"",p.value="",await Fe(),r.value?.showModal()}function y(Y,U){x=fn(s.course,Y).component?.id??"",L=s.session,U==="file"?o.value?.click():i("task",()=>T())}function R(Y){const U=Y.target,H=U.files?.[0];U.value="",H&&i("task",()=>T(H))}function V(){if(!a.value||d.value)return;const Y=a.value,U=u.value,H=L,O=M.value,te=w.value;d.value=!0,i("task",async()=>{try{await s.act("load_measurement",{token:Y.token,item_id:U,overwrite:O},H),r.value?.close(),i("notice",te||"测量数据已载入，可继续采集。")}catch(ce){p.value=Ot(ce)}finally{d.value=!1}})}return t({open:y}),(Y,U)=>(m(),_(ne,null,[c("input",{ref_key:"input",ref:o,id:"measurement-file",type:"file",accept:".nuclemu,.json,.csv",hidden:"",onChange:R},null,544),c("dialog",{ref_key:"dialog",ref:r,id:"measurement-load","aria-labelledby":"measurement-load-title"},[U[3]||(U[3]=c("h2",{id:"measurement-load-title"},"载入测量数据",-1)),c("label",null,[U[2]||(U[2]=ve("测量记录 ",-1)),Ne(c("select",{id:"measurement-choice","onUpdate:modelValue":U[0]||(U[0]=H=>u.value=H)},[(m(!0),_(ne,null,de(a.value?.items,H=>(m(),_("option",{key:H.id,value:H.id},N(H.title)+" · "+N(l(H)),9,n_))),128))],512),[[yi,u.value]])]),M.value?(m(),_("p",s_,"载入将覆盖当前测量数据")):X("",!0),v.value?.historical_single?(m(),_("p",i_,"这是历史单窗读数，仅载入文件所记录的一窗，另一窗保持原样。")):X("",!0),w.value?(m(),_("p",o_,N(w.value),1)):X("",!0),p.value?(m(),_("p",r_,N(p.value),1)):X("",!0),c("div",l_,[c("button",{id:"measurement-cancel",disabled:d.value,autofocus:"",onClick:U[1]||(U[1]=H=>r.value?.close())},"取消",8,a_),c("button",{id:"measurement-confirm",class:"primary",disabled:d.value||!u.value,onClick:V},N(M.value?"确认覆盖并载入":"载入"),9,c_)])],512)],64))}});function nn(e,t){return JSON.stringify(e)===JSON.stringify(t)?e:t}function uo(e){return e==="instrument"||e==="records"||e==="materials"?e:"setup"}function d_(){const e=Ts(null),t=Ts(),n=J("setup"),s=J(""),i=J(""),o=Ts(null),r=ee(()=>o.value!==null),l=ee(()=>!!o.value?.file);let a=null,u=Promise.resolve(),d=0,p=0,v=!1,w,M="";function x(q){const K=e.value?.id===q.id?e.value:null;let re=q.product;if(!re){if(!K||!q.product_delta)throw Error("测量记录已变更，请刷新实验。");const{start:A,segments:C}=q.product_delta;re=C.length||A!==K.product.segments.length?{...K.product,segments:K.product.segments.slice(0,A).concat(C)}:K.product}let he=q.counter_windows;if(!he){if(!K||!q.counter_windows_delta)throw Error("计数窗记录已改变，请刷新实验。");he=K.counter_windows;for(const[A,C]of Object.entries(q.counter_windows_delta)){const E=he[A]??[];if(C.start<0||C.start>E.length)throw Error("计数窗记录已改变，请刷新实验。");he===K.counter_windows&&(he={...he}),he[A]=E.slice(0,C.start).concat(C.windows)}}K&&(q.definition=K.definition,q.settings=nn(K.settings,q.settings),q.analysis=nn(K.analysis,q.analysis),q.calibration=nn(K.calibration,q.calibration),q.calibration_context=nn(K.calibration_context,q.calibration_context),q.readout=nn(K.readout,q.readout),q.particle_flow=nn(K.particle_flow,q.particle_flow));const Me={...q,product:re,counter_windows:he};return e.value=Me,!q.frozen||q.confirmation_id===null?(o.value=null,a=null):o.value?.file&&o.value.id!==q.confirmation_id?(o.value=null,a=q.confirmation_id):!r.value&&q.confirmation_id!==a&&(o.value={id:q.confirmation_id}),Me}function L(q){d++,p++;const K=u.then(q).finally(()=>d--);return u=K.catch(()=>{}),K}async function T(q){s.value="";try{await q()}catch(K){s.value=Ot(K)}}async function y(q,K={},re=e.value?.id){const he=e.value;if(!he||he.id!==re)throw Error("实验已变更，请重新执行操作。");const Me=await tt("action",{session:he.id,product_cursor:he.product_cursor,window_cursor:he.window_cursor,action:q,...K});return Me?x(Me):null}const R=(q,K,re=e.value?.id)=>L(()=>y(q,K,re));function V(){return"/lab/"+encodeURIComponent(e.value.experiment)+"/#"+n.value}function Y(q){n.value!==q&&(i.value=""),n.value=q,history.replaceState({id:e.value.id,page:q},"",V())}function U(q,K){x(q),n.value=K,s.value=i.value="",document.title=q.definition.title+" · Nuclemu"}async function H(){t.value=await tt("catalog")}function O(q){return L(async()=>{if(e.value)return;const K=await tt("open",q);U(K,"setup"),history.pushState({id:K.id,page:n.value},"",V())})}function te(q){return L(async()=>{if(e.value)throw Error("请先退出当前实验，再打开实验文件。");const K=await tt("open_package",{file:await ds(q)});U(K,"instrument"),history.pushState({id:K.id,page:"instrument"},"",V())})}function ce(q){const K=e.value?.id;return L(async()=>{if(!e.value||r.value)return;const re=await y("freeze",{},K);re?.confirmation_id!=null&&(a=null,o.value={id:re.confirmation_id,file:q})})}async function ge(q,K,re,he){try{await y(q,{...K,confirmation_id:he},re)}catch(Me){if(Me instanceof si&&Me.status===400&&re&&e.value?.id===re){const A=await tt("state?session="+encodeURIComponent(re)).catch(()=>null);A&&A.confirmation_id!==he&&(x(A),a=A.confirmation_id,o.value=null)}throw Me}}async function Re(){const q=e.value?.id,K=o.value;return!q||!K?!1:(await wi(q,K.id),q===e.value?.id&&K===o.value)}function be(){const q=e.value?.id,K=o.value;return L(async()=>{!K||K!==o.value||await ge("continue",{},q,K.id)})}function pe(){const q=e.value?.id,K=o.value;return L(async()=>{if(!(!q||!K||K!==o.value)){if(K.file){const re=await tt("replace_package",{session:q,confirmation_id:K.id,save:!1,file:await ds(K.file)});U(re,"instrument"),history.replaceState({id:re.id,page:"instrument"},"",V());return}await ge("discard",{},q,K.id),e.value=null,o.value=null,a=null,document.title="Nuclemu · 核物理实验台",history.replaceState(null,"","/"),await H()}})}async function Oe(){const[q,K]=await Promise.all([tt("catalog"),tt("state")]);if(K){const re=uo(location.hash.slice(1));history.state?.id!==K.id&&history.replaceState(null,"","/"),U(K,re),history.state?.id===K.id?Y(re):history.pushState({id:K.id,page:re},"",V())}else location.pathname!=="/"&&history.replaceState(null,"","/");t.value=q}function ye(){e.value?location.pathname==="/lab/"+encodeURIComponent(e.value.experiment)+"/"?Y(uo(location.hash.slice(1))):(history.pushState({id:e.value.id,page:n.value},"",V()),T(ce)):location.pathname!=="/"&&history.replaceState(null,"","/")}function me(){e.value&&navigator.sendBeacon("/api/action",new Blob([JSON.stringify({action:"suspend",session:e.value.id})],{type:"application/json"}))}function ue(q){q.persisted&&ae()}async function ae(){const q=e.value;if(!q||d||v||document.hidden)return;const K=p;v=!0;try{const re=new URLSearchParams({session:q.id,product_cursor:q.product_cursor,window_cursor:q.window_cursor}),he=await tt("state?"+re);p===K&&e.value?.id===q.id&&(x(he),s.value===M&&(s.value=""),M="")}catch(re){if(p===K&&(M=Ot(re),s.value=M,re instanceof si&&re.status===400)){const he=await tt("state").catch(()=>{});he!==void 0&&he?.id!==q.id&&p===K&&(e.value=null,o.value=null,a=null,document.title="Nuclemu · 核物理实验台",history.replaceState(null,"","/"),await T(H),s.value="此实验已在其他页面退出。")}}finally{v=!1}}return It(()=>{T(()=>L(Oe)),window.addEventListener("popstate",ye),window.addEventListener("pageshow",ue),window.addEventListener("pagehide",me),w=window.setInterval(ae,450)}),ft(()=>{window.clearInterval(w),window.removeEventListener("pagehide",me),window.removeEventListener("pageshow",ue),window.removeEventListener("popstate",ye)}),{state:e,catalog:t,page:n,confirming:r,replacing:l,message:i,error:s,act:R,report:T,open:O,openPackage:te,askExit:ce,downloadForExit:Re,cancelExit:be,finish:pe,setPage:Y}}const f_={key:0,class:"mast"},m_=["hidden"],__={class:"lab-topbar"},h_={class:"menu-fields clock-settings"},p_=["value"],v_=["value"],g_=["disabled"],b_={key:0,id:"lab-clock"},y_={class:"lab-rail","aria-label":"实验工作区"},x_=["data-page","aria-current","onClick"],k_={viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor","stroke-width":"1.5","aria-hidden":"true"},w_=["d"],M_={class:"lab-main"},$_={key:0,class:"notice",role:"alert"},R_={key:1,id:"portable-view",class:"notice"},C_={key:2,class:"notice"},S_={id:"exit-title"},T_={key:0,id:"exit-message"},A_={key:1},V_={key:2,id:"exit-download-status"},N_=["hidden"],E_={class:"dialog-actions"},I_=["hidden"],O_=["hidden"],P_=He({__name:"App",setup(e){const{state:t,catalog:n,page:s,confirming:i,replacing:o,message:r,error:l,act:a,report:u,open:d,openPackage:p,askExit:v,downloadForExit:w,cancelExit:M,finish:x,setPage:L}=d_(),T=ee(()=>[{id:"setup",label:"实验装置"},{id:"instrument",label:ge.value==="spectrum"?"多道谱仪":ge.value==="counter"?"计数器":"仪器"},{id:"records",label:"实验记录"},{id:"materials",label:"实验资料"}]),y=J(),R=J(),V=J(),Y=J(),U=J(),H=J("setup"),O=J();function te(A,C){O.value?.open(A,C)}const ce=J(),ge=ee(()=>t.value?.definition.devices.find(A=>A.id===t.value?.device)?.kind);function Re(){const A=t.value;A&&u(()=>a("pause",{paused:!A.paused}))}const be=ee(()=>{const A=t.value;if(!A?.any_running)return;const C=Object.entries(A.instruments).filter(([,E])=>E.running);return"采集中 · "+(C.length?C.map(([E,Q])=>xt(A.definition,E)+" 实际曝光 "+ke(Q.exposure_s)+" s").join("；"):"实际曝光 "+ke(A.exposure_s??0)+" s")}),pe=J(!1),Oe={setup:"M3 6h4v12H3z M10 9h4v6h-4z M17 4h4v16h-4z M7 12h3m4 0h3",instrument:"M3 4v16h18 M5 15h3l2-7 3 9 3-6 2 3h3",records:"M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",materials:"M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v16"};function ye(A){Y.value?.close(),A==="materials"&&s.value!=="materials"&&(H.value=s.value),L(A)}async function me(A){await d(A),await Fe(),s.value==="instrument"?V.value?.focusDevice():ce.value?.focus()}function ue(){Y.value?.close(!0),u(v)}Pe(i,async A=>{A&&(pe.value=!1),A&&Y.value?.close(!0),await Fe(),A&&!y.value?.open&&y.value?.showModal(),!A&&y.value?.open&&y.value.close()});const ae=ee(()=>!!t.value?.unsaved.measurements.length);function q(A){u(async()=>{await a("device",{device:A}),L("instrument"),await Fe(),V.value?.focusDevice()})}function K(A){const C=t.value.experiment;if(A){u(async()=>{pe.value=await w()});return}u(async()=>{await x(),await Fe(),R.value?.focusExperiment(C)})}function re(){u(async()=>{Y.value?.close(!0),await wi(t.value.id),r.value="已发起整场实验文件下载。"})}function he(A){const C=A.target,E=C.files?.[0];C.value="",E&&(t.value?u(()=>v(E)):u(async()=>{await p(E),await Fe(),V.value?.focusDevice()}))}function Me(){Y.value?.close(),U.value?.click()}return(A,C)=>(m(),_(ne,null,[D(t)?X("",!0):(m(),_("header",f_,[...C[13]||(C[13]=[ga('<div class="wrap brand"><span class="mark" aria-hidden="true">N</span><span>Nuclemu</span><a class="github-link" href="https://github.com/msjs2333/Nuclemu" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 查看 Nuclemu 源码"><svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" fill="currentColor"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.12.68-3.78-1.33-3.78-1.33-.5-1.29-1.25-1.63-1.25-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.49-.28-5.11-1.25-5.11-5.54 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3.01 0 4.3-2.63 5.25-5.13 5.53.4.35.76 1.03.76 2.07v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"></path></svg></a></div>',1)])])),c("main",{class:Qe(D(t)?"workbench-wrap":"wrap")},[c("p",{id:"error",role:"alert",hidden:!D(l)||D(i)},N(D(l)),9,m_),c("input",{ref_key:"experimentFile",ref:U,id:"open-package",type:"file",accept:".nuclemu",hidden:"",onChange:he},null,544),D(n)&&!D(t)?(m(),Je(Qc,{key:0,ref_key:"menu",ref:R,catalog:D(n),onOpen:C[0]||(C[0]=E=>D(u)(()=>me(E))),onLoad:Me},null,8,["catalog"])):X("",!0),D(t)?(m(),_("section",{id:"workspace",class:Qe(["lab-shell",{"spectrum-workspace":D(s)==="instrument"&&ge.value==="spectrum","instrument-page-open":D(s)==="instrument","materials-page-open":D(s)==="materials"}]),key:D(t).id},[c("header",__,[c("h1",{ref_key:"title",ref:ce,id:"lab-title",tabindex:"-1"},N(D(t).definition.title),513),Ee(W0,{ref_key:"commands",ref:Y},{file:Qn(()=>[c("button",{id:"load-experiment",onClick:Me},"载入实验"),c("button",{id:"save",onClick:re},"保存实验"),c("button",{id:"leave",class:"danger",onClick:ue},"退出实验")]),simulation:Qn(()=>[c("div",h_,[c("label",null,[C[14]||(C[14]=ve("仿真倍率 ",-1)),c("select",{id:"speed",value:D(t).speed,onChange:C[1]||(C[1]=E=>D(u)(()=>D(a)("speed",{speed:Number(D(ki)(E))})))},[(m(),_(ne,null,de([.25,1,2,5,10,60],E=>c("option",{key:E,value:E},N(E)+"×",9,v_)),64))],40,p_)]),D(t).definition.id==="activation"?(m(),_("button",{key:0,id:"pause-world",disabled:D(t).frozen,onClick:Re},N(D(t).paused?"恢复仿真":"暂停仿真"),9,g_)):X("",!0)])]),_:1},512),D(t).definition.id==="activation"?(m(),_("span",b_," 实验室时刻 "+N(D(ke)(D(t).time_s))+" s"+N(D(t).paused?" · 已暂停":""),1)):X("",!0)]),c("nav",y_,[(m(!0),_(ne,null,de(T.value,E=>(m(),_("button",{key:E.id,"data-page":E.id,"aria-current":E.id===D(s)?"page":"false",onClick:Q=>ye(E.id)},[(m(),_("svg",k_,[c("path",{d:Oe[E.id]},null,8,w_)])),c("span",null,N(E.label),1)],8,x_))),128))]),c("div",M_,[D(t).clock_error?(m(),_("p",$_,[ve(N(D(t).clock_error)+" ",1),D(t).frozen?X("",!0):(m(),_("button",{key:0,onClick:C[2]||(C[2]=E=>D(u)(()=>D(a)("pause",{paused:!1})))},"恢复仿真"))])):X("",!0),D(t).portable_loaded&&(D(t).selected_item_id||D(t).selected!==null)?(m(),_("p",R_,"正在查看文件中已保存的读数。仪器当前门关闭，开始后建立新的测量轮次。")):X("",!0),D(t).portable_unresolved&&Object.keys(D(t).portable_unresolved).length?(m(),_("p",C_,"部分分析引用未对应完整保存的读数。请选择已保存的记录核对工况。")):X("",!0),Ne(Ee(_f,{course:D(t).definition,settings:D(t).settings,act:D(a),"particle-flow":D(t).particle_flow,"output-enabled":D(t).output_enabled,gates:D(t).gates,"world-paused":D(t).definition.id==="activation"&&D(t).paused,onDevice:q,onNotice:C[3]||(C[3]=E=>r.value=E)},null,8,["course","settings","act","particle-flow","output-enabled","gates","world-paused"]),[[rt,D(s)==="setup"]]),Ne(Ee(d0,{ref_key:"instruments",ref:V,active:D(s)==="instrument",state:D(t),act:D(a),onTask:C[4]||(C[4]=E=>{r.value="",D(u)(E)}),onLoadMeasurement:te},null,8,["active","state","act"]),[[rt,D(s)==="instrument"]]),Ne(Ee(j0,{session:D(t).id,course:D(t).definition,records:D(t).records,snapshots:D(t).snapshots,calibrations:D(t).cached_calibrations,imported:D(t).imported_items,act:D(a),onTask:D(u),onNotice:C[5]||(C[5]=E=>r.value=E)},null,8,["session","course","records","snapshots","calibrations","imported","act","onTask"]),[[rt,D(s)==="records"]]),Ne(c("output",{id:"message",role:"status"},N(D(r)),513),[[rt,D(r)]]),Ne(Ee(t_,{active:D(s)==="materials",course:D(t).definition,status:be.value,onBack:C[6]||(C[6]=E=>ye(H.value))},null,8,["active","course","status"]),[[rt,D(s)==="materials"]]),Ee(u_,{ref_key:"measurementLoader",ref:O,session:D(t).id,course:D(t).definition,act:D(a),onTask:D(u),onNotice:C[7]||(C[7]=E=>r.value=E)},null,8,["session","course","act","onTask"])])],2)):X("",!0)],2),c("dialog",{id:"confirm",ref_key:"dialog",ref:y,"aria-labelledby":"exit-title",onCancel:C[12]||(C[12]=lt(E=>D(u)(D(M)),["prevent"]))},[c("h2",S_,N(D(o)?"载入前是否保存实验？":"退出前是否保存实验？"),1),!pe.value&&ae.value?(m(),_("p",T_,"尚有未保存的测量读数。")):X("",!0),!pe.value&&D(t)?.unsaved.physical_progress?(m(),_("p",A_,"尚有未保存的样品进度。保存整场实验可保留当前进度。")):X("",!0),pe.value?(m(),_("p",V_,"请确认文件已保存，再"+N(D(o)?"载入":"退出")+"。",1)):X("",!0),c("p",{id:"exit-error",role:"alert",hidden:!D(l)},N(D(l)),9,N_),c("div",E_,[c("button",{id:"cancel",autofocus:"",onClick:C[8]||(C[8]=E=>D(u)(D(M)))},"取消"),c("button",{id:"discard",hidden:pe.value,onClick:C[9]||(C[9]=E=>K(!1))},"放弃",8,I_),c("button",{id:"save-exit",class:"primary",hidden:pe.value,onClick:C[10]||(C[10]=E=>K(!0))},"保存",8,O_),pe.value?(m(),_("button",{key:0,id:"exit-after-download",class:"primary",onClick:C[11]||(C[11]=E=>K(!1))},N(D(o)?"确认载入":"确认退出"),1)):X("",!0)])],544)],64))}});oc(P_).mount("#app");
