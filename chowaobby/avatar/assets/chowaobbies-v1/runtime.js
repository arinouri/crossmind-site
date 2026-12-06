/* Chowaobbies v1 asset runtime. Integrate with existing authenticated code flow. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.ChowaobbiesRuntime=factory;})(typeof globalThis==='object'?globalThis:this,function(manifest,assetRoot){
'use strict';
const order=manifest.layer_order_back_to_front.slice(), assets=new Map(manifest.assets.map(a=>[a.id,a])), presets=new Map(manifest.presets.map(p=>[p.id,p]));
const options=Object.fromEntries(order.map(c=>[c,manifest.assets.filter(a=>a.category===c)]));
const schema='chowaobbies.layered.v1'; const classic=presets.get(manifest.rules.default_preset);
const digits='0123456789abcdefghijklmnopqrstuvwxyz';
const widths=Object.fromEntries(order.map(c=>[c,options[c].length+(c==='base'?0:1)]));
const codeDigits=13;
const codeTotal=order.reduce((n,c)=>n*BigInt(widths[c]),1n);
function fromLayers(ids){const out={};for(const id of ids||[]){const a=assets.get(id);if(a)out[a.category]=id;}return out;}
function normalize(input){const raw=input&&input.selection?input.selection:input;const out={};for(const c of order){const a=assets.get(raw&&raw[c]);if(a&&a.category===c)out[c]=a.id;}if(!out.base)out.base=fromLayers(classic.layers).base;return out;}
function fromPreset(id){return normalize(fromLayers((presets.get(id)||classic).layers));}
function layers(input){const s=normalize(input);return order.filter(c=>s[c]).map(c=>assets.get(s[c]));}
function config(input){return {schema,selection:normalize(input)};}
function isLayered(input){return !!input&&input.schema===schema&&input.selection&&typeof input.selection==='object'&&!Array.isArray(input.selection);}
function validate(input){if(!isLayered(input))return false;const s=input.selection;if(!s.base)return false;return Object.entries(s).every(([c,id])=>order.includes(c)&&assets.has(id)&&assets.get(id).category===c);}
function checksum(body){let n=19;for(let i=0;i<body.length;i++)n+=(i+7)*digits.indexOf(body[i]);return digits[n%36];}
function parse36(body){let n=0n;for(const ch of body){const d=digits.indexOf(ch);if(d<0)return null;n=n*36n+BigInt(d);}return n;}
function encodeCode(input){const s=normalize(input);let n=0n;for(let i=order.length-1;i>=0;i--){const c=order[i],list=options[c],id=s[c];let k=c==='base'?list.findIndex(a=>a.id===id):(id?list.findIndex(a=>a.id===id)+1:0);if(k<0)k=0;n=n*BigInt(widths[c])+BigInt(k);}const body=n.toString(36).padStart(codeDigits,'0');return 'v1'+body+checksum('v1'+body);}
function decodeCode(code){const m=String(code||'').toLowerCase().trim().match(/^v1([0-9a-z]{13})([0-9a-z])$/);if(!m||checksum('v1'+m[1])!==m[2])return null;let n=parse36(m[1]);if(n===null||n>=codeTotal)return null;const s={};for(const c of order){const radix=BigInt(widths[c]),k=Number(n%radix);n/=radix;if(c==='base')s[c]=options[c][k].id;else if(k)s[c]=options[c][k-1].id;}const out=config(s);return validate(out)?out:null;}
function url(a){return new URL(a.png,assetRoot).href;}
function render(target,input){const fragment=target.ownerDocument.createDocumentFragment();for(const a of layers(input)){const im=target.ownerDocument.createElement('img');im.alt='';im.draggable=false;im.src=url(a);Object.assign(im.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',pointerEvents:'none'});fragment.append(im);}target.style.position='relative';target.style.aspectRatio='1 / 1';target.replaceChildren(fragment);}
function chooseRandom(random=Math.random){const s=fromPreset(manifest.presets[Math.floor(random()*manifest.presets.length)].id);for(const c of ['base','markings','eyes','muzzle','horns','hat','neck','tail','effect']){const pool=options[c];if(random()<.38)s[c]=pool[Math.floor(random()*pool.length)].id;}return normalize(s);}
function defaultFor(key){let h=2166136261;for(const ch of String(key)){h=Math.imul(h^ch.charCodeAt(0),16777619);}return fromPreset(manifest.presets[(h>>>0)%manifest.presets.length].id);}
return {schema,order,assets,options,presets,normalize,fromPreset,layers,config,isLayered,validate,encodeCode,decodeCode,render,chooseRandom,defaultFor,url};
});
