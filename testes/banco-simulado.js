(()=>{const K='db',L=[],bc=new BroadcastChannel('x');const rd=()=>JSON.parse(localStorage[K]||'{}');
const em=()=>L.forEach(f=>f());bc.onmessage=()=>em();
const wr=(p,v)=>{const o=rd();if(v===null)delete o[p];else o[p]=v;localStorage[K]=JSON.stringify(o);em();bc.postMessage(1)};
const doc=p=>({set:async d=>wr(p,JSON.parse(JSON.stringify(d))),update:async d=>{const o=rd();if(!o[p])throw{code:'invalid_argument'};wr(p,{...o[p],...d})},delete:async()=>wr(p,null)});
window.claude={use:async()=>({doc,collection:c=>({onSnapshot(n){const f=()=>n({metadata:{fromCache:false},docs:Object.entries(rd()).filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>({id:k.split('/')[1],data:()=>Object.freeze(v)}))});L.push(f);setTimeout(f,30)}})})}})()
