// Precisa do emulador do Firestore na porta 8080 e da pasta com os pacotes firebase e
// @firebase/rules-unit-testing: node testes/nuvem.js /caminho/da/pasta
const {chromium}=require('playwright'),as=require('assert'),http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),NM=path.join(process.argv[2]||R,'node_modules');
const {initializeTestEnvironment:amb,assertFails:nao,assertSucceeds:sim}=require(NM+'/@firebase/rules-unit-testing');
const {doc,setDoc,getDoc,getDocs,collection,deleteDoc,collectionGroup}=require(NM+'/firebase/firestore');
(async()=>{const t=await amb({projectId:'demo-casamento',firestore:{host:'127.0.0.1',port:8080,rules:fs.readFileSync(R+'/firestore.rules','utf8')}});await t.clearFirestore();
const f=t.unauthenticatedContext().firestore(),C='ABCDEFGHJKLMNPQRSTUV';
await sim(setDoc(doc(f,'casamentos',C),{criado:1}));await sim(setDoc(doc(f,'casamentos',C,'lua','x1'),{nome:'a'}));await sim(getDocs(collection(f,'casamentos',C,'lua')));await sim(getDoc(doc(f,'casamentos','ZZZZZZZZZZZZZZZZZZZZ')));await sim(deleteDoc(doc(f,'casamentos',C,'lua','x1')));
await nao(getDocs(collection(f,'casamentos')));await nao(getDocs(collectionGroup(f,'lua')));await nao(deleteDoc(doc(f,'casamentos',C)));await nao(setDoc(doc(f,'casamentos','curto'),{criado:1}));await nao(setDoc(doc(f,'casamentos','curto','lua','x'),{a:1}));await nao(setDoc(doc(f,'casamentos',C,'outra','x'),{a:1}));await nao(setDoc(doc(f,'outra','x'),{a:1}));await nao(setDoc(doc(f,'casamentos',C,'lua','a b'),{a:1}));
await t.cleanup();console.log('regras ok');
const T={js:'text/javascript',jpg:'image/jpeg',html:'text/html'},sv=http.createServer((q,r)=>{const n=q.url==='/'?'index.html':q.url.slice(1);if(!/^(\w[\w-]*\.(html|js)|fotos\/[\w-]+\.jpg)$/.test(n))return r.writeHead(404).end();r.setHeader('content-type',T[n.split('.').pop()]);r.end(fs.readFileSync(R+'/'+n))}).listen(8125);
const b=await chromium.launch(),er=[],U='http://localhost:8125/',cel=async()=>{const x=await b.newContext({viewport:{width:360,height:800}});await x.addInitScript(()=>{window.firebaseConfig={projectId:'demo-casamento',apiKey:'x',appId:'x'};window.emulador=8080});
 await x.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(NM+'/firebase/'+r.request().url().split('/').pop())}));const p=await x.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));await p.goto(U);await p.waitForSelector('.pct');return p};
const nome=(p,t)=>p.waitForFunction(t=>document.getElementById('nome').textContent===t,t),pct=(p,t)=>p.waitForFunction(t=>document.querySelector('.pct')?.textContent===t,t),go=(p,h)=>p.evaluate(h=>location.hash=h,h);
const ela=await cel();await ela.click('[data-a=ajustes]:visible');await ela.fill('#f-noiva','Ana');await ela.fill('#f-noivo','Beto');await ela.click('.pe .b');await nome(ela,'Ana & Beto');
await ela.click('#local [data-a=sinc]');await ela.click('[data-a=criaCod]');await ela.waitForSelector('#f-link');const cod=await ela.inputValue('#f-link');as.match(cod,/^(\w{4}-){4}\w{4}$/);as.match(decodeURIComponent(await ela.getAttribute('#dlg a[href*="wa.me"]','href')),/#codigo-\w{20}/);await ela.click('[data-a=fecha]');await nome(ela,'Ana & Beto');
const ele=await cel();await ele.click('#local [data-a=sinc]');await ele.fill('#f-cod','ZZZZ-ZZZZ-ZZZZ-ZZZZ-ZZZZ');await ele.click('[data-a=usaCod]');await ele.waitForFunction(()=>/Não achei/.test(document.getElementById('toast').textContent));
await ele.goto('about:blank');await ele.goto(U+'#codigo-'+cod.replace(/-/g,''));await ele.waitForSelector('#f-cod');as.equal(await ele.inputValue('#f-cod'),cod);await ele.click('[data-a=usaCod]');await ele.waitForSelector('#f-link');await ele.click('[data-a=fecha]');await nome(ele,'Ana & Beto');
await go(ela,'casamento');await ela.click('[data-cat=Buffet]');await ela.fill('#f-nome','Buffet');await ela.fill('#f-valor','1000');await ela.click('.pe .b');await go(ele,'casamento');await ele.locator('button.c',{hasText:'Buffet'}).click();await ele.locator('#parc [data-a=paga]').first().click();await pct(ela,'50%');
// sem internet: muda, continua na tela e sincroniza quando volta
await ele.context().setOffline(true);await ele.waitForTimeout(300);await ele.locator('#parc [data-a=paga]').first().click();await pct(ele,'100%');await ela.waitForTimeout(700);as.equal(await ela.textContent('.pct'),'50%');await ele.context().setOffline(false);await ela.waitForFunction(()=>document.querySelector('.pct').textContent==='100%',null,{timeout:40000});
await ele.click('[data-a=fecha]');
// foto chega no outro celular
await go(ela,'inicio');await go(ele,'inicio');await ela.setInputFiles('#foto',R+'/fotos/lua-de-mel.jpg');await ele.waitForFunction(()=>document.querySelector('.foto img')?.src.startsWith('data:image/jpeg'));
fs.mkdirSync(__dirname+'/capturas',{recursive:true});await ela.click('#local [data-a=sinc]');await ela.waitForTimeout(6000);await ela.screenshot({path:__dirname+'/capturas/codigo.png'});await ela.click('[data-a=fecha]');
await ela.reload();await nome(ela,'Ana & Beto');await go(ela,'casamento');await pct(ela,'100%');
await ele.click('[data-a=desliga]');await ele.click('[data-a=desliga2]');await ele.waitForSelector('#local [data-a=escolhe]');as.equal(await ele.textContent('#nome'),'Nosso casamento');
as.deepEqual(er,[]);console.log('dois celulares ok');await b.close();sv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)})
