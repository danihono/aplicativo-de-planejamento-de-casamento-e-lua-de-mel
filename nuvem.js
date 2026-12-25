// Banco sincronizado no Firebase. Devolve um objeto com a mesma forma de local.js: doc(), collection(), onSnapshot().
const V='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const [{initializeApp},A,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
const COLS=['config','fornecedores','lua','pagamentos','reserva','tarefas','convidados','roteiro','cronograma'];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const codigo=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>b.toString(16).padStart(2,'0')).join('');
const doLink=s=>(String(s).match(/convite-([0-9a-f]{40})/)||[])[1]||'';
const ERROS={'auth/invalid-credential':'E-mail ou senha não conferem.','auth/wrong-password':'E-mail ou senha não conferem.','auth/user-not-found':'E-mail ou senha não conferem.','auth/email-already-in-use':'Esse e-mail já tem conta. Toque em Entrar.','auth/weak-password':'A senha precisa de pelo menos 6 caracteres.','auth/invalid-email':'Esse e-mail não parece certo.','auth/missing-email':'Coloque o e-mail.','auth/missing-password':'Coloque a senha.','auth/popup-closed-by-user':'A janela do Google foi fechada antes de terminar.','auth/popup-blocked':'O navegador bloqueou a janela do Google. Libere e tente de novo.','auth/network-request-failed':'Sem internet.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos.','auth/unauthorized-domain':'Este endereço ainda não foi autorizado no Firebase.','auth/operation-not-allowed':'Esse tipo de login ainda não foi ligado no Firebase.','permission-denied':'O banco recusou. Confira se as regras foram publicadas.','unavailable':'Sem internet. Tente de novo quando voltar.'};
const diz=e=>ERROS[e?.code]||'Não deu certo. Tente de novo.';

export async function entra({view,local,falhou}){
 const app=initializeApp(window.firebaseConfig),au=A.getAuth(app);
 const fs=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
 const em=window.emulador;if(em){A.connectAuthEmulator(au,em.auth,{disableWarnings:true});F.connectFirestoreEmulator(fs,'127.0.0.1',em.fs)}
 const D=(...p)=>F.doc(fs,...p);
 let conv=doLink(location.hash);if(conv){try{sessionStorage.setItem('convite',conv)}catch{}history.replaceState(null,'','#inicio')}else try{conv=sessionStorage.getItem('convite')||''}catch{}
 const semConvite=()=>{conv='';try{sessionStorage.removeItem('convite')}catch{}};

 // Mostra um cartão e espera uma das ações dele terminar. Erros aparecem no próprio cartão.
 const cartao=(html,acoes)=>new Promise(ok=>{document.body.classList.add('fora');
  view.innerHTML=`<div class="entrada"><img src="fotos/casamento.jpg" alt=""><form class="c" novalidate>${html}<p class="al" id="e-erro" role="alert" hidden></p></form></div>`;
  const f=view.querySelector('form'),erro=t=>{const e=f.querySelector('#e-erro');e.hidden=!t;e.textContent=t||''};
  const vai=async n=>{if(!acoes[n])return;const b=[...f.querySelectorAll('button')];b.forEach(x=>x.disabled=true);erro('');
   try{const r=await acoes[n](i=>f.querySelector('#e-'+i).value.trim(),erro);if(r!==undefined){document.body.classList.remove('fora');return ok(r)}}catch(e){erro(e?.texto||diz(e))}b.forEach(x=>x.disabled=false)};
  f.onsubmit=e=>{e.preventDefault();vai(e.submitter?.value)};});
 const bt=(n,t,c='b')=>`<button class="${c}" value="${n}">${t}</button>`;

 await au.authStateReady();let u=au.currentUser;
 if(!u){let modo='';try{modo=localStorage.getItem('modo')||''}catch{}
  if(modo==='local'&&!conv)return null;
  const r=await cartao(`<h1>${conv?'Você foi convidado':'Nosso casamento'}</h1><p class="mut">${conv?'Entre para planejar junto com seu par.':'Entrem para ver os mesmos dados nos dois celulares.'}</p>${bt('google','Continuar com o Google')}
   <label>E-mail<input id="e-mail" type="email" autocomplete="email"></label><label>Senha<input id="e-senha" type="password" autocomplete="current-password"></label>
   <div class="chips">${bt('entrar','Entrar','o')}${bt('criar','Criar conta','o')}${bt('esqueci','Esqueci a senha','')}</div>${conv?'':bt('local','Usar só neste aparelho, sem conta','s')}`,{
   google:async()=>{await A.signInWithPopup(au,new A.GoogleAuthProvider());return'ok'},
   entrar:async g=>{await A.signInWithEmailAndPassword(au,g('mail'),g('senha'));return'ok'},
   criar:async g=>{await A.createUserWithEmailAndPassword(au,g('mail'),g('senha'));return'ok'},
   esqueci:async(g,e)=>{await A.sendPasswordResetEmail(au,g('mail'));e('Se esse e-mail tiver conta, o link para trocar a senha chega em alguns minutos.')},
   local:async()=>{try{localStorage.setItem('modo','local')}catch{}return'local'}});
  if(r==='local')return null;u=au.currentUser}
 try{localStorage.removeItem('modo')}catch{}
 const quem=(u.displayName||u.email||'Convidado').slice(0,80);

 const lerCasal=async()=>{const c=(await F.getDoc(D('usuarios',u.uid))).data()?.casal;return typeof c==='string'&&/^[\w-]+$/.test(c)?c:null};
 let casal;
 for(;;)try{casal=await lerCasal();break}catch(e){await cartao(`<h1>Sem conexão com o banco</h1><p>${E(diz(e))}</p>${bt('de','Tentar de novo')}`,{de:async()=>true})}
 const aceita=async k=>{let c;try{c=(await F.getDoc(D('convites',k))).data()}catch(e){throw e}
  if(!c||c.expira.toMillis()<Date.now())throw{texto:'Esse convite já foi usado ou venceu. Peça um novo.'};
  if(c.casal!==casal){const b=F.writeBatch(fs);b.set(D('casais',c.casal,'membros',u.uid),{nome:quem,desde:F.serverTimestamp(),convite:k});b.delete(D('convites',k));b.set(D('usuarios',u.uid),{casal:c.casal});await b.commit()}
  semConvite();return c.casal};
 const cria=async trazer=>{const id=codigo(),b=F.writeBatch(fs);b.set(D('casais',id),{dono:u.uid,criado:F.serverTimestamp()});b.set(D('casais',id,'membros',u.uid),{nome:quem,desde:F.serverTimestamp()});await b.commit();
  const l=Object.entries(trazer&&local?local.dados():window.checklistInicial());
  for(let i=0;i<l.length;i+=200){const b=F.writeBatch(fs);for(const[k,v]of l.slice(i,i+200)){const[c,...r]=k.split('/');b.set(D('casais',id,c,r.join('/')),v)}await b.commit()}
  await F.setDoc(D('usuarios',u.uid),{casal:id});return id};
 if(conv)casal=await cartao(`<h1>Entrar no casamento</h1><p>${casal?'Sua conta já está em outro casamento. Se entrar neste, o app passa a abrir este.':'Você vai ver e editar o mesmo planejamento que seu par.'}</p><p class="mut">Conta: ${E(u.email||quem)}</p>${bt('sim','Entrar')}${bt('nao','Agora não','o')}`,{sim:()=>aceita(conv),nao:async()=>{semConvite();return casal||null}});
 const tem=!!local?.usado();
 if(!casal)casal=await cartao(`<h1>Vamos começar</h1><p class="mut">Uma pessoa cria o casamento e depois convida a outra.</p>${tem?bt('traz','Criar com o que já preenchi neste aparelho')+bt('zero','Criar do zero','o'):bt('zero','Criar nosso casamento')}
  <label>Seu par já criou? Cole o link do convite<input id="e-link" autocomplete="off"></label>${bt('link','Entrar com o convite','o')}`,{traz:()=>cria(true),zero:()=>cria(false),link:g=>{const k=doLink(g('link'));if(!k)throw{texto:'Esse link não é um convite deste app.'};return aceita(k)}});

 const col=c=>F.collection(fs,'casais',casal,c),d=k=>{const[c,...r]=k.split('/');return F.doc(col(c),r.join('/'))};
 // Sem internet, o Firestore guarda a mudança e envia depois: não segura a tela esperando.
 const envia=p=>{let tarde=false;p.catch(e=>{if(tarde)falhou(diz(e))});return Promise.race([p.catch(e=>{throw{code:e.code==='permission-denied'?'invalid_argument':e.code}}),new Promise(r=>setTimeout(()=>{tarde=true;r()},navigator.onLine?6000:300))])};
 const banco={nuvem:true,conta:u.email||quem,membros:null,
  doc:k=>({set:v=>envia(F.setDoc(d(k),v,{merge:k==='config/geral'})),update:v=>envia(F.updateDoc(d(k),v)),delete:()=>envia(F.deleteDoc(d(k)))}),
  collection:c=>({onSnapshot:(ok,erro)=>F.onSnapshot(col(c),{includeMetadataChanges:true},s=>ok({metadata:{fromCache:s.metadata.fromCache&&navigator.onLine&&s.empty},docs:s.docs.map(x=>({id:x.id,data:()=>window.limpaDoc(x.data())})).filter(x=>/^[\w-]{1,80}$/.test(x.id))}),erro)}),
  verMembros:f=>F.onSnapshot(F.collection(fs,'casais',casal,'membros'),s=>{if(s.metadata.fromCache&&s.empty)return;banco.membros=s.docs.map(x=>String(x.data().nome||''));f()},()=>{}),
  async convida(){const k=codigo();await F.setDoc(D('convites',k),{casal,expira:F.Timestamp.fromMillis(Date.now()+7*864e5)});return location.href.split('#')[0]+'#convite-'+k},
  async sai(){await A.signOut(au);await F.terminate(fs);await F.clearIndexedDbPersistence(fs).catch(()=>{});location.reload()}};
 return banco}
