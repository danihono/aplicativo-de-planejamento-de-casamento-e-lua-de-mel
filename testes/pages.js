const {chromium}=require('playwright'),as=require('assert'),http=require('http'),fs=require('fs'),R=__dirname+'/../';
(async()=>{const U=process.argv[2]||'http://localhost:8124/';const sv=process.argv[2]?null:http.createServer((q,r)=>{const f=q.url==='/'?'index.html':q.url.slice(1);if(!/^(index\.html|\w+\.js|fotos\/[\w-]+\.jpg)$/.test(f))return r.writeHead(404).end();r.setHeader('content-type',f.endsWith('js')?'text/javascript':f.endsWith('jpg')?'image/jpeg':'text/html');r.end(fs.readFileSync(R+f))}).listen(8124);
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
as.deepEqual(er,[]);console.log('pages ok');await b.close();sv?.close()})().catch(e=>{console.error(e);process.exit(1)})
