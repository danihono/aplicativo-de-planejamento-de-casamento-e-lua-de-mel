const {chromium}=require('playwright'),as=require('assert'),http=require('http'),fs=require('fs');
(async()=>{const sv=http.createServer((q,r)=>{const j=/^\/fotos\/[\w-]+\.jpg$/.test(q.url);r.setHeader('content-type',j?'image/jpeg':'text/html');r.end(fs.readFileSync(__dirname+'/..'+(j?q.url:'/index.html')))}).listen(8123);
const b=await chromium.launch(),x=await b.newContext({viewport:{width:1200,height:900}});await x.addInitScript({path:__dirname+'/banco-simulado.js'});
const er=[],np=async()=>{const p=await x.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:8123/');await p.waitForSelector('.pct');return p};
const p=await np(),W=ms=>p.waitForTimeout(ms),go=async(h,q=p)=>{await q.evaluate(h=>location.hash=h,h);await W(250)},ov=async t=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)er.push('overflow '+t+' '+o)};
await W(300);await p.screenshot({path:__dirname+'/capturas/vazio.png',fullPage:true});
await p.click('[data-a=ajustes]:visible');const y=new Date().getFullYear()+1;
for(const[k,v]of Object.entries({noiva:'Ana',noivo:'Beto',data:y+'-10-09',hora:'16:30',local:'Sítio',conv:'100',orc:'60.000',limN:'1.000',limM:'1.500',luaDest:'Maragogi',luaIda:y+'-10-11',luaVolta:y+'-10-15',luaOrc:'9000'}))await p.fill('#f-'+k,v);
await p.click('.pe .b');await W(300);as.match(await p.textContent('#nome'),/Ana & Beto/);
await go('casamento');await p.click('[data-cat=Buffet]');await p.fill('#f-nome','Buffet <b>X</b>');await p.selectOption('#f-tipo','movel');await p.selectOption('#f-modo','convidado');await p.fill('#f-valor','150');await p.fill('#f-entrada','3000');await p.fill('#f-entradaData',y+'-01-10');await p.fill('#f-primeiro',y+'-02-10');
await p.evaluate(()=>{const e=document.getElementById('f-pct');e.value=60;e.dispatchEvent(new Event('input',{bubbles:true}))});
await W(100);await p.locator('#dlg').screenshot({path:__dirname+'/capturas/dlg.png'});as(await p.locator('[data-a=usa]').count()==2);
await p.click('[data-a=usa][data-p=n]');await p.click('[data-a=usa][data-p=m]');await p.click('.pe .b');await W(300);
await p.click('[data-cat="Foto e vídeo"]');await p.fill('#f-nome','Foto');await p.fill('#f-valor','4.000,01');await p.fill('#f-parcN','3');await p.click('.pe .b');await W(300);
as.match(await p.textContent('#view'),/19\.000,01/);
const p2=await np();await go('casamento',p2);
await go('mes-a-mes');await p.screenshot({path:__dirname+'/capturas/mes.png',fullPage:true});await go('casamento');
// paga tudo
let meio=0;for(const n of['Buffet','Foto']){await p.locator('button.c',{hasText:n}).last().click();while(await p.locator('#parc [data-a=paga]').count()){await p.locator('#parc [data-a=paga]').first().click();await W(60);if(++meio===8)await p.locator('#dlg').screenshot({path:__dirname+'/capturas/parc.png'})}await p.click('[data-a=fecha]');await W(150);if(n==='Buffet')await p.screenshot({path:__dirname+'/capturas/cas.png',fullPage:true})}
await W(1000);as.equal((await p.textContent('.pct')),'100%');as.equal((await p2.textContent('.pct')),'100%');
// mais convidados reabre saldo
await go('convidados');await p.fill('#q-gn','Família');await p.fill('#q-gq','50');await p.click('form.q .b');await W(200);await p.selectOption('#cb','lista');await W(200);
await p.click('[data-a=ajustes]:visible');await p.fill('#f-conv','120');await p.click('.pe .b');await W(200);await p.selectOption('#cb','prev');await W(200);await p.screenshot({path:__dirname+'/capturas/conv.png'});await go('casamento');as.notEqual(await p.textContent('.pct'),'100%');
// lua
await go('lua-de-mel');await p.click('[data-cat=Hospedagem]');await p.fill('#f-nome','Pousada');await p.click('.pe .b');await W(200);
const f=async(n,v)=>{await p.locator(`input[data-f=${n}]`).first().fill(v);await p.keyboard.press('Tab');await W(80)};
await f('valor','3000');as(await p.evaluate(()=>document.activeElement.dataset.f)=='entrada','foco');await f('entrada','600');await f('primeiro',y+'-03-05');await f('pctM','25');await f('parcN','4');await W(200);
as.match(await p.textContent('tfoot'),/2\.250/);await p.screenshot({path:__dirname+'/capturas/lua.png',fullPage:true});
await p.click('[data-a=item][data-area=lua]');while(await p.locator('#parc [data-a=paga]').count()){await p.locator('#parc [data-a=paga]').first().click();await W(60)}await p.click('[data-a=fecha]');await W(1000);as.equal(await p.textContent('.pct'),'100%');
// apagar/desfazer
await p.click('[data-a=item][data-area=lua]');await p.click('[data-a=delDlg]');await W(200);as.equal(await p.textContent('.pct'),'0%');await p.click('#toast button');await W(300);as.equal(await p.textContent('.pct'),'100%');
await go('reserva');await p.fill('#q-rv','500');await p.click('form.q .b');await W(200);await p.screenshot({path:__dirname+'/capturas/res.png',fullPage:true});
await go('o-dia');await p.click('[data-a=sugDia]');await W(600);await p.screenshot({path:__dirname+'/capturas/dia.png',fullPage:true});
await go('inicio');await W(900);await p.screenshot({path:__dirname+'/capturas/ini.png',fullPage:true});await go('tarefas');await p.click('[data-a=tarefa]');await p.fill('#f-t','Reservar local');await p.click('.pe .b');await W(200);await p.click('main input[type=checkbox]');await W(200);as.match(await p.textContent('#view'),/1 de 1/);
await go('roteiro');await p.fill('#q-ot','Piscinas');await p.click('form.q .b');await W(200);
await p.emulateMedia({colorScheme:'dark'});for(const w of[360,720,1200]){await p.setViewportSize({width:w,height:800});for(const h of['inicio','casamento','mes-a-mes','reserva','lua-de-mel','roteiro','tarefas','convidados','o-dia']){await go(h);await ov(h+w)}if(w===360){await go('convidados');await p.click('nav.bot button');await W(150);await p.screenshot({path:__dirname+'/capturas/menu.png'});await p.click('#dlg .menu a[href="#roteiro"]');await W(200);as.match(await p.textContent('h1'),/Roteiro/);await go('inicio');await W(900);await p.screenshot({path:__dirname+'/capturas/m1.png',fullPage:true});await go('casamento');await p.locator('button.c').first().click();await W(200);await p.screenshot({path:__dirname+'/capturas/m2.png'});await p.click('[data-a=fecha]')}}
console.log('erros',er);await b.close();sv.close()})().catch(e=>{console.error(e);process.exit(1)})
