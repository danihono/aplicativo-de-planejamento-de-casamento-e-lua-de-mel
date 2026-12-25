// Banco sincronizado no Firebase, sem login: quem tem o código do casamento vê e edita.
// banco() devolve um objeto com a mesma forma de local.js: doc(), collection(), onSnapshot().
const V='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const [{initializeApp},F]=await Promise.all([import(V+'app.js'),import(V+'firestore.js')]);
const LETRAS='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 símbolos, sem 0, 1, I e O, que se confundem
const fs=F.initializeFirestore(initializeApp(window.firebaseConfig),{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
if(window.emulador)F.connectFirestoreEmulator(fs,'127.0.0.1',window.emulador);
const D=(...p)=>F.doc(fs,'casamentos',...p);
const prazo=p=>Promise.race([p,new Promise((_,x)=>setTimeout(()=>x({code:'unavailable'}),20000))]);
export const existe=async c=>(await prazo(F.getDocFromServer(D(c)))).exists();
export async function cria(dados){
 const c=Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>LETRAS[b&31]).join(''),l=Object.entries(dados);
 for(let i=0;i<l.length;i+=100){const b=F.writeBatch(fs);for(const[k,v]of l.slice(i,i+100))b.set(D(c,...k.split('/')),v);await prazo(b.commit())}
 await prazo(F.setDoc(D(c),{criado:F.serverTimestamp()}));return c}
export function banco(codigo,falhou){
 const col=c=>F.collection(fs,'casamentos',codigo,c),d=k=>D(codigo,...k.split('/'));
 // Sem internet, o Firestore guarda a mudança e envia depois: a tela não fica esperando.
 const envia=p=>{let tarde=false;p.catch(e=>{if(tarde)falhou(e)});return Promise.race([p,new Promise(r=>setTimeout(()=>{tarde=true;r()},navigator.onLine?6000:300))])};
 return{nuvem:true,codigo,
  doc:k=>({set:v=>envia(F.setDoc(d(k),v,{merge:k==='config/geral'})),update:v=>envia(F.updateDoc(d(k),v)),delete:()=>envia(F.deleteDoc(d(k)))}),
  collection:c=>({onSnapshot:(ok,erro)=>F.onSnapshot(col(c),{includeMetadataChanges:true},s=>ok({metadata:{fromCache:s.metadata.fromCache&&navigator.onLine&&s.empty},docs:s.docs.filter(x=>/^[\w-]{1,80}$/.test(x.id)).map(x=>({id:x.id,data:()=>window.limpaDoc(x.data())}))}),erro)}),
  async sai(){await F.terminate(fs);await F.clearIndexedDbPersistence(fs).catch(()=>{})}}}
