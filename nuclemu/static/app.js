import{drawConnections as Ls,linearScale as Ti,drawSpectrum as Pr,pointerChannels as Fr,spectrumExtent as Br}from"/draw.js";function li(e){const t=Object.create(null);for(const n of e.split(","))t[n]=1;return n=>n in t}const Se={},Jt=[],Mt=()=>{},po=()=>!1,_s=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&(e.charCodeAt(2)>122||e.charCodeAt(2)<97),hs=e=>e.startsWith("onUpdate:"),De=Object.assign,ui=(e,t)=>{const n=e.indexOf(t);n>-1&&e.splice(n,1)},Dr=Object.prototype.hasOwnProperty,xe=(e,t)=>Dr.call(e,t),re=Array.isArray,Lt=e=>Pn(e)==="[object Map]",en=e=>Pn(e)==="[object Set]",Vi=e=>Pn(e)==="[object Date]",me=e=>typeof e=="function",Oe=e=>typeof e=="string",ft=e=>typeof e=="symbol",Re=e=>e!==null&&typeof e=="object",vo=e=>(Re(e)||me(e))&&me(e.then)&&me(e.catch),go=Object.prototype.toString,Pn=e=>go.call(e),Lr=e=>Pn(e).slice(8,-1),bo=e=>Pn(e)==="[object Object]",ci=e=>Oe(e)&&e!=="NaN"&&e[0]!=="-"&&""+parseInt(e,10)===e,xn=li(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"),ps=e=>{const t=Object.create(null);return(n=>t[n]||(t[n]=e(n)))},Kr=/-\w/g,ct=ps(e=>e.replace(Kr,t=>t.slice(1).toUpperCase())),Hr=/\B([A-Z])/g,qt=ps(e=>e.replace(Hr,"-$1").toLowerCase()),yo=ps(e=>e.charAt(0).toUpperCase()+e.slice(1)),Rs=ps(e=>e?`on${yo(e)}`:""),yt=(e,t)=>!Object.is(e,t),Un=(e,...t)=>{for(let n=0;n<e.length;n++)e[n](...t)},ko=(e,t,n,s=!1)=>{Object.defineProperty(e,t,{configurable:!0,enumerable:!1,writable:s,value:n})},Fn=e=>{const t=parseFloat(e);return isNaN(t)?e:t};let Ni;const vs=()=>Ni||(Ni=typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});function xt(e){if(re(e)){const t={};for(let n=0;n<e.length;n++){const s=e[n],i=Oe(s)?Wr(s):xt(s);if(i)for(const o in i)t[o]=i[o]}return t}else if(Oe(e)||Re(e))return e}const jr=/;(?![^(]*\))/g,qr=/:([^]+)/,Xr=/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;function Wr(e){const t={};return e.replace(Xr,n=>n.startsWith("/*")?"":n).split(jr).forEach(n=>{if(n){const s=n.split(qr);s.length>1&&(t[s[0].trim()]=s[1].trim())}}),t}function Ge(e){let t="";if(Oe(e))t=e;else if(re(e))for(let n=0;n<e.length;n++){const s=Ge(e[n]);s&&(t+=s+" ")}else if(Re(e))for(const n in e)e[n]&&(t+=n+" ");return t.trim()}const Ur="itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly",Gr=li(Ur);function xo(e){return!!e||e===""}function Yr(e,t,n){if(e.length!==t.length)return!1;let s=!0;for(let i=0;s&&i<e.length;i++)s=Ht(e[i],t[i],n);return s}function Ei(e,t,n){if(e.size!==t.size)return!1;const s=Array.from(t),i=new Uint8Array(s.length);for(const o of e){let r=-1;for(let a=0;a<s.length;a++)if(!i[a]&&Ht(o,s[a],n)){r=a;break}if(r<0)return!1;i[r]=1}return!0}function Jr(e,t,n){let s=Lt(e),i=Lt(t);if(s||i||(s=en(e),i=en(t),s||i))return s&&i?Ei(e,t,n):!1;const o=Object.keys(e).length,r=Object.keys(t).length;if(o!==r)return!1;for(const a in e){const l=e.hasOwnProperty(a),c=t.hasOwnProperty(a);if(l&&!c||!l&&c||!Ht(e[a],t[a],n))return!1}return String(e)===String(t)}function Ii(e,t,n,s){n||(n=[new Map,new Map]);const[i,o]=n;if(i.has(e)||o.has(t))return i.get(e)===t&&o.get(t)===e;i.set(e,t),o.set(t,e);const r=s(e,t,n);return i.delete(e),o.delete(t),r}function Ht(e,t,n){if(e===t)return!0;let s=Vi(e),i=Vi(t);return s||i?s&&i?e.getTime()===t.getTime():!1:(s=ft(e),i=ft(t),s||i?e===t:(s=re(e),i=re(t),s||i?s&&i?Ii(e,t,n,Yr):!1:(s=Re(e),i=Re(t),s||i?!s||!i?!1:Ii(e,t,n,Jr):String(e)===String(t))))}function Zr(e,t){return e.findIndex(n=>Ht(n,t))}const wo=e=>!!(e&&e.__v_isRef===!0),N=e=>Oe(e)?e:e==null?"":re(e)||Re(e)&&(e.toString===go||!me(e.toString))?wo(e)?N(e.value):JSON.stringify(e,Mo,2):String(e),Mo=(e,t)=>wo(t)?Mo(e,t.value):Lt(t)?{[`Map(${t.size})`]:[...t.entries()].reduce((n,[s,i],o)=>(n[Cs(s,o)+" =>"]=i,n),{})}:en(t)?{[`Set(${t.size})`]:[...t.values()].map(n=>Cs(n))}:ft(t)?Cs(t):Re(t)&&!re(t)&&!bo(t)?String(t):t,Cs=(e,t="")=>{var n;return ft(e)?`Symbol(${(n=e.description)!=null?n:t})`:e};let je;class zr{constructor(t=!1){this.detached=t,this._active=!0,this._on=0,this.effects=[],this.cleanups=[],this._isPaused=!1,this._warnOnRun=!0,this.__v_skip=!0,!t&&je&&(je.active?(this.parent=je,this.index=(je.scopes||(je.scopes=[])).push(this)-1):(this._active=!1,this._warnOnRun=!1))}get active(){return this._active}pause(){if(this._active){this._isPaused=!0;let t,n;if(this.scopes){const s=this.scopes.slice();for(t=0,n=s.length;t<n;t++)s[t].pause()}for(t=0,n=this.effects.length;t<n;t++)this.effects[t].pause()}}resume(){if(this._active&&this._isPaused){this._isPaused=!1;let t,n;if(this.scopes){const i=this.scopes.slice();for(t=0,n=i.length;t<n;t++)i[t].resume()}const s=this.effects.slice();for(t=0,n=s.length;t<n;t++)s[t].resume()}}run(t){if(this._active){const n=je;try{return je=this,t()}finally{je=n}}}on(){++this._on===1&&(this.prevScope=je,je=this)}off(){if(this._on>0&&--this._on===0){if(je===this)je=this.prevScope;else{let t=je;for(;t;){if(t.prevScope===this){t.prevScope=this.prevScope;break}t=t.prevScope}}this.prevScope=void 0}}stop(t){if(this._active){this._active=!1;let n,s;for(n=0,s=this.effects.length;n<s;n++)this.effects[n].stop();for(this.effects.length=0,n=0,s=this.cleanups.length;n<s;n++)this.cleanups[n]();if(this.cleanups.length=0,this.scopes){const i=this.scopes.slice();for(n=0,s=i.length;n<s;n++)i[n].stop(!0);this.scopes.length=0}if(!this.detached&&this.parent&&!t){const i=this.parent.scopes.pop();i&&i!==this&&(this.parent.scopes[this.index]=i,i.index=this.index)}this.parent=void 0}}}function Qr(){return je}let Ae;const Ss=new WeakSet;class $o{constructor(t){this.fn=t,this.deps=void 0,this.depsTail=void 0,this.flags=5,this.next=void 0,this.cleanup=void 0,this.scheduler=void 0,je&&(je.active?je.effects.push(this):this.flags&=-2)}pause(){this.flags|=64}resume(){this.flags&64&&(this.flags&=-65,Ss.has(this)&&(Ss.delete(this),this.trigger()))}notify(){this.flags&2&&!(this.flags&32)||this.flags&8||Co(this)}run(){if(!(this.flags&1))return this.fn();this.flags|=2,Oi(this),So(this);const t=Ae,n=dt;Ae=this,dt=!0;try{return this.fn()}finally{Ao(this),Ae=t,dt=n,this.flags&=-3}}stop(){if(this.flags&1){for(let t=this.deps;t;t=t.nextDep)mi(t);this.deps=this.depsTail=void 0,Oi(this),this.onStop&&this.onStop(),this.flags&=-2}}trigger(){this.flags&64?Ss.add(this):this.scheduler?this.scheduler():this.runIfDirty()}runIfDirty(){Ks(this)&&this.run()}get dirty(){return Ks(this)}}let Ro=0,wn,Mn;function Co(e,t=!1){if(e.flags|=8,t){e.next=Mn,Mn=e;return}e.next=wn,wn=e}function di(){Ro++}function fi(){if(--Ro>0)return;if(Mn){let t=Mn;for(Mn=void 0;t;){const n=t.next;t.next=void 0,t.flags&=-9,t=n}}let e;for(;wn;){let t=wn;for(wn=void 0;t;){const n=t.next;if(t.next=void 0,t.flags&=-9,t.flags&1)try{t.trigger()}catch(s){e||(e=s)}t=n}}if(e)throw e}function So(e){for(let t=e.deps;t;t=t.nextDep)t.version=-1,t.prevActiveLink=t.dep.activeLink,t.dep.activeLink=t}function Ao(e){let t,n=e.depsTail,s=n;for(;s;){const i=s.prevDep;s.version===-1?(s===n&&(n=i),mi(s),ea(s)):t=s,s.dep.activeLink=s.prevActiveLink,s.prevActiveLink=void 0,s=i}e.deps=t,e.depsTail=n}function Ks(e){for(let t=e.deps;t;t=t.nextDep)if(t.dep.version!==t.version||t.dep.computed&&(To(t.dep.computed)||t.dep.version!==t.version))return!0;return!!e._dirty}function To(e){if(e.flags&4&&!(e.flags&16)||(e.flags&=-17,e.globalVersion===An)||(e.globalVersion=An,!e.isSSR&&e.flags&128&&(!e.deps&&!e._dirty||!Ks(e))))return;e.flags|=2;const t=e.dep,n=Ae,s=dt;Ae=e,dt=!0;try{So(e);const i=e.fn(e._value);(t.version===0||yt(i,e._value))&&(e.flags|=128,e._value=i,t.version++)}catch(i){throw t.version++,i}finally{Ae=n,dt=s,Ao(e),e.flags&=-3}}function mi(e,t=!1){const{dep:n,prevSub:s,nextSub:i}=e;if(s&&(s.nextSub=i,e.prevSub=void 0),i&&(i.prevSub=s,e.nextSub=void 0),n.subs===e&&(n.subs=s,!s&&n.computed)){n.computed.flags&=-5;for(let o=n.computed.deps;o;o=o.nextDep)mi(o,!0)}!t&&!--n.sc&&n.map&&n.map.delete(n.key)}function ea(e){const{prevDep:t,nextDep:n}=e;t&&(t.nextDep=n,e.prevDep=void 0),n&&(n.prevDep=t,e.nextDep=void 0)}let dt=!0;const Vo=[];function Rt(){Vo.push(dt),dt=!1}function Ct(){const e=Vo.pop();dt=e===void 0?!0:e}function Oi(e){const{cleanup:t}=e;if(e.cleanup=void 0,t){const n=Ae;Ae=void 0;try{t()}finally{Ae=n}}}let An=0;class ta{constructor(t,n){this.sub=t,this.dep=n,this.version=n.version,this.nextDep=this.prevDep=this.nextSub=this.prevSub=this.prevActiveLink=void 0}}class _i{constructor(t){this.computed=t,this.version=0,this.activeLink=void 0,this.subs=void 0,this.map=void 0,this.key=void 0,this.sc=0,this.__v_skip=!0}track(t){if(!Ae||!dt||Ae===this.computed)return;let n=this.activeLink;if(n===void 0||n.sub!==Ae)n=this.activeLink=new ta(Ae,this),Ae.deps?(n.prevDep=Ae.depsTail,Ae.depsTail.nextDep=n,Ae.depsTail=n):Ae.deps=Ae.depsTail=n,No(n);else if(n.version===-1&&(n.version=this.version,n.nextDep)){const s=n.nextDep;s.prevDep=n.prevDep,n.prevDep&&(n.prevDep.nextDep=s),n.prevDep=Ae.depsTail,n.nextDep=void 0,Ae.depsTail.nextDep=n,Ae.depsTail=n,Ae.deps===n&&(Ae.deps=s)}return n}trigger(t){this.version++,An++,this.notify(t)}notify(t){di();try{for(let n=this.subs;n;n=n.prevSub)n.sub.notify()&&n.sub.dep.notify()}finally{fi()}}}function No(e){if(e.dep.sc++,e.sub.flags&4){const t=e.dep.computed;if(t&&!e.dep.subs){t.flags|=20;for(let s=t.deps;s;s=s.nextDep)No(s)}const n=e.dep.subs;n!==e&&(e.prevSub=n,n&&(n.nextSub=e)),e.dep.subs=e}}const Hs=new WeakMap,zt=Symbol(""),js=Symbol(""),Tn=Symbol("");function We(e,t,n){if(dt&&Ae){let s=Hs.get(e);s||Hs.set(e,s=new Map);let i=s.get(n);i||(s.set(n,i=new _i),i.map=s,i.key=n),i.track()}}function Et(e,t,n,s,i,o){const r=Hs.get(e);if(!r){An++;return}const a=l=>{l&&l.trigger()};if(di(),t==="clear")r.forEach(a);else{const l=re(e),c=l&&ci(n);if(l&&n==="length"){const d=Number(s);r.forEach((p,x)=>{(x==="length"||x===Tn||!ft(x)&&x>=d)&&a(p)})}else switch((n!==void 0||r.has(void 0))&&a(r.get(n)),c&&a(r.get(Tn)),t){case"add":l?c&&a(r.get("length")):(a(r.get(zt)),Lt(e)&&a(r.get(js)));break;case"delete":l||(a(r.get(zt)),Lt(e)&&a(r.get(js)));break;case"set":Lt(e)&&a(r.get(zt));break}}fi()}function tn(e){const t=$e(e);return t===e||(We(t,"iterate",Tn),it(e))?t:St(e)?Kt(e)?t.map(n=>jt(ot(n))):t.map(jt):t.map(ot)}function gs(e){return We(e=$e(e),"iterate",Tn),e}function vt(e,t){return St(e)?jt(Kt(e)?ot(t):t):ot(t)}const na={__proto__:null,[Symbol.iterator](){return As(this,Symbol.iterator,e=>vt(this,e))},concat(...e){return tn(this).concat(...e.map(t=>re(t)?tn(t):t))},entries(){return As(this,"entries",e=>(e[1]=vt(this,e[1]),e))},every(e,t){return Tt(this,"every",e,t,void 0,arguments)},filter(e,t){return Tt(this,"filter",e,t,n=>n.map(s=>vt(this,s)),arguments)},find(e,t){return Tt(this,"find",e,t,n=>vt(this,n),arguments)},findIndex(e,t){return Tt(this,"findIndex",e,t,void 0,arguments)},findLast(e,t){return Tt(this,"findLast",e,t,n=>vt(this,n),arguments)},findLastIndex(e,t){return Tt(this,"findLastIndex",e,t,void 0,arguments)},forEach(e,t){return Tt(this,"forEach",e,t,void 0,arguments)},includes(...e){return Ts(this,"includes",e)},indexOf(...e){return Ts(this,"indexOf",e)},join(e){return tn(this).join(e)},lastIndexOf(...e){return Ts(this,"lastIndexOf",e)},map(e,t){return Tt(this,"map",e,t,void 0,arguments)},pop(){return hn(this,"pop")},push(...e){return hn(this,"push",e)},reduce(e,...t){return Fi(this,"reduce",e,t)},reduceRight(e,...t){return Fi(this,"reduceRight",e,t)},shift(){return hn(this,"shift")},some(e,t){return Tt(this,"some",e,t,void 0,arguments)},splice(...e){return hn(this,"splice",e)},toReversed(){return tn(this).toReversed()},toSorted(e){return tn(this).toSorted(e)},toSpliced(...e){return tn(this).toSpliced(...e)},unshift(...e){return hn(this,"unshift",e)},values(){return As(this,"values",e=>vt(this,e))}};function As(e,t,n){const s=gs(e),i=s[t],o=i.call(s);if(s!==e&&!it(e)){if(o[Symbol.toStringTag]==="Array Iterator"){const r=Object.create(Object.getPrototypeOf(o));return r.next=()=>Pi(o.next(),n),i!==Eo[t]&&Object.defineProperties(r,{return:{get(){const a=o.return;return typeof a=="function"?a.bind(o):a}},throw:{get(){const a=o.throw;return typeof a=="function"?a.bind(o):a}}}),r}o._next=o.next,o.next=()=>Pi(o._next(),n)}return o}function Pi(e,t){return e.done||(e.value=t(e.value)),e}const Eo=Array.prototype;function Tt(e,t,n,s,i,o){const r=gs(e),a=r!==e&&!it(e),l=r[t];if(l!==Eo[t]){const p=l.apply(e,o);return a?ot(p):p}let c=n;r!==e&&(a?c=function(p,x){return n.call(this,vt(e,p),x,e)}:n.length>2&&(c=function(p,x){return n.call(this,p,x,e)}));const d=l.call(r,c,s);return a&&i?i(d):d}function Fi(e,t,n,s){const i=gs(e),o=i!==e&&!it(e);let r=n,a=!1;i!==e&&(o?(a=s.length===0,r=function(c,d,p){return a&&(a=!1,c=vt(e,c)),n.call(this,c,vt(e,d),p,e)}):n.length>3&&(r=function(c,d,p){return n.call(this,c,d,p,e)}));const l=i[t](r,...s);return a?vt(e,l):l}function Ts(e,t,n){const s=$e(e);We(s,"iterate",Tn);const i=s[t](...n);return(i===-1||i===!1)&&vi(n[0])?(n[0]=$e(n[0]),s[t](...n)):i}function hn(e,t,n=[]){Rt(),di();const s=$e(e)[t].apply(e,n);return fi(),Ct(),s}const sa=li("__proto__,__v_isRef,__isVue"),Io=new Set(Object.getOwnPropertyNames(Symbol).filter(e=>e!=="arguments"&&e!=="caller").map(e=>Symbol[e]).filter(ft));function ia(e){ft(e)||(e=String(e));const t=$e(this);return We(t,"has",e),t.hasOwnProperty(e)}class Oo{constructor(t=!1,n=!1){this._isReadonly=t,this._isShallow=n}get(t,n,s){if(n==="__v_skip")return t.__v_skip;const i=this._isReadonly,o=this._isShallow;if(n==="__v_isReactive")return!i;if(n==="__v_isReadonly")return i;if(n==="__v_isShallow")return o;if(n==="__v_raw")return s===(i?o?_a:Do:o?Bo:Fo).get(t)||Object.getPrototypeOf(t)===Object.getPrototypeOf(s)?t:void 0;const r=re(t);if(!i){let l;if(r&&(l=na[n]))return l;if(n==="hasOwnProperty")return ia}const a=Reflect.get(t,n,Be(t)?t:s);if((ft(n)?Io.has(n):sa(n))||(i||We(t,"get",n),o))return a;if(Be(a)){const l=r&&ci(n)?a:a.value;return i&&Re(l)?Xs(l):l}return Re(a)?i?Xs(a):cn(a):a}}class Po extends Oo{constructor(t=!1){super(!1,t)}set(t,n,s,i){let o=t[n];const r=re(t)&&ci(n);if(!this._isShallow){const c=St(o);if(!it(s)&&!St(s)&&(o=$e(o),s=$e(s)),!r&&Be(o)&&!Be(s))return c||(o.value=s),!0}const a=r?Number(n)<t.length:xe(t,n),l=Reflect.set(t,n,s,Be(t)?t:i);return t===$e(i)&&l&&(a?yt(s,o)&&Et(t,"set",n,s):Et(t,"add",n,s)),l}deleteProperty(t,n){const s=xe(t,n);t[n];const i=Reflect.deleteProperty(t,n);return i&&s&&Et(t,"delete",n,void 0),i}has(t,n){const s=Reflect.has(t,n);return(!ft(n)||!Io.has(n))&&We(t,"has",n),s}ownKeys(t){return We(t,"iterate",re(t)?"length":zt),Reflect.ownKeys(t)}}class oa extends Oo{constructor(t=!1){super(!0,t)}set(t,n){return!0}deleteProperty(t,n){return!0}}const ra=new Po,aa=new oa,la=new Po(!0);const qs=e=>e,Kn=e=>Reflect.getPrototypeOf(e);function ua(e,t,n){return function(...s){const i=this.__v_raw,o=$e(i),r=Lt(o),a=e==="entries"||e===Symbol.iterator&&r,l=e==="keys"&&r,c=i[e](...s),d=n?qs:t?jt:ot;return!t&&We(o,"iterate",l?js:zt),De(Object.create(c),{next(){const{value:p,done:x}=c.next();return x?{value:p,done:x}:{value:a?[d(p[0]),d(p[1])]:d(p),done:x}}})}}function Hn(e){return function(...t){return e==="delete"?!1:e==="clear"?void 0:this}}function ca(e,t){const n={get(i){const o=this.__v_raw,r=$e(o),a=$e(i);e||(yt(i,a)&&We(r,"get",i),We(r,"get",a));const{has:l}=Kn(r),c=t?qs:e?jt:ot;if(l.call(r,i))return c(o.get(i));if(l.call(r,a))return c(o.get(a));o!==r&&o.get(i)},get size(){const i=this.__v_raw;return!e&&We($e(i),"iterate",zt),i.size},has(i){const o=this.__v_raw,r=$e(o),a=$e(i);return e||(yt(i,a)&&We(r,"has",i),We(r,"has",a)),i===a?o.has(i):o.has(i)||o.has(a)},forEach(i,o){const r=this,a=r.__v_raw,l=$e(a),c=t?qs:e?jt:ot;return!e&&We(l,"iterate",zt),a.forEach((d,p)=>i.call(o,c(d),c(p),r))}};return De(n,e?{add:Hn("add"),set:Hn("set"),delete:Hn("delete"),clear:Hn("clear")}:{add(i){const o=$e(this),r=Kn(o),a=$e(i),l=!t&&!it(i)&&!St(i)?a:i;return r.has.call(o,l)||yt(i,l)&&r.has.call(o,i)||yt(a,l)&&r.has.call(o,a)||(o.add(l),Et(o,"add",l,l)),this},set(i,o){!t&&!it(o)&&!St(o)&&(o=$e(o));const r=$e(this),{has:a,get:l}=Kn(r);let c=a.call(r,i);c||(i=$e(i),c=a.call(r,i));const d=l.call(r,i);return r.set(i,o),c?yt(o,d)&&Et(r,"set",i,o):Et(r,"add",i,o),this},delete(i){const o=$e(this),{has:r,get:a}=Kn(o);let l=r.call(o,i);l||(i=$e(i),l=r.call(o,i)),a&&a.call(o,i);const c=o.delete(i);return l&&Et(o,"delete",i,void 0),c},clear(){const i=$e(this),o=i.size!==0,r=i.clear();return o&&Et(i,"clear",void 0,void 0),r}}),["keys","values","entries",Symbol.iterator].forEach(i=>{n[i]=ua(i,e,t)}),n}function hi(e,t){const n=ca(e,t);return(s,i,o)=>i==="__v_isReactive"?!e:i==="__v_isReadonly"?e:i==="__v_isShallow"?t:i==="__v_raw"?s:Reflect.get(xe(n,i)&&i in s?n:s,i,o)}const da={get:hi(!1,!1)},fa={get:hi(!1,!0)},ma={get:hi(!0,!1)};const Fo=new WeakMap,Bo=new WeakMap,Do=new WeakMap,_a=new WeakMap;function ha(e){switch(e){case"Object":case"Array":return 1;case"Map":case"Set":case"WeakMap":case"WeakSet":return 2;default:return 0}}function cn(e){return St(e)?e:pi(e,!1,ra,da,Fo)}function pa(e){return pi(e,!1,la,fa,Bo)}function Xs(e){return pi(e,!0,aa,ma,Do)}function pi(e,t,n,s,i){if(!Re(e)||e.__v_raw&&!(t&&e.__v_isReactive)||e.__v_skip||!Object.isExtensible(e))return e;const o=i.get(e);if(o)return o;const r=ha(Lr(e));if(r===0)return e;const a=new Proxy(e,r===2?s:n);return i.set(e,a),a}function Kt(e){return St(e)?Kt(e.__v_raw):!!(e&&e.__v_isReactive)}function St(e){return!!(e&&e.__v_isReadonly)}function it(e){return!!(e&&e.__v_isShallow)}function vi(e){return e?!!e.__v_raw:!1}function $e(e){const t=e&&e.__v_raw;return t?$e(t):e}function va(e){return!xe(e,"__v_skip")&&Object.isExtensible(e)&&ko(e,"__v_skip",!0),e}const ot=e=>Re(e)?cn(e):e,jt=e=>Re(e)?Xs(e):e;function Be(e){return e?e.__v_isRef===!0:!1}function J(e){return Lo(e,!1)}function Vs(e){return Lo(e,!0)}function Lo(e,t){return Be(e)?e:new ga(e,t)}class ga{constructor(t,n){this.dep=new _i,this.__v_isRef=!0,this.__v_isShallow=!1,this._rawValue=n?t:$e(t),this._value=n?t:ot(t),this.__v_isShallow=n}get value(){return this.dep.track(),this._value}set value(t){const n=this._rawValue,s=this.__v_isShallow||it(t)||St(t);t=s?t:$e(t),yt(t,n)&&(this._rawValue=t,this._value=s?t:ot(t),this.dep.trigger())}}function L(e){return Be(e)?e.value:e}const ba={get:(e,t,n)=>t==="__v_raw"?e:L(Reflect.get(e,t,n)),set:(e,t,n,s)=>{const i=e[t];return Be(i)&&!Be(n)?(i.value=n,!0):Reflect.set(e,t,n,s)}};function Ko(e){return Kt(e)?e:new Proxy(e,ba)}class ya{constructor(t,n,s){this.fn=t,this.setter=n,this._value=void 0,this.dep=new _i(this),this.__v_isRef=!0,this.deps=void 0,this.depsTail=void 0,this.flags=16,this.globalVersion=An-1,this.next=void 0,this.effect=this,this.__v_isReadonly=!n,this.isSSR=s}notify(){if(this.flags|=16,!(this.flags&8)&&Ae!==this)return Co(this,!0),!0}get value(){const t=this.dep.track();return To(this),t&&(t.version=this.dep.version),this._value}set value(t){this.setter&&this.setter(t)}}function ka(e,t,n=!1){let s,i;return me(e)?s=e:(s=e.get,i=e.set),new ya(s,i,n)}const jn={},Qn=new WeakMap;let Ut;function xa(e,t=!1,n=Ut){if(n){let s=Qn.get(n);s||Qn.set(n,s=[]),s.push(e)}}function wa(e,t,n=Se){const{immediate:s,deep:i,once:o,scheduler:r,augmentJob:a,call:l}=n,c=V=>i?V:it(V)||i===!1||i===0?It(V,1):It(V);let d,p,x,b,E=!1,v=!1;if(Be(e)?(p=()=>e.value,E=it(e)):Kt(e)?(p=()=>c(e),E=!0):re(e)?(v=!0,E=e.some(V=>Kt(V)||it(V)),p=()=>e.map(V=>{if(Be(V))return V.value;if(Kt(V))return c(V);if(me(V))return l?l(V,2):V()})):me(e)?t?p=l?()=>l(e,2):e:p=()=>{if(x){Rt();try{x()}finally{Ct()}}const V=Ut;Ut=d;try{return l?l(e,3,[b]):e(b)}finally{Ut=V}}:p=Mt,t&&i){const V=p,U=i===!0?1/0:i;p=()=>It(V(),U)}const T=Qr(),I=()=>{d.stop(),T&&T.active&&ui(T.effects,d)};if(o&&t){const V=t;t=(...U)=>{try{return V(...U)}finally{I()}}}let $=v?new Array(e.length).fill(jn):jn;const A=V=>{if(!(!(d.flags&1)||!d.dirty&&!V))if(t){const U=d.run();if(V||i||E||(v?U.some((F,O)=>yt(F,$[O])):yt(U,$))){const F=Ut;Rt();try{x&&x(),Ut=d;const O=[U,$===jn?void 0:v&&$[0]===jn?[]:$,b];$=U,l?l(t,3,O):t(...O)}finally{Ut=F,Ct()}}}else d.run()};return a&&a(A),d=new $o(p),d.scheduler=r?()=>r(A,!1):A,b=V=>xa(V,!1,d),x=d.onStop=()=>{const V=Qn.get(d);if(V){if(l)l(V,4);else for(const U of V)U();Qn.delete(d)}},t?s?A(!0):$=d.run():r?r(A.bind(null,!0),!0):d.run(),I.pause=d.pause.bind(d),I.resume=d.resume.bind(d),I.stop=I,I}function It(e,t=1/0,n){if(t<=0||!Re(e)||e.__v_skip||(n=n||new Map,(n.get(e)||0)>=t))return e;if(n.set(e,t),t--,Be(e))It(e.value,t,n);else if(re(e))for(let s=0;s<e.length;s++)It(e[s],t,n);else if(en(e)||Lt(e))e.forEach(s=>{It(s,t,n)});else if(bo(e)){for(const s in e)It(e[s],t,n);for(const s of Object.getOwnPropertySymbols(e))Object.prototype.propertyIsEnumerable.call(e,s)&&It(e[s],t,n)}return e}function Bn(e,t,n,s){try{return s?e(...s):e()}catch(i){bs(i,t,n)}}function mt(e,t,n,s){if(me(e)){const i=Bn(e,t,n,s);return i&&vo(i)&&i.catch(o=>{bs(o,t,n,void 0,!0)}),i}if(re(e)){const i=[];for(let o=0;o<e.length;o++)i.push(mt(e[o],t,n,s));return i}}function bs(e,t,n,s=!0,i=!1){const o=t?t.vnode:null,{errorHandler:r,throwUnhandledErrorInProduction:a}=t&&t.appContext.config||Se;if(t){let l=t.parent;const c=t.proxy,d=`https://vuejs.org/error-reference/#runtime-${n}`;for(;l;){const p=l.ec;if(p&&!l.isUnmounted&&(!i||l.scope.active)){for(let x=0;x<p.length;x++)if(p[x](e,c,d)===!1)return}l=l.parent}if(r){Rt(),Bn(r,null,10,[e,c,d]),Ct();return}}Ma(e,n,o,s,a)}function Ma(e,t,n,s=!0,i=!1){if(i)throw e;console.error(e)}const Ze=[];let lt=-1;const gt=[];let Dt=null,sn=0;const Ho=Promise.resolve();let es=null;function Fe(e){const t=es||Ho;return e?t.then(this?e.bind(this):e):t}function $a(e){let t=lt+1,n=Ze.length;for(;t<n;){const s=t+n>>>1,i=Ze[s],o=Vn(i);o<e||o===e&&i.flags&2?t=s+1:n=s}return t}function gi(e){if(!(e.flags&1)){const t=Vn(e),n=Ze[Ze.length-1];!n||!(e.flags&2)&&t>=Vn(n)?Ze.push(e):Ze.splice($a(t),0,e),e.flags|=1,jo()}}function jo(){es||(es=Ho.then(Wo))}function Ra(e){if(!re(e))Dt&&e.id===-1?Dt.splice(sn+1,0,e):e.flags&1||(gt.push(e),e.flags|=1);else for(let t=0;t<e.length;t++)gt.push(e[t]);jo()}function qo(e,t,n,s=lt+1){for(;s<Ze.length;s++){const i=Ze[s];if(i&&i.flags&2){if(e&&i.id!==e.uid||t!==void 0&&!(i.id>=t))continue;Ze.splice(s,1),s=e?s-1:lt,i.flags&4&&(i.flags&=-2),i(),i.flags&4||(i.flags&=-2)}}}function Xo(e,t,n=0){if(gt.length){let s=gt,i=0;if(t){s=[];for(let r=0;r<gt.length;r++){const a=gt[r];(a.i!==void 0?!a.i||a.i.uid<n:t.has(a))?gt[i++]=a:s.push(a)}}const o=[...new Set(s)].sort((r,a)=>Vn(r)-Vn(a));if(gt.length=i,Dt){for(let r=0;r<o.length;r++)Dt.push(o[r]);return}for(Dt=o,sn=0;sn<Dt.length;sn++){const r=Dt[sn];r.flags&4&&(r.flags&=-2),r.flags&8||r(),r.flags&=-2}Dt=null,sn=0}}let Ns=!1;function Ca(e,t){if(Ns){e();return}const n=t===void 0?void 0:new Set(gt);e(),Ns=!0;try{qo(void 0,t),Xo(void 0,n,t)}finally{Ns=!1}}const Vn=e=>e.id==null?e.flags&2?-1:1/0:e.id;function Wo(e){try{for(lt=0;lt<Ze.length;lt++){const t=Ze[lt];t&&!(t.flags&8)&&(t.flags&4&&(t.flags&=-2),Bn(t,t.i,t.i?15:14),t.flags&4||(t.flags&=-2))}}finally{for(;lt<Ze.length;lt++){const t=Ze[lt];t&&(t.flags&=-2)}lt=-1,Ze.length=0,Xo(),es=null,(Ze.length||gt.length)&&Wo()}}let Ue=null,Uo=null;function ts(e){const t=Ue;return Ue=e,Uo=e&&e.type.__scopeId||null,t}function dn(e,t=Ue,n){if(!t||e._n)return e;const s=(...i)=>{s._d&&is(-1);const o=ts(t),r=Ot.length;let a;try{a=e(...i)}finally{for(let l=Ot.length;l>r;l--)Mi();ts(o),s._d&&is(1)}return a};return s._n=!0,s._c=!0,s._d=!0,s}function Te(e,t){if(Ue===null)return e;const n=ws(Ue),s=e.dirs||(e.dirs=[]);for(let i=0;i<t.length;i++){let[o,r,a,l=Se]=t[i];o&&(me(o)&&(o={mounted:o,updated:o}),o.deep&&It(r),s.push({dir:o,instance:n,value:r,oldValue:void 0,arg:a,modifiers:l}))}return e}function Xt(e,t,n,s){let i=e;if(s==="beforeMount")e._mount=e;else if(s==="beforeUpdate"){const a=t&&t._mount;a&&(a._latest=e,e._mount=a)}else if(s==="mounted"){const a=e._latest;e._mount=e._latest=void 0,a&&(i=a,a._mount=void 0)}const o=i.dirs,r=t&&t.dirs;for(let a=0;a<o.length;a++){let l=o[a];r?l.oldValue=r[a].value:s==="mounted"&&l.oldValue!==void 0&&(l=De({},l,{oldValue:void 0}));let c=l.dir[s];c&&(Rt(),mt(c,n,8,[e.el,l,i,t]),Ct())}}function Sa(e,t){if(ze){let n=ze.provides;const s=ze.parent&&ze.parent.provides;s===n&&(n=ze.provides=Object.create(s)),n[e]=t}}function Gn(e,t,n=!1){const s=Sl();if(s||un){let i=un?un._context.provides:s?s.parent==null||s.ce?s.vnode.appContext&&s.vnode.appContext.provides:s.parent.provides:void 0;if(i&&e in i)return i[e];if(arguments.length>1)return n&&me(t)?t.call(s&&s.proxy):t}}const Aa=Symbol.for("v-scx"),Ta=()=>Gn(Aa);function Ie(e,t,n){return Go(e,t,n)}function Go(e,t,n=Se){const{immediate:s,deep:i,flush:o,once:r}=n,a=De({},n),l=t&&s||!t&&o!=="post";let c;if(On){if(o==="sync"){const b=Ta();c=b.__watcherHandles||(b.__watcherHandles=[])}else if(!l){const b=()=>{};return b.stop=Mt,b.resume=Mt,b.pause=Mt,b}}const d=ze;a.call=(b,E,v)=>mt(b,d,E,v);let p=!1;o==="post"?a.scheduler=b=>{b.i=d,Xe(b,d&&d.suspense)}:o!=="sync"&&(p=!0,a.scheduler=(b,E)=>{E?b():gi(b)}),a.augmentJob=b=>{t&&(b.flags|=4),p&&(b.flags|=2,d&&(b.id=d.uid,b.i=d))};const x=wa(e,t,a);return On&&(c?c.push(x):l&&x()),x}function Va(e,t,n){const s=this.proxy,i=Oe(e)?e.includes(".")?Yo(s,e):()=>s[e]:e.bind(s,s);let o;me(t)?o=t:(o=t.handler,n=t);const r=Dn(this),a=Go(i,o.bind(s),n);return r(),a}function Yo(e,t){const n=t.split(".");return()=>{let s=e;for(let i=0;i<n.length&&s;i++)s=s[n[i]];return s}}const Bt=new WeakMap,Jo=Symbol("_vte"),ys=e=>e.__isTeleport,Gt=e=>e&&(e.disabled||e.disabled===""),Na=e=>e&&(e.defer||e.defer===""),Bi=e=>typeof SVGElement<"u"&&e instanceof SVGElement,Di=e=>typeof MathMLElement=="function"&&e instanceof MathMLElement,Ws=(e,t)=>{const n=e&&e.to;return Oe(n)?t?t(n):null:n},Ea={name:"Teleport",__isTeleport:!0,process(e,t,n,s,i,o,r,a,l,c){const{mc:d,pc:p,pbc:x,o:{insert:b,querySelector:E,createText:v,createComment:T,parentNode:I}}=c,$=Gt(t.props);let{dynamicChildren:A}=t;const V=(O,S,te)=>{O.shapeFlag&16&&d(O.children,S,te,i,o,r,a,l)},U=(O=t)=>{const S=Gt(O.props),te=O.target=Ws(O.props,E),ce=Us(te,O,v,b);te&&(r!=="svg"&&Bi(te)?r="svg":r!=="mathml"&&Di(te)&&(r="mathml"),i&&i.isCE&&(i.ce._teleportTargets||(i.ce._teleportTargets=new Set)).add(te),S||(V(O,te,ce),gn(O,!1)))},F=O=>{const S=()=>{if(Bt.get(O)===S){if(Bt.delete(O),Gt(O.props)){const te=I(O.el)||n;V(O,te,O.anchor),gn(O,!0)}U(O)}};Bt.set(O,S),Xe(S,o)};if(e==null){const O=t.el=v(""),S=t.anchor=v("");if(b(O,n,s),b(S,n,s),Na(t.props)||o&&o.pendingBranch){F(t);return}$&&(V(t,n,S),gn(t,!0)),U()}else{t.el=e.el;const O=t.anchor=e.anchor,S=Bt.get(e);if(S){S.flags|=8,Bt.delete(e),F(t);return}t.targetStart=e.targetStart;const te=t.target=e.target,ce=t.targetAnchor=e.targetAnchor,be=Gt(e.props),Me=be?n:te,pe=be?O:ce;if(r==="svg"||Bi(te)?r="svg":(r==="mathml"||Di(te))&&(r="mathml"),A?(x(e.dynamicChildren,A,Me,i,o,r,a),wi(e,t,!0)):l||p(e,t,Me,pe,i,o,r,a,!1),$)be?t.props&&e.props&&t.props.to!==e.props.to&&(t.props.to=e.props.to):qn(t,n,O,c,1);else if((t.props&&t.props.to)!==(e.props&&e.props.to)){const ye=Ws(t.props,E);ye&&(t.target=ye,qn(t,ye,null,c,0))}else be&&qn(t,te,ce,c,1);gn(t,$)}},remove(e,t,n,{um:s,o:{remove:i}},o){const{shapeFlag:r,children:a,anchor:l,targetStart:c,targetAnchor:d,target:p,props:x}=e,b=Gt(x),E=o||!b,v=Bt.get(e);if(v&&(v.flags|=8,Bt.delete(e)),p&&(i(c),i(d)),o&&i(l),!v&&(b||p)&&r&16)for(let T=0;T<a.length;T++){const I=a[T];s(I,t,n,E,!!I.dynamicChildren)}},move:qn,hydrate:Ia};function qn(e,t,n,{o:{insert:s},m:i},o=2){o===0&&(e.targetStart&&s(e.targetStart,t,n),s(e.targetAnchor,t,n),n=e.targetAnchor);const{el:r,anchor:a,shapeFlag:l,children:c,props:d}=e,p=o===2;if(p&&s(r,t,n),!Bt.has(e)&&(!p||Gt(d))&&l&16)for(let x=0;x<c.length;x++)i(c[x],t,n,2);p&&s(a,t,n)}function Ia(e,t,n,s,i,o,{o:{nextSibling:r,parentNode:a,querySelector:l,insert:c,createText:d}},p){function x(T,I){let $=I;for(;$;){if($&&$.nodeType===8){if($.data==="teleport start anchor")t.targetStart=$;else if($.data==="teleport anchor"){t.targetAnchor=$,T._lpa=t.targetAnchor&&r(t.targetAnchor);break}}$=r($)}}function b(T,I){I.anchor=p(r(T),I,a(T),n,s,i,o)}const E=t.target=Ws(t.props,l),v=Gt(t.props);if(E){const T=E._lpa||E.firstChild;t.shapeFlag&16&&(v?(b(e,t),x(E,T),t.targetAnchor||Us(E,t,d,c,a(e)===E?e:null)):(t.anchor=r(e),x(E,T),t.targetAnchor||Us(E,t,d,c),p(T&&r(T),t,E,n,s,i,o))),gn(t,v)}else v&&t.shapeFlag&16&&(b(e,t),t.targetStart=e,t.targetAnchor=r(e));return t.anchor&&r(t.anchor)}const Li=Ea;function gn(e,t){const n=e.ctx;if(n&&n.ut){let s,i;for(t?(s=e.el,i=e.anchor):(s=e.targetStart,i=e.targetAnchor);s&&s!==i;)s.nodeType===1&&s.setAttribute("data-v-owner",n.uid),s=s.nextSibling;n.ut()}}function Us(e,t,n,s,i=null){const o=t.targetStart=n(""),r=t.targetAnchor=n("");return o[Jo]=r,e&&(s(o,e,i),s(r,e,i)),r}const Es=Symbol("_leaveCb");function Oa(e){let t=e[0];if(e.length>1){for(const n of e)if(n.type!==at){t=n;break}}return t}function Zo(e){if(!bi(e))return ys(e.type)&&e.children?Oa(e.children):e;if(e.component)return e.component.subTree;const{shapeFlag:t,children:n}=e;if(n){if(t&16)return n[0];if(t&32&&me(n.default))return n.default()}}function $n(e,t){if(e.shapeFlag&6&&e.component){e.transition=t;const n=e.component.subTree;$n(ys(n.type)&&Zo(n)||n,t)}else if(e.shapeFlag&128){const n=e.suspense;if(n){const s=n.isHydrating?n.pendingBranch:n.activeBranch;s&&$n(s,t.clone(s))}else e.ssContent.transition=t.clone(e.ssContent),e.ssFallback.transition=t.clone(e.ssFallback)}else if(e.transition=t,e.type===ne&&re(e.children)){const n=or(e.children,!1);n&&$n(n,t)}}function Gs(e){if(e.component)return Gs(e.component.subTree);if(e.type===ne){const t=re(e.children)&&or(e.children,!1);return t?Gs(t):void 0}if(e.type!==at)return e}function Le(e,t){return me(e)?De({name:e.name},t,{setup:e}):e}function zo(e){e.ids=[e.ids[0]+e.ids[2]+++"-",0,0]}function Ki(e,t){let n;return!!((n=Object.getOwnPropertyDescriptor(e,t))&&!n.configurable)}const ns=new WeakMap;function Rn(e,t,n,s,i=!1){if(re(e)){e.forEach((v,T)=>Rn(v,t&&(re(t)?t[T]:t),n,s,i));return}if(ln(s)&&!i){s.shapeFlag&512&&s.type.__asyncResolved&&s.component.subTree.component&&Rn(e,t,n,s.component.subTree);return}const o=s.shapeFlag&4?ws(s.component):s.el,r=i?null:o,{i:a,r:l}=e,c=t&&t.r,d=a.refs===Se?a.refs={}:a.refs,p=a.setupState,x=$e(p),b=p===Se?po:v=>Ki(d,v)?!1:xe(x,v),E=(v,T)=>!(T&&Ki(d,T));if(c!=null&&c!==l){if(Hi(t),Oe(c))d[c]=null,b(c)&&(p[c]=null);else if(Be(c)){const v=t;E(c,v.k)&&(c.value=null),v.k&&(d[v.k]=null)}}if(me(l))Bn(l,a,12,[r,d]);else{const v=Oe(l),T=Be(l);if(v||T){const I=()=>{if(e.f){const $=v?b(l)?p[l]:d[l]:E()||!e.k?l.value:d[e.k];if(i)re($)&&ui($,o);else if(re($))$.includes(o)||$.push(o);else if(v)d[l]=[o],b(l)&&(p[l]=d[l]);else{const A=[o];E(l,e.k)&&(l.value=A),e.k&&(d[e.k]=A)}}else v?(d[l]=r,b(l)&&(p[l]=r)):T&&(E(l,e.k)&&(l.value=r),e.k&&(d[e.k]=r))};if(r){const $=()=>{I(),ns.delete(e)};$.id=-1,ns.set(e,$),Xe($,n)}else Hi(e),I()}}}function Hi(e){const t=ns.get(e);t&&(t.flags|=8,ns.delete(e))}vs().requestIdleCallback;vs().cancelIdleCallback;const ln=e=>!!e.type.__asyncLoader,bi=e=>e.type.__isKeepAlive;function Pa(e,t){Qo(e,"a",t)}function Fa(e,t){Qo(e,"da",t)}function Qo(e,t,n=ze){const s=e.__wdc||(e.__wdc=()=>{let i=n;for(;i;){if(i.isDeactivated)return;i=i.parent}return e()});if(Nn(t,s,n),n){let i=n.parent;for(;i&&i.parent;)bi(i.parent.vnode)&&Ba(s,t,n,i),i=i.parent}}function Ba(e,t,n,s){const i=Nn(t,e,s,!0),o=Nn("um",()=>ui(s[t],i),n);o.flags=16}function Nn(e,t,n=ze,s=!1){if(n){const i=n[e]||(n[e]=[]),o=t.__weh||(t.__weh=(...r)=>{Rt();const a=Dn(n),l=mt(t,n,e,r);return a(),Ct(),l});return s?i.unshift(o):i.push(o),o}}const Ft=e=>(t,n=ze)=>{(!On||e==="sp")&&Nn(e,(...s)=>t(...s),n)},Da=Ft("bm"),_t=Ft("m"),La=Ft("bu"),Ka=Ft("u"),rt=Ft("bum"),Ha=Ft("um"),ja=Ft("sp"),qa=Ft("rtg"),Xa=Ft("rtc");function Wa(e,t=ze){Nn("ec",e,t)}const Ua=Symbol.for("v-ndc");function ue(e,t,n,s){let i;const o=n,r=re(e);if(r||Oe(e)){const a=r&&Kt(e);let l=!1,c=!1;a&&(l=!it(e),c=St(e),e=gs(e)),i=new Array(e.length);for(let d=0,p=e.length;d<p;d++)i[d]=t(l?c?jt(ot(e[d])):ot(e[d]):e[d],d,void 0,o)}else if(typeof e=="number")if(!Number.isInteger(e)||e<0)i=[];else{i=new Array(e);for(let a=0;a<e;a++)i[a]=t(a+1,a,void 0,o)}else if(Re(e))if(e[Symbol.iterator])i=Array.from(e,(a,l)=>t(a,l,void 0,o));else{const a=Object.keys(e);i=new Array(a.length);for(let l=0,c=a.length;l<c;l++){const d=a[l];i[l]=t(e[d],d,l,o)}}else i=[];return i}function yi(e,t,n,s,i,o){if(n==null&&(n={}),Ue.ce||Ue.parent&&ln(Ue.parent)&&Ue.parent.ce){const c=n,d=Object.keys(c).length>0;return t!=="default"&&(c.name=t),m(),Ke(ne,null,[Ee("slot",c,s)],d?-2:64)}let r=e[t];r&&r._c&&(r._d=!1);const a=Ot.length;m();let l;try{const c=r&&er(r(n)),d=n.key||o||c&&c.key;l=Ke(ne,{key:(d&&!ft(d)?d:`_${t}`)+(!c&&s?"_fb":"")},c||(s?s():[]),c&&e._===1?64:-2)}catch(c){for(let d=Ot.length;d>a;d--)Mi();throw c}finally{r&&r._c&&(r._d=!0)}return!i&&l.scopeId&&(l.slotScopeIds=[l.scopeId+"-s"]),l}function er(e){return e.some(t=>fn(t)?!(t.type===at||t.type===ne&&!er(t.children)):!0)?e:null}const Ys=e=>e?yr(e)?ws(e):Ys(e.parent):null,Cn=De(Object.create(null),{$:e=>e,$el:e=>e.vnode.el,$data:e=>e.data,$props:e=>e.props,$attrs:e=>e.attrs,$slots:e=>e.slots,$refs:e=>e.refs,$parent:e=>Ys(e.parent),$root:e=>Ys(e.root),$host:e=>e.ce,$emit:e=>e.emit,$options:e=>nr(e),$forceUpdate:e=>e.f||(e.f=()=>{gi(e.update)}),$nextTick:e=>e.n||(e.n=Fe.bind(e.proxy)),$watch:e=>Va.bind(e)}),Is=(e,t)=>e!==Se&&!e.__isScriptSetup&&xe(e,t),Ga={get({_:e},t){if(t==="__v_skip")return!0;const{ctx:n,setupState:s,data:i,props:o,accessCache:r,type:a,appContext:l}=e;if(t[0]!=="$"){const x=r[t];if(x!==void 0)switch(x){case 1:return s[t];case 2:return i[t];case 4:return n[t];case 3:return o[t]}else{if(Is(s,t))return r[t]=1,s[t];if(i!==Se&&xe(i,t))return r[t]=2,i[t];if(xe(o,t))return r[t]=3,o[t];if(n!==Se&&xe(n,t))return r[t]=4,n[t];Js&&(r[t]=0)}}const c=Cn[t];let d,p;if(c)return t==="$attrs"&&We(e.attrs,"get",""),c(e);if((d=a.__cssModules)&&(d=d[t]))return d;if(n!==Se&&xe(n,t))return r[t]=4,n[t];if(p=l.config.globalProperties,xe(p,t))return p[t]},set({_:e},t,n){const{data:s,setupState:i,ctx:o}=e;return Is(i,t)?(i[t]=n,!0):s!==Se&&xe(s,t)?(s[t]=n,!0):xe(e.props,t)||t[0]==="$"&&t.slice(1)in e?!1:(o[t]=n,!0)},has({_:{data:e,setupState:t,accessCache:n,ctx:s,appContext:i,props:o,type:r}},a){let l;return!!(n[a]||e!==Se&&a[0]!=="$"&&xe(e,a)||Is(t,a)||xe(o,a)||xe(s,a)||xe(Cn,a)||xe(i.config.globalProperties,a)||(l=r.__cssModules)&&l[a])},defineProperty(e,t,n){return n.get!=null?e._.accessCache[t]=0:xe(n,"value")&&this.set(e,t,n.value,null),Reflect.defineProperty(e,t,n)}};function ji(e){return re(e)?e.reduce((t,n)=>(t[n]=null,t),{}):e}let Js=!0;function Ya(e){const t=nr(e),n=e.proxy,s=e.ctx;Js=!1,t.beforeCreate&&qi(t.beforeCreate,e,"bc");const{data:i,computed:o,methods:r,watch:a,provide:l,inject:c,created:d,beforeMount:p,mounted:x,beforeUpdate:b,updated:E,activated:v,deactivated:T,beforeDestroy:I,beforeUnmount:$,destroyed:A,unmounted:V,render:U,renderTracked:F,renderTriggered:O,errorCaptured:S,serverPrefetch:te,expose:ce,inheritAttrs:be,components:Me,directives:pe,filters:ye}=t;if(c&&Ja(c,s,null),r)for(const _e in r){const de=r[_e];me(de)&&(s[_e]=de.bind(n))}if(i){const _e=i.call(n,n);Re(_e)&&(e.data=cn(_e))}if(Js=!0,o)for(const _e in o){const de=o[_e],le=me(de)?de.bind(n,n):me(de.get)?de.get.bind(n,n):Mt,j=!me(de)&&me(de.set)?de.set.bind(n):Mt,q=z({get:le,set:j});Object.defineProperty(s,_e,{enumerable:!0,configurable:!0,get:()=>q.value,set:oe=>q.value=oe})}if(a)for(const _e in a)tr(a[_e],s,n,_e);if(l){const _e=me(l)?l.call(n):l;Reflect.ownKeys(_e).forEach(de=>{Sa(de,_e[de])})}d&&qi(d,e,"c");function ke(_e,de){re(de)?de.forEach(le=>_e(le.bind(n))):de&&_e(de.bind(n))}if(ke(Da,p),ke(_t,x),ke(La,b),ke(Ka,E),ke(Pa,v),ke(Fa,T),ke(Wa,S),ke(Xa,F),ke(qa,O),ke(rt,$),ke(Ha,V),ke(ja,te),re(ce))if(ce.length){const _e=e.exposed||(e.exposed={});ce.forEach(de=>{Object.defineProperty(_e,de,{get:()=>n[de],set:le=>n[de]=le,enumerable:!0})})}else e.exposed||(e.exposed={});U&&e.render===Mt&&(e.render=U),be!=null&&(e.inheritAttrs=be),Me&&(e.components=Me),pe&&(e.directives=pe),te&&zo(e)}function Ja(e,t,n=Mt){re(e)&&(e=Zs(e));for(const s in e){const i=e[s];let o;Re(i)?"default"in i?o=Gn(i.from||s,i.default,!0):o=Gn(i.from||s):o=Gn(i),Be(o)?Object.defineProperty(t,s,{enumerable:!0,configurable:!0,get:()=>o.value,set:r=>o.value=r}):t[s]=o}}function qi(e,t,n){mt(re(e)?e.map(s=>s.bind(t.proxy)):e.bind(t.proxy),t,n)}function tr(e,t,n,s){let i=s.includes(".")?Yo(n,s):()=>n[s];if(Oe(e)){const o=t[e];me(o)&&Ie(i,o)}else if(me(e))Ie(i,e.bind(n));else if(Re(e))if(re(e))e.forEach(o=>tr(o,t,n,s));else{const o=me(e.handler)?e.handler.bind(n):t[e.handler];me(o)&&Ie(i,o,e)}}function nr(e){const t=e.type,{mixins:n,extends:s}=t,{mixins:i,optionsCache:o,config:{optionMergeStrategies:r}}=e.appContext,a=o.get(t);let l;return a?l=a:!i.length&&!n&&!s?l=t:(l={},i.length&&i.forEach(c=>ss(l,c,r,!0)),ss(l,t,r)),Re(t)&&o.set(t,l),l}function ss(e,t,n,s=!1){const{mixins:i,extends:o}=t;o&&ss(e,o,n,!0),i&&i.forEach(r=>ss(e,r,n,!0));for(const r in t)if(!(s&&r==="expose")){const a=Za[r]||n&&n[r];e[r]=a?a(e[r],t[r]):t[r]}return e}const Za={data:Xi,props:Wi,emits:Wi,methods:bn,computed:bn,beforeCreate:Je,created:Je,beforeMount:Je,mounted:Je,beforeUpdate:Je,updated:Je,beforeDestroy:Je,beforeUnmount:Je,destroyed:Je,unmounted:Je,activated:Je,deactivated:Je,errorCaptured:Je,serverPrefetch:Je,components:bn,directives:bn,watch:Qa,provide:Xi,inject:za};function Xi(e,t){return t?e?function(){return De(me(e)?e.call(this,this):e,me(t)?t.call(this,this):t)}:t:e}function za(e,t){return bn(Zs(e),Zs(t))}function Zs(e){if(re(e)){const t={};for(let n=0;n<e.length;n++)t[e[n]]=e[n];return t}return e}function Je(e,t){return e?[...new Set([].concat(e,t))]:t}function bn(e,t){return e?De(Object.create(null),e,t):t}function Wi(e,t){return e?re(e)&&re(t)?[...new Set([...e,...t])]:De(Object.create(null),ji(e),ji(t??{})):t}function Qa(e,t){if(!e)return t;if(!t)return e;const n=De(Object.create(null),e);for(const s in t)n[s]=Je(e[s],t[s]);return n}function sr(){return{app:null,config:{isNativeTag:po,performance:!1,globalProperties:{},optionMergeStrategies:{},errorHandler:void 0,warnHandler:void 0,compilerOptions:{}},mixins:[],components:{},directives:{},provides:Object.create(null),optionsCache:new WeakMap,propsCache:new WeakMap,emitsCache:new WeakMap}}let el=0;function tl(e,t){return function(s,i=null){me(s)||(s=De({},s)),i!=null&&!Re(i)&&(i=null);const o=sr(),r=new WeakSet,a=[];let l=!1;const c=o.app={_uid:el++,_component:s,_props:i,_container:null,_context:o,_instance:null,version:Il,get config(){return o.config},set config(d){},use(d,...p){return r.has(d)||(d&&me(d.install)?(r.add(d),d.install(c,...p)):me(d)&&(r.add(d),d(c,...p))),c},mixin(d){return o.mixins.includes(d)||o.mixins.push(d),c},component(d,p){return p?(o.components[d]=p,c):o.components[d]},directive(d,p){return p?(o.directives[d]=p,c):o.directives[d]},mount(d,p,x){if(!l){const b=c._ceVNode||Ee(s,i);return b.appContext=o,x===!0?x="svg":x===!1&&(x=void 0),e(b,d,x),l=!0,c._container=d,d.__vue_app__=c,ws(b.component)}},onUnmount(d){a.push(d)},unmount(){l&&(mt(a,c._instance,16),e(null,c._container),delete c._container.__vue_app__)},provide(d,p){return o.provides[d]=p,c},runWithContext(d){const p=un;un=c;try{return d()}finally{un=p}}};return c}}let un=null;const nl=(e,t)=>t==="modelValue"||t==="model-value"?e.modelModifiers:e[`${t}Modifiers`]||e[`${ct(t)}Modifiers`]||e[`${qt(t)}Modifiers`];function sl(e,t,...n){if(e.isUnmounted)return;const s=e.vnode.props||Se;let i=n;const o=t.startsWith("update:"),r=o&&nl(s,t.slice(7));r&&(r.trim&&(i=n.map(d=>Oe(d)?d.trim():d)),r.number&&(i=i.map(Fn)));let a,l=s[a=Rs(t)]||s[a=Rs(ct(t))];!l&&o&&(l=s[a=Rs(qt(t))]),l&&mt(l,e,6,i);const c=s[a+"Once"];if(c){if(!e.emitted)e.emitted={};else if(e.emitted[a])return;e.emitted[a]=!0,mt(c,e,6,i)}}const il=new WeakMap;function ir(e,t,n=!1){const s=n?il:t.emitsCache,i=s.get(e);if(i!==void 0)return i;const o=e.emits;let r={},a=!1;if(!me(e)){const l=c=>{const d=ir(c,t,!0);d&&(a=!0,De(r,d))};!n&&t.mixins.length&&t.mixins.forEach(l),e.extends&&l(e.extends),e.mixins&&e.mixins.forEach(l)}return!o&&!a?(Re(e)&&s.set(e,null),null):(re(o)?o.forEach(l=>r[l]=null):De(r,o),Re(e)&&s.set(e,r),r)}function ks(e,t){return!e||!_s(t)?!1:(t=t.slice(2),t=t==="Once"?t:t.replace(/Once$/,""),xe(e,t[0].toLowerCase()+t.slice(1))||xe(e,qt(t))||xe(e,t))}function Ui(e){const{type:t,vnode:n,proxy:s,withProxy:i,propsOptions:[o],slots:r,attrs:a,emit:l,render:c,renderCache:d,props:p,data:x,setupState:b,ctx:E,inheritAttrs:v}=e,T=ts(e);let I,$;try{if(n.shapeFlag&4){const V=i||s,U=V;I=bt(c.call(U,V,d,p,b,x,E)),$=a}else{const V=t;I=bt(V.length>1?V(p,{attrs:a,slots:r,emit:l}):V(p,null)),$=t.props?a:ol(a)}}catch(V){Ot.length=0,bs(V,e,1),I=Ee(at)}let A=I;if($&&v!==!1){const V=Object.keys($),{shapeFlag:U}=A;V.length&&U&7&&(o&&V.some(hs)&&($=rl($,o)),A=mn(A,$,!1,!0))}if(n.dirs&&(A=mn(A,null,!1,!0),A.dirs=A.dirs?A.dirs.concat(n.dirs):n.dirs),n.transition){const V=ys(A.type)&&Zo(A)||A;$n(V,n.transition)}return I=A,ts(T),I}function or(e,t=!0){let n;for(let s=0;s<e.length;s++){const i=e[s];if(fn(i)){if(i.type!==at||i.children==="v-if"){if(n)return;n=i}}else return}return n}const ol=e=>{let t;for(const n in e)(n==="class"||n==="style"||_s(n))&&((t||(t={}))[n]=e[n]);return t},rl=(e,t)=>{const n={};for(const s in e)(!hs(s)||!(s.slice(9)in t))&&(n[s]=e[s]);return n};function al(e,t,n){const{props:s,children:i,component:o}=e,{props:r,children:a,patchFlag:l}=t,c=o.emitsOptions;if(t.dirs||t.transition)return!0;if(n&&l>=0){if(l&1024)return!0;if(l&16)return s?Gi(s,r,c):!!r;if(l&8){const d=t.dynamicProps;for(let p=0;p<d.length;p++){const x=d[p];if(rr(r,s,x)&&!ks(c,x))return!0}}}else return(i||a)&&(!a||!a.$stable)?!0:s===r?!1:s?r?Gi(s,r,c):!0:!!r;return!1}function Gi(e,t,n){const s=Object.keys(t);if(s.length!==Object.keys(e).length)return!0;for(let i=0;i<s.length;i++){const o=s[i];if(!xe(e,o)||rr(t,e,o)&&!ks(n,o))return!0}return!1}function rr(e,t,n){const s=e[n],i=t[n];return n==="style"&&Re(s)&&Re(i)?!Ht(s,i):s!==i}function ll({vnode:e,parent:t,suspense:n},s){for(;t;){const i=t.subTree;if(i.suspense&&i.suspense.activeBranch===e&&(i.suspense.vnode.el=i.el=s,e=i),i===e)(e=t.vnode).el=s,t=t.parent;else break}n&&n.activeBranch===e&&(n.vnode.el=s)}const ar={},lr=()=>Object.create(ar),ur=e=>Object.getPrototypeOf(e)===ar;function ul(e,t,n,s=!1){const i={},o=lr();e.propsDefaults=Object.create(null),cr(e,t,i,o);for(const r in e.propsOptions[0])r in i||(i[r]=void 0);n?e.props=s?i:pa(i):e.type.props?e.props=i:e.props=o,e.attrs=o}function cl(e,t,n,s){const{props:i,attrs:o,vnode:{patchFlag:r}}=e,a=$e(i),[l]=e.propsOptions;let c=!1;if((s||r>0)&&!(r&16)){if(r&8){const d=e.vnode.dynamicProps;for(let p=0;p<d.length;p++){let x=d[p];if(ks(e.emitsOptions,x))continue;const b=t[x];if(l)if(xe(o,x))b!==o[x]&&(o[x]=b,c=!0);else{const E=ct(x);i[E]=zs(l,a,E,b,e,!1)}else b!==o[x]&&(o[x]=b,c=!0)}}}else{cr(e,t,i,o)&&(c=!0);let d;for(const p in a)(!t||!xe(t,p)&&((d=qt(p))===p||!xe(t,d)))&&(l?n&&(n[p]!==void 0||n[d]!==void 0)&&(i[p]=zs(l,a,p,void 0,e,!0)):delete i[p]);if(o!==a)for(const p in o)(!t||!xe(t,p))&&(delete o[p],c=!0)}c&&Et(e.attrs,"set","")}function cr(e,t,n,s){const[i,o]=e.propsOptions;let r=!1,a;if(t)for(let l in t){if(xn(l))continue;const c=t[l];let d;i&&xe(i,d=ct(l))?!o||!o.includes(d)?n[d]=c:(a||(a={}))[d]=c:ks(e.emitsOptions,l)||(!(l in s)||c!==s[l])&&(s[l]=c,r=!0)}if(o){const l=$e(n),c=a||Se;for(let d=0;d<o.length;d++){const p=o[d];n[p]=zs(i,l,p,c[p],e,!xe(c,p))}}return r}function zs(e,t,n,s,i,o){const r=e[n];if(r!=null){const a=xe(r,"default");if(a&&s===void 0){const l=r.default;if(r.type!==Function&&!r.skipFactory&&me(l)){const{propsDefaults:c}=i;if(n in c)s=c[n];else{const d=Dn(i);s=c[n]=l.call(null,t),d()}}else s=l;i.ce&&i.ce._setProp(n,s)}r[0]&&(o&&!a?s=!1:r[1]&&(s===""||s===qt(n))&&(s=!0))}return s}const dl=new WeakMap;function dr(e,t,n=!1){const s=n?dl:t.propsCache,i=s.get(e);if(i)return i;const o=e.props,r={},a=[];let l=!1;if(!me(e)){const d=p=>{l=!0;const[x,b]=dr(p,t,!0);De(r,x),b&&a.push(...b)};!n&&t.mixins.length&&t.mixins.forEach(d),e.extends&&d(e.extends),e.mixins&&e.mixins.forEach(d)}if(!o&&!l)return Re(e)&&s.set(e,Jt),Jt;if(re(o))for(let d=0;d<o.length;d++){const p=ct(o[d]);Yi(p)&&(r[p]=Se)}else if(o)for(const d in o){const p=ct(d);if(Yi(p)){const x=o[d],b=r[p]=re(x)||me(x)?{type:x}:De({},x),E=b.type;let v=!1,T=!0;if(re(E))for(let I=0;I<E.length;++I){const $=E[I],A=me($)&&$.name;if(A==="Boolean"){v=!0;break}else A==="String"&&(T=!1)}else v=me(E)&&E.name==="Boolean";b[0]=v,b[1]=T,(v||xe(b,"default"))&&a.push(p)}}const c=[r,a];return Re(e)&&s.set(e,c),c}function Yi(e){return e[0]!=="$"&&!xn(e)}const ki=e=>e==="_"||e==="_ctx"||e==="$stable",xi=e=>re(e)?e.map(bt):[bt(e)],fl=(e,t,n)=>{if(t._n)return t;const s=dn((...i)=>xi(t(...i)),n);return s._c=!1,s},fr=(e,t,n)=>{const s=e._ctx;for(const i in e){if(ki(i))continue;const o=e[i];if(me(o))t[i]=fl(i,o,s);else if(o!=null){const r=xi(o);t[i]=()=>r}}},mr=(e,t)=>{const n=xi(t);e.slots.default=()=>n},_r=(e,t,n)=>{for(const s in t)(n||!ki(s))&&(e[s]=t[s])},ml=(e,t,n)=>{const s=e.slots=lr();if(e.vnode.shapeFlag&32){const i=t._;i?(_r(s,t,n),n&&ko(s,"_",i,!0)):fr(t,s)}else t&&mr(e,t)},_l=(e,t,n)=>{const{vnode:s,slots:i}=e;let o=!0,r=Se;if(s.shapeFlag&32){const a=t._;a?n&&a===1?o=!1:_r(i,t,n):(o=!t.$stable,fr(t,i)),r=t}else t&&(mr(e,t),r={default:1});if(o)for(const a in i)!ki(a)&&r[a]==null&&delete i[a]},Xe=yl;function hl(e){return pl(e)}function pl(e,t){const n=vs();n.__VUE__=!0;const{insert:s,remove:i,patchProp:o,createElement:r,createText:a,createComment:l,setText:c,setElementText:d,parentNode:p,nextSibling:x,setScopeId:b=Mt,insertStaticContent:E}=e,v=(f,h,y,R=null,w=null,B=null,Y=void 0,Z=null,W=!!h.dynamicChildren)=>{if(f===h)return;f&&!pn(f,h)&&(R=G(f),oe(f,w,B,!0),f=null),h.patchFlag===-2&&(W=!1,h.dynamicChildren=null),h.dynamicChildren&&f&&f.dynamicChildren&&f.dynamicChildren.hasOnce&&(h.dynamicChildren===Jt&&(h.dynamicChildren=[]),h.dynamicChildren.hasOnce=!0);const{type:g,ref:M,shapeFlag:C}=h;switch(g){case xs:T(f,h,y,R);break;case at:I(f,h,y,R);break;case Yn:f==null&&$(h,y,R,Y);break;case ne:Me(f,h,y,R,w,B,Y,Z,W);break;default:C&1?U(f,h,y,R,w,B,Y,Z,W):C&6?pe(f,h,y,R,w,B,Y,Z,W):(C&64||C&128)&&g.process(f,h,y,R,w,B,Y,Z,W,se)}M!=null&&w?Rn(M,f&&f.ref,B,h||f,!h):M==null&&f&&f.ref!=null&&Rn(f.ref,null,B,f,!0)},T=(f,h,y,R)=>{if(f==null)s(h.el=a(h.children),y,R);else{const w=h.el=f.el;h.children!==f.children&&c(w,h.children)}},I=(f,h,y,R)=>{f==null?s(h.el=l(h.children||""),y,R):h.el=f.el},$=(f,h,y,R)=>{[f.el,f.anchor]=E(f.children,h,y,R,f.el,f.anchor)},A=({el:f,anchor:h},y,R)=>{let w;for(;f&&f!==h;)w=x(f),s(f,y,R),f=w;s(h,y,R)},V=({el:f,anchor:h})=>{let y;for(;f&&f!==h;)y=x(f),i(f),f=y;i(h)},U=(f,h,y,R,w,B,Y,Z,W)=>{if(h.type==="svg"?Y="svg":h.type==="math"&&(Y="mathml"),f==null)F(h,y,R,w,B,Y,Z,W);else{const g=f.el&&f.el._isVueCE?f.el:null;try{g&&g._beginPatch(),te(f,h,w,B,Y,Z,W)}finally{g&&g._endPatch()}}},F=(f,h,y,R,w,B,Y,Z)=>{let W,g;const{props:M,shapeFlag:C,transition:Q,dirs:ie}=f;if(W=f.el=r(f.type,B,M&&M.is,M),C&8?d(W,f.children):C&16&&S(f.children,W,null,R,w,Os(f,B),Y,Z),ie&&Xt(f,null,R,"created"),O(W,f,f.scopeId,Y,R),M){for(const P in M)P!=="value"&&!xn(P)&&o(W,P,null,M[P],B,R);"value"in M&&o(W,"value",null,M.value,B),(g=M.onVnodeBeforeMount)&&ht(g,R,f)}ie&&Xt(f,null,R,"beforeMount");const he=vl(w,Q);he?Q.beforeEnter(W):Q&&!Q.persisted&&(W[bl]=!0),s(W,h,y),((g=M&&M.onVnodeMounted)||he||ie)&&Xe(()=>{g&&ht(g,R,f),he&&Q.enter(W),ie&&Xt(f,null,R,"mounted")},w)},O=(f,h,y,R,w)=>{if(y&&b(f,y),R)for(let B=0;B<R.length;B++)b(f,R[B]);if(w){let B=w.subTree;if(h===B||pr(B.type)&&(B.ssContent===h||B.ssFallback===h)){const Y=w.vnode;O(f,Y,Y.scopeId,Y.slotScopeIds,w.parent)}}},S=(f,h,y,R,w,B,Y,Z,W=0)=>{for(let g=W;g<f.length;g++){const M=f[g]=Z?Nt(f[g]):bt(f[g]);v(null,M,h,y,R,w,B,Y,Z)}},te=(f,h,y,R,w,B,Y)=>{const Z=h.el=f.el;let{patchFlag:W,dynamicChildren:g,dirs:M}=h;W|=f.patchFlag&16;const C=f.props||Se,Q=h.props||Se;let ie;if(y&&Wt(y,!1),(ie=Q.onVnodeBeforeUpdate)&&ht(ie,y,h,f),M&&Xt(h,f,y,"beforeUpdate"),y&&Wt(y,!0),g&&(!f.dynamicChildren||f.dynamicChildren.length!==g.length)&&(W=0,Y=!1,g=null),(C.innerHTML&&Q.innerHTML==null||C.textContent&&Q.textContent==null)&&d(Z,""),g?ce(f.dynamicChildren,g,Z,y,R,Os(h,w),B):Y||de(f,h,Z,null,y,R,Os(h,w),B,!1),W>0){if(W&16)be(Z,C,Q,y,w);else if(W&2&&C.class!==Q.class&&o(Z,"class",null,Q.class,w),W&4&&o(Z,"style",C.style,Q.style,w),W&8){const he=h.dynamicProps;for(let P=0;P<he.length;P++){const k=he[P],D=C[k],ae=Q[k];(ae!==D||k==="value")&&o(Z,k,D,ae,w,y)}}W&1&&f.children!==h.children&&d(Z,h.children)}else!Y&&g==null&&be(Z,C,Q,y,w);((ie=Q.onVnodeUpdated)||M)&&Xe(()=>{ie&&ht(ie,y,h,f),M&&Xt(h,f,y,"updated")},R)},ce=(f,h,y,R,w,B,Y)=>{for(let Z=0;Z<h.length;Z++){const W=f[Z],g=h[Z],M=W.el||Sn(W),C=M&&(W.type===ne||!pn(W,g)||W.shapeFlag&198)?p(M):y;v(W,g,C,null,R,w,B,Y,!0)}},be=(f,h,y,R,w)=>{if(h!==y){if(h!==Se)for(const B in h)!xn(B)&&!(B in y)&&o(f,B,h[B],null,w,R);for(const B in y){if(xn(B))continue;const Y=y[B],Z=h[B];Y!==Z&&B!=="value"&&o(f,B,Z,Y,w,R)}"value"in y&&o(f,"value",h.value,y.value,w)}},Me=(f,h,y,R,w,B,Y,Z,W)=>{const g=h.el=f?f.el:a(""),M=h.anchor=f?f.anchor:a("");let{patchFlag:C,dynamicChildren:Q,slotScopeIds:ie}=h;ie&&(Z=Z?Z.concat(ie):ie),f==null?(s(g,y,R),s(M,y,R),S(h.children||[],y,M,w,B,Y,Z,W)):C>0&&C&64&&Q&&f.dynamicChildren&&f.dynamicChildren.length===Q.length?(ce(f.dynamicChildren,Q,y,w,B,Y,Z),(h.key!=null||w&&h===w.subTree)&&wi(f,h,!0)):de(f,h,y,M,w,B,Y,Z,W)},pe=(f,h,y,R,w,B,Y,Z,W)=>{h.slotScopeIds=Z,f==null?h.shapeFlag&512?w.ctx.activate(h,y,R,Y,W):ye(h,y,R,w,B,Y,W):Pe(f,h,W)},ye=(f,h,y,R,w,B,Y)=>{const Z=f.component=Cl(f,R,w);if(bi(f)&&(Z.ctx.renderer=se),Al(Z,!1,Y),Z.asyncDep){if(w&&w.registerDep(Z,ke,Y,B),!f.el){const W=Z.subTree=Ee(at);I(null,W,h,y),f.placeholder=W.el}}else ke(Z,f,h,y,w,B,Y)},Pe=(f,h,y)=>{const R=h.component=f.component;if(al(f,h,y))if(R.asyncDep&&!R.asyncResolved){h.el=f.el,h.placeholder=f.placeholder,_e(R,h,y);return}else R.next=h,R.update();else h.el=f.el,h.placeholder=f.placeholder,R.vnode=h},ke=(f,h,y,R,w,B,Y)=>{const Z=()=>{if(f.isMounted){let{next:C,bu:Q,u:ie,parent:he,vnode:P}=f;{const He=hr(f);if(He){C&&(C.el=P.el,_e(f,C,Y)),He.asyncDep.then(()=>{const qe=()=>{f.job.flags&8||(w&&w.pendingBranch?Xe(qe,w):g())};qe.flags=48,Xe(qe,w)});return}}let k=C,D;Wt(f,!1),C?(C.el=P.el,_e(f,C,Y)):C=P,Q&&Un(Q),(D=C.props&&C.props.onVnodeBeforeUpdate)&&ht(D,he,C,P),Wt(f,!0);const ae=Ui(f),Ve=f.subTree;f.subTree=ae,v(Ve,ae,p(Ve.el||Sn(Ve)),G(Ve),f,w,B),C.el=ae.el,k===null&&ll(f,ae.el),ie&&Xe(ie,w),(D=C.props&&C.props.onVnodeUpdated)&&Xe(()=>ht(D,he,C,P),w)}else{let C;const{el:Q,props:ie}=h,{bm:he,m:P,parent:k,root:D,type:ae}=f,Ve=ln(h);Wt(f,!1),he&&Un(he),!Ve&&(C=ie&&ie.onVnodeBeforeMount)&&ht(C,k,h),Wt(f,!0);{D.ce&&D.ce._hasShadowRoot()&&D.ce._injectChildStyle(ae,f.parent?f.parent.type:void 0);const He=f.subTree=Ui(f);v(null,He,y,R,f,w,B),h.el=He.el}if(P&&Xe(P,w),!Ve&&(C=ie&&ie.onVnodeMounted)){const He=h;Xe(()=>ht(C,k,He),w)}(h.shapeFlag&256||k&&ln(k.vnode)&&k.vnode.shapeFlag&256)&&f.a&&Xe(f.a,w),f.isMounted=!0,h=y=R=null}};f.scope.on();const W=f.effect=new $o(Z);f.scope.off();const g=f.update=W.run.bind(W),M=f.job=W.runIfDirty.bind(W);M.i=f,M.id=f.uid,W.scheduler=()=>gi(M),Wt(f,!0),g()},_e=(f,h,y)=>{h.component=f;const R=f.vnode.props;f.vnode=h,f.next=null,cl(f,h.props,R,y),_l(f,h.children,y),Rt(),qo(f),Ct()},de=(f,h,y,R,w,B,Y,Z,W=!1)=>{const g=f&&f.children,M=f?f.shapeFlag:0,C=h.children,{patchFlag:Q,shapeFlag:ie}=h;if(Q>0){if(Q&128){j(g,C,y,R,w,B,Y,Z,W);return}else if(Q&256){le(g,C,y,R,w,B,Y,Z,W);return}}ie&8?(M&16&&X(g,w,B),C!==g&&d(y,C)):M&16?ie&16?j(g,C,y,R,w,B,Y,Z,W):X(g,w,B,!0):(M&8&&d(y,""),ie&16&&S(C,y,R,w,B,Y,Z,W))},le=(f,h,y,R,w,B,Y,Z,W)=>{f=f||Jt,h=h||Jt;const g=f.length,M=h.length,C=Math.min(g,M);let Q;for(Q=0;Q<C;Q++){const ie=h[Q]=W?Nt(h[Q]):bt(h[Q]);v(f[Q],ie,y,null,w,B,Y,Z,W)}g>M?X(f,w,B,!0,!1,C):S(h,y,R,w,B,Y,Z,W,C)},j=(f,h,y,R,w,B,Y,Z,W)=>{let g=0;const M=h.length;let C=f.length-1,Q=M-1;for(;g<=C&&g<=Q;){const ie=f[g],he=h[g]=W?Nt(h[g]):bt(h[g]);if(pn(ie,he))v(ie,he,y,null,w,B,Y,Z,W);else break;g++}for(;g<=C&&g<=Q;){const ie=f[C],he=h[Q]=W?Nt(h[Q]):bt(h[Q]);if(pn(ie,he))v(ie,he,y,null,w,B,Y,Z,W);else break;C--,Q--}if(g>C){if(g<=Q){const ie=Q+1,he=ie<M?h[ie].el:R;for(;g<=Q;)v(null,h[g]=W?Nt(h[g]):bt(h[g]),y,he,w,B,Y,Z,W),g++}}else if(g>Q)for(;g<=C;)oe(f[g],w,B,!0),g++;else{const ie=g,he=g,P=new Map;for(g=he;g<=Q;g++){const Ye=h[g]=W?Nt(h[g]):bt(h[g]);Ye.key!=null&&P.set(Ye.key,g)}let k,D=0;const ae=Q-he+1;let Ve=!1,He=0;const qe=new Array(ae);for(g=0;g<ae;g++)qe[g]=0;for(g=ie;g<=C;g++){const Ye=f[g];if(D>=ae){oe(Ye,w,B,!0);continue}let nt;if(Ye.key!=null)nt=P.get(Ye.key);else for(k=he;k<=Q;k++)if(qe[k-he]===0&&pn(Ye,h[k])){nt=k;break}nt===void 0?oe(Ye,w,B,!0):(qe[nt-he]=g+1,nt>=He?He=nt:Ve=!0,v(Ye,h[nt],y,null,w,B,Y,Z,W),D++)}const Ln=Ve?gl(qe):Jt;for(k=Ln.length-1,g=ae-1;g>=0;g--){const Ye=he+g,nt=h[Ye],Si=h[Ye+1],Ai=Ye+1<M?Si.el||Sn(Si):R;qe[g]===0?v(null,nt,y,Ai,w,B,Y,Z,W):Ve&&(k<0||g!==Ln[k]?q(nt,y,Ai,2):k--)}}},q=(f,h,y,R,w=null)=>{const{el:B,type:Y,transition:Z,children:W,shapeFlag:g}=f;if(g&6){q(f.component.subTree,h,y,R);return}if(g&128){f.suspense.move(h,y,R);return}if(g&64){Y.move(f,h,y,se);return}if(Y===ne){s(B,h,y);for(let C=0;C<W.length;C++)q(W[C],h,y,R);s(f.anchor,h,y);return}if(Y===Yn){A(f,h,y);return}if(R!==2&&g&1&&Z)if(R===0)Z.persisted&&!B[Es]?s(B,h,y):(Z.beforeEnter(B),s(B,h,y),Xe(()=>Z.enter(B),w));else{const{leave:C,delayLeave:Q,afterLeave:ie}=Z,he=()=>{f.ctx.isUnmounted?i(B):s(B,h,y)},P=()=>{const k=B._isLeaving||!!B[Es];B._isLeaving&&B[Es](!0),Z.persisted&&!k?he():C(B,()=>{he(),ie&&ie()})};Q?Q(B,he,P):P()}else s(B,h,y)},oe=(f,h,y,R=!1,w=!1)=>{const{type:B,props:Y,ref:Z,children:W,dynamicChildren:g,shapeFlag:M,patchFlag:C,dirs:Q,cacheIndex:ie,memo:he}=f;if((C===-2||g&&g.hasOnce)&&(w=!1),Z!=null&&(Rt(),Rn(Z,null,y,f,!0),Ct()),ie!=null&&(!f.ctx||f.ctx===h)&&(h.renderCache[ie]=void 0),M&256&&h.ctx.deactivate(f))return;const P=M&1&&Q,k=!ln(f);let D;if(k&&(D=Y&&Y.onVnodeBeforeUnmount)&&ht(D,h,f),M&6)K(f.component,y,R);else{if(M&128){f.suspense.unmount(y,R);return}P&&Xt(f,null,h,"beforeUnmount"),M&64?f.type.remove(f,h,y,se,R):g&&!g.hasOnce&&(B!==ne||C>0&&C&64)?X(g,h,y,!1,!0):(B===ne&&C&384||!w&&M&16)&&X(W,h,y),R&&fe(f)}const ae=he!=null&&ie==null;(k&&(D=Y&&Y.onVnodeUnmounted)||P||ae)&&Xe(()=>{D&&ht(D,h,f),P&&Xt(f,null,h,"unmounted"),ae&&(f.el=null)},y)},fe=f=>{const{type:h,el:y,anchor:R,transition:w}=f,B=h===ne;if(B&&!w){ge(y,R);return}if(h===Yn){V(f),w&&!w.persisted&&w.afterLeave&&w.afterLeave();return}const Y=B?Gs(f):f,Z=()=>{B?p(y)&&ge(y,R):i(y),w&&!w.persisted&&w.afterLeave&&w.afterLeave()};if(Y&&Y.shapeFlag&1&&w&&!w.persisted){const{leave:W,delayLeave:g}=w,M=Y.el,C=()=>W(M,Z);g?g(M,Z,C):C()}else Z()},ge=(f,h)=>{let y;for(;f!==h;)y=x(f),i(f),f=y;i(h)},K=(f,h,y)=>{const{bum:R,scope:w,job:B,subTree:Y,um:Z,m:W,a:g}=f;Ji(W),Ji(g),R&&Un(R),w.stop(),B?(B.flags|=8,oe(Y,f,h,y)):Y&&(Y.transition=f.vnode.transition,oe(Y,f,h,y)),Z&&Xe(Z,h);const M=()=>{f.isUnmounted=!0};M.flags=16,Xe(M,h)},X=(f,h,y,R=!1,w=!1,B=0)=>{for(let Y=B;Y<f.length;Y++)oe(f[Y],h,y,R,w)},G=f=>{if(f.shapeFlag&6)return G(f.component.subTree);if(f.shapeFlag&128)return f.suspense.next();const h=x(f.anchor||f.el),y=h&&h[Jo];return y?x(y):h},ee=(f,h,y)=>{const R=f&&h._vnode?void 0:f&&f.component?f.component.uid:Rl();Ca(()=>{f==null?h._vnode&&oe(h._vnode,null,null,!0):v(h._vnode||null,f,h,null,null,null,y),h._vnode=f},R)},se={p:v,um:oe,m:q,r:fe,mt:ye,mc:S,pc:de,pbc:ce,n:G,o:e};return{render:ee,hydrate:void 0,createApp:tl(ee)}}function Os({type:e,props:t},n){return n==="svg"&&e==="foreignObject"||n==="mathml"&&e==="annotation-xml"&&t&&t.encoding&&t.encoding.includes("html")?void 0:n}function Wt({effect:e,job:t},n){n?(e.flags|=32,t.flags|=4):(e.flags&=-33,t.flags&=-5)}function vl(e,t){return(!e||e&&!e.pendingBranch)&&t&&!t.persisted}function wi(e,t,n=!1){const s=e.children,i=t.children;if(re(s)&&re(i))for(let o=0;o<s.length;o++){const r=s[o];let a=i[o];a.shapeFlag&1&&!a.dynamicChildren&&((a.patchFlag<=0||a.patchFlag===32)&&(a=i[o]=Nt(i[o]),a.el=r.el),!n&&a.patchFlag!==-2&&wi(r,a)),a.type===xs&&(a.patchFlag===-1&&(a=i[o]=Nt(a)),a.el=r.el),a.type===at&&!a.el&&(a.el=r.el)}}function gl(e){const t=e.slice(),n=[0];let s,i,o,r,a;const l=e.length;for(s=0;s<l;s++){const c=e[s];if(c!==0){if(i=n[n.length-1],e[i]<c){t[s]=i,n.push(s);continue}for(o=0,r=n.length-1;o<r;)a=o+r>>1,e[n[a]]<c?o=a+1:r=a;c<e[n[o]]&&(o>0&&(t[s]=n[o-1]),n[o]=s)}}for(o=n.length,r=n[o-1];o-- >0;)n[o]=r,r=t[r];return n}function hr(e){const t=e.subTree.component;if(t)return t.asyncDep&&!t.asyncResolved?t:hr(t)}function Ji(e){if(e)for(let t=0;t<e.length;t++)e[t].flags|=8}function Sn(e){if(e.placeholder)return e.placeholder;const t=e.component;if(t)return Sn(t.subTree);const n=e.suspense;return n&&n.activeBranch?Sn(n.activeBranch):null}const pr=e=>e.__isSuspense,bl=Symbol("_deferredEnter");function yl(e,t){t&&t.pendingBranch?re(e)?t.effects.push(...e):t.effects.push(e):Ra(e)}const ne=Symbol.for("v-fgt"),xs=Symbol.for("v-txt"),at=Symbol.for("v-cmt"),Yn=Symbol.for("v-stc"),Ot=[];let tt=null;function m(e=!1){Ot.push(tt=e?null:[])}function Mi(){Ot.pop(),tt=Ot[Ot.length-1]||null}let En=1;function is(e,t=!1){En+=e,e<0&&tt&&t&&(tt.hasOnce=!0)}function vr(e){return e.dynamicChildren=En>0?tt||Jt:null,Mi(),En>0&&tt&&tt.push(e),e}function _(e,t,n,s,i,o){return vr(u(e,t,n,s,i,o,!0))}function Ke(e,t,n,s,i){return vr(Ee(e,t,n,s,i,!0))}function fn(e){return e?e.__v_isVNode===!0:!1}function pn(e,t){return e.type===t.type&&e.key===t.key}const gr=({key:e})=>e??null,Jn=({ref:e,ref_key:t,ref_for:n})=>(typeof e=="number"&&(e=""+e),e!=null?Oe(e)||Be(e)||me(e)?{i:Ue,r:e,k:t,f:!!n}:e:null);function u(e,t=null,n=null,s=0,i=null,o=e===ne?0:1,r=!1,a=!1){const l={__v_isVNode:!0,__v_skip:!0,type:e,props:t,key:t&&gr(t),ref:t&&Jn(t),scopeId:Uo,slotScopeIds:null,children:n,component:null,suspense:null,ssContent:null,ssFallback:null,dirs:null,transition:null,el:null,anchor:null,target:null,targetStart:null,targetAnchor:null,staticCount:0,shapeFlag:o,patchFlag:s,dynamicProps:i,dynamicChildren:null,appContext:null,ctx:Ue};return a?(os(l,n),o&128&&e.normalize(l)):n&&(l.shapeFlag|=Oe(n)?8:16),En>0&&!r&&tt&&(l.patchFlag>0||o&6)&&l.patchFlag!==32&&tt.push(l),l}const Ee=kl;function kl(e,t=null,n=null,s=0,i=null,o=!1){if((!e||e===Ua)&&(e=at),fn(e)){const a=mn(e,t,!0);return n&&os(a,n),En>0&&!o&&tt&&(a.shapeFlag&6?tt[tt.indexOf(e)]=a:tt.push(a)),a.patchFlag=-2,a}if(El(e)&&(e=e.__vccOpts),t){t=xl(t);let{class:a,style:l}=t;a&&!Oe(a)&&(t.class=Ge(a)),Re(l)&&(vi(l)&&!re(l)&&(l=De({},l)),t.style=xt(l))}const r=Oe(e)?1:pr(e)?128:ys(e)?64:Re(e)?4:me(e)?2:0;return u(e,t,n,s,i,r,o,!0)}function xl(e){return e?vi(e)?De({},e):ur(e)?De({},e[xr]||e):e:null}function mn(e,t,n=!1,s=!1){const{props:i,ref:o,patchFlag:r,children:a,transition:l}=e,c=t?Ml(i||{},t):i,d={__v_isVNode:!0,__v_skip:!0,type:e.type,props:c,key:c&&gr(c),ref:t&&t.ref?n&&o?re(o)?o.concat(Jn(t)):[o,Jn(t)]:Jn(t):o,scopeId:e.scopeId,slotScopeIds:e.slotScopeIds,children:a,target:e.target,targetStart:e.targetStart,targetAnchor:e.targetAnchor,staticCount:e.staticCount,shapeFlag:e.shapeFlag,patchFlag:t&&e.type!==ne?r===-1?16:r|16:r,dynamicProps:e.dynamicProps,dynamicChildren:e.dynamicChildren,appContext:e.appContext,dirs:e.dirs,transition:l,component:e.component,suspense:e.suspense,ssContent:e.ssContent&&mn(e.ssContent),ssFallback:e.ssFallback&&mn(e.ssFallback),placeholder:e.placeholder,el:e.el,anchor:e.anchor,ctx:e.ctx,ce:e.ce,cacheIndex:e.cacheIndex};return l&&s&&$n(d,l.clone(d)),d}function ve(e=" ",t=0){return Ee(xs,null,e,t)}function wl(e,t){const n=Ee(Yn,null,e);return n.staticCount=t,n}function H(e="",t=!1){return t?(m(),Ke(at,null,e)):Ee(at,null,e)}function bt(e){return e==null||typeof e=="boolean"?Ee(at):re(e)?Ee(ne,null,e.slice()):fn(e)?Nt(e):Ee(xs,null,String(e))}function Nt(e){return e.el===null&&e.patchFlag!==-1||e.memo?e:mn(e)}function os(e,t){let n=0;const{shapeFlag:s}=e;if(t==null)t=null;else if(re(t))n=16;else if(typeof t=="object")if(s&65){const i=t.default;i&&(i._c&&(i._d=!1),os(e,i()),i._c&&(i._d=!0));return}else{n=32;const i=t._;!i&&!ur(t)?t._ctx=Ue:i===3&&Ue&&(Ue.slots._===1?t._=1:(t._=2,e.patchFlag|=1024))}else if(me(t)){if(s&65){os(e,{default:t});return}t={default:t,_ctx:Ue},n=32}else t=String(t),s&64?(n=16,t=[ve(t)]):n=8;e.children=t,e.shapeFlag|=n}function Ml(...e){const t={};for(let n=0;n<e.length;n++){const s=e[n];for(const i in s)if(i==="class")t.class!==s.class&&(t.class=Ge([t.class,s.class]));else if(i==="style")t.style=xt([t.style,s.style]);else if(_s(i)){const o=t[i],r=s[i];r&&o!==r&&!(re(o)&&o.includes(r))?t[i]=o?[].concat(o,r):r:r==null&&o==null&&!hs(i)&&(t[i]=r)}else i!==""&&(t[i]=s[i])}return t}function ht(e,t,n,s=null){mt(e,t,7,[n,s])}const $l=sr();let br=0;function Rl(){return br}function Cl(e,t,n){const s=e.type,i=(t?t.appContext:e.appContext)||$l,o={uid:br++,vnode:e,type:s,parent:t,appContext:i,root:null,next:null,subTree:null,effect:null,update:null,job:null,scope:new zr(!0),render:null,proxy:null,exposed:null,exposeProxy:null,withProxy:null,provides:t?t.provides:Object.create(i.provides),ids:t?t.ids:["",0,0],accessCache:null,renderCache:[],components:null,directives:null,propsOptions:dr(s,i),emitsOptions:ir(s,i),emit:null,emitted:null,propsDefaults:Se,inheritAttrs:s.inheritAttrs,ctx:Se,data:Se,props:Se,attrs:Se,slots:Se,refs:Se,setupState:Se,setupContext:null,suspense:n,suspenseId:n?n.pendingId:0,asyncDep:null,asyncResolved:!1,isMounted:!1,isUnmounted:!1,isDeactivated:!1,bc:null,c:null,bm:null,m:null,bu:null,u:null,um:null,bum:null,da:null,a:null,rtg:null,rtc:null,ec:null,sp:null};return o.ctx={_:o},o.root=t?t.root:o,o.emit=sl.bind(null,o),e.ce&&e.ce(o),o}let ze=null;const Sl=()=>ze||Ue;let rs,In;{const e=vs(),t=(n,s)=>{let i;return(i=e[n])||(i=e[n]=[]),i.push(s),o=>{i.length>1?i.forEach(r=>r(o)):i[0](o)}};rs=t("__VUE_INSTANCE_SETTERS__",n=>ze=n),In=t("__VUE_SSR_SETTERS__",n=>On=n)}const Dn=e=>{const t=ze;return rs(e),e.scope.on(),()=>{e.scope.off(),rs(t)}},Zi=()=>{ze&&ze.scope.off(),rs(null)};function yr(e){return e.vnode.shapeFlag&4}let On=!1;function Al(e,t=!1,n=!1){t&&In(t);const{props:s,children:i}=e.vnode,o=yr(e);ul(e,s,o,t),ml(e,i,n||t);const r=o?Tl(e,t):void 0;return t&&In(!1),r}function Tl(e,t){const n=e.type;e.accessCache=Object.create(null),e.proxy=new Proxy(e.ctx,Ga);const{setup:s}=n;if(s){Rt();const i=e.setupContext=s.length>1?Nl(e):null,o=Dn(e),r=Bn(s,e,0,[e.props,i]),a=vo(r);if(Ct(),o(),(a||e.sp)&&!ln(e)&&zo(e),a){if(r.then(Zi,Zi),t)return r.then(l=>{In(!0);try{zi(e,l,t)}finally{In(!1)}}).catch(l=>{bs(l,e,0,void 0,!0),e.ssrRender=(c,d)=>d("<!---->")});e.asyncDep=r}else zi(e,r)}else kr(e)}function zi(e,t,n){me(t)?e.type.__ssrInlineRender?e.ssrRender=t:e.render=t:Re(t)&&(e.setupState=Ko(t)),kr(e)}function kr(e,t,n){const s=e.type;e.render||(e.render=s.render||Mt);{const i=Dn(e);Rt();try{Ya(e)}finally{Ct(),i()}}}const xr=Symbol(),Vl={get(e,t){return We(e,"get",""),t===xr?e:e[t]}};function Nl(e){const t=n=>{e.exposed=n||{}};return{attrs:new Proxy(e.attrs,Vl),slots:e.slots,emit:e.emit,expose:t}}function ws(e){return e.exposed?e.exposeProxy||(e.exposeProxy=new Proxy(Ko(va(e.exposed)),{get(t,n){if(n in t)return t[n];if(n in Cn)return Cn[n](e)},has(t,n){return n in t||n in Cn}})):e.proxy}function El(e){return me(e)&&"__vccOpts"in e}const z=(e,t)=>ka(e,t,On);function Ne(e,t,n){try{is(-1);const s=arguments.length;return s===2?Re(t)&&!re(t)?fn(t)?Ee(e,null,[t]):Ee(e,t):Ee(e,null,t):(s>3?n=Array.prototype.slice.call(arguments,2):s===3&&fn(n)&&(n=[n]),Ee(e,t,n))}finally{is(1)}}const Il="3.5.45";let Qs;const Qi=typeof window<"u"&&window.trustedTypes;if(Qi)try{Qs=Qi.createPolicy("vue",{createHTML:e=>e})}catch{}const wr=Qs?e=>Qs.createHTML(e):e=>e,Ol="http://www.w3.org/2000/svg",Pl="http://www.w3.org/1998/Math/MathML",Vt=typeof document<"u"?document:null,eo=Vt&&Vt.createElement("template"),Fl={insert:(e,t,n)=>{t.insertBefore(e,n||null)},remove:e=>{const t=e.parentNode;t&&t.removeChild(e)},createElement:(e,t,n,s)=>{const i=t==="svg"?Vt.createElementNS(Ol,e):t==="mathml"?Vt.createElementNS(Pl,e):n?Vt.createElement(e,{is:n}):Vt.createElement(e);return e==="select"&&s&&s.multiple!=null&&i.setAttribute("multiple",s.multiple),i},createText:e=>Vt.createTextNode(e),createComment:e=>Vt.createComment(e),setText:(e,t)=>{e.nodeValue=t},setElementText:(e,t)=>{e.textContent=t},parentNode:e=>e.parentNode,nextSibling:e=>e.nextSibling,querySelector:e=>Vt.querySelector(e),setScopeId(e,t){e.setAttribute(t,"")},insertStaticContent(e,t,n,s,i,o){const r=n?n.previousSibling:t.lastChild;if(i&&(i===o||i.nextSibling))for(;t.insertBefore(i.cloneNode(!0),n),!(i===o||!(i=i.nextSibling)););else{eo.innerHTML=wr(s==="svg"?`<svg>${e}</svg>`:s==="mathml"?`<math>${e}</math>`:e);const a=eo.content;if(s==="svg"||s==="mathml"){const l=a.firstChild;for(;l.firstChild;)a.appendChild(l.firstChild);a.removeChild(l)}t.insertBefore(a,n)}return[r?r.nextSibling:t.firstChild,n?n.previousSibling:t.lastChild]}},Bl=Symbol("_vtc");function Dl(e,t,n){const s=e[Bl];s&&(t=(t?[t,...s]:[...s]).join(" ")),t==null?e.removeAttribute("class"):n?e.setAttribute("class",t):e.className=t}const as=Symbol("_vod"),Mr=Symbol("_vsh"),st={name:"show",beforeMount(e,{value:t},{transition:n}){e[as]=e.style.display==="none"?"":e.style.display,n&&t?n.beforeEnter(e):vn(e,t)},mounted(e,{value:t},{transition:n}){n&&t&&n.enter(e)},updated(e,{value:t,oldValue:n},{transition:s}){!t!=!n&&(s?t?(s.beforeEnter(e),vn(e,!0),s.enter(e)):s.leave(e,()=>{vn(e,!1)}):vn(e,t))},beforeUnmount(e,{value:t}){vn(e,t)}};function vn(e,t){e.style.display=t?e[as]:"none",e[Mr]=!t}const Ll=Symbol(""),Kl=/(?:^|;)\s*display\s*:/;function Hl(e,t,n){const s=e.style,i=Oe(n);let o=!1;if(n&&!i){if(t)if(Oe(t))for(const r of t.split(";")){const a=r.slice(0,r.indexOf(":")).trim();n[a]==null&&yn(s,a,"")}else for(const r in t)n[r]==null&&yn(s,r,"");for(const r in n){r==="display"&&(o=!0);const a=n[r];a!=null?ql(e,r,!Oe(t)&&t?t[r]:void 0,a)||yn(s,r,a):yn(s,r,"")}}else if(i){if(t!==n){const r=s[Ll];r&&(n+=";"+r),s.cssText=n,o=Kl.test(n)}}else t&&e.removeAttribute("style");as in e&&((!i||t!==n)&&(e[as]=o?s.display:""),e[Mr]&&(s.display="none"))}const Xn=/\s*!important$/;function yn(e,t,n){if(re(n))n.forEach(s=>yn(e,t,s));else if(n==null&&(n=""),t.startsWith("--"))Xn.test(n)?e.setProperty(t,n.replace(Xn,""),"important"):e.setProperty(t,n);else{const s=jl(e,t);Xn.test(n)?e.setProperty(qt(s),n.replace(Xn,""),"important"):e[s]=n}}const to=["Webkit","Moz","ms"],Ps={};function jl(e,t){const n=Ps[t];if(n)return n;let s=ct(t);if(s!=="filter"&&s in e)return Ps[t]=s;s=yo(s);for(let i=0;i<to.length;i++){const o=to[i]+s;if(o in e)return Ps[t]=o}return t}function ql(e,t,n,s){return e.tagName==="TEXTAREA"&&(t==="width"||t==="height")&&Oe(s)&&n===s}const no="http://www.w3.org/1999/xlink";function so(e,t,n,s,i,o=Gr(t)){s&&t.startsWith("xlink:")?n==null?e.removeAttributeNS(no,t.slice(6,t.length)):e.setAttributeNS(no,t,n):n==null||o&&!xo(n)?e.removeAttribute(t):e.setAttribute(t,o?"":ft(n)?String(n):n)}function io(e,t,n,s,i){if(t==="innerHTML"||t==="textContent"){n!=null&&(e[t]=t==="innerHTML"?wr(n):n);return}const o=e.tagName;if(t==="value"&&o!=="PROGRESS"&&!o.includes("-")){const a=o==="OPTION"?e.getAttribute("value")||"":e.value,l=n==null?e.type==="checkbox"?"on":"":String(n);(a!==l||!("_value"in e))&&(e.value=l),n==null&&e.removeAttribute(t),e._value=n;return}let r=!1;if(n===""||n==null){const a=typeof e[t];a==="boolean"?n=xo(n):n==null&&a==="string"?(n="",r=!0):a==="number"&&(n=0,r=!0)}try{e[t]=n}catch{}r&&e.removeAttribute(i||t)}function Yt(e,t,n,s){e.addEventListener(t,n,s)}function Xl(e,t,n,s){e.removeEventListener(t,n,s)}const oo=Symbol("_vei");function Wl(e,t,n,s,i=null){const o=e[oo]||(e[oo]={}),r=o[t];if(s&&r)r.value=s;else{const[a,l]=Yl(t);if(s){const c=o[t]=zl(s,i);Yt(e,a,c,l)}else r&&(Xl(e,a,r,l),o[t]=void 0)}}const Ul=/(Once|Passive|Capture)$/,Gl=/^on:?(?:Once|Passive|Capture)$/;function Yl(e){let t,n;for(;(n=e.match(Ul))&&!Gl.test(e);)t||(t={}),e=e.slice(0,e.length-n[1].length),t[n[1].toLowerCase()]=!0;return[e[2]===":"?e.slice(3):qt(e.slice(2)),t]}let Fs=0;const Jl=Promise.resolve(),Zl=()=>Fs||(Jl.then(()=>Fs=0),Fs=Date.now());function zl(e,t){const n=s=>{if(!s._vts)s._vts=Date.now();else if(s._vts<=n.attached)return;const i=n.value;if(re(i)){const o=s.stopImmediatePropagation;s.stopImmediatePropagation=()=>{o.call(s),s._stopped=!0};const r=i.slice(),a=[s];for(let l=0;l<r.length&&!s._stopped;l++){const c=r[l];c&&mt(c,t,5,a)}}else mt(i,t,5,[s])};return n.value=e,n.attached=Zl(),n}const ro=e=>e.charCodeAt(0)===111&&e.charCodeAt(1)===110&&e.charCodeAt(2)>96&&e.charCodeAt(2)<123,Ql=(e,t,n,s,i,o)=>{const r=i==="svg";t==="class"?Dl(e,s,r):t==="style"?Hl(e,n,s):_s(t)?hs(t)||Wl(e,t,n,s,o):(t[0]==="."?(t=t.slice(1),!0):t[0]==="^"?(t=t.slice(1),!1):eu(e,t,s,r))?(io(e,t,s),!e.tagName.includes("-")&&(t==="value"||t==="checked"||t==="selected")&&so(e,t,s,r,o,t!=="value")):e._isVueCE&&(tu(e,t)||e._def.__asyncLoader&&(/[A-Z]/.test(t)||!Oe(s)))?io(e,ct(t),s,o,t):(t==="true-value"?e._trueValue=s:t==="false-value"&&(e._falseValue=s),so(e,t,s,r))};function eu(e,t,n,s){if(s)return!!(t==="innerHTML"||t==="textContent"||t in e&&ro(t)&&me(n));if(t==="spellcheck"||t==="draggable"||t==="translate"||t==="autocorrect"||t==="sandbox"&&e.tagName==="IFRAME"||t==="form"||t==="list"&&e.tagName==="INPUT"||t==="type"&&e.tagName==="TEXTAREA")return!1;if(t==="width"||t==="height"){const i=e.tagName;if(i==="IMG"||i==="VIDEO"||i==="CANVAS"||i==="SOURCE")return!1}return ro(t)&&Oe(n)?!1:t in e}function tu(e,t){const n=e._def.props;if(!n)return!1;const s=ct(t);return Array.isArray(n)?n.some(i=>ct(i)===s):Object.keys(n).some(i=>ct(i)===s)}const ls=e=>{const t=e.props["onUpdate:modelValue"]||!1;return re(t)?n=>Un(t,n):t};function nu(e){e.target.composing=!0}function ao(e){const t=e.target;t.composing&&(t.composing=!1,t.dispatchEvent(new Event("input")))}const Zt=Symbol("_assign"),Wn=Symbol("_initialValue");function Bs(e,t,n){return t&&(e=e.trim()),n&&(e=Fn(e)),e}const kt={created(e,{modifiers:{lazy:t,trim:n,number:s}},i){e.parentNode&&(e.type==="text"?e[Wn]=e.defaultValue.replace(/[\r\n]/g,""):e.type==="textarea"&&(e[Wn]=e.defaultValue.replace(/\r\n?/g,`
`))),e[Zt]=ls(i);const o=s||i.props&&i.props.type==="number";Yt(e,t?"change":"input",r=>{r.target.composing||e[Zt](Bs(e.value,n,o))}),(n||o)&&Yt(e,"change",()=>{e.value=Bs(e.value,n,o)}),t||(Yt(e,"compositionstart",nu),Yt(e,"compositionend",ao),Yt(e,"change",ao))},mounted(e,{value:t,modifiers:{trim:n,number:s}}){const i=t??"",o=e[Wn];delete e[Wn],o!==void 0&&(e.type==="text"||e.type==="textarea")&&e.value!==o?e[Zt](Bs(e.value,n,s)):e.value=i},beforeUpdate(e,{value:t,oldValue:n,modifiers:{lazy:s,trim:i,number:o}},r){if(e[Zt]=ls(r),e.composing)return;const a=(o||e.type==="number")&&!/^0\d/.test(e.value)?Fn(e.value):e.value,l=t??"";if(a===l)return;const c=e.getRootNode();(c instanceof Document||c instanceof ShadowRoot)&&c.activeElement===e&&e.type!=="range"&&(s&&t===n||i&&e.value.trim()===l)||(e.value=l)}},$i={deep:!0,created(e,{value:t,modifiers:{number:n}},s){e._modelValue=t,Yt(e,"change",()=>{const i=Array.prototype.filter.call(e.options,l=>l.selected).map(l=>n?Fn(us(l)):us(l)),o=e.multiple,r=o?en(e._modelValue)?new Set(i):i:i[0],a=e._pendingValue=[o,o?re(r)?i.slice():i:r];try{e[Zt](r)}finally{Fe(()=>{e._pendingValue===a&&(e._pendingValue=void 0)})}}),e[Zt]=ls(s)},mounted(e,{value:t,modifiers:{number:n}}){lo(e,t,n)},beforeUpdate(e,{value:t},n){e._modelValue=t,e[Zt]=ls(n)},updated(e,{value:t,modifiers:{number:n}}){const s=e._pendingValue;e._pendingValue=void 0,(!s||s[0]!==e.multiple||!su(t,s[1],s[0]))&&lo(e,t,n)}};function su(e,t,n){if(!n||re(e))return Ht(e,t);if(en(e)){if(e.size!==t.length)return!1;for(const s of t)if(!e.has(s))return!1;return!0}return!1}function lo(e,t,n=!1){const s=e.multiple,i=re(t);if(!(s&&!i&&!en(t))){for(let o=0,r=e.options.length;o<r;o++){const a=e.options[o],l=us(a);if(s)if(i){const c=typeof l;c==="string"||c==="number"?a.selected=t.some(d=>String(d)===String(l)):a.selected=Zr(t,l)>-1}else a.selected=t.has(l)||n&&typeof l=="string"&&t.has(Fn(l));else if(Ht(us(a),t)){e.selectedIndex!==o&&(e.selectedIndex=o);return}}!s&&e.selectedIndex!==-1&&(e.selectedIndex=-1)}}function us(e){return"_value"in e?e._value:e.value}const iu=["ctrl","shift","alt","meta"],ou={stop:e=>e.stopPropagation(),prevent:e=>e.preventDefault(),self:e=>e.target!==e.currentTarget,ctrl:e=>!e.ctrlKey,shift:e=>!e.shiftKey,alt:e=>!e.altKey,meta:e=>!e.metaKey,left:e=>"button"in e&&e.button!==0,middle:e=>"button"in e&&e.button!==1,right:e=>"button"in e&&e.button!==2,exact:(e,t)=>iu.some(n=>e[`${n}Key`]&&!t.includes(n))},ut=(e,t)=>{if(!e)return e;const n=e._withMods||(e._withMods={}),s=t.join(".");return n[s]||(n[s]=((i,...o)=>{for(let r=0;r<t.length;r++){const a=ou[t[r]];if(a&&a(i,t))return}return e(i,...o)}))},ru={esc:"escape",space:" ",up:"arrow-up",left:"arrow-left",right:"arrow-right",down:"arrow-down",delete:"backspace"},au=(e,t)=>{const n=e._withKeys||(e._withKeys={}),s=t.join(".");return n[s]||(n[s]=(i=>{if(!("key"in i))return;const o=qt(i.key);if(t.some(r=>r===o||ru[r]===o))return e(i)}))},lu=De({patchProp:Ql},Fl);let uo;function uu(){return uo||(uo=hl(lu))}const cu=((...e)=>{const t=uu().createApp(...e),{mount:n}=t;return t.mount=s=>{const i=fu(s);if(!i)return;const o=t._component;!me(o)&&!o.render&&!o.template&&(o.template=i.innerHTML),i.nodeType===1&&(i.textContent="");const r=n(i,!1,du(i));return i instanceof Element&&(i.removeAttribute("v-cloak"),i.setAttribute("data-v-app","")),r},t});function du(e){if(e instanceof SVGElement)return"svg";if(typeof MathMLElement=="function"&&e instanceof MathMLElement)return"mathml"}function fu(e){return Oe(e)?document.querySelector(e):e}const $r={source:{port:{inX:.36,outX:.65,beamY:.255,outY:.255},bounds:[420,480,43,34,366,444],alignBeam:!0},foil:{port:{inX:.31,outX:.72,beamY:.48,outY:.48},bounds:[442,480,28,18,409,463],alignBeam:!0},silicon:{port:{inX:.085,outX:.945,beamY:.42,outY:.325},bounds:[496,430,22,55,469,388],alignBeam:!0},"beta-probe":{port:{inX:.06,outX:.97,beamY:.45,outY:.35},bounds:[510,450,16,63,495,415],alignBeam:!0},mca:{port:{inX:.025,outX:.95,beamY:.6,outY:.52},bounds:[560,416,7,56,533,361]},counter:{port:{inX:.05,outX:.94,beamY:.53,outY:.53},bounds:[426,480,12,47,403,428]},"counter-dual":{port:{inX:12/426,outX:399/426,beamY:.53,outY:.53},bounds:[426,480,11,46,399,426]}};function Rr(e){return typeof e=="string"&&Object.hasOwn($r,e)}function Cr(e){return{...$r[e],illustration:e}}const mu=["data-node","data-illustration","data-asset","data-in-x","data-out-x","data-beam-y","data-out-y","data-bounds","data-align-beam","src"],_u=["data-node"],Ds=new WeakMap;function hu(e,t){let n=Ds.get(e);if(!n){let s=0;const i=()=>{s||(s=requestAnimationFrame(()=>{s=0,pu(e)}))},o=new ResizeObserver(i);o.observe(e),n={observer:o,schedule:i,cancel:()=>cancelAnimationFrame(s),users:0},Ds.set(e,n)}return n.users++,n.observer.observe(t),n.schedule(),{schedule:n.schedule,release:()=>{n.observer.unobserve(t),--n.users===0&&(n.observer.disconnect(),n.cancel(),Ds.delete(e))}}}function pu(e){const n=Array.from(e.querySelectorAll(".rig-cell img")).map(l=>{const c=l.parentElement,[d,p,x,b,E,v]=l.dataset.bounds.split(",").map(Number),T=c.clientWidth,I=c.clientHeight,$=l.dataset.alignBeam==="true",A=Math.min(T*.9/(E-x),I*.82/(v-b));return{image:l,cellWidth:T,cellHeight:I,width:d,height:p,left:x,top:b,right:E,foot:v,scale:A,physical:$,beam:v-p*Number(l.dataset.beamY)}}),s=n.filter(l=>l.physical),i=s.length?Math.min(...s.map(l=>l.beam*l.scale)):0,o=Array.from(e.querySelectorAll(".rig-symbol")).map(l=>({symbol:l,height:l.parentElement.clientHeight}));for(const l of n){const c=l.physical?i/l.beam:l.scale,d=l.cellHeight*.9-l.foot*c;Object.assign(l.image.style,{width:`${l.width*c}px`,height:`${l.height*c}px`,left:`${(l.cellWidth-(l.right+l.left)*c)/2}px`,top:`${d}px`})}for(const{symbol:l,height:c}of o)l.style.top=`${s.length?c*.9-i:c*.5}px`;const r=e.querySelector("canvas.wiring");r&&r.dispatchEvent(new Event("rig-layout"));const a=e.querySelector("canvas.rig-lines");a&&a.dispatchEvent(new Event("rig-layout"))}const Sr=Le({__name:"ApparatusFigure",props:{parts:{},edges:{},labels:{}},setup(e){const t=e,n=z(()=>t.parts.map(a=>({part:a,image:Rr(a.illustration)?Cr(a.illustration):void 0}))),s=J(),i=J();let o;function r(){o?.schedule()}return _t(()=>{const a=s.value.closest(".apparatus")??s.value;o=hu(a,s.value),i.value&&t.edges&&Ls(i.value,t.edges)}),rt(()=>o?.release()),Ie(n,r,{flush:"post"}),Ie(()=>t.edges,a=>{i.value&&a&&Ls(i.value,a)},{flush:"post"}),(a,l)=>(m(),_("div",{ref_key:"figure",ref:s,class:"rig-figure","aria-hidden":"true",onLoadCapture:r},[e.edges?.length?(m(),_("canvas",{key:0,ref_key:"wiring",ref:i,class:"rig-lines"},null,512)):H("",!0),(m(!0),_(ne,null,ue(n.value,({part:c,image:d})=>(m(),_("div",{key:c.id,class:"rig-cell"},[d?(m(),_("img",{key:0,"data-node":c.id,"data-illustration":d.illustration,"data-asset":d.illustration,"data-in-x":d.port.inX,"data-out-x":d.port.outX,"data-beam-y":d.port.beamY,"data-out-y":d.port.outY,"data-bounds":d.bounds.join(","),"data-align-beam":d.alignBeam,src:"/rig-"+d.illustration+".webp",alt:"",draggable:"false"},null,8,mu)):(m(),_("div",{key:1,class:"rig-symbol","data-node":c.id},N(e.labels?.get(c.id)??c.label),9,_u))]))),128))],544))}}),co={alpha:"α 粒子穿过物质时会使原子电离或激发，沿途损失能量。研究铝箔厚度与剩余能量的关系，了解粒子在物质中的射程。",beta:"β⁻ 衰变产生的电子具有连续的能量分布。研究铝箔厚度如何影响电子的透射率，分析不同能量的电子对吸收曲线的贡献。",counting:"放射性衰变具有随机性，即使平均计数率稳定，相同时间内的计数也会起伏。检验计数分布是否符合泊松规律，研究测量时间与相对涨落的关系。",compton:"光子与电子碰撞时会交换能量和动量。研究散射光子的能量与散射角之间的关系，比较不同方向上发生散射的概率。",rutherford:"α 粒子靠近原子核时，静电斥力会使它偏转。比较金箔和铝箔的散射角分布，研究核电荷对大角度散射概率的影响。",relativistic:"当电子的速度接近光速时，经典力学还能准确描述它的运动吗？比较电子动量与动能的实测关系和两种理论的预言，检验相对论效应。",scintillation:"γ 光子在闪烁晶体中沉积的能量可以转化为光信号。研究探测器增益对能谱的影响，并利用全能峰计数研究 γ 射线在铅中的衰减。",xray:"X 射线谱中的特征峰和连续谱分别怎样产生？比较不同材料对特征 X 射线的衰减，探究吸收边附近光子能量对透射率的影响。",mossbauer:"原子核可以在晶体中无反冲地发射和吸收 γ 光子。利用多普勒效应调节光子能量，从透射谱中共振吸收谷的位置与分裂研究铁核周围的电磁环境。",activation:"银核俘获中子后会形成放射性核素。比较富集银和天然银在停止照射后的衰变曲线，研究如何从单组分和双组分衰变中测出半衰期。",pals:"正电子在材料中与电子相遇后可能发生湮没。比较铝和聚合物中的正电子寿命谱，探究材料的微观环境如何影响湮没时间分布。",muon:"宇宙线 μ 子在物质中停下后，经过多长时间会衰变？从衰变时间分布估计 μ 子的寿命，再比较来自不同天顶角的 μ 子相对计数率。"},vu=new Map([["energy","能量"],["velocity","速度"],["time","时间"]]);function on(e){return vu.get(e)??e}const gu=new Intl.NumberFormat("zh-CN",{maximumFractionDigits:3}),bu=new Intl.NumberFormat("zh-CN",{maximumSignificantDigits:3});function we(e){return(e!==0&&Math.abs(e)<.001?bu:gu).format(e)}function yu(e){return e.end_s-e.start_s}function ku(e,t){return"测量 "+e.acquisition+" · 段 "+(t+1)}function xu(e,t){const n=e.options?.find(s=>s.value===t);return n?n.label:we(t)+(e.unit?" "+e.unit:"")}function wu(e,t){return e.parameters.map(n=>n.label+" "+xu(n,t[n.key])).join(" · ")}function Ri(e){return e.target.value}function Qe(e,t,n,s,i,o=e,r=0){return{x:e,y:t,width:n,height:s,angle:r,caption:{x:o,y:i}}}function Qt(e,t,n){const s=t*Math.PI/180;return{x:e.x+n*Math.cos(s),y:e.y-n*Math.sin(s)}}const cs={width:256,height:232,beamX:248,axis:80,foot:223},ds={width:256,height:160,beamX:248,axis:80},Zn={width:128,height:320,beamX:64,axis:156,foot:313,slot:[20,45,108,267]},ei={width:320,height:136,beamX:8,axis:52,foot:126,cableX:312},ti={width:320,height:104,beamX:8,axis:52,cableX:312},Mu={"source-side":cs,"source-empty-side":cs,"holder-side":Zn,"detector-side":ei,"source-top":ds,"source-empty-top":ds,"detector-top":ti};function $t(e,t,n,s,i=n.x,o=0){const r=Mu[e],a=n.y+(r.height/2-r.axis)*t,l=c=>Qt(n,o,(c-r.width/2)*t);return{...Qe(n.x,a,r.width*t,r.height*t,s,i,o),image:"/part-"+e+".webp",beam:l(r.beamX),cable:"cableX"in r?l(r.cableX):void 0}}function Ms(e,t,n,s,i,o,r){const{source:a,detector:l}=i;for(const c of o){const d=o.length>1,p=c==="mca",x=p?d?230:250:d?144:196,b=x*(p?416/560:480/426),E=d?p?108:374:248;i[p?"mca":"counter"]=Qe(849,E,x,b,d?E+108:415)}return{plane:e,particle:t,loaded:n,direct:s,parts:i,readouts:o,label:r,window:a.beam,entrance:l.beam,outlet:l.cable}}function kn(e,t,n,s){const i=s?.kind==="mossbauer"?s.sample:void 0,o=i!==void 0,r=e==="xray",a=e==="gamma"&&!o,l=t===2,c=248,d=.6,p=415,x=$t(t?"source-side":"source-empty-side",d,{x:113,y:c},p),b=$t("detector-side",d,{x:548,y:c},p),E=c+(cs.foot-cs.axis)*d,v=c+(ei.foot-ei.axis)*d,T=(E-c)/(Zn.foot-Zn.axis),I=$t("holder-side",T,{x:318,y:l?101:c},p),[$,A,V,U]=Zn.slot,F=(V-$)*T,O=i!==void 0?i:s?.kind==="xray"?s.material:a?"Pb":"Al",S=n===void 0&&!o?void 0:{material:O,count:n??+!!i,center:I.beam,height:(U-A)*T,width:i?22:n?Math.min(F-2,6+(a?2*n:6*Math.sqrt(n))):0},te=a?["mca","counter"]:[o||r||e==="alpha"?"mca":"counter-dual"];let ce;return o?ce=t?"穆斯堡尔源经吸收体支架照射比例计数器":"空源座":r?ce=t?l?"X 射线刻度参考源直达硅 PIN 探测器":"Mo 靶 X 射线经吸收片架照射硅 PIN 探测器":"空源座，无入射 X 射线束":a&&(ce=t?l?"γ 刻度参考源直达 NaI(Tl) 探测器":"Cs-137 γ 源经铅吸收片架照射 NaI(Tl) 探测器":"空源座"),Ms({kind:"linear-bench",sheet:S,rail:E,saddle:v,axialDrive:o},e,!!t,l,{source:x,detector:b,...S?{[e==="gamma"||r?"absorber":"foil"]:I}:{}},te,ce)}function $u(e,t){const s=$t("source-side",.63,{x:140,y:232},391),i=$t("detector-side",.58,{x:621,y:232},391),r=Qe({removed:380,irradiating:265,irradiated:265,transferring:394,waiting:433,ready:475}[e],e==="removed"?154:232,65,90,391),a=e==="irradiating",l=Ms({kind:"activation-bench",phase:e},a?"pulse":"electron",a||e==="ready",!1,{source:s,irradiator:s,detector:i,sample:r},["counter"],t),c={x:r.x,y:r.y};return a?l.entrance=c:l.window=c,l}function ni(e,t,n,s){const i=t===2,o=i?0:s,r={x:342,y:290},a=176,l=.4,c=Qt(r,o,a),d=e?void 0:i?"γ 刻度参考源直达 NaI(Tl) 探测器":t?n?`入射 γ 光子经铝散射柱散射，探测角 ${o}°`:`入射 γ 光子到达空靶位，探测臂 ${o}°`:`空源座，探测臂 ${o}°`;return Ms({kind:"rotary-plane",chamber:e,target:n,center:r,angle:o,track:a},e?"alpha":"gamma",!!t,i,{source:$t(t?"source-top":"source-empty-top",l,{x:147,y:r.y},529,100),target:Qe(r.x,r.y+(i?54:0),60,66,424),detector:$t("detector-top",l,c,529,598,o)},[e?"counter":"mca"],d)}function Ru(e,t,n){const s=e===2,i=31*t,o={x:338,y:286},r=.48,a=s?176:i,l=o.y+28,c=e?s?"γ 能量刻度参考源直达能量探测器":`β 电子经磁谱仪偏转，弯转半径 ${t} cm`:"空源座，无入射束";return Ms({kind:"magnetic-plane",center:o,radius:i,field:n},s?"gamma":"electron",!!e,s,{source:$t(e?"source-top":"source-empty-top",r,{x:o.x-a,y:s?392:l+(ds.beamX-ds.width/2)*r},531,o.x-a,s?0:90),magnet:Qe(o.x,o.y-104,460,208,38),detector:$t("detector-top",r,{x:o.x+a,y:s?392:l+(ti.width/2-ti.beamX)*r},531,o.x+a,s?0:-90)},["mca"],c)}function Cu(e,t){const n={stop_detector:Qe(170,154,146,100,235),timing:Qe(500,154,160,76,227),time_mca:Qe(812,154,174,128,240),telescope:Qe(310,401,172,174,535),counter:Qe(812,401,174,128,487)};return{plane:{kind:"muon-bench",mode:e,zenith:t,readoutPorts:{time_mca:{x:580,y:154},counter:{x:446,y:401}}},parts:n,readouts:[],particle:"pulse",loaded:e===0,direct:!1,window:n.stop_detector,entrance:n.timing,outlet:n.timing,label:"停止闪烁探测器与独立双层符合望远镜"}}function Su(e,t){const n={x:135,y:289},s=(c,d)=>{const x=Math.atan2(n.y-c,359-n.x)*180/Math.PI;return $t("detector-top",.47,{x:359,y:c},d,359,x)},i=s(153,217),o=s(431,490),r=c=>Qe(863,c,147,109,c+65),a=Qe(652,289,138,62,362,687),l={source:Qe(n.x,n.y,120,113,372),start_detector:i,stop_detector:o,start_gate:Qe(535,199,116,45,257,500),stop_gate:Qe(535,379,116,45,437,500),timing:a,start_mca:r(96),time_mca:r(289),stop_mca:r(478)};return{plane:{kind:"coincidence-plane",mode:e,sample:t,arms:[{id:"start",entrance:i.beam,outlet:i.cable},{id:"stop",entrance:o.beam,outlet:o.cable}],readoutPorts:{start_mca:i.cable,stop_mca:o.cable,time_mca:{x:a.x+a.width/2,y:a.y}}},parts:l,readouts:[],particle:"gamma",loaded:e===1,direct:e===2,window:n,entrance:i.beam,outlet:i.cable,label:e===1?"同一源和样品位置分别向起始臂与停止臂送出光子":e===2?"共同提示参考向两条定时链路送出信号":"源移出，测量本底"}}function Au(e,t){const{plane:n,outlet:s}=e,i=`M${s.x} ${s.y}`;if(n.kind==="rotary-plane"){const a=Qt(n.center,n.angle,243),l=Qt(n.center,n.angle-3,243),c=Qt(n.center,-8,243);return`${i} Q${a.x} ${a.y} ${l.x} ${l.y} A243 243 0 0 1 ${c.x} ${c.y} Q582 343 608 343 C661 343 663 ${t.y} ${t.x} ${t.y}`}if(n.kind==="magnetic-plane"&&!e.direct)return`${i} C${s.x} 506 650 465 650 371 Q650 ${t.y} ${t.x} ${t.y}`;const o=(s.x+t.x)/2;return`${i} C${o} ${s.y} ${o} ${t.y} ${t.x} ${t.y}`}function si(e){return e?"已装源":"空源座"}function pt(e,t){return e.course.parameters.find(n=>n.key===t)?.options?.find(n=>n.value===e.settings[t])?.label??""}function Ar(e,t){const n=t?.thickness_um,s=t?.areal_density_g_cm2;if(n==null)return[];const i=[{label:"样品",value:e},{label:"总厚度",value:`${n} µm`}];return s!=null&&i.push({label:"面密度",value:`${Number((s*1e3).toPrecision(5))} mg/cm²`}),i}function fo({settings:e,particleFlow:t},n){const s=e.source_present!==0,i=e.foil_count,o=i===0?"空箔架":`铝箔（Al）· ${i} 片`;return{statuses:{source:si(s),foil:o},summaries:{foil:Ar(o,t)},scene:kn(n?"alpha":"electron",Number(s),i)}}const Tu=[null,"α-Fe","SS-310","SNP","α-Fe₂O₃"],Vu=new Map([["activation",{cover:{src:"/cover-activation-half-life.webp",alt:"金色中子射向银箔。箭头表示同一银箔移至 GM 计数工位，红色小球表示衰变发出的电子。定性示意，非按比例。"},setup:e=>{const t=e.particleFlow,n=t?.phase??"removed",s={removed:"已移出",irradiating:"照射中",irradiated:"照射结束待移位",transferring:"转移中",waiting:"等待就位",ready:"计数就绪"},i=[{label:"样品状态",value:s[n]}];return t?.phase_remaining_s&&i.push({label:"当前阶段剩余",value:`${we(t.phase_remaining_s)} s`}),t?.irradiation_end_s!=null&&i.push({label:"停止照射时刻",value:`${we(t.irradiation_end_s)} s`}),t?.cooling_s!=null&&i.push({label:"停止照射后",value:`${we(t.cooling_s)} s`}),{statuses:{irradiator:n==="irradiating"?"照射中":"待机",sample:pt(e,"sample"),detector:n==="ready"?"样品已就位":"空计数位"},summaries:{sample:i},scene:$u(n,s[n])}}}],["alpha",{cover:{src:"/cover-alpha-energy-loss.webp",alt:"α 粒子符号进入铝原子结构，跨尺度示意，非按比例。"},setup:e=>fo(e,!0)}],["beta",{cover:{src:"/cover-beta-absorption.webp",alt:"β 粒子穿过铝吸收片，跨尺度定性示意，非按比例，点数和路径不代表实测计数。"},setup:e=>fo(e,!1)}],["counting",{cover:{src:"/cover-counting-statistics.webp",alt:"间隔不均的脉冲射向圆形接收面，表面各处分别闪光。定性示意，非按比例。"},setup:({settings:e})=>{const t=e.source_present!==0;return{statuses:{source:si(t)},scene:kn("pulse",Number(t))}}}],["compton",{cover:{src:"/cover-compton-scattering.webp",alt:"γ 光子向上散射，波长变长，电子向下反冲。定性示意，非按比例。"},setup:e=>{const{source_mode:t,target_present:n,scattering_angle_deg:s}=e.settings,i=n===1;return{statuses:{source:pt(e,"source_mode"),target:i?"铝散射柱":"无散射体",detector:t===2?"刻度直达":`${s}°`},scene:ni(!1,t,i?"Al":null,s)}}}],["mossbauer",{cover:{src:"/cover-mossbauer-spectroscopy.webp",alt:"源沿光轴往复运动。γ 射线穿过铁吸收体后，到达探测器的光子减少。定性示意，非按比例。"},setup:e=>{const{source_mode:t,absorber:n}=e.settings;return{statuses:{source:pt(e,"source_mode"),absorber:pt(e,"absorber")},scene:kn("gamma",t,void 0,{kind:"mossbauer",sample:Tu[n]??null})}}}],["muon",{cover:{src:"/cover-cosmic-ray-muons.webp",alt:"宇宙线 μ 子从斜上方依次穿过两片平行的薄闪烁片，两处闪光表示一次双层符合。"},setup:e=>{const{lifetime_mode:t,zenith_deg:n,acceptance_us:s}=e.settings;return{statuses:{timing:pt(e,"lifetime_mode"),telescope:`天顶角 ${n}°`},summaries:{timing:[{label:"接受窗",value:`[0.4, ${s}) µs`}]},scene:Cu(t,n)}}}],["pals",{cover:{src:"/cover-positron-annihilation-lifetime.webp",alt:"探测臂分别记录提示与湮没光子产生的脉冲，用两次脉冲的时间差测量寿命。"},setup:e=>{const{source_mode:t,sample:n,start_center_kev:s,start_half_width_kev:i,stop_center_kev:o,stop_half_width_kev:r,reference_delay_ns:a}=e.settings;return{statuses:{source:pt(e,"source_mode"),start_gate:`${s} ± ${i} keV`,stop_gate:`${o} ± ${r} keV`,timing:t===2?`${a} ns 延迟`:pt(e,"timing_profile")},scene:Su(t,n)}}}],["relativistic",{cover:{src:"/cover-relativistic-electrons.webp",alt:"电子在磁场中沿圆弧飞向探测器表面。定性示意，非按比例。"},setup:e=>{const{source_mode:t,magnetic_field_mt:n,bend_radius_cm:s}=e.settings;return{statuses:{source:pt(e,"source_mode"),magnet:`${n} mT · R = ${s} cm`,detector:"Al 窗 · "+(t===2?"刻度直达":t===1?"选动量束":"本底")},scene:Ru(t,s,n)}}}],["rutherford",{cover:{src:"/cover-rutherford-scattering.webp",alt:"多数 α 粒子从金原子核之间近乎直线穿过，一颗在靠近金核时发生大角偏转。跨尺度定性示意，非按比例。"},setup:e=>{const{source_present:t,target:n,scattering_angle_deg:s}=e.settings;return{statuses:{source:si(!!t),target:pt(e,"target"),detector:`${s}°`},scene:ni(!0,t,n===1?"Au":n===2?"Al":null,s)}}}],["scintillation",{cover:{src:"/cover-gamma-scintillation.webp",alt:"穿过铅板的 γ 光子变少，其中一个进入晶体，晶体内发出蓝白色闪光。定性示意，非按比例。"},setup:e=>{const{source_mode:t,lead_mm:n}=e.settings;return{statuses:{source:pt(e,"source_mode"),absorber:n?`铅片 · ${n} mm`:"空片架"},scene:kn("gamma",t,n)}}}],["xray",{cover:{src:"/cover-xray-spectroscopy.webp",alt:"Mo Kα X 射线穿过薄铝箔后强度减弱，透射光到达硅探测器。定性示意，非按比例。"},setup:({settings:e,particleFlow:t})=>{const{source_mode:n,foil_count:s}=e,i=t?.material??"Al",r=`${{Al:"铝箔",Cu:"铜箔",Zr:"锆箔"}[i]}（${i}）· ${s} 片`;return{statuses:{source:n===2?"刻度参考源":n===1?"Mo 靶 · 35 kV":"空源座",absorber:n===2?"已让开光路":s?r:"空片架"},summaries:{absorber:Ar(r,t)},scene:kn("xray",n,s,{kind:"xray",material:i})}}}]]);function Tr(e){return Vu.get(e)}const Nu={id:"catalog"},Eu={class:"heading"},Iu={key:0,class:"catalog-empty"},Ou={id:"catalog-list"},Pu={class:"catalog-list"},Fu=["src","alt"],Bu={class:"course-body"},Du=["id"],Lu={class:"course-question course-intro"},Ku={class:"course-actions"},Hu=["data-document","aria-describedby","onClick"],ju=["data-experiment","aria-describedby","onClick"],qu=Le({__name:"CatalogPage",props:{catalog:{}},emits:["open","load","read"],setup(e,{expose:t,emit:n}){function s(p){const x=Object.hasOwn(co,p.id)?co[p.id]:void 0;if(x)return x;const b=(p.description.trim()||p.question).replace(/\s+/g," ").trim(),E=[...b.matchAll(/[。！？!?]+|\.(?=\s|$)/g)][1],v=(E?b.slice(0,E.index+E[0].length):b).trim(),T=Array.from(v);return T.length>70?T.slice(0,69).join("").trimEnd()+"…":v}const i=e,o=z(()=>{const p=i.catalog.experiments.map(b=>({course:b,adapter:Tr(b.id),intro:s(b)})),x=new Map;for(const b of p){const{course:E}=b,v=E.course||"核物理实验";x.has(v)||x.set(v,[]),x.get(v).push(b)}return x}),r=n,a=J([]),l=J([]);function c(p){(a.value.find(b=>b.dataset.experiment===p)??a.value[0])?.focus()}function d(p,x){l.value.find(b=>b.dataset.document===p)?.focus({preventScroll:x})}return t({focusExperiment:c,focusDocument:d}),(p,x)=>(m(),_("section",Nu,[u("div",Eu,[x[1]||(x[1]=u("h1",null,"实验目录",-1)),u("button",{id:"catalog-load",onClick:x[0]||(x[0]=b=>r("load"))},"从文件加载实验")]),e.catalog.experiments.length?H("",!0):(m(),_("p",Iu,"没有可用实验。")),u("div",Ou,[(m(!0),_(ne,null,ue(o.value,([b,E])=>(m(),_("section",{key:b},[u("h2",null,N(b),1),u("div",Pu,[(m(!0),_(ne,null,ue(E,({course:v,adapter:T,intro:I})=>(m(),_("article",{key:v.id,class:"course"},[T||v.components.length?(m(),_("div",{key:0,class:Ge(["illustration",{"schematic-preview":!T}]),style:xt(T?void 0:{"--part-count":v.components.length})},[T?(m(),_("img",{key:0,src:T.cover.src,alt:T.cover.alt},null,8,Fu)):(m(),Ke(Sr,{key:1,parts:v.components,edges:v.connections},null,8,["parts","edges"]))],6)):H("",!0),u("div",Bu,[u("h3",{id:"catalog-title-"+v.id},N(v.title),9,Du),u("p",Lu,N(I),1)]),u("div",Ku,[u("button",{ref_for:!0,ref_key:"documentButtons",ref:l,class:"course-documents","data-document":v.id,"aria-describedby":"catalog-title-"+v.id,onClick:$=>r("read",v.id)},"查看文档",8,Hu),u("button",{ref_for:!0,ref_key:"entryButtons",ref:a,class:"primary","data-experiment":v.id,"aria-describedby":"catalog-title-"+v.id,onClick:$=>r("open",{experiment:v.id})},"进入实验",8,ju)])]))),128))])]))),128))])]))}}),At=(e,t)=>{const n=e.__vccOpts||e;for(const[s,i]of t)n[s]=i;return n},Xu=At(qu,[["__scopeId","data-v-9721b9a4"]]),zn=/^(\s*)(`{3,}|~{3,})(.*)$/,mo=/^(\s*)(?:(\d+)\. |[-*] )(.+)$/;function _o(e,t,n){const s=n[1].length,i=n[2],o=[];let r=t+1;for(;r<e.length;){const a=zn.exec(e[r]);if(a&&a[2].startsWith(i)&&!a[3].trim())break;const l=e[r++];o.push(l.slice(Math.min(s,/^\s*/.exec(l)[0].length)))}return{text:o.join(`
`),next:Math.min(r+1,e.length)}}function Vr(e){const t=e.split(/\r?\n/),n=[];let s=0,i=0;const o=a=>a.trim().replace(/^\||\|$/g,"").split("|").map(l=>l.trim()),r=a=>/^(#{1,6}\s|!\[|\s*(?:[-*] |\d+\. )|\|)/.test(a)||zn.test(a);for(;s<t.length;){const a=t[s];if(!a.trim()){s++;continue}const l=/^!\[([^\]]*)\]\(([^)]+)\)\s*$/.exec(a);if(l&&/^(?:https?:\/\/|\/(?!\/))/.test(l[2])){n.push({kind:"image",alt:l[1],src:l[2]}),s++;continue}const c=/^(#{1,6})\s+(.+)$/.exec(a);if(c){c[1].length>1&&n.push({kind:"heading",level:c[1].length,text:c[2],id:"student-section-"+i++}),s++;continue}const d=zn.exec(a);if(d){const b=_o(t,s,d);n.push({kind:"code",text:b.text}),s=b.next;continue}if(a.trim().startsWith("|")&&s+1<t.length&&o(t[s+1]).every(b=>/^:?-+:?$/.test(b))){const b=[o(a)];for(s+=2;s<t.length&&t[s].trim().startsWith("|");)b.push(o(t[s++]));n.push({kind:"table",rows:b});continue}const p=mo.exec(a);if(p){const b=p[2]===void 0?void 0:Number(p[2]),E=b!==void 0,v=[];for(;s<t.length;){const T=mo.exec(t[s]);if(!T||!!T[2]!==E)break;const I={text:T[3]};s++;const $=zn.exec(t[s]??""),A=T[1].length+(T[2]?T[2].length+2:2);if($&&$[1].length>=A){const V=_o(t,s,$);I.code=V.text,s=V.next}v.push(I)}n.push({kind:"list",start:b,items:v});continue}const x=[a];for(s++;s<t.length&&t[s].trim()&&!r(t[s]);)x.push(t[s++]);n.push({kind:"paragraph",text:x.join(" ")})}return n}function Wu(e){return e.flatMap(t=>t.kind==="heading"&&t.level===2?[{id:t.id,title:t.text}]:[])}const Uu=`# 活化与半衰期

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
`,Gu=`# α 粒子在铝箔中的能量损失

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
`,Yu=`# β 射线吸收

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
`,Ju="# 放射性计数统计\n\n## 实验简介与目的\n\n本实验在固定装置中重复测量放射性计数，观察相同工况下逐窗读数的统计涨落。你将在空源低计数区与有源高计数区分别绘制计数频数分布，通过样本均值、方差及方差与均值之比检验泊松统计规律，并改变曝光窗长，比较单窗相对涨落与平均计数率估计精度的变化。\n\n## 原理与测量量\n\n每个曝光窗记录整数计数 `N` 与实际曝光 `T`（即该窗的有效测量时间，单位 s）。单窗计数率为 `N/T`，单位为 `s⁻¹`。\n\n放射性衰变是随机的独立事件。若源中含有 `N₀` 个同类放射性核，单个核在测量时间 `T` 内衰变并被探测到的概率为 `p`，则窗内总计数严格服从二项分布 `B(N₀, p)`，期望为 `λ = N₀p`。当满足以下三个物理条件时，二项分布趋近于泊松分布 `P(N; λ) = λᴺ e⁻λ / N!`：\n\n1. 源内放射性核总数极大（`N₀ ≫ 1`）；\n2. 测量时间远小于核素半衰期（`T ≪ T₁/₂`），使单核衰变概率 `p ≪ 1` 且平均计数率 `R` 在测量期间保持恒定；\n3. 测量期间装置几何与探测条件保持稳定，各次探测事件彼此独立。\n\n泊松分布的期望与方差相等，均为 `λ = RT`，标准差为 `σ = √λ`。延长曝光窗长 `T` 会使单窗绝对计数涨落 `√(RT)` 增大，但相对涨落 `σ/λ = 1/√(RT)` 随之减小。参见 [NIST 泊松分布说明](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm)。\n\n随着期望计数 `λ` 增大，泊松分布的形态会从明显右偏逐渐过渡到对称的高斯分布：\n\n- **低计数区（`λ ≈ 1–5`）**：分布明显右偏，零计数概率 `P(0) = e⁻λ` 不可忽略；\n- **高计数区（`λ ≳ 20–100`）**：分布趋近于均值为 `λ`、方差为 `λ` 的对称高斯分布 `N(λ, λ)`。\n\n真实实验中，若测量条件不稳定（如仪器漂移、干扰或源明显衰变）或高计数率下脉冲互相干扰，实测计数的方差会明显偏离均值；本仿真采用条件稳定的理想模型，重点研究统计涨落本身。\n\n有限样本的均值 `N̄` 和样本方差 `s²` 都是估计值，通常不会恰好相等。零计数完整窗同样包含有效曝光，应正常保留；比较同一条件下的全体完整窗时，不能只挑选接近平均值的读数。\n\n两个独立泊松过程之和（本课中有源信号与环境本底之和）仍服从泊松分布，其期望等于两者期望之和；但扣除独立本底后得到的净计数率是两个随机量之差，不再服从泊松分布，估算其不确定度时须同时计入样品与本底的方差。此外，在固定工况下，当总测量时间相同时，平均计数率的统计精度取决于总曝光而非单窗长短；改变单窗窗长改变的是**单窗**读数的相对涨落。\n\n## 器材与接线\n\n辐射路径为 **源座 → 探测器**，信号电缆将探测器输出送到**一台双窗计数器**。源座与探测器的相对几何及探测效率固定；探测器输出开关与计数器采集门分别控制。\n\n计数器左侧为窗 A，右侧为窗 B。本仿真通过 A、B 两窗提供同一工况下的双通道并行独立重复采样教学机制：两路按相同平均计数率各自独立抽样，可分别设定单次曝光窗长，便于在一次采集中同时获取两种窗长的对照样本。整机共用“开始测量／继续测量”“暂停测量”、保存、清空和载入操作。\n\n| 器材 | 作用与本课可观察量 |\n|---|---|\n| 源座与参考源 | 源座固定参考源与探测器的相对位置。空源座用于测环境本底；放入参考源后读数同时包含源信号与环境本底。 |\n| 探测器 | 固定几何与探测效率的脉冲辐射探测器，将探测到的辐射转换为计数信号；输出开关控制送往计数器的信号。 |\n| 计数器（A/B 双窗） | 在采集门开启期间按实际曝光累计整数计数。A、B 两窗分别设置窗长，逐行记录窗号、实际曝光与整数计数。 |\n\n装置动画仅用于提示当前器材状态，画面中散开的源束与空气中的背景点均为视觉示意，与实际计数完全无关。本底与源计数均以计数器读数为准，不能通过观察动画点数估计计数。\n\n| 状态 | 如何解释读数 |\n|---|---|\n| 空源，探测器输出开，采集门开 | 测得环境本底；低计数率下常见零计数完整窗，应正常保留。 |\n| 参考源，探测器输出开，采集门开 | 测得参考源信号与本底之和，逐窗计数仍服从泊松分布。 |\n| 探测器输出关，采集门开 | 实际曝光继续累计，但无探测输入（新增计数为零）；不能代替本底测量。 |\n| 整机暂停 | 两窗同时停止累计，已有计数与实际曝光保留；继续时先补完原窗。 |\n\n## 测量步骤\n\n1. **空源本底与低计数区测量**：在装置页保持空源座，开启探测器输出。打开计数器，设窗 A 为 `1 s`、窗 B 为 `5 s`，用普通采集连续测量约 `60–100 s`（例如 `60 s` 可得 A 窗 60 个、B 窗 12 个完整窗；时间允许可适当延长）。暂停后保存整机记录并命名。该轮既用于估计环境本底率，也提供低计数区样本：空源 `1 s` 窗主要用来观察右偏泊松分布与零计数现象，`5 s` 窗在这组测量时长内未出现零计数属于正常现象。\n2. **有源高计数区双窗测量**：清空仪器后放入参考源，保持探测器输出开启。设窗 A 为 `1 s`、窗 B 为 `5 s`，在固定工况下连续采集（建议至少取得 30–60 个 B 窗完整窗，对应约 `150–300 s` 模拟曝光，A 窗同步获得 150–300 个完整窗）。暂停后检查逐窗表，保存并命名整机记录。\n3. **核对部分窗与快照**：暂停或保存时末尾可能出现不足设定窗长的部分窗，其实际曝光与计数仍有测量意义，但不能直接混入等长完整窗分组。若继续采集后再次保存，前后两个快照包含重叠累计窗，分析时以选定快照为准，不要重复累加同一窗。\n4. **导出与筛选样本**：在“实验记录”勾选并导出所选记录（CSV 或 JSON），核对 A/B、窗号、以 s 记录的实际曝光及每窗整数计数。保留原文件，另建表格作图与计算。若运行中更改过源状态或窗长，先根据导出文件中的工况与实际曝光辨认固定工况的完整窗，再纳入统计样本。\n\n采集中更改某侧窗长时，该侧当前窗仍按原定长度完成，下一窗才采用新设置。手动暂停保留已取得的计数和曝光，继续时补完原窗。为获得清晰的等长样本，建议每完成一组条件先保存、清空，再开始下一组采集。\n\n## 原始记录与处理\n\n每行填写一个窗，按实际导出结果增行，不能把未测或未保存的值填为零。固定工况的等长分析按 A、B 分组，只纳入实际曝光相同的完整窗；部分窗和跨工况窗另记并注明未纳入原因。\n\n| 记录名称 | 源座状态 | 窗 A/B | 窗号 | 设定窗长 / s | 实际曝光 / s | 整数计数 / 次 | 完整窗及工况备注 |\n| --- | --- | --- | ---: | ---: | ---: | ---: | --- |\n| | | | | | | | |\n| | | | | | | | |\n| | | | | | | | |\n\n1. **样本均值、方差与比值检验**：对每组至少两个等长完整窗（窗数 `m`），由整数计数 `Nᵢ` 计算样本均值 `N̄ = ΣNᵢ / m` 与样本方差 `s² = Σ(Nᵢ − N̄)² / (m − 1)`，再计算**方差与均值之比 `s² / N̄`**。泊松分布下 `s² / N̄` 应在 `1` 附近涨落，正常波动幅度约为 `√(2/(m − 1))`。\n2. **低计数区逐整数作图**：对空源 `1 s`（及 `5 s`）等低计数样本，以**单个整数计数**为横轴、出现窗数为纵轴绘制频数柱状图，叠加理论预期频数 `m · P(N; N̄)`。重点用空源 `1 s` 窗对比实测零计数占比与理论值 `e⁻ᴺ̄`，观察低计数区的右偏特征；`5 s` 窗在较短总时长内没有测出零计数同样正常。\n3. **高计数区等宽分箱作图**：有源 B 窗 `5 s` 等高计数组，每组按箱宽 `5` 或 `10` 绘制频数直方图，纵轴为「出现窗数」。泊松理论柱高为 `m × 箱内各整数的理论概率之和`；用高斯近似时，先求正态分布 `N(N̄, N̄)` 在同一箱内的概率，再乘以 `m`，画成阶梯线或在箱中心标出理论窗数。对包含整数 `a` 到 `b − 1` 的箱，正态近似取 `a − 0.5` 到 `b − 0.5` 的面积（连续性修正）。若另画平滑曲线，在等宽且箱宽相对标准差较小时，可用 `m × 箱宽 × 高斯概率密度` 近似；不能直接叠加原始概率密度。所有图均须标注源状态、实际窗长与样本数 `m`。\n4. **单窗相对涨落与平均率精度**：比较有源 `1 s` 与 `5 s` 两组窗。用 `N̄/T` 估计平均计数率（单位 `s⁻¹`），用 `s/T` 估计单窗计数率标准差；均值大于零时，用 `s/N̄` 比较单窗相对涨落，并与理论值 `1/√N̄` 对照，检验 `5 s` 与 `1 s` 单窗相对涨落之比是否接近 `1/√5 ≈ 0.447`。若报告整组平均计数率的标准误，在组内独立等长条件下用 `s/(T√m)`，并与单窗标准差分开标注。\n5. **本底扣除与净计数率**：用空源样本估计本底率 `R_b = N_b / T_b`。从有源总率 `R_s = N_s / T_s` 减去独立测得的本底率得参考源净率 `R_net = R_s − R_b`，其标准不确定度近似为 `u(R_net) ≈ √(N_s/T_s² + N_b/T_b²)`。分析逐窗计数的泊松性质时，一律使用未扣本底的原始整数计数。\n\n## 结果讨论与思考题\n\n1. 空源低计数窗与有源高计数窗的频数分布形态有何明显差异？均值较大的 B 窗为什么需要采用等宽分箱绘制直方图？\n2. 各组样本的均值 `N̄`、方差 `s²` 以及比值 `s²/N̄` 分别是多少？结合样本数 `m` 判断是否与泊松分布相符，并讨论为什么有限样本下 `s²` 通常不会恰好等于 `N̄`。\n3. 有源 `5 s` 与 `1 s` 相比，单窗计数的标准差 `s` 和单窗计数率的相对涨落 `s/N̄` 分别怎样变化？实测比值与 `1/√5` 是否吻合？若总曝光时间同为 `300 s`，用 300 个 `1 s` 窗和用 60 个 `5 s` 窗估计平均计数率，精度有何异同？\n4. 为什么源信号与本底之和仍服从泊松分布，而扣除本底后的净计数率不服从泊松分布？\n5. 暂停、继续或采集中换源可能怎样改变最终选入统计的窗？说明如何根据导出文件辨认部分窗和跨工况窗。\n\n## 保存、载入与带走数据\n\n仪器“保存”保留按键时两窗可读的逐窗快照，续采不改写旧记录。可在“实验记录”导出单项 CSV/JSON，或下载整场 `.nuclemu` 文件带走数据。重开整场会恢复已存记录和预设，探测器输出与采集门关闭；需从旧读数续采时，先在仪器“载入测量数据”并开启输出再继续。更多操作见 [图形实验台](gui.md)。\n",Zu=`# 康普顿散射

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
`,zu=`# 相对论电子的动量与动能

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
`,Qu=`# 卢瑟福散射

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
`,ec=`# 闪烁探测器的 γ 射线测量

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
`,tc=`# 穆斯堡尔透射谱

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
`,nc=`# 宇宙线 μ 子寿命与角分布

## 实验简介与目的

高能宇宙线与地球高层大气原子核相互作用产生大量次级 μ 子，高速 μ 子借助相对论时间膨胀得以抵达地面。部分低能 μ 子在厚塑料闪烁体中损失全部动能后停止，随后发生弱相互作用衰变放出电子或正电子；记录同一停止事件中“入射停止脉冲”与“后续衰变脉冲”的时间差分布，即可测定静止 μ 子的平均寿命。

与此同时，沿较大天顶角斜向入射的宇宙线须穿越更厚的大气层，到达地面的高能 μ 子方向强度随天顶角增大而显著减弱，在海平面几 GeV 能区可用 cos²θ 近似描述。本实验在同一工作台上配备两套独立探测支路——停止闪烁探测器配时间差谱仪，以及可从竖直向上转动天顶角的双层符合望远镜配望远镜计数器——完成微秒（µs）时间刻度与定时分辨比较、偶然本底核对、有限接受窗内的 μ 子寿命拟合，以及 0° 至 75° 天顶角相对符合计数率分布测量。

## 认识装置

在实验目录进入“宇宙线 μ 子寿命与角分布”实验，先查看“实验装置”。装置由两套彼此独立的探测支路组成：

- **寿命测量支路**：固定放置的 **停止闪烁探测器**（厚塑料闪烁块）与 **寿命定时链路** 相连，再送往 **时间差谱仪**（512 道，道号 0–511，标定后时间坐标用 µs）。在“宇宙线衰变”工况下，同一停止 μ 子的入射脉冲与后续衰变脉冲由停止探测器送入定时链路；切至“偶然参考”或“定时参考”时，寿命支路信号由定时链路按参考模式直接产生，不再来自停止探测器的宇宙线停止衰变。
- **角分布测量支路**：**双层符合望远镜** 由两片平行薄闪烁片固定在同一支架上，可从竖直向上（0°）起绕水平轴旋转设定 **天顶角**（0°–75°），仅记录同一穿越粒子先后穿过两片闪烁片的短时符合脉冲，送往 **望远镜计数器**（单道整数计数与实际曝光，默认统计窗 10 s）。

| 器材 | 作用与本课可观察量 |
|---|---|
| 停止闪烁探测器 | 固定放置的厚快闪烁体，用于阻停部分低能宇宙线 μ 子；同一停止事件先产生入射脉冲，稍后衰变时在同一敏感体内产生第二脉冲。 |
| 寿命定时链路 | 选择寿命信号模式（宇宙线衰变、偶然参考或定时参考），设定接受窗上限（8 µs、12 µs 或 20 µs，下限固定为 0.4 µs，左闭右开）、参考延迟（2 µs 或 10 µs，仅定时参考生效）与定时响应（快定时或宽响应），并独立控制送往时间差谱仪的输出开关。 |
| 时间差谱仪 | 将通过定时链路且落入当前接受窗内的两脉冲时间差脉冲分入 512 道（道号 0–511），标定后时间坐标用 µs，支持 ROI 选峰与两点线性时间刻度。 |
| 双层符合望远镜 | 两片薄闪烁片一体绕轴转动，天顶角从竖直向上（0°）量至 75° 整数度，仅记录同一穿越粒子触发的双层短时符合，并独立控制送往望远镜计数器的输出开关。 |
| 望远镜计数器 | 对双层符合脉冲作单道整数计数，并记录对应角度的 **实际曝光**（即有效测量时间）与每个统计窗的原始计数。 |

**真实实验与仿真对照**：真实的地面宇宙线 μ 子实验涉及海平面能谱与海拔依赖、正负 μ 子在吸收材料中的核俘获差异以及探测器的绝对有效面积、立体角与探测效率标定。本仿真将过程简化为同一停止事件的关联指数衰变、高斯定时展宽、有限接受窗截断、平坦偶然本底，以及具有固定相对接收锥的双层符合望远镜，以便聚焦有限窗拟合、本底扣除与相对角分布检验；界面不提供换算为绝对通量的系数或按钮。

装置动画仅用于直观辨认寿命信号模式（宇宙线衰变、偶然参考或定时参考）、固定停止探测器状态、从竖直方向起转动的双层望远镜天顶角以及两路输出开关状态，画面中的示意粒子轨迹与脉冲符号不代表真实粒子数或绝对通量，定量结论必须以两台仪器读数为准。寿命定时链路输出与望远镜符合输出各自独立启闭，时间差谱仪与望远镜计数器各自保有独立的采集门、实际曝光、保存、清空与载入控制：某路输出关闭而对应仪器采集门仍开启时，该仪器继续累计实际曝光且新增计数为零（合法零计数）；转动望远镜天顶角只影响双层符合望远镜支路，不会转动停止闪烁探测器，也不会改变时间差谱仪的采集。

## 原理与测量量

### 1. 停止 μ 子的关联衰变与偶然符合本底

静止 μ 子经弱相互作用衰变（μ⁻ → e⁻ + ν̄_e + ν_μ，μ⁺ → e⁺ + ν_e + ν̄_μ），在理想自由衰变下，同一停止事件中入射脉冲与衰变脉冲之间的真实时间间隔 U 服从指数分布：

\`\`\`text
p(U) = (1 / τ) × exp(−U / τ)        （U ≥ 0）
\`\`\`

其中 τ 为 μ 子平均寿命。实际测量中，电子学与探测器时间抖动使测得时间差 t = U + ε 附加零均值高斯展宽 ε；同时定时链路仅记录落入当前有限接受窗 [0.4 µs, t_max)（左闭右开，t_max 可选 8 µs、12 µs 或 20 µs）内的事件，窗外事件直接舍弃而不做补采。

除同一停止 μ 子产生的关联衰变对之外，穿越闪烁体的其他宇宙线或随机噪声脉冲也可能在微秒级时间窗内先后触发，形成在时间轴上均匀平坦分布的 **偶然符合本底**。将寿命信号切至“偶然参考”时，谱仪仅记录该平坦偶然项，可用于独立核对单位时间窗宽内的偶然本底水平。

### 2. 电子定时参考、µs 时间刻度与分辨率区分

将寿命信号切至“定时参考”（接受窗上限保持 20 µs）时，寿命定时链路直接产生具有已知延迟 d（2 µs 或 10 µs）的电子成对参考脉冲，不叠加宇宙线衰变或偶然本底。在“快定时”预设下分别采集 2 µs 与 10 µs 参考谱，读取两孤立峰的 ROI 峰心道号 c₁、c₂，即可建立时间差谱仪的两点线性时间刻度（单位 µs）：

\`\`\`text
b = (t₂ − t₁) / (c₂ − c₁)        （µs/道）
t(c) = t₁ + b × (c − c₁)
\`\`\`

本课时间差谱仪采用固定线性映射，改变接受窗上限或切换定时响应预设（快定时／宽响应）**均不改变道宽 b**，已建立并保存的时间刻度保持适用。必须严格区分 **道宽 b**（每道对应的时间宽度，单位 µs/道）与 **系统时间分辨率**（同一固定参考延迟下参考峰的半高全宽 FWHM ≈ 2.355 × σ，单位 µs）：切换至“宽响应”后，参考峰宽明显增大，而时间道宽保持不变。

### 3. 有限接受窗内的箱边积分拟合与截断偏差

在有限接受窗 [t_min, t_max) 内，哪些事件能被记录会影响时间差的均值。固定下限和其他条件，降低上限会截去长延迟尾部，使窗内时间差的期望值降低。另一方面，0.4 µs 的下限排除了短延迟事件，会使均值升高。平坦偶然本底则把均值拉向窗口中点。三种效应叠加后，窗内均值可能高于或低于真实寿命 τ。独立采集还存在统计涨落，短窗的样本均值未必每次都更小。**不能把窗内样本均值直接当作寿命 τ**，应按各自的接受窗拟合时间谱。

对导出的原始整数道计数（或连续等宽合并后的整数分箱计数）作本地拟合时，应保留原始整数统计权重（例如泊松最大似然拟合或合理的加权最小二乘），并在每个道箱与当前接受窗的交集区间 [a_k, b_k] 上对模型密度积分。严格模型需将指数衰减先与实测定时参考峰的高斯响应卷积，再叠加平坦偶然本底并在 [a_k, b_k] 上积分；在远离 0.4 µs 下边界的区域（定时展宽引起的边界畸变可忽略），不含定时展宽的箱边积分公式可作为清晰的独立核对：

\`\`\`text
μ_k = A × [exp(−a_k / τ) − exp(−b_k / τ)] + B × (b_k − a_k)
\`\`\`

其中 a_k、b_k 为裁切到当前接受窗后的第 k 箱左右时间边界（µs），A 为衰变幅度参数，B 为平坦偶然本底密度（次/µs，可在拟合中联立求解，也可与“偶然参考”实测本底密度交叉核对）。

### 4. 双层望远镜天顶角分布与相对方向计数率

双层符合望远镜的天顶角 θ 从 **竖直向上（0°）** 量起。对每个角度分别采集原始符合计数 N(θ) 与实际曝光 T(θ)，按泊松统计计算该方向上的符合计数率及其标准不确定度：

\`\`\`text
R(θ) = N(θ) / T(θ)        （s⁻¹）
u(R(θ)) = sqrt(N(θ)) / T(θ)        （s⁻¹）
\`\`\`

以竖直方向计数率 R(0°) 为基准归一化，得到相对方向计数率 r(θ) = R(θ) / R(0°)。对独立测得的 θ > 0° 与 0° 计数，合成竖直参考点的共同不确定度后，相对计数率的相对标准不确定度为：

\`\`\`text
u(r(θ)) / r(θ) = sqrt(1 / N(θ) + 1 / N(0°))        （θ > 0°）
\`\`\`

地面几 GeV 宇宙线 μ 子的方向强度近似满足 cos²θ 规律。双层望远镜有一定的接收张角，记录的是接收锥内不同方向的贡献。在大天顶角处，接收锥中靠近天顶的一侧贡献较大，预期的相对计数率会略高于理想单向曲线。实测的方向符合计数率 R(θ) 的单位为 s⁻¹，除以 R(0°) 后得到无量纲的相对计数率 r(θ)。装置未给出标定过的有效面积、立体角和探测效率，因此不能将读数直接换算为绝对通量。

## 测量与刻度

**规范切换原则**：每次改变寿命信号、接受窗上限、参考延迟、定时响应或望远镜天顶角前，都应先对需要保留数据的仪器执行 **暂停、保存并清空**，防止不同工况的数据混采在同一份记录中。两台仪器相互独立，保存前请核对当前仪器名称、工况参数与实际曝光。

1. **电子定时参考刻度与定时响应比较**：
   - 在装置页开启 **寿命定时链路** 输出（可暂保持望远镜输出关闭），选择寿命信号“定时参考”、接受窗上限 **20 µs**、定时响应“快定时”。
   - 在“时间差谱仪”中分别于参考延迟 **2 µs** 与 **10 µs** 各定时采集 10 s，每谱测完先保存再清空。
   - 在时间差谱仪右栏“谱分析”中读取 2 µs 与 10 µs 两孤立峰的 ROI 峰心道号 c₁、c₂，建立并保存两点线性时间刻度（单位 µs），并由导出数据求出快定时参考峰的 FWHM（µs）。
   - 将定时响应切至“宽响应”、参考延迟设回 **2 µs**，定时采集 10 s 并保存、清空，确认同一时间刻度保持适用、道宽未变而峰宽明显增大；随后切回“快定时”。
2. **偶然参考本底与不同接受窗寿命谱采集**：
   - 保持“快定时”与已保存的时间刻度，在接受窗上限 **20 µs** 下将寿命信号切至“偶然参考”，在时间差谱仪定时采集 120 s，保存并清空。
   - 将寿命信号切至“宇宙线衰变”，先在 **20 µs** 接受窗下定时采集 120 s，保存并清空；再将接受窗上限切换为 **8 µs**，单独定时采集 120 s，保存并清空（可选补测 12 µs 接受窗对照谱）。
3. **双层望远镜天顶角相对计数率测量**：
   - 可关闭寿命定时链路输出以专心测量角分布，也可在任意时段同时开启两路输出验证两台仪器互不干扰。
   - 开启 **双层符合望远镜** 输出，依次将天顶角设为 **0°、15°、30°、45°、60°、75°**，每个角度在“望远镜计数器”定时采集 60 s；每次换角前先暂停、保存并清空，确保每个角度的导出记录独立保留对应的天顶角、实际曝光与原始整数计数。
4. **导出存档与跨窗 CSV 汇总**：
   - 从“实验记录”导出全部所需道谱、计数器记录（CSV/JSON）与时间刻度，或下载整场 \`.nuclemu\` 文件用于本地拟合。
   - **单项交换 CSV 的跨窗处理**：从“实验记录”勾选单项记录导出的交换 CSV 按采样窗逐行写出；对时间差谱仪，须按道号（\`channel\`）跨全部采样窗（\`window\`）累加 \`counts\`，而每个 \`window\` 的 \`exposure_s\` 只计一次再求和为总实际曝光；对望远镜计数器，按采样窗汇总各窗计数与 \`exposure_s\` 得到总计数和总实际曝光。

时间差谱仪共有 512 道（无量纲道号 0–511），完成两点时间刻度并开启物理轴后时间坐标用 µs 显示，导出包含全道及零计数道；望远镜计数器为单道 0 整数计数。多仪器独立启停、保存截止点、载入与重开通用操作见[图形实验台](gui.md)。

## 一次课堂测量

1. 在装置页开启寿命定时链路输出，设为“定时参考”、接受窗上限 **20 µs**、“快定时”。在时间差谱仪分别于参考延迟 **2 µs** 与 **10 µs** 各定时采集 10 s，保存为 \`REF-2-FAST\` 与 \`REF-10-FAST\`（先保存再清空），由两峰 ROI 重心建立并保存时间刻度 \`TCAL\`。
2. 将定时响应切至“宽响应”、参考延迟设回 **2 µs**，在时间差谱仪定时采集 10 s 保存为 \`REF-2-BROAD\` 并清空，对比快定时与宽响应参考峰宽；随后切回“快定时”。
3. 保持接受窗上限 **20 µs** 与“快定时”，将寿命信号切至“偶然参考”，在时间差谱仪定时采集 120 s 保存为 \`ACC-20\` 并清空。
4. 将寿命信号切至“宇宙线衰变”，先在 **20 µs** 接受窗下定时采集 120 s 保存为 \`MUON-20\` 并清空；再将接受窗上限切换为 **8 µs**，定时采集 120 s 保存为 \`MUON-8\` 并清空。
5. 关闭寿命定时链路输出（或保持独立），开启双层符合望远镜输出。在望远镜计数器依次于天顶角 **0°、15°、30°、45°、60°、75°** 各定时采集 60 s，分别保存为 \`ANG-0\`、\`ANG-15\`、\`ANG-30\`、\`ANG-45\`、\`ANG-60\`、\`ANG-75\`（每角测完先暂停、保存再清空）。
6. 从“实验记录”导出全部道谱与计数记录（CSV/JSON）及时间刻度 \`TCAL\`，并下载整场 \`.nuclemu\` 存档用于本地拟合与作图。

不同次采集存在泊松统计涨落，不要求复现同一组随机整数；重开实验后应以已保存记录的截止曝光与导出原始数据填表。

## 原始记录表

日期：________　记录人：________　设备：________

时间刻度名称（\`TCAL\`）：________　刻度斜率（道宽 b） / (µs/道)：________　零点截距 / µs：________

### 表 1：电子定时参考刻度与定时响应记录（接受窗上限 20 µs，10 s）

| 记录名 | 定时响应 | 参考延迟 / µs | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算时间 / µs | 参考峰 FWHM / µs |
|---|---|---:|---:|---|---:|---:|---:|---:|
| REF-2-FAST | 快定时 | 2 | | | | | | |
| REF-10-FAST | 快定时 | 10 | | | | | | |
| REF-2-BROAD | 宽响应 | 2 | | | | | | |

### 表 2：偶然参考本底与不同接受窗停止衰变谱记录（快定时，120 s）

| 记录名 | 寿命信号 | 接受窗 / µs | 实际曝光 / s | 窗内原始总计数 | 窗内样本均值 / µs | 拟合本底密度 B / (次/µs) | 拟合寿命 τ ± u(τ) / µs |
|---|---|---|---:|---:|---:|---:|---:|
| ACC-20 | 偶然参考 | [0.4, 20) | | | | | —（平坦偶然本底） |
| MUON-20 | 宇宙线衰变 | [0.4, 20) | | | | | |
| MUON-8 | 宇宙线衰变 | [0.4, 8) | | | | | |

### 表 3：双层望远镜天顶角符合计数记录（60 s）

| 记录名 | 天顶角 θ / ° | cos²θ | 实际曝光 T / s | 原始计数 N | 计数率 R ± u(R) / s⁻¹ | 相对计数率 r(θ) = R(θ)/R(0°) | u(r(θ)) |
|---|---:|---:|---:|---:|---:|---:|---:|
| ANG-0 | 0 | 1.0000 | | | | 1.0000 | —（参考基准） |
| ANG-15 | 15 | 0.9330 | | | | | |
| ANG-30 | 30 | 0.7500 | | | | | |
| ANG-45 | 45 | 0.5000 | | | | | |
| ANG-60 | 60 | 0.2500 | | | | | |
| ANG-75 | 75 | 0.0670 | | | | | |

填表时须使用各已保存记录的截止曝光与导出原始数据；未采集或未保存的测点标“缺测量依据”，不得补零。

## 数据处理与讨论

1. **µs 时间刻度与道宽／分辨率辨析**：由 \`REF-2-FAST\` 与 \`REF-10-FAST\` 给出两点线性时间刻度方程、道宽 b（µs/道）及其统计不确定度；分别计算 \`REF-2-FAST\` 与 \`REF-2-BROAD\` 参考峰的 FWHM 与 σ（µs），说明为何切换定时响应预设仅改变时间分辨率而不改变道宽。
2. **偶然本底检验与有限接受窗寿命拟合**：
   - 检验 \`ACC-20\` 在 [0.4, 20) µs 窗内是否呈均匀平坦分布，计算每单位时间的偶然本底密度及不确定度，并与 \`MUON-20\` 远尾端（如 14–20 µs）及联立拟合得到的本底项比较；
   - 将 \`MUON-20\` 与 \`MUON-8\` 的原始整数计数（或等宽合并的整数分箱）绘制在同一张半对数图（纵轴为每单位时间分箱计数，横轴为时间 µs）上，分别在各自接受窗内用箱边积分模型拟合原始计数，给出两个窗口下的拟合寿命 τ ± u(τ)（注明是否采用实测提示响应卷积以及远离 0.4 µs 下边界的无展宽核对结果），并与公开 PDG 自由 μ 子平均寿命比较；
   - 比较 \`MUON-20\` 与 \`MUON-8\` 的接受窗样本均值与拟合寿命，结合下限切除短延迟、固定下限时缩短上限削去长延迟尾以及平坦偶然本底拉向窗口中点三方面影响，定量解释为何两者样本均值均不能替代拟合寿命 τ（且总偏差方向须随具体工况判断），并讨论同等曝光下，将接受窗上限降至 8 µs 为何通常会增大单谱拟合 τ 的统计不确定度。独立采集的两次拟合误差是否一定按这个顺序排列？
3. **天顶角相对方向计数率与 cos²θ 检验**：
   - 绘制相对计数率 r(θ) 随天顶角 θ（或 cos²θ）的变化图，附上包含竖直参考点共同不确定度的误差棒，并叠加理想 cos²θ 曲线；
   - 比较各角度的相对计数率与理想 cos²θ 曲线。计算 r(75°) 与 cos²75° 的差，看看这个差相当于几个标准不确定度 u(r(75°))。本次测量能否说明该点显著偏离理想曲线？讨论有限接收张角和统计涨落可能怎样影响结果。
   - 说明为何本实验只能报告相对方向计数率，而不能由表 3 直接换算地面宇宙线的绝对通量；若要在真实实验中测定绝对方向强度，还须补充哪些标定物理量？
4. **物理思考**：
   - 为什么停止闪烁体记录的延迟谱呈指数衰减并叠加平坦本底，而仅含无关脉冲的“偶然参考”只呈现平坦分布？如果把接受窗下限从 0.4 µs 进一步向零点逼近，真实实验中可能会引入哪些干扰？
   - 在同时开启两套支路测量时，转动双层望远镜天顶角是否会影响停止闪烁探测器记录的寿命谱？若关闭某路输出开关但保持对应仪器采集门开启，该段时间的曝光和零计数在物理与记录语义上分别代表什么？

## 公开参考

- [MIT Junior Lab — Cosmic-Ray Muon Lifetime & Angular Distribution (Exp. 14, §§II–III & App. C)](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/dba397e119acfe92807caeb1509c401e_MIT8_13-14F16-S17exp14.pdf)（停止闪烁体寿命测量、偶然本底与双层望远镜角分布教学背景）
- [TeachSpin Muon Physics Manual](https://manualzilla.com/doc/5963717/teachspin-muon-physics-manual?page=15)（台式 μ 子寿命定时链路与有限接受窗实验背景）
- [Particle Data Group (PDG) — Muon Summary (S004)](https://pdgprod.lbl.gov/pdgprod/pdgLiveJson/Particle.action?home=&node=S004)（自由 μ 子平均寿命公开标准值）
- [Particle Data Group (PDG) — Cosmic Rays Review](https://pdg.lbl.gov/2021/reviews/rpp2021-rev-cosmic-rays.pdf#page=8)（海平面几 GeV 宇宙线 μ 子 cos²θ 方向强度近似背景）
`,sc=`# 正电子湮没寿命谱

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
`,ic=`# X 射线能谱与衰减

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
`,oc=`# 本地浏览器实验台

在仓库目录运行 \`python -m nuclemu gui\`，本机服务会打开浏览器实验目录。保持终端打开，结束时按 Ctrl+C 停止服务；已安装的包也可直接运行 \`nuclemu gui\`。

## 选择课程与装置

先在实验目录页浏览各课简介；每张课程卡底部在“进入实验”上方提供“查看文档”按钮。点击“查看文档”无需打开实验即可直接进入“课程文档”阅读页，可在“课程”下拉框切换不同课程，点击文内手册链接查看关联说明后用“返回实验资料”回到原章节，点击“返回实验目录”回到原目录浏览位置；在多于一门课程时还可点击“对照阅读”在不开启实验的情况下分左右两栏并排查阅两门不同课程，分别通过“左栏课程”“右栏课程”切换文档、通过每栏顶部的“章节”下拉框快速跳转，点击“退出对照”返回单栏阅读。点击“进入实验”开始新实验；进入实验后，完整学生手册仍可随时从左栏“实验资料”阅读。新实验默认为空源座；有箔架、吸收体支架、散射体或散射靶架的实验默认为空箔架、空吸收体、无散射体或无靶，源与样品分别装入。左栏依次切换装置、绑定仪器、实验记录和实验资料；右栏“操作面板”用于修改开放参数，“装置介绍”用于查看所选器材说明，右上“装置与接线”提供整机连接概览。选择探测器后仍停留在装置页，选择读出仪器后可点击“打开仪器”。

探测输出开关控制送往仪器的电信号，仪器自身的“开始／继续”与“暂停”控制采集门。输出关闭但采集门开启时，仪器仍累计**实际曝光**（即有效测量时间），但新增计数为零；β 吸收、放射性计数统计、康普顿散射、卢瑟福散射、相对论电子的动量与动能、闪烁探测器的 γ 射线测量、X 射线能谱与衰减、穆斯堡尔透射谱与正电子湮没寿命谱中空源座（或源移出）而探测输出开启用于测量本底（康普顿散射与卢瑟福散射亦可装源无靶核对本底），活化与半衰期中样品处于“移出”空架位置且探测器输出开启用于测量本底，宇宙线 μ 子寿命与角分布中可在寿命支路切换“偶然参考”核对平坦偶然本底。顶栏“仿真”可调整仿真倍率（每现实秒推进的仿真秒数），所有数据分析均以仪器记录的实际曝光为准。

装置动画仅用于直观辨认当前器材状态，转臂角度按装置设置显示。粒子与环境短迹仅作定性示意，不参与测量抽样；开闭动画不会改变任何测量读数。

## 采集与查看资料

同一装置可接入多台仪器。切换仪器只改变当前查看的面板，其他已经开门的仪器仍会采集。保存前请核对仪器名称和实际曝光。没有专用教材时，“实验资料”显示这门课的说明和操作步骤。

如果工作台提示统计窗过短或一次需要结算的采样区间过多，仿真会暂停，已结算的读数保留。可以延长统计窗、降低仿真倍率或暂停相应仪器，再点“恢复仿真”。也可以先保存读数并下载整场实验。

仪器默认普通采集模式，空数据时按“开始测量”，已有曝光时按“继续测量”，暂停后已有读数保留。定时与定计数模式在当前仪器面板设置目标，针对本轮累计曝光或累计计数；定计数在完整统计窗末判断，最终计数可能略高于目标，分析须使用实际读数。暂停或到达目标上限时均不会自动保存。

多道谱仪右栏可在“采集”和“谱分析”间切换，采集状态与暂停按钮始终可达。选定当前谱或已保存谱后，输入 ROI 起止道（含两端）并点击“计算 ROI 重心”。重心按区内计数加权，区内计数为零时无法求出。结果对应本次所选谱、道界、截止曝光与刻度；续采或更改选区、刻度后，请主动重算。需要重开后复算时，请先保存原谱。

建立两点刻度时，按道号从小到大填写两点，物理值使用谱仪标出的单位。α 实验、康普顿散射、相对论电子的动量与动能与闪烁探测器的 γ 射线测量的横轴均为能量，单位为 MeV；X 射线能谱与衰减的横轴同样为能量，单位为 keV；穆斯堡尔透射谱的多道定标器使用 0–511 道，横轴为速度，单位为 mm/s；正电子湮没寿命谱配备三台独立谱仪，起始臂能谱仪与停止臂能谱仪使用 0–511 道、横轴为能量（keV），时间差谱仪使用 0–1023 道、横轴为时间（ns）；宇宙线 μ 子寿命与角分布的时间差谱仪使用 0–511 道，横轴为时间，单位为 µs。应用后手动保存刻度，尚未关联刻度且适用的已保存谱会关联本次刻度。有效刻度将整个道号范围映射为物理坐标；没有适用刻度时，仍可读取道谱和 ROI 道重心。

在相对论电子的动量与动能实验中，磁谱仪选动量与多道能量谱仪为两套独立观测，能量刻度仅取决于探测器与多道电子学，切换磁感应强度或弯转半径后原刻度保持有效。在闪烁探测器的 γ 射线测量中，能量刻度按所选谱本身记录的采集高压判断是否适用：在 900 V 下新采的谱不适用 800 V 刻度并自动退回道号显示，而此前在 800 V 保存的谱即便面板旋钮已改至 900 V 仍适用该 800 V 刻度；若同一份谱混采了多个不同高压，即便再把旋钮切回 800 V 也仍无有效刻度。在 X 射线能谱与衰减中，能量刻度以 keV 为单位，仅取决于固定增益的硅 PIN 探测器与多道电子学，切换源模式、吸收材料或片数后原刻度保持适用（取决于所选谱是否已关联或应用有效刻度）。在穆斯堡尔透射谱中，两点线性速度刻度仅用于单程等加速度谱，并按所选谱记录的最大驱动速度与驱动模式绑定：同一单程扫描工况下切换不同吸收体保持适用，改变最大驱动速度或切换至往返模式后，新谱自动退回道号显示而原工况已保存的历史谱仍保留各自绑定的刻度；仪器同时仅维护一份当前生效刻度，若在另一速度范围应用了新刻度后再切回原范围采集新谱，须先从“实验记录”导出原刻度 JSON 并点击“载入刻度”（或重新填写两点并点击“应用刻度”）；往返谱按原始道号显示供导出分程分析。此外，穆斯堡尔共振呈现透射低谷而非正峰，应先导出空吸收体谱与样品谱在本地基线归一并定位谷心，再回填道号完成两点速度刻度。在正电子湮没寿命谱中，三台谱仪（起始臂能谱仪、停止臂能谱仪、时间差谱仪）均使用空条件固定映射刻度，切换样品、能窗、停止参考延迟或定时响应预设后已建刻度保持适用；定时链路的单一输出开关同时启闭三路信号，三台谱仪各自独立启停、累计实际曝光、保存与导出，且收紧双能窗只筛选时间差谱中的同一事件对、不剪切两台单臂能谱仪的全能谱。在宇宙线 μ 子寿命与角分布中，时间差谱仪（0–511 道，µs）同样使用空条件固定线性映射，切换寿命信号、接受窗上限（8/12/20 µs）或定时响应预设后已建 µs 时间刻度保持适用。叠加的参考谱按其自身的刻度和工况判断。前五门能谱课与正电子湮没寿命谱的时间差谱仪使用 0–1023 道，穆斯堡尔透射谱、正电子湮没寿命谱的两台单臂能谱仪与宇宙线 μ 子寿命与角分布的时间差谱仪使用 0–511 道，导出均包含全道及零计数道。具体步骤见[α学生章](alpha.md)、[康普顿散射学生章](compton.md)、[相对论电子学生章](relativistic.md)、[闪烁探测器 γ 测量学生章](scintillation.md)、[X 射线能谱与衰减学生章](xray.md)、[穆斯堡尔透射谱学生章](mossbauer.md)、[正电子湮没寿命谱学生章](pals.md)和[宇宙线 μ 子寿命与角分布学生章](muon.md)。

在 β 吸收与放射性计数统计中，计数器面板左侧为 A 通道、右侧为 B 通道，是仿真提供的同工况并行独立重复采样教学机制。每通道大读数下方设置本通道单次曝光窗长，大读数显示最近一个完整曝光窗的计数（尚无完整窗时显示“—”），下方列表逐行记录窗号、实际曝光与整数计数。整机共用一组“开始测量／继续测量”“暂停测量”控制与右栏共同采集模式/目标，保存、清空和载入均一次作用于整台计数器。运行中修改窗长时，当前窗按原长收完，下一窗启用新值；采集中换源或（适用时）换箔会使跨越变更时刻的窗包含前后工况。工作台只保存原始整数计数与实际曝光，本底扣除在本地完成。具体测量步骤见[β学生章](beta.md)和[计数统计学生章](counting.md)。

在卢瑟福散射中，散射计数器采用单窗计数模式，同样显示最近完整曝光窗的大读数及逐窗实际曝光与整数计数，支持手动、定时与定计数采集。建议每完成一个散射角先暂停保存并清空后再转动探测器；若在采集中途改角，跨变更时刻的统计窗会混合前后角度工况。工作台同样仅导出原始整数计数与实际曝光，本底扣除与角分布分析在本地完成。具体测量步骤见[卢瑟福散射学生章](rutherford.md)。

在闪烁探测器的 γ 射线测量中，同一台 NaI(Tl) 闪烁探测器的单一输出开关同时向“多道谱仪”与“积分计数器”供出同批脉冲信号，两台仪器分别拥有独立的采集门、模式设置、保存、清空与载入控制。高压扫描与甄别阈值扫描在积分计数器上逐点完成，能谱标定与铅吸收衰减在多道谱仪上完成；切换查看另一台仪器不会暂停已经开门的仪器，保存前请核对仪器名称与工况。

在活化与半衰期中，富集 ¹⁰⁹Ag 箔与天然银箔两片银箔保留独立库存，样品依次经历照射、转移、等待并进入“计数就绪”几何；单窗计数器（默认 10 s 窗）逐窗记录窗号、实际曝光、绝对实验室时间起止与通道 0 整数总计数。请区分顶栏“暂停仿真”（冻结实验室时钟与照射/转移/等待/衰变）与仪器“暂停采集”（仅关采集门，样品继续衰变）；常规分组计数应待“计数就绪”后再开门，本底扣除与半衰期拟合在本地完成。具体测量步骤见[活化与半衰期学生章](activation.md)。

在宇宙线 μ 子寿命与角分布中，寿命定时链路（绑定 512 道 µs 时间差谱仪）与双层符合望远镜（绑定单道 0 望远镜计数器，默认 10 s 窗）拥有各自独立的输出开关与仪器采集门，互不干扰。每改变一次望远镜天顶角或寿命接受窗，均建议先暂停、保存并清空对应仪器；望远镜仅导出各天顶角的原始整数计数与实际曝光，相对方向计数率与寿命拟合在本地完成。

进入实验后，从左栏“实验资料”可随时阅读与目录页“课程文档”及独立手册一致的正文；采集中切去阅读不会暂停仪器，点击“返回实验”即可回到原页面，返回后请注意核对新增曝光与当前操作对象。键盘焦点位于“采集／谱分析”页签时，可用左右方向键或 Home、End 键切换。同一实验若在多个页面打开，未修改的采集设置会跟随已应用值；正在编辑时若另一页更新了设置，应先核对并重新应用，再开始采集。

## 保存、清空和载入测量

点击仪器“保存”会打开命名窗口，预填实验短码与时间，可接受、修改或取消。命名窗口显示按“保存”那一刻的截止曝光，命名期间仪器可继续采集；稍后确认仍保留按键时的截止快照，取消则不新增记录。后续续采不会改写已保存记录，同一轮在 3 s 与 5 s 分别保存得到的是共享前 3 s 的重叠累计快照，不能当作独立曝光相加。β 吸收与计数统计的计数器一次保存 A、B 两通道读数，允许两侧行数不同；表中已有计数的部分曝光窗按实际值保留，不补成完整窗，真正 0 s 且无读数的一侧留空不造记录。

在“实验记录”中可为记录改名（同名记录按内部稳定身份区分，改名不影响刻度或来源关联）。清空仪器时，若存在未保存读数，系统提供“保存并清空”“直接清空”“取消”三个选项；零计数但已有实际曝光也属于有效测量数据。β 吸收与计数统计的清空同时作用于 A、B 两通道，保留各通道窗长与预设。

点击仪器“载入测量数据”可从本场记录或本地文件恢复相符的仪器读数，再从恢复值继续测量。若目标已有曝光，系统会先询问是否覆盖，取消或文件无效时保留原读数。整机计数记录一次恢复 A、B，缺测侧留空；若有部分曝光窗，先按原定窗长收完该窗，再采用仪器已应用的后续窗长。只需对照时可用“叠加参考谱”；只需换算道号时用“载入刻度”。

## 下载与重开

“实验记录”的“导入记录”仅将文件加入本场缓存，不改变当前仪器读数。每条记录按类型、仪器与实际曝光标识，可展开核对工况；勾选后点击“导出所选”，单项导出为 CSV 或 JSON（刻度为 JSON），多项打包为 ZIP。β 吸收与计数统计的整机记录在导入列表中显示为一条记录，同时保留 A、B 两通道数据。

道谱 CSV 的 \`quantity\`、\`unit\`、\`coordinate\` 分别记录物理量、单位和该道的物理坐标。没有适用刻度时，坐标留空，原道号和计数仍可用于分析；纯计数记录的三列均留空。导入时请使用“导出所选”生成的单项文件。当前工作台只接受当前格式的实验、测量记录和刻度，早期版本文件会被拒绝。

通过“下载整场实验”或顶部“文件 → 保存实验”可下载 \`.nuclemu\` 文件，包含本场全部已保存记录、装置末态、采集轮次与设置变更历史（勾选框仅影响单项导出）。未手动保存的采集轮次仅留存曝光元数据，没有原始读数，不能补零。默认下载文件名带实验短码（α 能损为 \`AEL\`，β 吸收为 \`BABS\`，放射性计数统计为 \`RCS\`，康普顿散射为 \`COMP\`，卢瑟福散射为 \`RUTH\`，相对论电子的动量与动能为 \`REL\`，闪烁探测器的 γ 射线测量为 \`GSC\`，X 射线能谱与衰减为 \`XSA\`，穆斯堡尔透射谱为 \`MOSS\`，活化与半衰期为 \`AHL\`，正电子湮没寿命谱为 \`PALS\`，宇宙线 μ 子寿命与角分布为 \`MUON\`）与现实保存时间；导入按文件内容校验，不依赖文件名。

文件菜单依次提供“载入实验”“保存实验”“退出实验”。退出时若存在未下载数据会询问“退出前是否保存实验？”，提供“保存”“放弃”“取消”；取消返回当前实验；若取消保存或软件报告写入失败，当前实验不会退出。发起下载后请确认文件已下载到手，再按“确认退出”。重新载入 \`.nuclemu\` 后仪器处于待机状态、当前曝光从 0 s 开始，可先浏览已保存记录。例如 3 s 保存后续采至 5 s 但未保存，重开只保留 3 s 测量与这一轮曾到 5 s 的元数据，不会自动载入快照；若需在旧读数基础上续采，请在仪器界面显式执行“载入测量数据”。
`,Nr=new Map([["activation",Uu],["muon",nc],["alpha",Gu],["beta",Yu],["counting",Ju],["compton",Zu],["rutherford",Qu],["relativistic",zu],["scintillation",ec],["mossbauer",tc],["pals",sc],["xray",ic]]),rc=new Map([...[...Nr].map(([e,t])=>[`${e}.md`,t]),["gui.md",oc]]);function ii(e){return rc.get(e)??""}function ac(e){return Nr.get(e.id)??[...new Set([e.description,...e.guide].filter(t=>t.trim()))].join(`

`)}function lc(e,t){const n=[],s=/(`[^`]+`|\*\*[^*]+\*\*|\[([^\]]+)\]\(([^)]+)\))/g;let i=0;for(const o of e.matchAll(s))n.push(e.slice(i,o.index)),o[0].startsWith("`")?n.push(Ne("code",o[0].slice(1,-1))):o[0].startsWith("**")?n.push(Ne("strong",o[0].slice(2,-2))):/^https?:\/\//i.test(o[3])?n.push(Ne("a",{href:o[3],target:"_blank",rel:"noopener noreferrer"},o[2])):t&&ii(o[3])?n.push(Ne("button",{type:"button",class:"reader-document-link",onClick:()=>t(o[3])},o[2])):n.push(o[2]),i=o.index+o[0].length;return n.push(e.slice(i)),n}const uc=Le({emits:["document"],props:{source:{type:String,default:""},blocks:Array,headingPrefix:{type:String,default:""}},setup(e,{emit:t}){const n=z(()=>e.blocks??Vr(e.source)),s=i=>lc(i,o=>t("document",o));return()=>Ne("div",{class:"markdown-body"},n.value.map(i=>{if(i.kind==="image")return Ne("figure",[Ne("img",{src:i.src,alt:i.alt}),Ne("figcaption",i.alt)]);if(i.kind==="heading")return Ne("h"+i.level,{id:e.headingPrefix+i.id},s(i.text));if(i.kind==="paragraph")return Ne("p",s(i.text));if(i.kind==="code")return Ne("pre",[Ne("code",i.text)]);if(i.kind==="list")return Ne(i.start===void 0?"ul":"ol",{start:i.start},i.items.map(o=>Ne("li",[...s(o.text),o.code===void 0?null:Ne("pre",[Ne("code",o.code)])])));if(i.kind==="table")return Ne("div",{class:"reader-table",tabindex:0,role:"region","aria-label":"学生记录表，可横向滚动"},[Ne("table",[Ne("thead",[Ne("tr",i.rows[0].map(o=>Ne("th",{scope:"col"},s(o))))]),Ne("tbody",i.rows.slice(1).map(o=>Ne("tr",o.map(r=>Ne("td",s(r))))))])])}))}}),Er=At(uc,[["__scopeId","data-v-7711e68f"]]),cc=["id","aria-labelledby"],dc={class:"section-title student-page-heading"},fc=["id"],mc={key:0,id:"student-page-status"},_c=["id"],hc={key:3,class:"section-picker"},pc=["for"],vc=["id","value"],gc=["value"],bc={key:0,"aria-label":"实验资料目录",class:"student-page-contents"},yc=["aria-current","onClick"],kc=["aria-labelledby"],xc=["id"],wc={key:1},Mc=Le({__name:"StudentPage",props:{course:{},status:{},active:{type:Boolean},readerId:{default:"student-page"},compact:{type:Boolean}},emits:["back"],setup(e,{emit:t}){const n=e,s=t,i=z(()=>n.readerId!=="student-page"),o=z(()=>i.value?n.readerId+"-":""),r=J(),a=J(),l=J(),c=J(""),d=J("");let p=0,x=-1;async function b(F){ii(F)&&(d.value||(p=a.value?.scrollTop??0,x=[...l.value?.querySelectorAll(".reader-document-link")??[]].indexOf(document.activeElement)),d.value=F,await Fe(),a.value?.scrollTo(0,0),v(),r.value?.focus({preventScroll:!0}))}async function E(){d.value="",await Fe(),a.value?.scrollTo(0,p),v(),(l.value?.querySelectorAll(".reader-document-link")[x]??a.value)?.focus({preventScroll:!0})}function v(){if(!n.active)return;const F=a.value,O=[...l.value?.querySelectorAll("h2")??[]];if(!F||!O.length){c.value="";return}const S=F.getBoundingClientRect().top+24,te=F.scrollTop>0&&F.scrollTop+F.clientHeight>=F.scrollHeight-2;c.value=(te?O.at(-1):O.filter(ce=>ce.getBoundingClientRect().top<=S).at(-1)??O[0]).id}async function T(){await Fe(),v()}_t(()=>{T(),window.addEventListener("resize",v)}),rt(()=>{window.removeEventListener("resize",v)});const I=z(()=>ii(d.value)||ac(n.course)),$=z(()=>d.value==="gui.md"?"图形操作说明":d.value&&d.value!==n.course.id+".md"?/^#\s+(.+)$/m.exec(I.value)?.[1]??"实验资料":i.value?n.course.title:"实验资料");Ie(I,T,{flush:"post"}),Ie(()=>n.compact,T,{flush:"post"}),Ie(()=>n.active,F=>{F&&T()},{flush:"post"}),Ie(()=>n.course.id,()=>{d.value="",c.value="",p=0,x=-1,a.value?.scrollTo(0,0)});const A=z(()=>Vr(I.value)),V=z(()=>Wu(A.value).map(F=>({...F,id:o.value+F.id})));function U(F){c.value=F;const O=l.value?.querySelector("#"+F);if(O&&a.value){const S=Math.max(0,a.value.scrollTop+O.getBoundingClientRect().top-a.value.getBoundingClientRect().top-16);a.value.scrollTo(0,S),O.tabIndex=-1,O.focus({preventScroll:!0})}}return(F,O)=>(m(),_("section",{id:e.readerId,class:Ge(["page student-reader",{compact:e.compact}]),"aria-labelledby":e.readerId+"-title"},[u("header",dc,[u("h2",{ref_key:"title",ref:r,id:e.readerId+"-title",tabindex:"-1",class:Ge({"reader-title-label":i.value&&!d.value})},N($.value),11,fc),yi(F.$slots,"controls",{},void 0,!0),e.status?(m(),_("span",mc,N(e.status),1)):H("",!0),d.value?(m(),_("button",{key:1,id:i.value?void 0:"reader-back-to-lesson",onClick:E},"返回实验资料",8,_c)):H("",!0),i.value?H("",!0):(m(),_("button",{key:2,id:"student-page-back",onClick:O[0]||(O[0]=S=>s("back"))},"返回实验")),e.compact&&V.value.length?(m(),_("div",hc,[u("label",{for:e.readerId+"-sections"},"章节",8,pc),u("select",{id:e.readerId+"-sections",value:c.value,onChange:O[1]||(O[1]=S=>U(S.target.value))},[(m(!0),_(ne,null,ue(V.value,S=>(m(),_("option",{key:S.id,value:S.id},N(S.title),9,gc))),128))],40,vc)])):H("",!0)]),u("div",{class:Ge(["student-page-layout",{"text-materials":!V.value.length}])},[V.value.length&&!e.compact?(m(),_("nav",bc,[(m(!0),_(ne,null,ue(V.value,S=>(m(),_("button",{key:S.id,"aria-current":c.value===S.id?"location":void 0,type:"button",onClick:te=>U(S.id)},N(S.title),9,yc))),128))])):H("",!0),u("div",{ref_key:"scroller",ref:a,class:"student-page-scroll",tabindex:"0",role:"region","aria-labelledby":e.readerId+"-title",onScrollPassive:v},[u("article",{ref_key:"body",ref:l,id:e.readerId+"-body",class:"student-page-body"},[I.value?(m(),Ke(Er,{key:0,blocks:A.value,"heading-prefix":o.value,onDocument:b},null,8,["blocks","heading-prefix"])):(m(),_("p",wc,"这门课程暂无学生资料。"))],8,xc)],40,kc)],2)],10,cc))}}),oi=At(Mc,[["__scopeId","data-v-87f202fd"]]),$c={id:"catalog-documents","aria-labelledby":"catalog-documents-title"},Rc={class:"documents-header"},Cc=["aria-pressed"],Sc={class:"course-picker"},Ac={for:"catalog-left-course"},Tc=["value"],Vc=["value","disabled"],Nc={class:"course-picker"},Ec=["value"],Ic=["value","disabled"],Oc=Le({__name:"CatalogDocuments",props:{courses:{},primary:{},secondary:{}},emits:["change","back"],setup(e,{emit:t}){const n=e,s=t,i=J();_t(async()=>{await Fe(),i.value?.focus({preventScroll:!0})});function o(){const r=n.secondary?void 0:n.courses.find(a=>a.id!==n.primary.id);s("change",n.primary.id,r?.id)}return(r,a)=>(m(),_("section",$c,[u("header",Rc,[u("h1",{id:"catalog-documents-title",ref_key:"heading",ref:i,tabindex:"-1"},"课程文档",512),e.courses.length>1?(m(),_("button",{key:0,type:"button","aria-pressed":!!e.secondary,onClick:o},N(e.secondary?"退出对照":"对照阅读"),9,Cc)):H("",!0),u("button",{type:"button",onClick:a[0]||(a[0]=l=>s("back"))},"返回实验目录")]),u("div",{class:Ge(["document-panes",{comparison:e.secondary}])},[Ee(oi,{"reader-id":"catalog-left",course:e.primary,active:"",compact:!!e.secondary},{controls:dn(()=>[u("div",Sc,[u("label",Ac,N(e.secondary?"左栏课程":"课程"),1),u("select",{id:"catalog-left-course",value:e.primary.id,onChange:a[1]||(a[1]=l=>s("change",l.target.value,e.secondary?.id))},[(m(!0),_(ne,null,ue(e.courses,l=>(m(),_("option",{key:l.id,value:l.id,disabled:l.id===e.secondary?.id},N(l.title),9,Vc))),128))],40,Tc)])]),_:1},8,["course","compact"]),e.secondary?(m(),Ke(oi,{key:0,"reader-id":"catalog-right",course:e.secondary,active:"",compact:""},{controls:dn(()=>[u("div",Nc,[a[3]||(a[3]=u("label",{for:"catalog-right-course"},"右栏课程",-1)),u("select",{id:"catalog-right-course",value:e.secondary.id,onChange:a[2]||(a[2]=l=>s("change",e.primary.id,l.target.value))},[(m(!0),_(ne,null,ue(e.courses,l=>(m(),_("option",{key:l.id,value:l.id,disabled:l.id===e.primary.id},N(l.title),9,Ic))),128))],40,Ec)])]),_:1},8,["course"])):H("",!0)],2)]))}}),Pc=At(Oc,[["__scopeId","data-v-94d286b4"]]),Fc={fill:"none",stroke:"#95a4af","stroke-width":"1.2","stroke-linejoin":"round"},Bc={key:0},Dc=["y"],Lc=["transform"],Kc=["transform"],Hc=["height"],jc=["y"],qc=["d"],Xc=["transform","data-sheet"],Wc=["transform"],Uc=["d"],Gc=["data-material"],Yc=["x","width","y","height","fill"],Jc={key:0},Zc=["d"],zc={y:"-41",class:"material"},Qc=["data-phase"],ed=["cx"],td=["d"],nd=["transform"],sd=["transform"],id=["fill"],od=["transform","d","stroke"],rd=["transform"],ad={y:"5"},ld=["d"],ud=["d"],cd={key:0,d:"M-16 0v54M16 0v54",class:"axis"},dd=["d"],fd=["transform","data-angle"],md=["width"],_d=["transform"],hd=["y","height"],pd={key:2,r:"8",fill:"#f6f9fa"},vd=["transform","data-target"],gd={key:0,r:"17",fill:"url(#foil)"},bd=["fill","stroke"],yd={key:2,d:"M-11 0h22M0 -11v22"},kd=["transform"],xd=["opacity"],wd=["transform"],Md=["transform"],$d={key:0},Rd=["d","data-radius"],Cd=["transform"],Sd=["d"],Ad=Le({__name:"BenchDrawing",props:{scene:{}},setup(e){const t=e,n=z(()=>t.scene.plane),s=z(()=>t.scene.parts.detector),i={Al:"url(#foil)",Cu:"#c78b68",Zr:"#8298ad",Pb:"#687484","α-Fe":"#485662","SS-310":"#d5dde2",SNP:"#8e4c35","α-Fe₂O₃":"#ad513f"};function o(a){return`translate(${a.x} ${a.y}) rotate(${-a.angle})`}function r(a,l,c){const d={x:0,y:0},p=Qt(d,l,a),x=Qt(d,c,a);return`M${p.x} ${p.y} A${a} ${a} 0 0 0 ${x.x} ${x.y}`}return(a,l)=>(m(),_("g",Fc,[l[11]||(l[11]=u("defs",null,[u("linearGradient",{id:"porcelain",x2:".3",y2:"1"},[u("stop",{"stop-color":"#fbfaf7"}),u("stop",{offset:"1","stop-color":"#e5e8e9"})]),u("linearGradient",{id:"foil"},[u("stop",{"stop-color":"#eff4f8"}),u("stop",{offset:"1","stop-color":"#b7c8d5"})])],-1)),n.value.kind==="linear-bench"?(m(),_("g",Bc,[u("rect",{x:"26",y:n.value.rail,width:"629",height:"6",rx:"3",fill:"#e7ecef",stroke:"#bac6cd"},null,8,Dc),n.value.axialDrive?(m(),_("g",{key:0,"data-axial-drive":"",transform:`translate(${e.scene.parts.source.x} ${n.value.rail})`},[...l[0]||(l[0]=[u("rect",{x:"-68",y:"-1",width:"136",height:"9",rx:"3",fill:"#d2dde4",stroke:"#8097a7"},null,-1),u("path",{d:"M-52 16H52M-46 12l-6 4 6 4m92-8 6 4-6 4",stroke:"#647f92","stroke-width":"1.6"},null,-1)])],8,Lc)):H("",!0),u("g",{transform:`translate(${s.value.x-7} ${n.value.saddle})`},[u("rect",{x:"-12",width:"24",height:n.value.rail-n.value.saddle,fill:"url(#porcelain)"},null,8,Hc),l[1]||(l[1]=u("rect",{x:"-40",width:"80",height:"5",rx:"2",fill:"#ebeff1"},null,-1)),u("rect",{x:"-41",y:n.value.rail-n.value.saddle-5,width:"82",height:"5",rx:"2",fill:"url(#porcelain)"},null,8,jc)],8,Kc),u("path",{d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,qc),n.value.sheet?(m(),_("g",{key:1,transform:`translate(${n.value.sheet.center.x} ${n.value.sheet.center.y})`,"data-sheet":n.value.sheet.count},[e.scene.direct?(m(),_("g",{key:0,transform:`translate(0 ${n.value.rail-e.scene.window.y})`},[u("path",{d:`M-31 0V${e.scene.window.y-n.value.sheet.center.y}M31 0V${e.scene.window.y-n.value.sheet.center.y}`,stroke:"#b4c1ca","stroke-width":"3"},null,8,Uc),l[2]||(l[2]=u("rect",{x:"-36",width:"72",height:"5",rx:"2",fill:"url(#porcelain)"},null,-1))],8,Wc)):H("",!0),n.value.sheet.material&&n.value.sheet.count?(m(),_("g",{key:1,"data-material":n.value.sheet.material},[u("rect",{x:-n.value.sheet.width/2,width:n.value.sheet.width,y:1-n.value.sheet.height/2,height:n.value.sheet.height-2,fill:i[n.value.sheet.material]},null,8,Yc),!n.value.axialDrive&&n.value.sheet.material!=="Pb"?(m(),_("g",Jc,[(m(!0),_(ne,null,ue(Math.min(n.value.sheet.count,12)-1,c=>(m(),_("path",{key:c,d:`M${n.value.sheet.width*(c/Math.min(n.value.sheet.count,12)-.5)} ${1-n.value.sheet.height/2}v${n.value.sheet.height-2}`,stroke:"#9aabba","stroke-width":"1"},null,8,Zc))),128))])):H("",!0),u("text",zc,N(n.value.sheet.material),1)],8,Gc)):H("",!0)],8,Xc)):H("",!0)])):n.value.kind==="activation-bench"?(m(),_("g",{key:1,"data-phase":n.value.phase},[l[4]||(l[4]=u("rect",{x:"40",y:"326",width:"275",height:"9",rx:"3",fill:"#d4dfe6"},null,-1)),l[5]||(l[5]=u("rect",{x:"446",y:"326",width:"271",height:"9",rx:"3",fill:"#d4dfe6"},null,-1)),l[6]||(l[6]=u("path",{d:"M315 330H446",class:"axis"},null,-1)),(m(),_(ne,null,ue([265,475],c=>u("circle",{key:c,cx:c,cy:"232",r:"11","stroke-dasharray":"3 3"},null,8,ed)),64)),e.scene.loaded?(m(),_("path",{key:0,d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,td)):H("",!0),u("g",{transform:o(e.scene.parts.sample)},[...l[3]||(l[3]=[u("rect",{x:"-14",y:"-27",width:"28",height:"54",rx:"3",fill:"url(#foil)",stroke:"#657e90"},null,-1),u("text",{y:"5",class:"material"},"Ag",-1)])],8,nd)],8,Qc)):n.value.kind==="rotary-plane"?(m(),_("g",{key:2,transform:`translate(${n.value.center.x} ${n.value.center.y})`},[l[8]||(l[8]=u("circle",{r:"275",fill:"#eef1f3",stroke:"#c4cfd6"},null,-1)),u("circle",{r:"245",fill:n.value.chamber?"#f1f7fa":"#fcfdfe",stroke:"#d3dee4"},null,8,id),(m(),_(ne,null,ue(12,c=>u("path",{key:c,transform:`rotate(${-(c-1)*15})`,d:c%2?"M245 0h6":"M245 0h3",stroke:c%2?"#8396a5":"#c1cdd3"},null,8,od)),64)),(m(),_(ne,null,ue(6,c=>u("g",{key:c,transform:`rotate(${-(c-1)*30}) translate(262) rotate(${(c-1)*30})`},[u("text",ad,N((c-1)*30)+"°",1)],8,rd)),64)),u("path",{d:r(n.value.track,-5,n.value.chamber?59:145),stroke:"#d6e1e8","stroke-width":"9","stroke-linecap":"round"},null,8,ld),u("path",{d:r(n.value.track,-5,n.value.chamber?59:145),stroke:"#a0b3bf"},null,8,ud),l[9]||(l[9]=u("path",{d:"M-154 0H245",class:"axis"},null,-1)),e.scene.direct?(m(),_("path",cd)):H("",!0),n.value.angle?(m(),_("path",{key:1,d:r(78,0,n.value.angle),stroke:"#7c9eb4","stroke-width":"1.6"},null,8,dd)):H("",!0),u("g",{transform:`rotate(${-n.value.angle})`,"data-angle":n.value.angle},[u("rect",{x:"0",y:"-6",width:n.value.track,height:"12",fill:"#e1eaf0",stroke:"#a2b5c2"},null,8,md),u("g",{transform:`translate(${n.value.track})`},[u("rect",{x:"-17",y:-s.value.height/2-7,width:"34",height:s.value.height+14,rx:"6",fill:"#c2d3de"},null,8,hd)],8,_d)],8,fd),e.scene.direct?(m(),_("circle",pd)):H("",!0),u("g",{transform:`translate(0 ${e.scene.parts.target.y-n.value.center.y})`,"data-target":n.value.target??"empty"},[l[7]||(l[7]=u("circle",{r:"27",fill:"url(#porcelain)"},null,-1)),!n.value.chamber&&n.value.target?(m(),_("circle",gd)):H("",!0),n.value.chamber&&n.value.target?(m(),_("rect",{key:1,x:"-9",y:"-21",width:"18",height:"42",rx:"2",fill:n.value.target==="Au"?"#f1cd75":"url(#foil)",stroke:n.value.target==="Au"?"#bf9a4e":"#99aaba"},null,8,bd)):H("",!0),n.value.target?H("",!0):(m(),_("path",yd))],8,vd)],8,sd)):n.value.kind==="magnetic-plane"?(m(),_("g",{key:3,transform:o(e.scene.parts.magnet)},[l[10]||(l[10]=u("rect",{x:"-230",y:"-104",width:"460",height:"208",rx:"20",fill:"#edf5fa",stroke:"#b0c7d5"},null,-1)),u("g",{stroke:"#6090ab","stroke-linecap":"round",opacity:.21+n.value.field/800},[(m(),_(ne,null,ue([-1,0,1],c=>u("g",{key:c,transform:`translate(0 ${c*68})`},[(m(),_(ne,null,ue(6,d=>u("path",{key:d,transform:`translate(${(d-3.5)*74})`,d:"M-4 -4l8 8m0 -8-8 8"},null,8,Md)),64))],8,wd)),64))],8,xd),e.scene.direct?H("",!0):(m(),_("g",$d,[u("path",{d:`M${-n.value.radius} ${e.scene.window.y-n.value.center.y+104}V104a${n.value.radius} ${n.value.radius} 0 0 1 ${2*n.value.radius} 0V${e.scene.entrance.y-n.value.center.y+104}`,"data-radius":n.value.radius,stroke:"#84adc1","stroke-width":"1.6","stroke-dasharray":"6 5"},null,8,Rd),(m(!0),_(ne,null,ue([-n.value.radius,n.value.radius],c=>(m(),_("path",{key:c,transform:`translate(${c} 104)`,d:"M-21 0h16M5 0h16",stroke:"#91a9b7","stroke-width":"4","stroke-linecap":"round"},null,8,Cd))),128))]))],8,kd)):H("",!0),e.scene.direct&&n.value.kind==="magnetic-plane"?(m(),_("path",{key:4,d:`M${e.scene.window.x} ${e.scene.window.y}H${e.scene.entrance.x}`,class:"axis"},null,8,Sd)):H("",!0)]))}}),Td=At(Ad,[["__scopeId","data-v-b03ab2b5"]]),Vd={fill:"none","stroke-linecap":"round","stroke-linejoin":"round"},Nd=["transform"],Ed={key:0,d:"M-18 -107V-3m-5-6 5 6 5-6M-18 0l28 24",stroke:"#ae753d","stroke-width":"2","stroke-dasharray":"5 4"},Id={key:1,cx:"-18",cy:"0",r:"4",fill:"#ae753d"},Od=["transform"],Pd=["transform"],Fd=["transform","data-zenith-deg"],Bd=["y"],Dd=Le({__name:"MuonDrawing",props:{plane:{},parts:{}},setup(e){return(t,n)=>(m(),_("g",Vd,[u("g",{transform:`translate(${e.parts.stop_detector.x} ${e.parts.stop_detector.y})`,"data-muon-stopper":""},[n[0]||(n[0]=u("path",{d:"M-92 43H91",stroke:"#c2cdd6","stroke-width":"5"},null,-1)),n[1]||(n[1]=u("rect",{x:"-73",y:"-36",width:"146",height:"72",rx:"12",fill:"#c1d8e1",stroke:"#658498","stroke-width":"2"},null,-1)),n[2]||(n[2]=u("path",{d:"M-59 -24H59M-59 22H59",stroke:"#eaf4f7","stroke-width":"2"},null,-1)),e.plane.mode===0?(m(),_("path",Ed)):H("",!0),e.plane.mode===0?(m(),_("circle",Id)):H("",!0),n[3]||(n[3]=u("rect",{x:"63",y:"-8",width:"22",height:"16",rx:"3",fill:"#b9c5ce",stroke:"#728a9c"},null,-1))],8,Nd),n[12]||(n[12]=u("path",{d:"M255 154H420",stroke:"#71889a","stroke-width":"2.2"},null,-1)),u("g",{transform:`translate(${e.parts.timing.x} ${e.parts.timing.y})`},[...n[4]||(n[4]=[u("rect",{x:"-80",y:"-38",width:"160",height:"76",rx:"8",fill:"#e1ebf2",stroke:"#758d9f","stroke-width":"2"},null,-1),u("path",{d:"M-58 9h16V-13h16V9h27m12 0h12V-13h16V9h17",stroke:"#52758e","stroke-width":"2.2"},null,-1)])],8,Od),u("g",{transform:`translate(${e.parts.telescope.x} ${e.parts.telescope.y})`},[n[7]||(n[7]=u("path",{d:"M-93 99H96M-62 95L0 0l50 96",stroke:"#9aabba","stroke-width":"4"},null,-1)),n[8]||(n[8]=u("path",{d:"M0 -110V-85",stroke:"#8196a7","stroke-width":"1.7","stroke-dasharray":"3 4"},null,-1)),n[9]||(n[9]=u("text",{x:"-14",y:"-95","text-anchor":"end",fill:"#526879","font-size":"19",stroke:"none"},"竖直",-1)),u("g",{transform:`rotate(${e.plane.zenith})`,"data-zenith-deg":e.plane.zenith},[n[5]||(n[5]=u("path",{d:"M0 -107V72m-5 -7 5 7 5 -7",stroke:"#ae753d","stroke-width":"2","stroke-dasharray":"5 4"},null,-1)),n[6]||(n[6]=u("path",{d:"M-64 -54V54m128 -108V54",stroke:"#849caf","stroke-width":"3"},null,-1)),(m(),_(ne,null,ue([-56,40],s=>u("rect",{key:s,"data-muon-paddle":"",x:"-76",y:s,width:"152",height:"16",rx:"4",fill:"#bdd4e0",stroke:"#658498","stroke-width":"2"},null,8,Bd)),64))],8,Fd),n[10]||(n[10]=u("circle",{r:"8",fill:"#e2eaf0",stroke:"#71889a","stroke-width":"2"},null,-1)),n[11]||(n[11]=u("path",{d:"M8 0H136",stroke:"#71889a","stroke-width":"2.2"},null,-1))],8,Pd)]))}}),Ld={fill:"none","stroke-linecap":"round","stroke-linejoin":"round"},Kd={stroke:"#afbec9","stroke-width":"1.2"},Hd=["x","y"],jd=["data-sample","transform"],qd=["fill"],Xd=["fill"],Wd=["transform"],Ud=["data-arm"],Gd=["d","data-radiation"],Yd={key:1,r:"4",fill:"#e4ad53"},Jd=["path"],Zd=["d","data-reference"],zd=["d","data-gate-wire","stroke","stroke-dasharray"],Qd=["transform"],ef=["transform"],tf=Le({__name:"PalsDrawing",props:{plane:{},parts:{},source:{},powered:{type:Boolean},animate:{type:Boolean}},setup(e){const t=e,n=["#b3c1ce","#a3c8cc","#d0bea2"];function s(o,r){return`M${o.x} ${o.y}L${r.x} ${r.y}`}function i(o){const r=t.parts[`${o.id}_gate`],a=t.parts.timing,l=a.y+(o.id==="start"?-17:17),c=`M${o.outlet.x} ${o.outlet.y} Q${r.x-r.width/2-23} ${r.y} ${r.x-r.width/2} ${r.y} M${r.x+r.width/2} ${r.y} Q${a.x-a.width/2} ${r.y} ${a.x-a.width/2} ${l}`;return{gate:r,cable:c}}return(o,r)=>(m(),_("g",Ld,[u("g",Kd,[r[2]||(r[2]=u("rect",{x:"58",y:"334",width:"155",height:"9",rx:"3",fill:"#e1e8ed"},null,-1)),e.plane.mode!==2?(m(),_("rect",{key:0,x:e.source.x-32,y:e.source.y-38,width:"64",height:"76",rx:"12",fill:"#eef3f6"},null,8,Hd)):H("",!0),e.plane.mode===1?(m(),_("g",{key:1,"data-sample":e.plane.sample,transform:`translate(${e.source.x} ${e.source.y})`},[u("rect",{x:"-21",y:"-27",width:"42",height:"23",rx:"4",fill:n[e.plane.sample]},null,8,qd),u("rect",{x:"-21",y:"4",width:"42",height:"23",rx:"4",fill:n[e.plane.sample]},null,8,Xd),r[0]||(r[0]=u("circle",{r:"4.5",fill:"#c48b42",stroke:"#996b33"},null,-1))],8,jd)):e.plane.mode===2?(m(),_("g",{key:2,transform:`translate(${e.source.x} ${e.source.y})`},[...r[1]||(r[1]=[u("rect",{x:"-36",y:"-31",width:"72",height:"62",rx:"7",fill:"#e5edf5"},null,-1),u("path",{d:"M-23 9h13v-18h20v18h13",stroke:"#527c9e","stroke-width":"3"},null,-1)])],8,Wd)):H("",!0)]),(m(!0),_(ne,null,ue(e.plane.arms,a=>(m(),_("g",{key:a.id,"data-arm":a.id},[e.plane.mode===1?(m(),_("path",{key:0,d:s(e.source,a.entrance),"data-radiation":a.id,stroke:"#b6823e","stroke-width":"2.2","stroke-dasharray":"6 5"},null,8,Gd)):H("",!0),e.plane.mode===1&&e.animate?(m(),_("circle",Yd,[u("animateMotion",{path:s(e.source,a.entrance),dur:"1.8s",repeatCount:"indefinite"},null,8,Jd)])):H("",!0),e.plane.mode===2?(m(),_("path",{key:2,d:s(e.source,a.entrance),"data-reference":a.id,stroke:"#6c95b6","stroke-width":"2.2","stroke-dasharray":"4 5"},null,8,Zd)):H("",!0),u("path",{d:i(a).cable,"data-gate-wire":a.id,stroke:e.powered?"#647e91":"#a4b2bd","stroke-width":"2.2","stroke-dasharray":e.powered?void 0:"8 5"},null,8,zd),u("g",{transform:`translate(${i(a).gate.x} ${i(a).gate.y})`},[...r[3]||(r[3]=[u("rect",{x:"-58",y:"-22.5",width:"116",height:"45",rx:"6",fill:"#dbe6ee",stroke:"#95aaba"},null,-1),u("path",{d:"M-32 8h17v-16h30v16h17",stroke:"#4c728d","stroke-width":"2.2"},null,-1)])],8,Qd)],8,Ud))),128)),u("g",{transform:`translate(${e.parts.timing.x} ${e.parts.timing.y})`},[...r[4]||(r[4]=[u("rect",{x:"-69",y:"-31",width:"138",height:"62",rx:"7",fill:"#dce9f1",stroke:"#95aaba"},null,-1),u("path",{d:"M-41 5h15v-15h20V5h15m7 0h15v-15h10",stroke:"#4c728d","stroke-width":"2.2"},null,-1)])],8,ef)]))}}),rn=Math.PI*2;class fs{tracks=[];traces=[];random;nextSource;nextTrace;constructor(t=Math.random){this.random=t,this.nextSource=this.delay(10),this.nextTrace=this.delay(5);for(let n=0;n<5;n++)this.background(this.random())}delay(t){return-Math.log(Math.max(1e-8,this.random()))/t}background(t){const n=.82+.58*this.random();this.traces.push({x:60+this.random()*532,y:70+this.random()*302,direction:rn*this.random(),length:16+23*this.random(),age:t*n,lifetime:n})}emit(t){const{plane:n,window:s,entrance:i,direct:o}=t,r=(this.random()-.5)*4,a={x:s.x,y:s.y+r,direction:0,distance:0,speed:204+this.random()*60,remaining:i.x-s.x,event:"end",scattered:!1,fade:!1};if(o)return a;if(n.kind==="magnetic-plane")a.x+=r,a.y=s.y,a.direction=-Math.PI/2,a.remaining=s.y-n.center.y,a.event="bend";else if(n.kind==="rotary-plane")a.remaining=n.center.x-a.x,n.target?a.event="impact":(a.remaining+=n.track,a.fade=!0);else if(n.kind==="linear-bench"){const l=t.particle==="electron"&&n.sheet?.count?10:17;a.direction=Math.atan2((2*this.random()-1)*l-r,a.remaining),n.sheet?.count&&(a.remaining=n.sheet.center.x-s.x-n.sheet.width/2,a.event="sheet"),a.remaining/=Math.cos(a.direction)}return a}transition(t,n){const{plane:s,entrance:i}=n,o=t.event;if(t.distance=0,t.event="end",o==="impact"&&s.kind==="rotary-plane"){if(s.chamber&&this.random()<.65){t.remaining=s.track,t.fade=!0;return}if(t.scattered=!0,this.random()<.55){const r=i.x-t.x,a=i.y-t.y;t.direction=Math.atan2(a,r),t.remaining=Math.hypot(r,a)}else t.direction=this.random()*rn,t.remaining=62+this.random()*60,t.fade=!0}else if(s.kind==="linear-bench"&&s.sheet){const r=s.sheet.width;this.random()<.18+r/76?(t.remaining=r*(.3+.65*this.random()),t.fade=!0):(n.particle==="electron"&&(t.direction+=(this.random()-.5)*.09),t.remaining=(i.x-t.x)/Math.cos(t.direction))}else s.kind==="magnetic-plane"&&(o==="bend"?(t.event="exit",t.remaining=Math.PI*s.radius):t.remaining=i.y-t.y)}travel(t,n,s){for(;s>0;){const i=Math.min(s,t.remaining);if(t.event==="exit"&&n.plane.kind==="magnetic-plane"){const o=n.plane.radius,r=t.direction+i/o;t.x+=o*(Math.sin(r)-Math.sin(t.direction)),t.y+=o*(Math.cos(t.direction)-Math.cos(r)),t.direction=r}else t.x+=Math.cos(t.direction)*i,t.y+=Math.sin(t.direction)*i;if(s-=i,t.distance+=i,t.remaining-=i,t.remaining>0)break;if(t.event==="end")return!1;this.transition(t,n)}return!0}advance(t,n){const s=Math.min(.05,n);for(this.traces=this.traces.filter(i=>(i.age+=s)<i.lifetime),this.nextTrace-=s;this.nextTrace<=0;)this.background(0),this.nextTrace+=this.delay(5);if(t.loaded)for(this.tracks=this.tracks.filter(i=>this.travel(i,t,s*i.speed)),this.nextSource-=s;this.nextSource<=0;){const i=this.emit(t);this.travel(i,t,-this.nextSource*i.speed),this.tracks.push(i),this.nextSource+=this.delay(t.particle==="gamma"||t.particle==="xray"?6:t.plane.kind==="magnetic-plane"?5:12)}}static reference(t){let n=90;const s=new fs(()=>(n=n*16807%2147483647)/2147483647);if(t.loaded){const{plane:i}=t,o=i.kind==="magnetic-plane"&&!t.direct?Math.PI*i.radius+t.window.y+t.entrance.y-2*i.center.y:i.kind==="rotary-plane"&&!t.direct?i.center.x-t.window.x+(i.target?Math.hypot(t.entrance.x-i.center.x,t.entrance.y-i.center.y):i.track):t.entrance.x-t.window.x;for(const r of[.07,.19,.34,.42,.58,.71,.84,.96]){const a=s.emit(t);s.travel(a,t,o*r)&&s.tracks.push(a)}}return s}}function nf(e,t,n){e.lineCap="round";for(const s of n.traces){const i=s.age/s.lifetime;e.save(),e.translate(s.x,s.y),e.rotate(s.direction),e.translate(i*s.length,0),e.globalAlpha=.65*Math.sin(Math.PI*i),e.strokeStyle=e.fillStyle="#506f82",e.lineWidth=1.7,e.beginPath(),e.moveTo(-s.length*.58,0),e.lineTo(0,0),e.stroke(),e.beginPath(),e.arc(0,0,2.25,0,rn),e.fill(),e.restore()}for(const s of n.tracks){if(e.save(),e.translate(s.x,s.y),e.rotate(s.direction),e.globalAlpha=s.fade?Math.min(1,s.remaining/20):1,t.particle==="gamma"||t.particle==="xray"){e.strokeStyle=t.particle==="xray"?"#087f9c":s.scattered?"#087d7b":"#bc780c",e.lineWidth=2.4,e.beginPath();const i=s.scattered?24:19;for(let o=0;o<=Math.min(i,s.distance);o++){const r=o/i;e.lineTo(-o,Math.sin(r*rn*2)*Math.sin(r*Math.PI)*6)}e.stroke()}else{const i=t.particle==="alpha",o=i?"#e55221":t.particle==="electron"?"#0086ac":"#397aad",r=Math.min(s.distance,i?10:19);e.strokeStyle=e.fillStyle=o,e.lineWidth=i?3:2,e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(-r/2,0,-r,i?0:2.3),e.globalAlpha*=.55,e.stroke(),e.globalAlpha/=.55,e.beginPath(),e.arc(0,0,i?3.8:3.1,0,rn),e.fill(),e.globalAlpha*=.17,e.beginPath(),e.arc(0,0,6.5,0,rn),e.fill()}e.restore()}}const sf=["role","aria-label","aria-hidden"],of=Le({__name:"ParticleFlow",props:{scene:{},enabled:{type:Boolean}},setup(e){const t=e,n=J();let s=0,i=0,o=!1,r,a,l;function c(x){const b=n.value,E=b.getContext("2d");t.enabled&&i&&r.advance(t.scene,(x-i)/1e3),i=x,E.setTransform(b.width/1e3,0,0,b.height/580,0,0),E.clearRect(0,0,1e3,580),nf(E,t.scene,r),t.enabled&&o&&!document.hidden&&(s=requestAnimationFrame(c))}function d(){cancelAnimationFrame(s),i=0,c(0)}function p(){r=t.enabled?new fs:fs.reference(t.scene),d()}return Ie([()=>t.scene,()=>t.enabled],p,{flush:"post"}),_t(()=>{const x=n.value;p(),a=new ResizeObserver(([b])=>{const{width:E,height:v}=b.contentRect;!E||!v||(x.width=Math.round(E*window.devicePixelRatio),x.height=Math.round(v*window.devicePixelRatio),d())}),a.observe(x),l=new IntersectionObserver(([b])=>{o=b.isIntersecting,d()}),l.observe(x),document.addEventListener("visibilitychange",d)}),rt(()=>{cancelAnimationFrame(s),a.disconnect(),l.disconnect(),document.removeEventListener("visibilitychange",d)}),(x,b)=>(m(),_("canvas",{ref_key:"canvas",ref:n,class:"particle-flow",role:e.scene.label?"img":void 0,"aria-label":e.scene.label,"aria-hidden":!e.scene.label},null,8,sf))}}),rf=["data-plane","data-direct","role","aria-label"],af={class:"stage"},lf={class:"hardware",viewBox:"0 0 1000 580","aria-hidden":"true"},uf=["data-wire","data-powered"],cf=["d"],df=["d","stroke","stroke-dasharray"],ff={key:0,r:"3",fill:"#a4d7ea",stroke:"#5d8298"},mf=["path"],_f=["data-part","data-kind","aria-pressed","onClick"],hf=["src","data-loaded"],pf=["src","data-asset","data-in-x","data-beam-y"],vf=Le({__name:"ApparatusScene",props:{scene:{},parts:{},selection:{},animate:{type:Boolean},powered:{type:Boolean},outputEnabled:{},label:{type:Function},status:{type:Function}},emits:["select"],setup(e,{emit:t}){const n=e,s=t,i=J(),o=z(()=>n.animate&&n.scene.loaded&&n.scene.plane.kind==="linear-bench"&&n.scene.plane.axialDrive);let r=0;const a=z(()=>{const{plane:b,loaded:E}=n.scene;return b.kind!=="rotary-plane"||i.value===void 0?n.scene:ni(b.chamber,Number(E),b.target,i.value)});Ie([()=>n.scene,()=>n.animate],([b,E],[v])=>{cancelAnimationFrame(r);const{plane:T}=b,I=i.value??(v.plane.kind==="rotary-plane"?v.plane.angle:0);if(i.value=void 0,!E||T.kind!=="rotary-plane"||v.direct||b.direct||T.angle===I)return;const $=T.angle,A=performance.now();function V(U){const F=Math.min(1,Math.max(0,(U-A)/350));i.value=F===1?void 0:I+($-I)*F*F*(3-2*F),F<1&&(r=requestAnimationFrame(V))}V(A)}),rt(()=>cancelAnimationFrame(r));const l=z(()=>{const b=a.value,E="readoutPorts"in b.plane?b.plane.readoutPorts:null,v=E?Object.keys(E).map(T=>({id:T,asset:T==="counter"?"counter":"mca"})):b.readouts.map(T=>({id:T==="mca"?"mca":"counter",asset:T}));return Object.fromEntries(v.map(({id:T,asset:I})=>{const $=Cr(I).port,A=b.parts[T],V={x:A.x+A.width*($.inX-.5),y:A.y+A.height*($.beamY-.5)},U=E?.[T],F=U?`M${U.x} ${U.y} C${U.x+58} ${U.y} ${V.x-60} ${V.y} ${V.x} ${V.y}`:Au(b,V);return[T,{asset:I,port:$,path:F}]}))});function c(b){return n.scene.plane.kind!=="muon-bench"?n.powered:n.outputEnabled[b==="time_mca"?"muon_time":"muon_angles"]}function d(b){return{left:b.x/10+"%",top:b.y/5.8+"%"}}function p(b){return{left:50+(b.caption.x-b.x)*100/b.width+"%",top:50+(b.caption.y-b.y)*100/b.height+"%"}}function x(b){return{width:b.width/10+"%",height:b.height/5.8+"%",left:(b.x-b.width/2)/10+"%",top:(b.y-b.height/2)/5.8+"%"}}return(b,E)=>(m(),_("div",{id:"apparatus",class:"scene","data-plane":e.scene.plane.kind,"data-direct":e.scene.direct,role:"readoutPorts"in e.scene.plane?"group":void 0,"aria-label":"readoutPorts"in e.scene.plane?e.scene.label:void 0},[u("div",af,[(m(),_("svg",lf,[a.value.plane.kind==="coincidence-plane"?(m(),Ke(tf,{key:0,plane:a.value.plane,parts:a.value.parts,source:a.value.window,animate:e.animate,powered:e.powered},null,8,["plane","parts","source","animate","powered"])):a.value.plane.kind==="muon-bench"?(m(),Ke(Dd,{key:1,plane:a.value.plane,parts:a.value.parts},null,8,["plane","parts"])):(m(),Ke(Td,{key:2,scene:a.value},null,8,["scene"])),(m(!0),_(ne,null,ue(l.value,({path:v},T)=>(m(),_("g",{key:T,"data-wire":T,"data-powered":c(T)},[u("path",{d:v,fill:"none",stroke:"#fff","stroke-width":"4"},null,8,cf),u("path",{d:v,fill:"none",stroke:c(T)?"#647e91":"#a4b2bd","stroke-width":"2.2","stroke-dasharray":c(T)?void 0:"8 5","stroke-linecap":"round"},null,8,df),c(T)&&e.animate?(m(),_("circle",ff,[u("animateMotion",{dur:"2.4s",repeatCount:"indefinite",path:v},null,8,mf)])):H("",!0)],8,uf))),128))])),"readoutPorts"in e.scene.plane?H("",!0):(m(),Ke(of,{key:0,scene:e.scene,enabled:e.animate},null,8,["scene","enabled"])),(m(!0),_(ne,null,ue(e.parts,v=>(m(),_(ne,{key:v.id},[u("button",{class:"part-select",type:"button",style:xt(x(a.value.parts[v.id])),"data-part":v.id,"data-kind":v.kind,"aria-pressed":e.selection===v.id,onClick:T=>s("select",v)},[u("span",{class:"part-caption",style:xt(p(a.value.parts[v.id]))},[ve(N(e.label(v)),1),u("small",null,N(e.status(v)),1)],4),u("span",{class:"hit",style:xt({transform:`rotate(${-a.value.parts[v.id].angle}deg)`})},[a.value.parts[v.id].image?(m(),_("img",{key:0,src:a.value.parts[v.id].image,class:Ge({"axial-motion":v.id==="source"&&o.value}),"data-loaded":v.id==="source"?e.scene.loaded:void 0,alt:"",draggable:"false"},null,10,hf)):l.value[v.id]?(m(),_("img",{key:1,src:"/rig-"+l.value[v.id].asset+".webp","data-asset":l.value[v.id].asset,"data-in-x":l.value[v.id].port.inX,"data-beam-y":l.value[v.id].port.beamY,alt:"",draggable:"false"},null,8,pf)):H("",!0)],4)],12,_f),e.selection===v.id&&l.value[v.id]?(m(),_("div",{key:0,class:"entry",style:xt(d(a.value.parts[v.id].caption))},[yi(b.$slots,"entry",{part:v},void 0,!0)],4)):H("",!0)],64))),128))])],8,rf))}}),gf=At(vf,[["__scopeId","data-v-d0be3cb2"]]),bf=`# 装置与接线

十二门实验的整机工作过程如下。测量步骤与记录表分别见[α 学生实验](alpha.md)、[β 学生实验](beta.md)、[放射性计数统计](counting.md)、[康普顿散射](compton.md)、[卢瑟福散射](rutherford.md)、[相对论电子的动量与动能](relativistic.md)、[闪烁探测器的 γ 射线测量](scintillation.md)、[X 射线能谱与衰减](xray.md)、[穆斯堡尔透射谱](mossbauer.md)、[活化与半衰期](activation.md)、[正电子湮没寿命谱](pals.md)和[宇宙线 μ 子寿命与角分布](muon.md)。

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

## 宇宙线 μ 子寿命与角分布
<!-- course: muon -->

装置包含两套独立支路。寿命支路由固定放置的停止闪烁探测器、寿命定时链路与时间差谱仪（512 道，µs）组成：宇宙线衰变工况记录同一停止 μ 子的入射与衰变时间差，偶然参考仅保留平坦偶然本底，定时参考由定时链路提供 2 µs 或 10 µs 电子参考脉冲并支持快定时与宽响应切换，接受窗下限固定 0.4 µs、上限可选 8、12 或 20 µs。角分布支路由可从竖直向上旋转 0°–75° 的双层符合望远镜与单道望远镜计数器组成，仅记录同一穿越粒子触发的双层短时符合脉冲。

寿命定时链路输出与望远镜符合输出各自独立启闭，两台仪器分别保有独立的采集门、实际曝光、保存与清空控制；某路输出关闭而对应门仍开时累计合法零计数与实际曝光，转动望远镜天顶角不会转动停止探测器或影响寿命谱。时间差谱仪采用固定线性映射，切换接受窗上限或定时响应后已建 µs 时间刻度保持适用；装置动画仅提示状态与转角，示意轨迹不参与计数，望远镜读数为相对方向符合计数率而非绝对通量。
`,yf=new Map(bf.split(/^## /m).slice(1).flatMap(e=>{const t=/^[^\r\n]+\r?\n<!-- course: (\S+) -->\r?\n/.exec(e);return t?[[t[1],e.slice(t[0].length).trim()]]:[]}));function kf(e){return yf.get(e.id)??""}class ri extends Error{constructor(t,n){super(n),this.status=t}status}async function Ir(e,t){const n=await fetch("/api/"+e,{cache:"no-store",...t===void 0?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)}});if(!n.ok){const s=await n.json().catch(()=>({}));throw new ri(n.status,s.error||"请求失败 ("+n.status+")")}return n}async function et(e,t){return(await Ir(e,t)).json()}async function Or(e){const t=await Ir("download",e),n=t.headers.get("Content-Disposition")??"",s=n.match(/filename\*=UTF-8''([^;]+)/i)?.[1],i=n.match(/filename=(?:"([^"]+)"|([^;]+))/i),o=s?decodeURIComponent(s):i?.[1]??i?.[2]?.trim();if(!o)throw Error("服务未提供下载文件名，请重试。");const r=URL.createObjectURL(await t.blob()),a=document.createElement("a");a.href=r,a.download=o,a.click(),window.setTimeout(()=>URL.revokeObjectURL(r),3e4)}function Ci(e,t){return Or({session:e,scope:"experiment",confirmation_id:t})}async function ms(e){const t=new Uint8Array(await e.arrayBuffer());let n="";for(let s=0;s<t.length;s+=32768)n+=String.fromCharCode(...t.subarray(s,s+32768));return btoa(n)}function Pt(e){return e instanceof Error?e.message:String(e)}const xf={class:"rig"},wf={class:"apparatus-scene"},Mf={class:"section-title"},$f=["id","onClick"],Rf={key:1,class:"schematic-scene"},Cf=["data-part","data-kind","aria-pressed","aria-label","onClick"],Sf={class:"part-caption"},Af={key:0,class:"part-entry"},Tf=["id","onClick"],Vf={key:2,class:"unplaced-instruments",role:"group","aria-label":"仪器"},Nf=["onClick"],Ef={key:3,class:"flow-note"},If=["checked","disabled"],Of={id:"component",class:"setup-panel"},Pf={class:"setup-tabs",role:"tablist","aria-label":"装置工具"},Ff=["aria-selected","tabindex"],Bf=["aria-selected","tabindex"],Df={id:"operation-panel",role:"tabpanel","aria-labelledby":"operation-tab"},Lf=["name","value","onChange"],Kf=["value"],Hf=["name","value","onInput","min","max","step"],jf={key:2,class:"setting-conflict",role:"status"},qf={key:0,class:"foil-summary"},Xf=["disabled"],Wf={key:1,class:"output-controls"},Uf=["id","checked","onChange"],Gf={id:"introduction-panel",role:"tabpanel","aria-labelledby":"introduction-tab"},Yf={key:0,class:"part-description"},Jf={key:1,class:"part-status"},Zf={key:1},zf={key:0,class:"notice",role:"alert"},Qf={class:"connections-heading"},em={key:1,class:"connection-table"},tm={key:2},nm=Le({__name:"SetupPage",props:{course:{},settings:{},act:{type:Function},outputEnabled:{},gates:{},particleFlow:{},worldPaused:{type:Boolean}},emits:["device","notice"],setup(e,{emit:t}){const n=e,s=window.matchMedia("(prefers-reduced-motion: reduce)"),i=J(s.matches),o=J(!0);function r(){i.value=s.matches}_t(()=>s.addEventListener("change",r)),rt(()=>s.removeEventListener("change",r));const a=t,l=J(null),c=z(()=>kf(n.course)),d=z(()=>n.course.components.find(K=>K.id===l.value)),p=J("operation"),x=z(()=>Tr(n.course.id)),b=z(()=>x.value?.setup(n)),E=z(()=>{const K=new Map;for(const X of n.course.components)K.set(X.label,(K.get(X.label)??0)+1);return new Map(n.course.components.map(X=>[X.id,K.get(X.label)>1?`${X.label}（${X.id}）`:X.label]))}),v=z(()=>{const K=new Map;for(const X of n.course.bindings.instruments){const G=K.get(X.component)??[];G.push(X),K.set(X.component,G)}return K}),T=z(()=>n.course.bindings.switches),I=z(()=>{const K=new Map;for(const X of T.value)X.component!==null&&K.set(X.component,[...K.get(X.component)??[],...X.outputs]);return K}),$=z(()=>{const K=new Map;for(const ee of n.course.components)for(const se of ee.parameters)K.has(se)||K.set(se,ee);const X=n.course.components.map(ee=>({part:ee,parameters:n.course.parameters.filter(se=>K.get(se.key)===ee)})).filter(ee=>ee.parameters.length),G=n.course.parameters.filter(ee=>!K.has(ee.key));return G.length&&X.push({part:null,parameters:G}),X}),A=z(()=>n.course.bindings.switches.some(K=>K.outputs.some(X=>n.outputEnabled[X]))),V=z(()=>n.course.connections.map(K=>{const X=I.value.get(K.source);return{...K,active:K.kind==="particle"||!X?.length||X.some(G=>n.outputEnabled[G])}}));function U(K){return E.value.get(K.id)??K.label}function F(K,X){return X&&v.value.get(X.id)?.length===1&&K.label===X.label?U(X):n.course.bindings.instruments.filter(ee=>ee.label===K.label).length>1?`${K.label}（${K.devices[0]}）`:K.label}function O(K){const X=b.value?.statuses[K.id],G=I.value.get(K.id);if(G?.length){const se=G.some(Ce=>n.outputEnabled[Ce])?"探测开启":"探测关闭";return X?X+" · "+se:se}if(X!==void 0)return X;const ee=v.value.get(K.id);return ee?.length?ee.some(se=>se.devices.some(Ce=>n.gates[Ce]))?"采集中":"待机":""}const S=J(new Map),te=J(null),ce=z(()=>new Map([...S.value].filter(([K,X])=>n.settings[K]!==X.base).map(([K])=>[K,n.settings[K]]))),be=J(""),Me=J(),pe=J(),ye=J();let Pe;function ke(){pe.value?.clientWidth&&Ls(pe.value,V.value)}_t(()=>{Me.value&&(Pe=new ResizeObserver(ke),Pe.observe(Me.value),ke())}),rt(()=>Pe?.disconnect()),Ie(V,ke,{flush:"post"}),Ie(()=>n.course.id,()=>{l.value=null,p.value="operation",S.value=new Map,te.value=null,be.value="",ye.value?.close()},{immediate:!0});function _e(K,X){const G=X.target.value,ee=G===""?"":Number(G),se=S.value.get(K)?.base??n.settings[K];!te.value?.has(K)&&ee===n.settings[K]?S.value.delete(K):S.value.set(K,{base:se,value:ee})}function de(K){l.value=K.id,p.value="introduction"}async function le(K){["ArrowLeft","ArrowRight","Home","End"].includes(K.key)&&(K.preventDefault(),p.value=K.key==="Home"?"operation":K.key==="End"||p.value==="operation"?"introduction":"operation",await Fe(),document.getElementById(p.value+"-tab")?.focus())}async function j(K,X){try{await n.act("output",{output:K,enabled:X.target.checked})}catch(G){be.value=Pt(G)}}function q(K){return E.value.get(K)??K}function oe(K){const X=K.component===null?K.label:q(K.component);return K.label.trimEnd().endsWith("输出")?X:X+"输出"}function fe(K){const X=ce.value.get(K.key);return K.options?.find(G=>G.value===X)?.label??[X,K.unit].filter(G=>G!=="").join(" ")}async function ge(){if(te.value||!S.value.size)return;const K=S.value,X=new Map(K),G=Object.fromEntries([...X].map(([se,Ce])=>[se,Ce.value])),ee=Object.fromEntries([...X].map(([se,Ce])=>[se,ce.value.get(se)??Ce.base]));te.value=X,be.value="";try{if(await n.act("configure",{values:G,expected:ee}),await Fe(),K!==S.value)return;for(const[se,Ce]of X){const f=K.get(se);f===Ce||f?.value===n.settings[se]?K.delete(se):f&&K.set(se,{base:n.settings[se],value:f.value})}a("notice","已更新装置工况。")}catch(se){if(K===S.value){be.value=Pt(se);for(const[Ce,f]of K)f.value===n.settings[Ce]&&K.delete(Ce)}}finally{K===S.value&&(te.value=null)}}return(K,X)=>(m(),_("section",{id:"setup",class:Ge(["page",{"pals-setup":e.course.id==="pals"}])},[u("div",xf,[u("div",wf,[u("div",Mf,[X[5]||(X[5]=u("h2",null,"装置示意",-1)),c.value||e.course.components.length?(m(),_("button",{key:0,id:"show-connections",type:"button",onClick:X[0]||(X[0]=G=>ye.value?.showModal())},"装置与接线")):H("",!0)]),b.value?(m(),Ke(gf,{key:0,scene:b.value.scene,parts:e.course.components,selection:l.value,label:U,status:O,powered:A.value,"output-enabled":e.outputEnabled,animate:o.value&&!i.value&&!e.worldPaused,onSelect:de},{entry:dn(({part:G})=>[(m(!0),_(ne,null,ue(v.value.get(G.id),(ee,se)=>(m(),_("button",{key:ee.id,id:se===0?"open-instrument":void 0,type:"button",onClick:Ce=>a("device",ee.devices[0])},"打开"+N(F(ee,G)),9,$f))),128))]),_:1},8,["scene","parts","selection","powered","output-enabled","animate"])):(m(),_("div",Rf,[u("div",{id:"apparatus",ref_key:"diagram",ref:Me,class:"apparatus schematic-apparatus",style:xt({"--part-count":e.course.components.length}),onLoadCapture:ke},[u("canvas",{class:"wiring",ref_key:"wiring",ref:pe,"aria-hidden":"true"},null,512),(m(!0),_(ne,null,ue(e.course.components,G=>(m(),_("div",{key:G.id,class:"apparatus-part"},[u("button",{type:"button",class:"part-select","data-part":G.id,"data-kind":G.kind,"aria-pressed":G.id===l.value,"aria-label":[U(G),O(G)].filter(Boolean).join(" · "),onClick:ee=>de(G)},[Ee(Sr,{parts:[G],labels:E.value},null,8,["parts","labels"]),u("span",Sf,[ve(N(L(Rr)(G.illustration)?U(G):""),1),u("small",null,N(O(G)),1)])],8,Cf),G.id===l.value&&v.value.has(G.id)?(m(),_("div",Af,[(m(!0),_(ne,null,ue(v.value.get(G.id),(ee,se)=>(m(),_("button",{key:ee.id,id:se===0?"open-instrument":void 0,type:"button",onClick:Ce=>a("device",ee.devices[0])},"打开"+N(F(ee,G)),9,Tf))),128))])):H("",!0)]))),128))],36)])),v.value.has(null)?(m(),_("div",Vf,[(m(!0),_(ne,null,ue(v.value.get(null),G=>(m(),_("button",{key:G.id,type:"button",onClick:ee=>a("device",G.devices[0])},"打开"+N(F(G)),9,Nf))),128))])):H("",!0),b.value?(m(),_("div",Ef,[u("label",null,[u("input",{type:"checkbox",checked:o.value&&!i.value,disabled:i.value,onChange:X[1]||(X[1]=G=>o.value=!o.value)},null,40,If),X[6]||(X[6]=ve("动画",-1))])])):H("",!0)]),u("aside",Of,[u("div",Pf,[u("button",{id:"operation-tab",role:"tab","aria-selected":p.value==="operation",tabindex:p.value==="operation"?0:-1,"aria-controls":"operation-panel",onClick:X[2]||(X[2]=G=>p.value="operation"),onKeydown:le},"操作面板",40,Ff),u("button",{id:"introduction-tab",role:"tab","aria-selected":p.value==="introduction",tabindex:p.value==="introduction"?0:-1,"aria-controls":"introduction-panel",onClick:X[3]||(X[3]=G=>p.value="introduction"),onKeydown:le},"装置介绍",40,Bf)]),Te(u("div",Df,[$.value.length?(m(),_("form",{key:0,onSubmit:ut(ge,["prevent"])},[(m(!0),_(ne,null,ue($.value,G=>(m(),_("fieldset",{key:G.part?.id},[u("legend",null,N(G.part?U(G.part):"实验参数"),1),(m(!0),_(ne,null,ue(G.parameters,ee=>(m(),_("label",{key:ee.key},[ve(N(ee.label)+N(ee.unit?" / "+ee.unit:"")+" ",1),ee.options?.length?(m(),_("select",{key:0,name:ee.key,value:S.value.get(ee.key)?.value??e.settings[ee.key],onChange:se=>_e(ee.key,se)},[(m(!0),_(ne,null,ue(ee.options,se=>(m(),_("option",{key:se.value,value:se.value},N(se.label),9,Kf))),128))],40,Lf)):(m(),_("input",{key:1,name:ee.key,value:S.value.get(ee.key)?.value??e.settings[ee.key],onInput:se=>_e(ee.key,se),type:"number",min:ee.minimum,max:ee.maximum,step:ee.integer?1:"any",required:""},null,40,Hf)),ce.value.has(ee.key)?(m(),_("small",jf,"当前值已改为 "+N(fe(ee))+"，应用参数将使用你的输入。",1)):H("",!0)]))),128)),G.part&&b.value?.summaries?.[G.part.id]?.length?(m(),_("dl",qf,[(m(!0),_(ne,null,ue(b.value.summaries[G.part.id],ee=>(m(),_("div",{key:ee.label},[u("dt",null,N(ee.label),1),u("dd",null,N(ee.value),1)]))),128))])):H("",!0)]))),128)),u("button",{disabled:!!te.value||!S.value.size},"应用参数",8,Xf)],32)):H("",!0),T.value.length?(m(),_("div",Wf,[(m(!0),_(ne,null,ue(T.value,G=>(m(),_("label",{key:G.id,class:"output-switch"},[u("input",{id:"output-"+G.id,type:"checkbox",role:"switch",checked:e.outputEnabled[G.id],onChange:ee=>j(G.id,ee)},null,40,Uf),u("span",null,N(oe(G)),1)]))),128))])):H("",!0)],512),[[st,p.value==="operation"]]),Te(u("div",Gf,[d.value?(m(),_(ne,{key:0},[u("h2",null,N(U(d.value)),1),d.value.description?(m(),_("p",Yf,N(d.value.description),1)):H("",!0),O(d.value)?(m(),_("p",Jf,N(O(d.value)),1)):H("",!0)],64)):(m(),_("p",Zf,"点击装置展示详情"))],512),[[st,p.value==="introduction"]]),be.value?(m(),_("p",zf,N(be.value),1)):H("",!0)])]),u("dialog",{ref_key:"help",ref:ye,id:"connections","aria-labelledby":"connections-title"},[u("header",Qf,[X[7]||(X[7]=u("h2",{id:"connections-title"},"装置与接线",-1)),u("button",{id:"close-connections",type:"button",onClick:X[4]||(X[4]=G=>ye.value?.close())},"关闭")]),c.value?(m(),Ke(Er,{key:0,source:c.value},null,8,["source"])):e.course.connections.length?(m(),_("table",em,[X[8]||(X[8]=u("thead",null,[u("tr",null,[u("th",{scope:"col"},"起点"),u("th",{scope:"col"},"终点"),u("th",{scope:"col"},"类型"),u("th",{scope:"col"},"连接")])],-1)),u("tbody",null,[(m(!0),_(ne,null,ue(e.course.connections,(G,ee)=>(m(),_("tr",{key:ee},[u("td",null,N(q(G.source)),1),u("td",null,N(q(G.target)),1),u("td",null,N(G.kind==="particle"?"粒子路径":"信号线"),1),u("td",null,N(G.label),1)]))),128))])])):(m(),_("p",tm,"这套装置没有接线。"))],512)],2))}}),sm=At(nm,[["__scopeId","data-v-f7e56cba"]]);function _n(e,t){const n=e.bindings.instruments.find(s=>s.devices.includes(t));return{component:n,devices:n.devices.map(s=>e.devices.find(i=>i.id===s))}}function im(e){return e.bindings.instruments.flatMap(t=>t.devices.map(n=>e.devices.find(s=>s.id===n)))}function $s(e,t){const n=_n(e,t);if(n.devices.length<2)return null;const s=n.devices.findIndex(i=>i.id===t);return`窗 ${s<26?String.fromCharCode(65+s):s+1}`}function wt(e,t){const{component:n}=_n(e,t),s=e.devices.find(l=>l.id===t),i=n.label,r=e.bindings.instruments.some(l=>l.id!==n.id&&l.label===i)?`${i}（${n.id}）`:i,a=s.kind==="counter"?$s(e,t):null;return a?`${r} · ${a}`:r}const om=["data-device","aria-label"],rm=["data-running"],am={class:"window-reading"},lm={key:0,class:"counter-total"},um={key:1,class:"counter-history"},cm={key:2,class:"window-setting"},dm=["id","value","disabled","onInput","onChange"],fm=["aria-label","onScroll"],mm={key:0},_m={key:0,class:"unfinished-window"},hm={key:0},pm={key:0},vm=["colspan"],gm=Le({__name:"CounterPanel",props:{course:{},device:{},state:{}},emits:["windowChange"],setup(e,{emit:t}){const n=e,s=t,i=z(()=>_n(n.course,n.device.id)),o=z(()=>i.value.devices.length>1?i.value.component:void 0),r=z(()=>i.value.devices.filter(I=>I.kind==="counter").map(I=>{const $=n.state.instruments[I.id],A=n.state.counter_windows[I.id]??[],V=A.at(-1),U=V?.complete===!1?A.at(-2):V;return{device:I,instrument:$,label:$s(n.course,I.id)??wt(n.course,I.id),windows:A,latest:U,running:n.state.gates[I.id]}}));function a(I){return I.end_exposure_s-I.start_exposure_s}function l(I){return I.counts.reduce(($,A)=>$+A,0)}const c=z(()=>n.course.id==="activation");function d(I){const $=[];for(const A of I.parts){const V=$.at(-1);V?.end===A.start_s?V.end=A.end_s:$.push({start:A.start_s,end:A.end_s})}return $.map(({start:A,end:V})=>`${we(A)}–${we(V)}`)}const p=cn({});function x(I,$){const A=n.state.instruments[I],V=p[I]?.expected??A.next_window_s??A.window_s;p[I]={value:$,expected:V}}function b(I,$){const A=$.target,V=p[I];V&&A.reportValidity()&&(delete p[I],s("windowChange",I,Number(A.value),V.expected))}const E=new Map,v=new Map;function T(I,$){const A=$.target;v.set(I,A.scrollHeight-A.scrollTop-A.clientHeight<24)}return Ie(()=>r.value.map(I=>I.windows.length).join("/"),async()=>{await Fe();for(const[I,$]of E)v.get(I)!==!1&&($.scrollTop=$.scrollHeight)}),(I,$)=>(m(),_("div",{id:"counter",class:Ge(["counter-console",{"single-counter":r.value.length===1}])},[(m(!0),_(ne,null,ue(r.value,A=>(m(),_("section",{key:A.device.id,class:"counter-window","data-device":A.device.id,"aria-label":A.label},[u("header",null,[u("h2",null,N(A.label),1),u("span",{class:"window-state","data-running":A.running},N(A.running?"采集中":["time_limit","count_limit"].includes(e.state?.instruments[A.device.id]?.stop_reason??"")?"到限暂停":e.state?.instruments[A.device.id]?.acquisition?"暂停":"等待开始"),9,rm)]),$[11]||($[11]=u("p",{class:"window-caption"},"最近完整窗",-1)),u("div",am,[u("strong",null,N(A.latest?l(A.latest).toLocaleString("zh-CN"):"—"),1),$[0]||($[0]=u("span",null,"次",-1))]),A.instrument&&A.instrument.readable_exposure_s>0?(m(),_("p",lm,[$[1]||($[1]=ve("累计读数：",-1)),u("strong",null,N(A.instrument.counts.reduce((V,U)=>V+U,0).toLocaleString("zh-CN")),1),$[2]||($[2]=ve(" 次 / ",-1)),u("span",null,N(L(we)(A.instrument.readable_exposure_s)),1),$[3]||($[3]=ve(" s",-1))])):H("",!0),A.instrument?.window_prefix_exposure_s?(m(),_("p",um,[$[4]||($[4]=ve("含历史累计：",-1)),u("strong",null,N((A.instrument.window_prefix_counts??[]).reduce((V,U)=>V+U,0).toLocaleString("zh-CN")),1),$[5]||($[5]=ve(" 次 / ",-1)),u("span",null,N(L(we)(A.instrument.window_prefix_exposure_s)),1),$[6]||($[6]=ve(" s（无逐窗明细）",-1))])):H("",!0),o.value?(m(),_("label",cm,[$[7]||($[7]=ve("单次曝光 / s ",-1)),u("input",{id:"window-size-"+A.device.id,type:"number",min:"0.000001",step:"any",value:p[A.device.id]?.value??A.instrument?.next_window_s??A.instrument?.window_s,disabled:A.instrument?.clearing,onInput:V=>x(A.device.id,V.target.value),onChange:V=>b(A.device.id,V)},null,40,dm)])):H("",!0),u("div",{ref_for:!0,ref:V=>{V&&L(E).set(A.device.id,V)},class:"window-ledger",tabindex:"0",role:"region","aria-label":A.label+" 逐窗数据",onScroll:V=>T(A.device.id,V)},[u("table",null,[u("thead",null,[u("tr",null,[$[8]||($[8]=u("th",null,"窗号",-1)),$[9]||($[9]=u("th",null,"实际曝光 / s",-1)),$[10]||($[10]=u("th",null,"计数 / 次",-1)),c.value?(m(),_("th",mm,"实验室时段 / s")):H("",!0)])]),u("tbody",null,[(m(!0),_(ne,null,ue(A.windows,V=>(m(),_("tr",{key:V.number},[u("td",null,[ve(N(V.number),1),V.complete?H("",!0):(m(),_("small",_m,N(A.running?"未满窗":"未满窗 · 已暂停"),1))]),u("td",null,N(L(we)(a(V))),1),u("td",null,N(l(V).toLocaleString("zh-CN")),1),c.value?(m(),_("td",hm,[(m(!0),_(ne,null,ue(d(V),U=>(m(),_("div",{key:U},N(U),1))),128))])):H("",!0)]))),128)),A.windows.length?H("",!0):(m(),_("tr",pm,[u("td",{colspan:c.value?4:3},"暂无逐窗读数",8,vm)]))])])],40,fm)],8,om))),128))],2))}}),bm=At(gm,[["__scopeId","data-v-983c56d6"]]),ym={id:"spectrum"},km={class:"menu-fields spectrum-selection"},xm=["value"],wm={key:0,label:"已保存道谱"},Mm=["value"],$m=["value"],Rm=["value"],Cm={key:0,label:"已保存道谱"},Sm=["value"],Am=["value"],Tm=["disabled","checked"],Vm=["checked"],Nm={key:0,id:"scan-directions",class:"scan-directions"},Em=["aria-label","aria-describedby"],Im={id:"legend",class:"legend"},Om={key:1,id:"reference-axis-notice",class:"notice",role:"status"},Pm=["max"],Fm=["max"],Bm={id:"roi-result","aria-live":"polite"},Dm={key:0},Lm={key:0,class:"calibration-tools"},Km={key:0,class:"notice"},Hm={key:1,class:"notice"},jm=["name","onUpdate:modelValue","disabled"],qm=["disabled"],Xm={class:"calibration-file-actions"},Wm=["disabled"],Um=["disabled"],Gm=["disabled"],Ym={key:2,id:"calibration-notice",role:"status"},Jm={id:"calibration-save-title"},Zm=["disabled"],zm={key:0,id:"calibration-save-error",role:"alert"},Qm={class:"dialog-actions"},e0=["disabled"],t0=["disabled"],n0=Le({__name:"SpectrumPanel",props:{course:{},device:{},session:{},segments:{},index:{},analysis:{},calibration:{},calibrationContext:{},act:{type:Function},roiResult:{},roiContext:{},referenceCalibration:{},instrument:{},savedMeasurements:{},selectedItemId:{},referenceItemId:{},selectedObservation:{},referenceObservation:{}},emits:["task"],setup(e,{emit:t}){const n=e,s=t;function i(g){const M=g===null?null:n.segments[g];return M&&g!==null?{counts:M.readings[n.device.id],exposure_s:yu(M),title:ku(M,g)}:null}const o=z(()=>i(n.index)),r=z(()=>i(n.analysis.reference)),a=z(()=>n.selectedObservation??o.value??(n.instrument?{counts:n.instrument.counts,exposure_s:n.instrument.readable_exposure_s,title:"本轮累计谱"}:null)),l=z(()=>n.referenceObservation??r.value),c=z(()=>n.savedMeasurements.filter(g=>g.device===n.device.id)),d=z(()=>n.selectedItemId??(n.index==null?"":"segment:"+n.index)),p=z(()=>n.referenceItemId??(n.analysis.reference==null?"":"segment:"+n.analysis.reference));function x(g,M=!1){const C=g.target.value;M?se("analysis",C.startsWith("segment:")?{reference:Number(C.slice(8)),reference_item_id:null}:{reference_item_id:C||null}):se("select",C.startsWith("segment:")?{index:Number(C.slice(8))}:C?{item_id:C}:{index:null})}const b=z(()=>n.device.axis?on(n.device.axis.quantity)+" / "+n.device.axis.unit:""),E=z(()=>{const g=n.device.axis,M=on(g.quantity);return["参考道 1",M+" 1 / "+g.unit,"参考道 2",M+" 2 / "+g.unit]}),v=z(()=>{if(n.course.id!=="mossbauer")return!1;const g=n.calibrationContext.settings;if(g)return g.drive_mode===1;const M=n.selectedObservation?.segments??n.segments.filter(C=>C.acquisition===n.instrument?.acquisition&&n.device.id in C.readings);return M.length>0&&M.every(C=>C.settings.drive_mode===1)}),T=z(()=>v.value?n.device.channels/2:void 0),I=z(()=>!v.value&&n.calibrationContext.settings!==null),$=z(()=>v.value?null:n.calibration),A=z(()=>{const g=$.value;return!g||!n.analysis.physical_axis?null:{label:b.value,...Ti(g)}}),V=z(()=>{if(!A.value||!l.value)return"";const g=$.value,M=n.referenceCalibration;return!M||n.course.id==="mossbauer"&&M.conditions.drive_mode===1?"参考谱没有适用的刻度。切回道号轴可叠加两张谱。":g.quantity!==M.quantity||g.unit!==M.unit?"参考谱的物理量或单位不同。切回道号轴可叠加两张谱。":""}),U=z(()=>{const g=[],M=a.value,C=l.value;if(M?.counts&&M.exposure_s>0&&g.push({label:"当前谱："+M.title,counts:M.counts,splitAt:T.value,divisor:n.analysis.rate_axis?M.exposure_s:1}),C?.counts&&!V.value){const Q=A.value,ie=n.referenceCalibration,he=Q&&ie?Ti(ie).coordinate:null,P=n.referenceObservation?.segments??[n.segments[n.analysis.reference??-1]],k=n.course.id==="mossbauer"&&P.length>0&&P.every(D=>D?.settings.drive_mode===1)?n.device.channels/2:void 0;g.push({label:"参考谱："+C.title,counts:C.counts,reference:!0,splitAt:k,divisor:n.analysis.rate_axis?C.exposure_s:1,channelPosition:Q&&he?D=>Q.channel(he(D)):void 0})}return g}),F=J(),O=z(()=>Br(U.value,n.device.channels)),S=J(null),te=z(()=>S.value??(v.value?[0,n.device.channels-1]:O.value.range));function ce(){se("calculate_roi",{roi:[pe.value,ye.value],roi_context:n.roiContext})}let be;function Me(){F.value?.clientWidth&&Pr(F.value,U.value,n.device.channels,n.analysis.roi,A.value,n.analysis.rate_axis?"每道计数率 / s⁻¹":"每道计数",te.value,O.value.maximum,T.value)}Ie([U,A,te,T,()=>n.analysis.roi,()=>n.analysis.rate_axis],Me,{flush:"post"}),_t(()=>{be=new ResizeObserver(Me),be.observe(F.value),document.fonts.ready.then(Me)}),rt(()=>be.disconnect());const pe=J(0),ye=J(0);Ie(()=>n.analysis.roi.join("/"),(g,M)=>{(M===void 0||[pe.value,ye.value].join("/")===M)&&([pe.value,ye.value]=n.analysis.roi)},{immediate:!0});const Pe=J([]),ke=J(),_e=J(""),de=J(),le=J(""),j=J(!1),q=J("");let oe=null,fe=null;function ge(g){return{...g,settings:g.settings===null?null:{...g.settings}}}function K(g){return g?[g.channel1,g.value1,g.channel2,g.value2]:["","","",""]}let X,G=null;Ie(()=>n.calibrationContext,g=>{_e.value="",X=ge(g),Pe.value=K($.value),fe=null},{immediate:!0}),Ie($,g=>{_e.value="";const M=K(g);(!fe||!M.every((C,Q)=>C===fe[Q]))&&(Pe.value=M),fe=null},{immediate:!0});function ee(){if(!I.value)return;_e.value="";const g=Pe.value.map(Number),M=ge(X),C=n.session;fe=g,s("task",async()=>{try{await n.act("calibrate",{points:g,calibration_context:M},C)}finally{fe===g&&(fe=null)}})}function se(g,M,C=n.device.id){const Q=n.session;s("task",async()=>{await n.act(g,{device:C,...M},Q)})}function Ce(g,M,C=n.device.id){se("analysis",{[g]:M},C)}function f(g){return g.target.checked}let h=null;function y(g){if(g.button!==0||!g.isPrimary)return;S.value=te.value;const M=Fr(F.value,S.value);h={first:M(g.clientX),device:n.device.id,channelAt:M},F.value.setPointerCapture(g.pointerId)}function R(g){if(!g.isPrimary||h===null||!S.value)return;const M=h.channelAt(g.clientX);Ce("roi",[Math.min(h.first,M),Math.max(h.first,M)],h.device),w()}function w(){h=null,S.value=null}function B(){I.value&&(G={context:ge(X),session:n.session},ke.value?.click())}function Y(){if(!$.value)return;q.value="";const g=new Date,M=C=>String(C).padStart(2,"0");le.value=`${n.course.short_code??n.course.id}_${g.getFullYear()}${M(g.getMonth()+1)}${M(g.getDate())}-${M(g.getHours())}${M(g.getMinutes())}${M(g.getSeconds())}_calibration`,oe={device:n.device.id,session:n.session,context:ge(n.calibrationContext)},de.value?.showModal()}function Z(){const g=oe,M=le.value.trim();!g||!M||j.value||!$.value||(j.value=!0,q.value="",_e.value="",s("task",async()=>{try{await n.act("cache_calibration",{device:g.device,calibration_context:g.context,title:M},g.session),_e.value="刻度已保存到本场记录",de.value?.close()}catch(C){throw q.value=Pt(C),C}finally{j.value=!1}}))}function W(g){const M=g.target,C=M.files?.[0],Q=G??{context:ge(X),session:n.session};G=null,M.value="",C&&I.value&&s("task",async()=>{let ie;try{ie=JSON.parse(await C.text())}catch{throw Error("无法读取刻度文件，请选择有效的 JSON 文件。")}await n.act("load_calibration",{calibration:ie,calibration_context:Q.context},Q.session)})}return(g,M)=>(m(),_("div",ym,[(m(),Ke(Li,{defer:"",to:"#spectrum-analysis-tools"},[u("div",km,[u("label",null,[M[11]||(M[11]=ve("当前谱 ",-1)),u("select",{id:"sample",value:d.value,onChange:M[0]||(M[0]=C=>x(C))},[M[10]||(M[10]=u("option",{value:""},"本轮累计谱",-1)),c.value.length?(m(),_("optgroup",wm,[(m(!0),_(ne,null,ue(c.value,C=>(m(),_("option",{key:C.id,value:C.id},N(C.title)+" · "+N(L(we)(C.exposure_s))+" s",9,Mm))),128))])):H("",!0),!e.selectedItemId&&o.value?(m(),_("option",{key:1,value:d.value},N(o.value.title),9,$m)):H("",!0)],40,xm)]),u("label",null,[M[13]||(M[13]=ve("参考谱 ",-1)),u("select",{id:"reference",value:p.value,onChange:M[1]||(M[1]=C=>x(C,!0))},[M[12]||(M[12]=u("option",{value:""},"无参考谱",-1)),c.value.length?(m(),_("optgroup",Cm,[(m(!0),_(ne,null,ue(c.value,C=>(m(),_("option",{key:C.id,value:C.id},N(C.title)+" · "+N(L(we)(C.exposure_s))+" s",9,Sm))),128))])):H("",!0),!e.referenceItemId&&r.value?(m(),_("option",{key:1,value:p.value},N(r.value.title),9,Am)):H("",!0)],40,Rm)]),u("label",null,[u("input",{type:"checkbox",id:"energy",disabled:!$.value,checked:!!A.value,onChange:M[2]||(M[2]=C=>$.value&&Ce("physical_axis",f(C)))},null,40,Tm),ve(" "+N(e.device.axis?.unit)+" 横轴",1)]),u("label",null,[u("input",{type:"checkbox",id:"rate",checked:e.analysis.rate_axis,onChange:M[3]||(M[3]=C=>Ce("rate_axis",f(C)))},null,40,Vm),M[14]||(M[14]=ve(" 按曝光归一",-1))])])])),T.value?(m(),_("div",Nm,[u("span",null,"0–"+N(T.value-1)+" 道　正向扫描 · 速度递增",1),u("span",null,N(T.value)+"–"+N(e.device.channels-1)+" 道　反向扫描 · 速度递减",1)])):H("",!0),u("canvas",{id:"plot",ref_key:"plot",ref:F,"aria-label":`道谱，显示 ${te.value[0]} 至 ${te.value[1]} 道。${A.value?"横轴为"+A.value.label+"。":""}可在谱分析中输入选区道号。`,"aria-describedby":v.value?"scan-directions":void 0,height:"420",onPointerdown:y,onLostpointercapture:w,onPointerup:R},null,40,Em),u("div",Im,[(m(!0),_(ne,null,ue(U.value,C=>(m(),_("span",{key:C.label,class:Ge({"reference-series":C.reference})},N(C.label),3))),128))]),V.value?(m(),_("p",Om,N(V.value),1)):H("",!0),(m(),Ke(Li,{defer:"",to:"#spectrum-analysis-tools"},[u("form",{id:"roi",class:"menu-fields",onSubmit:ut(ce,["prevent"])},[M[17]||(M[17]=u("strong",null,"选区 ROI",-1)),u("label",null,[M[15]||(M[15]=ve("起道 ",-1)),Te(u("input",{id:"first","onUpdate:modelValue":M[4]||(M[4]=C=>pe.value=C),type:"number",min:"0",max:e.device.channels-1,required:"",step:"1"},null,8,Pm),[[kt,pe.value,void 0,{number:!0}]])]),u("label",null,[M[16]||(M[16]=ve("止道 ",-1)),Te(u("input",{id:"last","onUpdate:modelValue":M[5]||(M[5]=C=>ye.value=C),type:"number",min:"0",max:e.device.channels-1,required:"",step:"1"},null,8,Fm),[[kt,ye.value,void 0,{number:!0}]])]),M[18]||(M[18]=u("button",null,"计算 ROI 重心",-1))],32),Te(u("output",Bm,[e.roiResult?(m(),_(ne,{key:0},[u("strong",null,"ROI "+N(e.roiResult.roi[0])+"–"+N(e.roiResult.roi[1])+" 道 · 截止曝光 "+N(L(we)(e.roiResult.exposure_s))+" s",1),u("span",null,"选区计数 "+N(L(we)(e.roiResult.readout.roi_counts??0))+" 次",1),u("span",null,"重心 "+N(e.roiResult.readout.centroid==null?"无计数":L(we)(e.roiResult.readout.centroid)+" 道"),1),!v.value&&e.roiResult.readout.coordinate!=null&&e.roiResult.readout.quantity?(m(),_("span",Dm,N(L(on)(e.roiResult.readout.quantity))+" "+N(Number(e.roiResult.readout.coordinate.toPrecision(7)))+" "+N(e.roiResult.readout.unit),1)):H("",!0)],64)):H("",!0)],512),[[st,e.roiResult]]),e.device.axis?(m(),_("details",Lm,[u("summary",null,"两点"+N(L(on)(e.device.axis.quantity))+"刻度",1),v.value?(m(),_("p",Km,"往返谱按原始道号显示。请导出后分程分析，或选择单程谱建立两点速度刻度。")):e.calibrationContext.settings===null?(m(),_("p",Hm,"这份读数包含不同刻度工况。请选择工况一致的读数进行刻度。")):H("",!0),u("form",{id:"calibrate",class:"menu-fields",onSubmit:ut(ee,["prevent"])},[(m(!0),_(ne,null,ue(E.value,(C,Q)=>(m(),_("label",{key:C},[ve(N(C)+" ",1),Te(u("input",{name:["c1","e1","c2","e2"][Q],"onUpdate:modelValue":ie=>Pe.value[Q]=ie,type:"number",step:"any",disabled:!I.value,required:""},null,8,jm),[[kt,Pe.value[Q],void 0,{number:!0}]])]))),128)),u("button",{disabled:!I.value},"应用刻度",8,qm)],32),u("div",Xm,[u("button",{id:"load-calibration",type:"button",disabled:!I.value,onClick:B},"载入刻度",8,Wm),u("button",{id:"save-calibration",type:"button",disabled:!$.value,onClick:Y},"保存刻度",8,Um)]),u("input",{ref_key:"calibrationFile",ref:ke,id:"cal-file",type:"file",accept:".json",disabled:!I.value,hidden:"",onCancel:M[6]||(M[6]=C=>Be(G)?G.value=null:G=null),onChange:W},null,40,Gm),_e.value?(m(),_("output",Ym,N(_e.value),1)):H("",!0)])):H("",!0)])),u("dialog",{id:"calibration-save-dialog",ref_key:"calibrationSaveDialog",ref:de,"aria-labelledby":"calibration-save-title",onCancel:M[9]||(M[9]=C=>j.value&&C.preventDefault())},[u("h2",Jm,"保存"+N(e.device.axis?L(on)(e.device.axis.quantity):"")+"刻度",1),u("form",{class:"calibration-name-form",onSubmit:ut(Z,["prevent"])},[u("label",null,[M[19]||(M[19]=ve("名称 ",-1)),Te(u("input",{id:"calibration-name","onUpdate:modelValue":M[7]||(M[7]=C=>le.value=C),required:"",autofocus:"",disabled:j.value},null,8,Zm),[[kt,le.value]])]),q.value?(m(),_("p",zm,N(q.value),1)):H("",!0),u("div",Qm,[u("button",{id:"calibration-save-cancel",type:"button",disabled:j.value,onClick:M[8]||(M[8]=C=>de.value?.close())},"取消",8,e0),u("button",{id:"calibration-save-confirm",class:"primary",disabled:j.value||!le.value.trim()},"保存刻度",8,t0)])],32)],544)]))}}),s0=At(n0,[["__scopeId","data-v-65adf3e5"]]),i0={key:0,class:"chassis-navigation","aria-label":"仪器"},o0=["data-instrument","aria-current","onClick"],r0={class:"instrument-display"},a0={key:2,class:"generic-readout"},l0={key:0},u0={key:3,id:"readout-error",class:"notice",role:"status"},c0=["aria-valuenow"],d0={class:"instrument-controls","aria-label":"仪器操作"},f0={key:0,class:"device-select"},m0=["value"],_0=["value"],h0={key:1,class:"instrument-status"},p0=["data-running"],v0={key:0},g0={id:"exposure"},b0={id:"current-readout"},y0={class:"target-readout"},k0={class:"remaining-readout"},x0={id:"remaining"},w0=["disabled"],M0=["disabled"],$0=["tabindex","aria-selected"],R0=["tabindex","aria-selected"],C0=["role","aria-labelledby"],S0={class:"snapshot-actions"},A0=["disabled"],T0=["disabled"],V0={key:1,class:"notice"},N0={key:2,id:"acquisition-error",role:"alert"},E0=["disabled"],I0={key:3},O0=["disabled"],P0={key:4},F0=["disabled"],B0={key:5},D0=["disabled"],L0={class:"load-measurement"},K0=["disabled"],H0=["disabled"],j0={id:"spectrum-analysis-tools",class:"spectrum-analysis-tools",role:"tabpanel","aria-labelledby":"analysis-tool-tab"},q0={key:0,id:"measurement-save-error",role:"alert"},X0={class:"dialog-actions"},W0=["disabled"],U0=["disabled"],G0={key:1},Y0={class:"dialog-actions"},J0=["disabled"],Z0=["disabled"],z0=["disabled"],Q0=Le({__name:"InstrumentPage",props:{active:{type:Boolean},state:{},act:{type:Function}},emits:["task","acquisitionSettings","loadMeasurement"],setup(e,{expose:t,emit:n}){const s=e,i=n,o=J("manual"),r=J(10),a=J(100),l=J(1),c=J("acquisition"),d=J([]);function p(P){c.value=P}function x(P){["ArrowLeft","ArrowRight","Home","End"].includes(P.key)&&(P.preventDefault(),p(P.key==="Home"?"acquisition":P.key==="End"||c.value==="acquisition"?"analysis":"acquisition"),d.value[c.value==="acquisition"?0:1]?.focus())}const b=J(!1),E=J(),v=J(null),T=J(),I=J(),$=J(360);let A=null;function V(P){A={x:P.clientX,width:$.value},P.currentTarget.setPointerCapture(P.pointerId)}function U(P){A&&($.value=Math.max(280,Math.min(560,A.width+A.x-P.clientX)))}function F(P){(P.key==="ArrowLeft"||P.key==="ArrowRight")&&(P.preventDefault(),$.value=Math.max(280,Math.min(560,$.value+(P.key==="ArrowLeft"?20:-20))))}const O=J(),S=J(),te=J(""),ce=J(!1),be=J(!1),Me=J(""),pe=J({});let ye=null;function Pe(){const P=new Date,k=D=>String(D).padStart(2,"0");return`${s.state.definition.short_code??s.state.experiment}_${P.getFullYear()}${k(P.getMonth()+1)}${k(P.getDate())}-${k(P.getHours())}${k(P.getMinutes())}${k(P.getSeconds())}`}function ke(){if(be.value)return;Me.value="";const P=s.state.id,k=j.value.component?.id,D=s.state.device,ae=Object.fromEntries(j.value.devices.map(He=>[He.id,s.state.instruments[He.id]?.acquisition??null])),Ve=Pe();be.value=!0,i("task",async()=>{try{const qe=(await s.act("begin_snapshot_group",{component:k,device:D,acquisitions:ae},P))?.pending_snapshot;if(s.state.id!==P||!qe)return;if(!s.active){await s.act("cancel_snapshot_group",{token:qe.token},P);return}ye={session:P,token:qe.token},pe.value=qe.exposures,te.value=Ve,S.value?.showModal()}finally{be.value=!1}})}function _e(){const P=te.value.trim(),k=ye;!P||ce.value||!k||(ce.value=!0,i("task",async()=>{try{await s.act("commit_snapshot_group",{token:k.token,title:P},k.session),S.value?.close(),ye=null}catch(D){Me.value=Pt(D)}finally{ce.value=!1}}))}function de(){const P=ye;!P||ce.value||(ce.value=!0,i("task",async()=>{try{await s.act("cancel_snapshot_group",{token:P.token},P.session)}finally{S.value?.close(),ye=null,ce.value=!1}}))}Ie(()=>s.active,P=>{!P&&S.value?.open&&(S.value.close(),de())}),rt(()=>{const P=ye;P&&s.act("cancel_snapshot_group",{token:P.token},P.session).catch(()=>{})}),t({focusDevice:()=>(T.value??I.value)?.focus()});const le=z(()=>s.state.definition.devices.find(P=>P.id===s.state.device)),j=z(()=>_n(s.state.definition,le.value.id)),q=z(()=>j.value.devices.length>1?j.value.component:void 0),oe=z(()=>im(s.state.definition)),fe=z(()=>s.state.definition.bindings.instruments),ge=z(()=>q.value?q.value.devices.some(P=>s.state.gates[P]):s.state.running),K=z(()=>j.value.component?s.state.instrument_groups?.[j.value.component.id]:void 0),X=z(()=>q.value?q.value.devices.some(P=>(s.state.instruments[P]?.exposure_s??0)>0):!!s.state.instrument?.readable_exposure_s),G=z(()=>q.value?ge.value?"采集中":X.value?"暂停":"等待开始":s.state.running?"采集中":s.state.instrument?.clearing?"清空确认中":["time_limit","count_limit"].includes(s.state.instrument?.stop_reason??"")?"到限暂停":s.state.instrument?.acquisition?"手动暂停":"等待开始"),ee=J(!1),se=J(!1),Ce=J(!1),f=J(""),h=J(!1);function y(){const P=j.value.devices.map(({id:D})=>{const{duration_s:ae,count_limit:Ve}=s.state.instruments[D];return{duration_s:ae,count_limit:Ve}}),k=P[0];return P.every(D=>D.duration_s===k.duration_s&&D.count_limit===k.count_limit)?k:P}const R=z(()=>q.value?1:s.state.instrument?.next_window_s??s.state.instrument?.window_s??1);function w(P=!0){if(P&&(ee.value=se.value=Ce.value=!1,f.value=""),!ee.value){const k=s.state.instrument;o.value=k?.count_limit!=null?"count":k?.duration_s!=null?"timed":"manual",r.value=k?.duration_s??10,a.value=k?.count_limit??100}se.value||(l.value=R.value)}Ie([()=>s.state.device,()=>JSON.stringify(y()),R],(P,k)=>{if(P[0]!==k[0])return w();(ee.value&&P[1]!==k[1]||se.value&&P[2]!==k[2])&&(Ce.value=!0),w(!1)},{immediate:!0});function B(){return{duration_s:o.value==="timed"?r.value:null,count_limit:o.value==="count"?a.value:null}}function Y(P){if(P==="window")se.value=l.value!==R.value;else{const k=y(),D=B();ee.value=Array.isArray(k)||k.duration_s!==D.duration_s||k.count_limit!==D.count_limit}!ee.value&&!se.value&&(Ce.value=!1),f.value=""}function Z(P=!1){const k=y();if(q.value)return ee.value||P&&Array.isArray(k)?{component:q.value.id,...B(),expected:k}:null;const D=ee.value&&!s.state.running;if(!D&&!se.value)return null;const ae=B();return{device:le.value.id,...D&&ae.duration_s!==s.state.instrument?.duration_s?{duration_s:ae.duration_s}:{},...D&&ae.count_limit!==s.state.instrument?.count_limit?{count_limit:ae.count_limit}:{},...se.value?{window_s:l.value}:{},expected:{...D?k:{},...se.value?{window_s:R.value}:{}}}}function W(P,k={}){const D=s.state.id;i("task",async()=>{await s.act(P,k,D)})}async function g(){if(h.value)return;if(Ce.value){f.value="采集设置已在其他页面更新，请先核对并应用当前输入。";return}if(o.value==="timed"&&O.value&&!O.value.validity.valid){i("acquisitionSettings"),await Fe(),O.value.focus(),O.value.reportValidity();return}const P=le.value.id,k=s.state.id,D=Z(),ae=q.value?.id;i("task",async()=>{try{let Ve={};if(D){const He=await s.act(ae?"instrument_group_config":"instrument_config",D,k);if(!He)return;const{duration_s:qe,count_limit:Ln,window_s:Ye,next_window_s:nt}=He.instruments[P];Ve={expected:{duration_s:qe,count_limit:Ln,...!ae&&{window_s:nt??Ye}}}}ae?await s.act("start_group",{component:ae,...Ve},k):await s.act("start",{device:P,...Ve},k)}catch(Ve){if(!D)throw Ve;f.value=Pt(Ve),Ce.value=!0;return}await Fe(),s.state.id===k&&s.state.device===P&&w()})}function M(){if(h.value)return;const P=q.value?.id,k=le.value.id,D=s.state.id,ae=Z(!0);ae&&(h.value=!0,i("task",async()=>{try{await s.act(P?"instrument_group_config":"instrument_config",ae,D),await Fe(),s.state.id===D&&s.state.device===k&&w()}finally{h.value=!1}}))}function C(){q.value?W("stop_group",{component:q.value.id,gate_cycles:Object.fromEntries(q.value.devices.map(P=>[P,s.state.instruments[P].cycle]))}):W("stop",{device:le.value.id,acquisition:s.state.active_acquisition,cycle:s.state.instrument?.cycle})}const Q=z(()=>{const P=s.state.clear_confirmation;return!s.active||!P?null:(P.component?P.component===j.value.component.id:P.device===s.state.device)?P:null});function ie(){const P=Q.value;if(!P||v.value||!E.value)return;const k=P.device??s.state.device;te.value=Pe(),v.value={session:s.state.id,device:k,token:P.token,exposure:P.exposure_s??0,component:P.component,exposures:P.exposures,label:wt(s.state.definition,k)},E.value.showModal()}Ie([E,()=>Q.value?.token],()=>{if(v.value){E.value?.close(),v.value=null;return}ie()},{flush:"post"});function he(P){const k=v.value;!k||b.value||(b.value=!0,i("task",async()=>{try{k.component?await s.act("finish_clear_group",{device:k.device,component:k.component,token:k.token,choice:P,...P==="save"?{title:te.value.trim()}:{}},k.session):await s.act("finish_clear",{device:k.device,token:k.token,choice:P},k.session),E.value?.close(),v.value=null}finally{b.value=!1}}))}return(P,k)=>(m(),_("section",{id:"instrument",ref_key:"workspace",ref:I,tabindex:"-1",class:"page"},[fe.value.length>1?(m(),_("nav",i0,[(m(!0),_(ne,null,ue(fe.value,D=>(m(),_("button",{key:D.id,"data-instrument":D.id,"aria-current":j.value.component.id===D.id?"true":void 0,onClick:ae=>W("device",{device:D.devices[0]})},N(D.label),9,o0))),128))])):H("",!0),u("div",{class:Ge(["instrument-workspace",{"spectrum-layout":le.value.kind==="spectrum"}]),style:xt({"--controls-width":$.value+"px"})},[u("main",r0,[le.value.kind==="spectrum"?(m(),Ke(s0,{key:le.value.id,course:e.state.definition,device:le.value,segments:e.state.product.segments,index:e.state.selected,analysis:e.state.analysis,calibration:e.state.calibration,"calibration-context":e.state.calibration_context,"reference-calibration":e.state.reference_calibration,"saved-measurements":e.state.saved_measurements,"selected-item-id":e.state.selected_item_id,"reference-item-id":e.state.reference_item_id,"selected-observation":e.state.selected_observation,"reference-observation":e.state.reference_observation,instrument:e.state.instrument,"roi-result":e.state.roi_result,"roi-context":e.state.roi_context,session:e.state.id,act:e.act,onTask:k[0]||(k[0]=D=>i("task",D))},null,8,["course","device","segments","index","analysis","calibration","calibration-context","reference-calibration","saved-measurements","selected-item-id","reference-item-id","selected-observation","reference-observation","instrument","roi-result","roi-context","session","act"])):le.value.kind==="counter"?(m(),Ke(bm,{key:1,course:e.state.definition,device:le.value,state:e.state,onWindowChange:k[1]||(k[1]=(D,ae,Ve)=>W("window_config",{component:q.value?.id,device:D,window_s:ae,expected:Ve}))},null,8,["course","device","state"])):e.state.instrument?(m(),_("section",a0,[u("h2",null,N(le.value.label),1),le.value.axis?(m(),_("p",l0,N(le.value.axis.quantity)+" / "+N(le.value.axis.unit)+" · 原始道号",1)):H("",!0),u("p",null,"累计读数 · 实际曝光 "+N(L(we)(e.state.instrument.readable_exposure_s))+" s",1),u("table",null,[k[24]||(k[24]=u("thead",null,[u("tr",null,[u("th",null,"道号"),u("th",null,"计数")])],-1)),u("tbody",null,[(m(!0),_(ne,null,ue(e.state.instrument.counts,(D,ae)=>(m(),_("tr",{key:ae},[u("td",null,N(ae),1),u("td",null,N(D),1)]))),128))])])])):H("",!0),e.state.readout_error?(m(),_("p",u0,N(e.state.readout_error),1)):H("",!0)]),le.value.kind==="spectrum"?(m(),_("div",{key:0,class:"controls-divider",role:"separator","aria-label":"调整仪器操作栏宽度","aria-orientation":"vertical","aria-valuenow":$.value,"aria-valuemin":280,"aria-valuemax":560,tabindex:"0",onPointerdown:V,onPointermove:U,onPointerup:k[2]||(k[2]=D=>Be(A)?A.value=null:A=null),onLostpointercapture:k[3]||(k[3]=D=>Be(A)?A.value=null:A=null),onKeydown:F},null,40,c0)):H("",!0),u("aside",d0,[!q.value&&e.state.definition.devices.length>1?(m(),_("label",f0,[k[25]||(k[25]=ve("操作仪器 ",-1)),u("select",{ref_key:"selector",ref:T,id:"device",value:e.state.device,onChange:k[4]||(k[4]=D=>W("device",{device:L(Ri)(D)}))},[(m(!0),_(ne,null,ue(oe.value,D=>(m(),_("option",{key:D.id,value:D.id},N(L(wt)(e.state.definition,D.id)),9,_0))),128))],40,m0)])):H("",!0),q.value?H("",!0):(m(),_("div",h0,[u("strong",{id:"gate-status","data-running":ge.value},N(G.value),9,p0),q.value?H("",!0):(m(),_("dl",v0,[u("div",null,[k[27]||(k[27]=u("dt",null,"累计实际曝光",-1)),u("dd",g0,[ve(N(L(we)(e.state.exposure_s??0))+" ",1),k[26]||(k[26]=u("span",null,"s",-1))])]),u("div",null,[k[29]||(k[29]=u("dt",null,"可读计数",-1)),u("dd",b0,[ve(N(L(we)(e.state.instrument?.counts.reduce((D,ae)=>D+ae,0)??0))+" ",1),k[28]||(k[28]=u("span",null,"次",-1))])]),u("div",y0,[u("dt",null,N(e.state.instrument?.count_limit!=null?"目标计数":e.state.instrument?.duration_s!=null?"目标曝光":"采集方式"),1),u("dd",null,N(e.state.instrument?.count_limit!=null?L(we)(e.state.instrument.count_limit)+" 次":e.state.instrument?.duration_s!=null?L(we)(e.state.instrument.duration_s)+" s":"普通"),1)]),u("div",k0,[e.state.instrument?.duration_s!=null?(m(),_(ne,{key:0},[k[30]||(k[30]=u("dt",null,"剩余曝光",-1)),u("dd",x0,N(e.state.remaining_s==null?"—":L(we)(e.state.remaining_s)+" s"),1)],64)):H("",!0)])]))])),u("form",{id:"acquisition",class:"fixed-acquisition",onSubmit:ut(g,["prevent"])},[u("button",{class:"primary",id:"start",disabled:h.value||(K.value?!K.value.can_start:e.state.running)||e.state.instrument?.clearing},N(q.value?X.value?"继续测量":"开始测量":e.state.instrument?.readable_exposure_s?"继续采集":"开始采集"),9,w0),u("button",{type:"button",id:"stop",disabled:K.value?!K.value.can_stop:!e.state.running,onClick:C},N(q.value?"暂停测量":"暂停采集"),9,M0)],32),le.value.kind==="spectrum"?(m(),_("div",{key:2,class:"instrument-tabs",role:"tablist","aria-label":"仪器工具",onKeydown:x},[u("button",{id:"acquisition-tool-tab",ref:D=>{D&&(d.value[0]=D)},role:"tab","aria-controls":"acquisition-fields",tabindex:c.value==="acquisition"?0:-1,"aria-selected":c.value==="acquisition",onClick:k[5]||(k[5]=D=>p("acquisition"))},"采集",8,$0),u("button",{id:"analysis-tool-tab",ref:D=>{D&&(d.value[1]=D)},role:"tab","aria-controls":"spectrum-analysis-tools",tabindex:c.value==="analysis"?0:-1,"aria-selected":c.value==="analysis",onClick:k[6]||(k[6]=D=>p("analysis"))},"谱分析",8,R0)],32)):H("",!0),Te(u("div",{id:"acquisition-fields",class:"acquisition-fields",role:le.value.kind==="spectrum"?"tabpanel":void 0,"aria-labelledby":le.value.kind==="spectrum"?"acquisition-tool-tab":void 0},[u("div",S0,[u("button",{id:"save-current",disabled:be.value||!X.value||e.state.instrument?.clearing,onClick:ke},"保存",8,A0),u("button",{id:"clear",disabled:e.state.instrument?.clearing,onClick:k[7]||(k[7]=D=>W("begin_clear_group",{component:j.value.component?.id,device:e.state.device}))},"清空",8,T0)]),Q.value&&!v.value?(m(),_("button",{key:0,class:"review-clear",onClick:ie},"查看"+N(j.value.component.label)+"的清空请求",1)):H("",!0),Array.isArray(y())?(m(),_("p",V0,"各窗目标不同，应用设置会同时更新各窗目标。")):H("",!0),Ce.value||f.value?(m(),_("p",N0,N(f.value||"采集设置已在其他页面更新，请核对后重新应用输入。"),1)):H("",!0),u("label",null,[k[32]||(k[32]=ve("采集方式 ",-1)),Te(u("select",{id:"mode","onUpdate:modelValue":k[8]||(k[8]=D=>o.value=D),disabled:ge.value,onChange:k[9]||(k[9]=D=>Y("target"))},[...k[31]||(k[31]=[u("option",{value:"manual"},"普通",-1),u("option",{value:"timed"},"定时",-1),u("option",{value:"count"},"定计数",-1)])],40,E0),[[$i,o.value]])]),o.value==="timed"?(m(),_("label",I0,[k[33]||(k[33]=ve("目标曝光 / s ",-1)),Te(u("input",{ref_key:"durationInput",ref:O,id:"duration","onUpdate:modelValue":k[10]||(k[10]=D=>r.value=D),type:"number",min:"0.000001",step:"any",required:"",disabled:ge.value,onInput:k[11]||(k[11]=D=>Y("target"))},null,40,O0),[[kt,r.value,void 0,{number:!0}]])])):H("",!0),o.value==="count"?(m(),_("label",P0,[k[34]||(k[34]=ve("目标计数 / 次 ",-1)),Te(u("input",{id:"count-limit","onUpdate:modelValue":k[12]||(k[12]=D=>a.value=D),type:"number",min:"1",step:"1",disabled:ge.value,onInput:k[13]||(k[13]=D=>Y("target"))},null,40,F0),[[kt,a.value,void 0,{number:!0}]])])):H("",!0),q.value?H("",!0):(m(),_("label",B0,[k[35]||(k[35]=ve("统计窗 / s ",-1)),Te(u("input",{id:"window-size","onUpdate:modelValue":k[14]||(k[14]=D=>l.value=D),type:"number",min:"0.000001",step:"any",onInput:k[15]||(k[15]=D=>Y("window"))},null,544),[[kt,l.value,void 0,{number:!0}]])])),u("button",{id:"apply-acquisition",disabled:h.value,onClick:M},"应用采集设置",8,D0),u("fieldset",L0,[k[36]||(k[36]=u("legend",null,"载入测量数据",-1)),u("button",{disabled:e.state.instrument?.clearing,onClick:k[16]||(k[16]=D=>i("loadMeasurement",le.value.id,"cache"))},"从本场实验记录选择",8,K0),u("button",{disabled:e.state.instrument?.clearing,onClick:k[17]||(k[17]=D=>i("loadMeasurement",le.value.id,"file"))},"从文件选择",8,H0)])],8,C0),[[st,c.value==="acquisition"||le.value.kind!=="spectrum"]]),Te(u("div",j0,null,512),[[st,le.value.kind==="spectrum"&&c.value==="analysis"]])])],6),u("dialog",{id:"measurement-save",ref_key:"saveDialog",ref:S,"aria-labelledby":"measurement-save-title",onCancel:ut(de,["prevent"])},[k[38]||(k[38]=u("h2",{id:"measurement-save-title"},"保存测量",-1)),u("form",{onSubmit:ut(_e,["prevent"])},[u("label",null,[k[37]||(k[37]=ve("名称 ",-1)),Te(u("input",{id:"measurement-name","onUpdate:modelValue":k[18]||(k[18]=D=>te.value=D),required:"",autofocus:""},null,512),[[kt,te.value]])]),(m(!0),_(ne,null,ue(pe.value,(D,ae)=>(m(),_("p",{key:ae,class:"snapshot-cutoff"},N(L(wt)(e.state.definition,String(ae)))+"：本次保存截止曝光 "+N(L(we)(D))+" s",1))),128)),Me.value?(m(),_("p",q0,N(Me.value),1)):H("",!0),u("div",X0,[u("button",{type:"button",disabled:ce.value,onClick:de},"取消",8,W0),u("button",{id:"measurement-save-confirm",class:"primary",disabled:ce.value||!te.value.trim()},"保存",8,U0)])],32)],544),u("dialog",{id:"clear-confirm",ref_key:"clearDialog",ref:E,onCancel:k[23]||(k[23]=ut(D=>he("cancel"),["prevent"]))},[k[41]||(k[41]=u("h2",null,"清空前要保存当前读数吗？",-1)),v.value?.component?(m(),_(ne,{key:0},[k[39]||(k[39]=u("p",null,"本次清空整台仪器的读数。",-1)),(m(!0),_(ne,null,ue(v.value.exposures,(D,ae)=>(m(),_("p",{key:ae},N(L(wt)(e.state.definition,String(ae)))+"："+N(L(we)(D))+" s",1))),128))],64)):(m(),_("p",G0,N(v.value?.label)+"，实际可读曝光 "+N(L(we)(v.value?.exposure??0))+" s。",1)),u("label",null,[k[40]||(k[40]=ve("保存名称 ",-1)),Te(u("input",{id:"clear-name","onUpdate:modelValue":k[19]||(k[19]=D=>te.value=D)},null,512),[[kt,te.value]])]),u("div",Y0,[u("button",{id:"clear-cancel",disabled:b.value,autofocus:"",onClick:k[20]||(k[20]=D=>he("cancel"))},"取消",8,J0),u("button",{id:"clear-discard",disabled:b.value,onClick:k[21]||(k[21]=D=>he("discard"))},"否，直接清空",8,Z0),u("button",{id:"clear-save",disabled:b.value||!te.value.trim(),class:"primary",onClick:k[22]||(k[22]=D=>he("save"))},"是，保存并清空",8,z0)])],544)],512))}}),e_=At(Q0,[["__scopeId","data-v-ed2ecd3a"]]),t_=["value"],n_={class:"dialog-actions"},s_=["disabled"],i_=Le({__name:"ImportSaved",props:{session:{},course:{},act:{type:Function}},emits:["task","notice"],setup(e,{emit:t}){const n=e,s=t,i=J(),o=J(),r=J([]),a=J("");let l="",c="";function d(){l=n.session,i.value?.click()}function p(E){const v=I=>n.course.devices.some($=>$.id===I)?wt(n.course,I):"测量仪器";if(E.kind==="calibration"){const{quantity:I,unit:$}=E.axis;return`${E.title} · ${v(E.device)} · ${on(I)}刻度 (${$})`}if(E.group){const I=E.group.members.map($=>{const A=E.measurements?.find(V=>V.device===$);return`${v($)} · ${A?we(A.exposure_s)+" s":"无读数"}`});return`${E.title} · ${I.join("；")}`}const T=$s(n.course,E.device)?" · 单窗读数":"";return`${E.title} · ${v(E.device)}${T} · ${we(E.exposure_s??0)} s`}function x(E){const v=E.target,T=v.files?.[0],I=l;v.value="",T&&s("task",async()=>{const $=await et("inspect_import",{session:I,file:await ms(T)});if(n.session!==I)throw Error("实验已变更，请重新选择文件。");l=I,c=$.token,r.value=$.items,a.value=$.items[0]?.id??"",await Fe(),o.value?.showModal()})}function b(){const E=l,v=c,T=a.value;s("task",async()=>{await n.act("import_item",{token:v,item_id:T},E),o.value?.close(),s("notice","已导入为独立记录，当前测量与原有缓存保留。")})}return(E,v)=>(m(),_(ne,null,[u("button",{id:"choose-import",onClick:d},"导入记录"),u("input",{ref_key:"fileInput",ref:i,id:"import-saved-file",type:"file",accept:".nuclemu,.json,.csv",hidden:"",onChange:x},null,544),u("dialog",{ref_key:"dialog",ref:o,id:"import-choice","aria-labelledby":"import-title"},[v[3]||(v[3]=u("h2",{id:"import-title"},"选择一份记录导入",-1)),u("label",null,[v[2]||(v[2]=ve("记录 ",-1)),Te(u("select",{id:"import-selection","onUpdate:modelValue":v[0]||(v[0]=T=>a.value=T)},[(m(!0),_(ne,null,ue(r.value,T=>(m(),_("option",{key:T.id,value:T.id},N(p(T)),9,t_))),128))],512),[[$i,a.value]])]),u("div",n_,[u("button",{id:"cancel-import",onClick:v[1]||(v[1]=T=>o.value?.close())},"取消"),u("button",{id:"confirm-import",class:"primary",disabled:!a.value,onClick:b},"导入所选记录",8,s_)])],512)],64))}}),o_={id:"records",class:"page"},r_={class:"section-title records-heading"},a_={class:"records-actions"},l_={key:0,class:"product-selection"},u_=["checked","indeterminate"],c_={"aria-live":"polite"},d_=["disabled"],f_={key:1,class:"product-table","aria-label":"可导出的实验记录"},m_={id:"products"},__=["data-key","data-device"],h_={scope:"row"},p_={class:"product-name"},v_=["checked","aria-label","onChange"],g_={class:"product-device"},b_={class:"product-measurement","data-label":"测量记录"},y_=["data-rename-record","onClick"],k_={class:"product-settings","data-label":"工况"},x_={class:"product-exposure","data-label":"实际曝光"},w_={class:"product-calibration","data-label":"刻度"},M_={class:"product-format","data-label":"格式"},$_=["value","aria-label","onChange"],R_=["value"],C_={key:2,id:"products",class:"product-empty"},S_={key:0,role:"alert"},A_={class:"dialog-actions"},T_=["disabled"],V_=["disabled"],N_=Le({__name:"RecordsPage",props:{session:{},course:{},records:{},snapshots:{},calibrations:{},imported:{},act:{type:Function}},emits:["notice","task"],setup(e,{emit:t}){const n=e,s=t,i=cn(new Set),o=cn(new Map);function r(F,O){return O?F.calibration_id?n.calibrations.find(S=>S.id===F.calibration_id)?.title??"刻度 "+F.calibration_id:"未附刻度":"—"}const a=z(()=>{const F=n.course,O=F.devices.map(S=>({...S,name:wt(F,S.id)}));return n.records.map(S=>{const te=O.find(pe=>pe.id===S.device),ce=n.snapshots.find(pe=>pe.item_id===S.id)??n.imported.find(pe=>pe.id===S.id)??{},be=S.measurements??[{id:S.id,device:S.device,exposure_s:S.exposure_s}],Me=S.group?.members??[S.device];return{key:"r/"+S.id,device:S.device,name:S.group&&te?_n(F,S.device).component.label:te?.name??S.device,snapshot:S.id,kind:S.kind==="calibration"?"刻度":te?.kind==="spectrum"?"道谱":"计数记录",measurement:S.title,calibration:S.kind==="calibration"?S.title:r(ce,te?.kind==="spectrum"),conditions:ce.settings?.map(pe=>wu(F,pe)).join(" → ")??"",seconds:S.exposure_s,secondsLabel:S.kind==="calibration"?"—":Me.map(pe=>{const ye=be.find(Pe=>Pe.device===pe)?.exposure_s;return(Me.length>1?($s(F,pe)??wt(F,pe))+"：":"")+(ye==null?"—":we(ye)+" s")}).join(`
`),formats:S.kind==="calibration"?["json"]:["csv","json"]}})}),l=J(),c=J(""),d=J(!1),p=J("");let x=null;function b(F){p.value="",x={session:n.session,id:String(F.snapshot)},c.value=F.measurement,l.value?.showModal()}function E(){const F=x,O=c.value.trim();!F||!O||d.value||(d.value=!0,s("task",async()=>{try{await n.act("rename_record",{item_id:F.id,title:O},F.session),l.value?.close()}catch(S){p.value=Pt(S)}finally{d.value=!1}}))}const v=z(()=>a.value.filter(F=>i.has(F.key))),T=z(()=>!!a.value.length&&v.value.length===a.value.length);function I(){T.value?i.clear():a.value.forEach(F=>i.add(F.key))}function $(F){return o.get(F.key)??F.formats[0]}function A(F){return[F.measurement,F.name,F.kind].filter(Boolean).join(" · ")}async function V(){const F=v.value.map(O=>({id:O.snapshot,format:$(O)}));F.length&&(await Or({session:n.session,snapshots:F}),s("notice","已生成所选记录的下载。"))}async function U(){await Ci(n.session),s("notice","已生成整场实验文件，包含全部已保存记录；请保留下载的 .nuclemu 文件。")}return(F,O)=>(m(),_("section",o_,[u("div",r_,[O[6]||(O[6]=u("h2",{id:"records-title",tabindex:"-1"},"实验记录",-1)),u("div",a_,[Ee(i_,{session:e.session,course:e.course,act:e.act,onTask:O[0]||(O[0]=S=>s("task",S)),onNotice:O[1]||(O[1]=S=>s("notice",S))},null,8,["session","course","act"]),u("button",{id:"download-experiment",onClick:O[2]||(O[2]=S=>s("task",U))},"下载整场实验")])]),a.value.length?(m(),_("div",l_,[u("label",null,[u("input",{type:"checkbox",checked:T.value,indeterminate:v.value.length>0&&!T.value,onChange:I},null,40,u_),O[7]||(O[7]=ve(" 全选",-1))]),u("output",c_,"已选 "+N(v.value.length)+" / "+N(a.value.length)+" 项",1),u("button",{id:"export",class:"primary",disabled:!v.value.length,onClick:O[3]||(O[3]=S=>s("task",V))},"导出所选",8,d_)])):H("",!0),a.value.length?(m(),_("table",f_,[O[8]||(O[8]=u("thead",null,[u("tr",null,[u("th",{scope:"col"},"记录类型与设备"),u("th",{scope:"col"},"测量记录"),u("th",{scope:"col"},"工况"),u("th",{scope:"col"},"实际曝光"),u("th",{scope:"col"},"刻度"),u("th",{scope:"col"},"格式")])],-1)),u("tbody",m_,[(m(!0),_(ne,null,ue(a.value,S=>(m(),_("tr",{key:S.key,class:Ge(["product",{"is-selected":i.has(S.key)}]),"data-key":S.key,"data-device":S.device},[u("th",h_,[u("label",p_,[u("input",{type:"checkbox",checked:i.has(S.key),"aria-label":A(S),onChange:te=>i.has(S.key)?i.delete(S.key):i.add(S.key)},null,40,v_),u("span",null,[u("strong",null,N(S.kind),1),u("span",g_,N(S.name),1)])])]),u("td",b_,[ve(N(S.measurement||"—"),1),u("button",{"data-rename-record":S.snapshot,class:"rename-record",onClick:te=>b(S)},"改名",8,y_)]),u("td",k_,N(S.conditions||"—"),1),u("td",x_,N(S.secondsLabel),1),u("td",w_,N(S.calibration),1),u("td",M_,[u("select",{value:$(S),"aria-label":A(S)+"的导出格式",onChange:te=>o.set(S.key,L(Ri)(te))},[(m(!0),_(ne,null,ue(S.formats,te=>(m(),_("option",{key:te,value:te},N(te.toUpperCase()),9,R_))),128))],40,$_)])],10,__))),128))])])):(m(),_("p",C_,"当前没有实验记录，请进行测量或在本页面导入")),u("dialog",{id:"record-rename",ref_key:"renameDialog",ref:l,"aria-labelledby":"record-rename-title"},[O[10]||(O[10]=u("h2",{id:"record-rename-title"},"记录改名",-1)),u("form",{onSubmit:ut(E,["prevent"])},[u("label",null,[O[9]||(O[9]=ve("名称 ",-1)),Te(u("input",{id:"record-name","onUpdate:modelValue":O[4]||(O[4]=S=>c.value=S),required:"",autofocus:""},null,512),[[kt,c.value]])]),p.value?(m(),_("p",S_,N(p.value),1)):H("",!0),u("div",A_,[u("button",{type:"button",disabled:d.value,onClick:O[5]||(O[5]=S=>l.value?.close())},"取消",8,T_),u("button",{id:"rename-confirm",class:"primary",disabled:d.value||!c.value.trim()},"保存名称",8,V_)])],32)],512)]))}}),E_=["id","aria-controls","aria-expanded","onClick","onKeydown"],I_=["id","aria-labelledby"],O_=Le({__name:"CommandBar",setup(e,{expose:t}){const n=[{id:"file",label:"文件"},{id:"simulation",label:"仿真"}],s=J(null),i=J();function o(d=!1){const p=s.value;s.value=null,p&&d&&i.value?.querySelector("#menu-"+p)?.focus()}function r(d){s.value&&d.target instanceof Node&&!i.value?.contains(d.target)&&o()}async function a(d){s.value=d,await Fe(),i.value?.querySelector("#panel-"+d+" :is(button, input, select, summary):not(:disabled)")?.focus()}function l(d){d.key==="Escape"&&s.value&&(d.preventDefault(),o(!0))}_t(()=>{document.addEventListener("pointerdown",r),document.addEventListener("focusin",r),document.addEventListener("keydown",l)}),rt(()=>{document.removeEventListener("pointerdown",r),document.removeEventListener("focusin",r),document.removeEventListener("keydown",l)});function c(d){s.value=d}return t({close:o,open:c}),(d,p)=>(m(),_("div",{ref_key:"root",ref:i,class:"command-bar",role:"group","aria-label":"实验菜单"},[(m(),_(ne,null,ue(n,x=>u("div",{key:x.id,class:"command-group"},[u("button",{id:"menu-"+x.id,type:"button",class:"command-trigger","aria-controls":"panel-"+x.id,"aria-expanded":s.value===x.id,onClick:b=>s.value=s.value===x.id?null:x.id,onKeydown:au(ut(b=>a(x.id),["prevent"]),["down"])},N(x.label),41,E_),Te(u("section",{id:"panel-"+x.id,class:"command-panel","aria-labelledby":"menu-"+x.id},[yi(d.$slots,x.id)],8,I_),[[st,s.value===x.id]])])),64))],512))}}),P_=["value"],F_={key:0,id:"measurement-overwrite"},B_={key:1},D_={key:2,id:"measurement-mode"},L_={key:3,id:"measurement-load-error",role:"alert"},K_={class:"dialog-actions"},H_=["disabled"],j_=["disabled"],q_=Le({__name:"MeasurementLoader",props:{session:{},course:{},act:{type:Function}},emits:["task","notice"],setup(e,{expose:t,emit:n}){const s=e,i=n,o=J(),r=J();function a(U){return U.devices?U.devices.map(F=>wt(s.course,F)+"："+(U.exposures?.[F]==null?"—":we(U.exposures[F])+" s")).join("；"):U.exposure_s==null?"":we(U.exposure_s)+" s"}const l=J(null),c=J(""),d=J(!1),p=J(""),x=z(()=>l.value?.items.find(U=>U.id===c.value)),b=z(()=>x.value?.notice??l.value?.notice??""),E=z(()=>x.value?.overwrite_required??l.value?.overwrite_required??!1);let v="",T="";async function I(U){const F=await et("inspect_measurement",{session:T,component:v,...U?{file:await ms(U)}:{}});if(s.session!==T)throw Error("实验已改变，请重新选择测量数据。");l.value=F,c.value=F.items[0]?.id??"",p.value="",await Fe(),r.value?.showModal()}function $(U,F){v=_n(s.course,U).component?.id??"",T=s.session,F==="file"?o.value?.click():i("task",()=>I())}function A(U){const F=U.target,O=F.files?.[0];F.value="",O&&i("task",()=>I(O))}function V(){if(!l.value||d.value)return;const U=l.value,F=c.value,O=T,S=E.value,te=b.value;d.value=!0,i("task",async()=>{try{await s.act("load_measurement",{token:U.token,item_id:F,overwrite:S},O),r.value?.close(),i("notice",te||"测量数据已载入，可继续采集。")}catch(ce){p.value=Pt(ce)}finally{d.value=!1}})}return t({open:$}),(U,F)=>(m(),_(ne,null,[u("input",{ref_key:"input",ref:o,id:"measurement-file",type:"file",accept:".nuclemu,.json,.csv",hidden:"",onChange:A},null,544),u("dialog",{ref_key:"dialog",ref:r,id:"measurement-load","aria-labelledby":"measurement-load-title"},[F[3]||(F[3]=u("h2",{id:"measurement-load-title"},"载入测量数据",-1)),u("label",null,[F[2]||(F[2]=ve("测量记录 ",-1)),Te(u("select",{id:"measurement-choice","onUpdate:modelValue":F[0]||(F[0]=O=>c.value=O)},[(m(!0),_(ne,null,ue(l.value?.items,O=>(m(),_("option",{key:O.id,value:O.id},N(O.title)+" · "+N(a(O)),9,P_))),128))],512),[[$i,c.value]])]),E.value?(m(),_("p",F_,"载入将覆盖当前测量数据")):H("",!0),x.value?.historical_single?(m(),_("p",B_,"这是历史单窗读数，仅载入文件所记录的一窗，另一窗保持原样。")):H("",!0),b.value?(m(),_("p",D_,N(b.value),1)):H("",!0),p.value?(m(),_("p",L_,N(p.value),1)):H("",!0),u("div",K_,[u("button",{id:"measurement-cancel",disabled:d.value,autofocus:"",onClick:F[1]||(F[1]=O=>r.value?.close())},"取消",8,H_),u("button",{id:"measurement-confirm",class:"primary",disabled:d.value||!c.value,onClick:V},N(E.value?"确认覆盖并载入":"载入"),9,j_)])],512)],64))}});function an(){const e=new URLSearchParams(location.pathname==="/"?location.search:"");return{primary:e.get("docs"),secondary:e.get("compare")}}function ai(e,t){return e?.experiments.find(n=>n.id===t)}function nn(e,t){return JSON.stringify(e)===JSON.stringify(t)?e:t}function ho(e){return e==="instrument"||e==="records"||e==="materials"?e:"setup"}function X_(){const e=Vs(null),t=Vs(),n=J("setup"),s=J(""),i=J(""),o=Vs(null),r=z(()=>o.value!==null),a=z(()=>!!o.value?.file);let l=null,c=Promise.resolve(),d=0,p=0,x=!1,b,E="";function v(j){const q=e.value?.id===j.id?e.value:null;let oe=j.product;if(!oe){if(!q||!j.product_delta)throw Error("测量记录已变更，请刷新实验。");const{start:K,segments:X}=j.product_delta;oe=X.length||K!==q.product.segments.length?{...q.product,segments:q.product.segments.slice(0,K).concat(X)}:q.product}let fe=j.counter_windows;if(!fe){if(!q||!j.counter_windows_delta)throw Error("计数窗记录已改变，请刷新实验。");fe=q.counter_windows;for(const[K,X]of Object.entries(j.counter_windows_delta)){const G=fe[K]??[];if(X.start<0||X.start>G.length)throw Error("计数窗记录已改变，请刷新实验。");fe===q.counter_windows&&(fe={...fe}),fe[K]=G.slice(0,X.start).concat(X.windows)}}q&&(j.definition=q.definition,j.settings=nn(q.settings,j.settings),j.analysis=nn(q.analysis,j.analysis),j.calibration=nn(q.calibration,j.calibration),j.calibration_context=nn(q.calibration_context,j.calibration_context),j.readout=nn(q.readout,j.readout),j.particle_flow=nn(q.particle_flow,j.particle_flow));const ge={...j,product:oe,counter_windows:fe};return e.value=ge,!j.frozen||j.confirmation_id===null?(o.value=null,l=null):o.value?.file&&o.value.id!==j.confirmation_id?(o.value=null,l=j.confirmation_id):!r.value&&j.confirmation_id!==l&&(o.value={id:j.confirmation_id}),ge}function T(j){d++,p++;const q=c.then(j).finally(()=>d--);return c=q.catch(()=>{}),q}async function I(j){s.value="";try{await j()}catch(q){s.value=Pt(q)}}async function $(j,q={},oe=e.value?.id){const fe=e.value;if(!fe||fe.id!==oe)throw Error("实验已变更，请重新执行操作。");const ge=await et("action",{session:fe.id,product_cursor:fe.product_cursor,window_cursor:fe.window_cursor,action:j,...q});return ge?v(ge):null}const A=(j,q,oe=e.value?.id)=>T(()=>$(j,q,oe));function V(){return"/lab/"+encodeURIComponent(e.value.experiment)+"/#"+n.value}function U(j){n.value!==j&&(i.value=""),n.value=j,history.replaceState({id:e.value.id,page:j},"",V())}function F(j,q){v(j),n.value=q,s.value=i.value="",document.title=j.definition.title+" · Nuclemu"}async function O(){t.value=await et("catalog")}function S(j){return T(async()=>{if(e.value)return;const q=await et("open",j);F(q,"setup"),history.pushState({id:q.id,page:n.value},"",V())})}function te(j){return T(async()=>{if(e.value)throw Error("请先退出当前实验，再打开实验文件。");const q=await et("open_package",{file:await ms(j)});F(q,"instrument"),history.pushState({id:q.id,page:"instrument"},"",V())})}function ce(j){const q=e.value?.id;return T(async()=>{if(!e.value||r.value)return;const oe=await $("freeze",{},q);oe?.confirmation_id!=null&&(l=null,o.value={id:oe.confirmation_id,file:j})})}async function be(j,q,oe,fe){try{await $(j,{...q,confirmation_id:fe},oe)}catch(ge){if(ge instanceof ri&&ge.status===400&&oe&&e.value?.id===oe){const K=await et("state?session="+encodeURIComponent(oe)).catch(()=>null);K&&K.confirmation_id!==fe&&(v(K),l=K.confirmation_id,o.value=null)}throw ge}}async function Me(){const j=e.value?.id,q=o.value;return!j||!q?!1:(await Ci(j,q.id),j===e.value?.id&&q===o.value)}function pe(){const j=e.value?.id,q=o.value;return T(async()=>{!q||q!==o.value||await be("continue",{},j,q.id)})}function ye(){const j=e.value?.id,q=o.value;return T(async()=>{if(!(!j||!q||q!==o.value)){if(q.file){const oe=await et("replace_package",{session:j,confirmation_id:q.id,save:!1,file:await ms(q.file)});F(oe,"instrument"),history.replaceState({id:oe.id,page:"instrument"},"",V());return}await be("discard",{},j,q.id),e.value=null,o.value=null,l=null,document.title="Nuclemu · 核物理实验台",history.replaceState(null,"","/"),await O()}})}async function Pe(){const j=an().primary,[q,oe]=await Promise.all([et("catalog"),j?null:et("state")]),fe=()=>!!ai(q,an().primary);if(fe()){t.value=q;return}const ge=j?await et("state"):oe;if(ge&&!fe()){const K=ho(location.hash.slice(1));history.state?.id!==ge.id&&history.replaceState(null,"","/"),F(ge,K),history.state?.id===ge.id?U(K):history.pushState({id:ge.id,page:K},"",V())}else location.pathname!=="/"&&history.replaceState(null,"","/");t.value=q}function ke(){e.value?location.pathname==="/lab/"+encodeURIComponent(e.value.experiment)+"/"?U(ho(location.hash.slice(1))):(history.pushState({id:e.value.id,page:n.value},"",V()),I(ce)):location.pathname!=="/"&&history.replaceState(null,"","/")}function _e(){e.value&&navigator.sendBeacon("/api/action",new Blob([JSON.stringify({action:"suspend",session:e.value.id})],{type:"application/json"}))}function de(j){j.persisted&&le()}async function le(){const j=e.value;if(!j||d||x||document.hidden)return;const q=p;x=!0;try{const oe=new URLSearchParams({session:j.id,product_cursor:j.product_cursor,window_cursor:j.window_cursor}),fe=await et("state?"+oe);p===q&&e.value?.id===j.id&&(v(fe),s.value===E&&(s.value=""),E="")}catch(oe){if(p===q&&(E=Pt(oe),s.value=E,oe instanceof ri&&oe.status===400)){const fe=await et("state").catch(()=>{});fe!==void 0&&fe?.id!==j.id&&p===q&&(e.value=null,o.value=null,l=null,document.title="Nuclemu · 核物理实验台",history.replaceState(null,"","/"),await I(O),s.value="此实验已在其他页面退出。")}}finally{x=!1}}return _t(()=>{I(()=>T(Pe)),window.addEventListener("popstate",ke),window.addEventListener("pageshow",de),window.addEventListener("pagehide",_e),b=window.setInterval(le,450)}),rt(()=>{window.clearInterval(b),window.removeEventListener("pagehide",_e),window.removeEventListener("pageshow",de),window.removeEventListener("popstate",ke)}),{state:e,catalog:t,page:n,confirming:r,replacing:a,message:i,error:s,act:A,report:I,open:S,openPackage:te,askExit:ce,downloadForExit:Me,cancelExit:pe,finish:ye,setPage:U}}const W_={key:0,class:"mast"},U_=["hidden"],G_={class:"lab-topbar"},Y_={class:"menu-fields clock-settings"},J_=["value"],Z_=["value"],z_=["disabled"],Q_={key:0,id:"lab-clock"},eh={class:"lab-rail","aria-label":"实验工作区"},th=["data-page","aria-current","onClick"],nh={viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor","stroke-width":"1.5","aria-hidden":"true"},sh=["d"],ih={class:"lab-main"},oh={key:0,class:"notice",role:"alert"},rh={key:1,id:"portable-view",class:"notice"},ah={key:2,class:"notice"},lh={id:"exit-title"},uh={key:0,id:"exit-message"},ch={key:1},dh={key:2,id:"exit-download-status"},fh=["hidden"],mh={class:"dialog-actions"},_h=["hidden"],hh=["hidden"],ph=Le({__name:"App",setup(e){const{state:t,catalog:n,page:s,confirming:i,replacing:o,message:r,error:a,act:l,report:c,open:d,openPackage:p,askExit:x,downloadForExit:b,cancelExit:E,finish:v,setPage:T}=X_(),I=z(()=>[{id:"setup",label:"实验装置"},{id:"instrument",label:le.value==="spectrum"?"多道谱仪":le.value==="counter"?"计数器":"仪器"},{id:"records",label:"实验记录"},{id:"materials",label:"实验资料"}]),$=J(),A=J(),V=J(an()),U=z(()=>ai(n.value,V.value.primary)),F=z(()=>V.value.secondary===U.value?.id?void 0:ai(n.value,V.value.secondary)),O=z(()=>!t.value&&!!U.value);let S=history.state?.catalogueReturn;function te(y,R){const w=new URLSearchParams({docs:y});R&&w.set("compare",R);const B="/?"+w;O.value?history.replaceState(history.state,"",B):(S={id:y,y:window.scrollY},history.pushState({catalogueReturn:S},"",B)),V.value=an()}function ce(){history.state?.catalogueReturn?history.back():(S={id:U.value.id},history.replaceState(null,"","/"),V.value=an())}function be(){history.state?.catalogueReturn&&(S=history.state.catalogueReturn),V.value=an()}_t(()=>window.addEventListener("popstate",be)),rt(()=>window.removeEventListener("popstate",be)),Ie(()=>!!t.value,y=>{y&&(V.value={primary:null,secondary:null})}),Ie(O,async y=>{if(!t.value&&(document.title=y?"课程文档 · Nuclemu":"Nuclemu · 核物理实验台",!y&&S)){const{id:R,y:w}=S;await Fe(),requestAnimationFrame(()=>{O.value||t.value||(w!==void 0&&window.scrollTo(0,w),A.value?.focusDocument(R,w!==void 0))})}});const Me=J(),pe=J(),ye=J(),Pe=J("setup"),ke=J();function _e(y,R){ke.value?.open(y,R)}const de=J(),le=z(()=>t.value?.definition.devices.find(y=>y.id===t.value?.device)?.kind);function j(){const y=t.value;y&&c(()=>l("pause",{paused:!y.paused}))}const q=z(()=>{const y=t.value;if(!y?.any_running)return;const R=Object.entries(y.instruments).filter(([,w])=>w.running);return"采集中 · "+(R.length?R.map(([w,B])=>wt(y.definition,w)+" 实际曝光 "+we(B.exposure_s)+" s").join("；"):"实际曝光 "+we(y.exposure_s??0)+" s")}),oe=J(!1),fe={setup:"M3 6h4v12H3z M10 9h4v6h-4z M17 4h4v16h-4z M7 12h3m4 0h3",instrument:"M3 4v16h18 M5 15h3l2-7 3 9 3-6 2 3h3",records:"M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",materials:"M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v16"};function ge(y){pe.value?.close(),y==="materials"&&s.value!=="materials"&&(Pe.value=s.value),T(y)}async function K(y){await d(y),await Fe(),s.value==="instrument"?Me.value?.focusDevice():de.value?.focus()}function X(){pe.value?.close(!0),c(x)}Ie(i,async y=>{y&&(oe.value=!1),y&&pe.value?.close(!0),await Fe(),y&&!$.value?.open&&$.value?.showModal(),!y&&$.value?.open&&$.value.close()});const G=z(()=>!!t.value?.unsaved.measurements.length);function ee(y){c(async()=>{await l("device",{device:y}),T("instrument"),await Fe(),Me.value?.focusDevice()})}function se(y){const R=t.value.experiment;if(y){c(async()=>{oe.value=await b()});return}c(async()=>{await v(),await Fe(),A.value?.focusExperiment(R)})}function Ce(){c(async()=>{pe.value?.close(!0),await Ci(t.value.id),r.value="已发起整场实验文件下载。"})}function f(y){const R=y.target,w=R.files?.[0];R.value="",w&&(t.value?c(()=>x(w)):c(async()=>{await p(w),await Fe(),Me.value?.focusDevice()}))}function h(){pe.value?.close(),ye.value?.click()}return(y,R)=>(m(),_(ne,null,[!L(t)&&!O.value?(m(),_("header",W_,[...R[13]||(R[13]=[wl('<div class="wrap brand"><span class="mark" aria-hidden="true">N</span><span>Nuclemu</span><a class="github-link" href="https://github.com/msjs2333/Nuclemu" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 查看 Nuclemu 源码"><svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" fill="currentColor"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.12.68-3.78-1.33-3.78-1.33-.5-1.29-1.25-1.63-1.25-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.49-.28-5.11-1.25-5.11-5.54 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3.01 0 4.3-2.63 5.25-5.13 5.53.4.35.76 1.03.76 2.07v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"></path></svg></a></div>',1)])])):H("",!0),u("main",{class:Ge(L(t)?"workbench-wrap":O.value?void 0:"wrap")},[u("p",{id:"error",role:"alert",hidden:!L(a)||L(i)},N(L(a)),9,U_),u("input",{ref_key:"experimentFile",ref:ye,id:"open-package",type:"file",accept:".nuclemu",hidden:"",onChange:f},null,544),L(n)&&!L(t)?Te((m(),Ke(Xu,{key:0,ref_key:"menu",ref:A,catalog:L(n),onOpen:R[0]||(R[0]=w=>L(c)(()=>K(w))),onLoad:h,onRead:te},null,8,["catalog"])),[[st,!O.value]]):H("",!0),L(n)&&O.value&&U.value?(m(),Ke(Pc,{key:1,courses:L(n).experiments,primary:U.value,secondary:F.value,onChange:te,onBack:ce},null,8,["courses","primary","secondary"])):H("",!0),L(t)?(m(),_("section",{id:"workspace",class:Ge(["lab-shell",{"spectrum-workspace":L(s)==="instrument"&&le.value==="spectrum","instrument-page-open":L(s)==="instrument","materials-page-open":L(s)==="materials"}]),key:L(t).id},[u("header",G_,[u("h1",{ref_key:"title",ref:de,id:"lab-title",tabindex:"-1"},N(L(t).definition.title),513),Ee(O_,{ref_key:"commands",ref:pe},{file:dn(()=>[u("button",{id:"load-experiment",onClick:h},"载入实验"),u("button",{id:"save",onClick:Ce},"保存实验"),u("button",{id:"leave",class:"danger",onClick:X},"退出实验")]),simulation:dn(()=>[u("div",Y_,[u("label",null,[R[14]||(R[14]=ve("仿真倍率 ",-1)),u("select",{id:"speed",value:L(t).speed,onChange:R[1]||(R[1]=w=>L(c)(()=>L(l)("speed",{speed:Number(L(Ri)(w))})))},[(m(),_(ne,null,ue([.25,1,2,5,10,60],w=>u("option",{key:w,value:w},N(w)+"×",9,Z_)),64))],40,J_)]),L(t).definition.id==="activation"?(m(),_("button",{key:0,id:"pause-world",disabled:L(t).frozen,onClick:j},N(L(t).paused?"恢复仿真":"暂停仿真"),9,z_)):H("",!0)])]),_:1},512),L(t).definition.id==="activation"?(m(),_("span",Q_," 实验室时刻 "+N(L(we)(L(t).time_s))+" s"+N(L(t).paused?" · 已暂停":""),1)):H("",!0)]),u("nav",eh,[(m(!0),_(ne,null,ue(I.value,w=>(m(),_("button",{key:w.id,"data-page":w.id,"aria-current":w.id===L(s)?"page":"false",onClick:B=>ge(w.id)},[(m(),_("svg",nh,[u("path",{d:fe[w.id]},null,8,sh)])),u("span",null,N(w.label),1)],8,th))),128))]),u("div",ih,[L(t).clock_error?(m(),_("p",oh,[ve(N(L(t).clock_error)+" ",1),L(t).frozen?H("",!0):(m(),_("button",{key:0,onClick:R[2]||(R[2]=w=>L(c)(()=>L(l)("pause",{paused:!1})))},"恢复仿真"))])):H("",!0),L(t).portable_loaded&&(L(t).selected_item_id||L(t).selected!==null)?(m(),_("p",rh,"正在查看文件中已保存的读数。仪器当前门关闭，开始后建立新的测量轮次。")):H("",!0),L(t).portable_unresolved&&Object.keys(L(t).portable_unresolved).length?(m(),_("p",ah,"部分分析引用未对应完整保存的读数。请选择已保存的记录核对工况。")):H("",!0),Te(Ee(sm,{course:L(t).definition,settings:L(t).settings,act:L(l),"particle-flow":L(t).particle_flow,"output-enabled":L(t).output_enabled,gates:L(t).gates,"world-paused":L(t).definition.id==="activation"&&L(t).paused,onDevice:ee,onNotice:R[3]||(R[3]=w=>r.value=w)},null,8,["course","settings","act","particle-flow","output-enabled","gates","world-paused"]),[[st,L(s)==="setup"]]),Te(Ee(e_,{ref_key:"instruments",ref:Me,active:L(s)==="instrument",state:L(t),act:L(l),onTask:R[4]||(R[4]=w=>{r.value="",L(c)(w)}),onLoadMeasurement:_e},null,8,["active","state","act"]),[[st,L(s)==="instrument"]]),Te(Ee(N_,{session:L(t).id,course:L(t).definition,records:L(t).records,snapshots:L(t).snapshots,calibrations:L(t).cached_calibrations,imported:L(t).imported_items,act:L(l),onTask:L(c),onNotice:R[5]||(R[5]=w=>r.value=w)},null,8,["session","course","records","snapshots","calibrations","imported","act","onTask"]),[[st,L(s)==="records"]]),Te(u("output",{id:"message",role:"status"},N(L(r)),513),[[st,L(r)]]),Te(Ee(oi,{active:L(s)==="materials",course:L(t).definition,status:q.value,onBack:R[6]||(R[6]=w=>ge(Pe.value))},null,8,["active","course","status"]),[[st,L(s)==="materials"]]),Ee(q_,{ref_key:"measurementLoader",ref:ke,session:L(t).id,course:L(t).definition,act:L(l),onTask:L(c),onNotice:R[7]||(R[7]=w=>r.value=w)},null,8,["session","course","act","onTask"])])],2)):H("",!0)],2),u("dialog",{id:"confirm",ref_key:"dialog",ref:$,"aria-labelledby":"exit-title",onCancel:R[12]||(R[12]=ut(w=>L(c)(L(E)),["prevent"]))},[u("h2",lh,N(L(o)?"载入前是否保存实验？":"退出前是否保存实验？"),1),!oe.value&&G.value?(m(),_("p",uh,"尚有未保存的测量读数。")):H("",!0),!oe.value&&L(t)?.unsaved.physical_progress?(m(),_("p",ch,"尚有未保存的样品进度。保存整场实验可保留当前进度。")):H("",!0),oe.value?(m(),_("p",dh,"请确认文件已保存，再"+N(L(o)?"载入":"退出")+"。",1)):H("",!0),u("p",{id:"exit-error",role:"alert",hidden:!L(a)},N(L(a)),9,fh),u("div",mh,[u("button",{id:"cancel",autofocus:"",onClick:R[8]||(R[8]=w=>L(c)(L(E)))},"取消"),u("button",{id:"discard",hidden:oe.value,onClick:R[9]||(R[9]=w=>se(!1))},"放弃",8,_h),u("button",{id:"save-exit",class:"primary",hidden:oe.value,onClick:R[10]||(R[10]=w=>se(!0))},"保存",8,hh),oe.value?(m(),_("button",{key:0,id:"exit-after-download",class:"primary",onClick:R[11]||(R[11]=w=>se(!1))},N(L(o)?"确认载入":"确认退出"),1)):H("",!0)])],544)],64))}});cu(ph).mount("#app");
