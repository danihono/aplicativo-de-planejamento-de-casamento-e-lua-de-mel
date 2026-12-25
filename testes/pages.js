const {chromium}=require('playwright'),as=require('assert'),http=require('http'),fs=require('fs'),R=__dirname+'/../';
(async()=>{const U=process.argv[2]||'http://localhost:8124/';const sv=process.argv[2]?null:http.createServer((q,r)=>{const f=q.url==='/'?'index.html':q.url.slice(1);if(!/^(index\.html|\w+\.js|manifest\.webmanifest|icones\/[\w-]+\.png|fotos\/[\w-]+\.jpg)$/.test(f))return r.writeHead(404).end();r.setHeader('content-type',f.endsWith('js')?'text/javascript':f.endsWith('jpg')?'image/jpeg':f.endsWith('png')?'image/png':f.endsWith('manifest')?'application/manifest+json':'text/html');r.end(fs.readFileSync(R+f))}).listen(8124);
const b=await chromium.launch(),er=[],abre=async()=>{const x=await b.newContext({viewport:{width:360,height:800}}),p=await x.newPage();p.on('pageerror',e=>er.push(e.message));await p.goto(U);await p.waitForSelector('.pct');return p};
const p=await abre(),W=()=>p.waitForTimeout(250);
await p.click('[data-a=ajustes]:visible');await p.fill('#f-noiva','Ana');await p.fill('#f-noivo','Beto');await p.click('.pe .b');await W();
await p.evaluate(()=>location.hash='casamento');await W();await p.click('[data-cat=Buffet]');await p.fill('#f-nome','Buffet');await p.fill('#f-valor','1000');await p.click('.pe .b');await W();
await p.click('button.c');for(let i=0;i<2;i++){await p.locator('#parc [data-a=paga]').first().click();await W()}await p.click('[data-a=fecha]');
await p.reload();await p.waitForSelector('.pct');as.equal(await p.textContent('.pct'),'100%');
const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=baixa]')]),arq=await d.path();
const q=await abre();as.equal(await q.textContent('.pct'),'0%');await q.setInputFiles('#arq',{name:'c.json',mimeType:'application/json',buffer:fs.readFileSync(arq)});await q.waitForTimeout(300);
as.equal(await q.textContent('#nome'),'Ana & Beto');as.equal(await q.textContent('.pct'),'100%');
await q.setInputFiles('#arq',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});await q.waitForTimeout(200);as.match(await q.textContent('#toast'),/não é uma cópia/);as.equal(await q.textContent('.pct'),'100%');
await q.evaluate(()=>location.hash='tarefas');await q.waitForTimeout(200);as.match(await q.textContent('#view'),/0 de 44/);
as(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));fs.mkdirSync(__dirname+'/capturas',{recursive:true});await q.locator('#local').screenshot({path:__dirname+'/capturas/rodape.png'});
// instalável no Android, com ajuda para o iPhone; o código entra de qualquer jeito que for colado
const cdp=await q.context().newCDPSession(q);as.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.map(x=>x.errorId).filter(x=>x!=='in-incognito'),[]);
const ip=await (await b.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1',viewport:{width:390,height:844}})).newPage();ip.on('pageerror',e=>er.push(e.message));await ip.goto(U);await ip.click('#local [data-a=instala]');as.match(await ip.textContent('#dlg'),/Tela de Início/);await ip.waitForTimeout(300);await ip.screenshot({path:__dirname+'/capturas/instala.png'});
const C='ABCDEFGHJKLMNPQRSTUV',fn=fs.readFileSync(R+'index.html','utf8').match(/const limpaCod=.*/)[0],lc=new Function(fn+';return limpaCod')();for(const t of[C,'abcd-efgh-jklm-npqr-stuv','https://x.io/app/#codigo-'+C,'Entra aqui para planejar nosso casamento comigo: https://x.io/a/#codigo-'+C+'\n\nCódigo do casamento: ABCD-EFGH-JKLM-NPQR-STUV','Código do casamento: ABCD-EFGH-JKLM-NPQR-STUV'])as.equal(lc(t),C,t);for(const t of['','ABC',C+'2','planejamento-de-casamento-e-lua-de-mel'])as.equal(lc(t),'',t);
as.deepEqual(er,[]);console.log('pages ok');await b.close();sv?.close()})().catch(e=>{console.error(e);process.exit(1)})
