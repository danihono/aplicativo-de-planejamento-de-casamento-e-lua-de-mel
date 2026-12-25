const fs=require('fs'),as=require('assert');const H=fs.readFileSync(__dirname+'/../index.html','utf8');
const C=eval(H.match(/<script id="calc">([\s\S]*?)<\/script>/)[1]+';Calc');
const it={valor:1000001,entrada:200000,pct:70,parcN:7,parcM:3,tipo:'fixo',primeiro:'2027-01-31',entradaData:'2027-01-05'};
let r=C.item(it,[],0);const s=l=>l.reduce((a,x)=>a+x.valor,0);
as.equal(s(r.n.lista)+s(r.m.lista),1000001);as.equal(r.n.lista[2].data,'2027-02-28');as.equal(C.pct(r.total,r.falta),0);
for(let i=0;i<3000;i++){const R=n=>Math.floor(Math.random()*n),v=R(1e6),x={...it,valor:v,entrada:R(v+1),pct:R(101),parcN:1+R(12),parcM:1+R(12)};let pg=[];
 for(let g=0;g<60;g++){const q=C.item(x,pg,0);as.equal(q.total,x.valor);as.equal(['n','m'].reduce((a,p)=>a+s(q[p].lista.filter(l=>!l.pago)),0),q.falta);
  const o=['n','m'].flatMap(p=>q[p].lista.filter(l=>!l.pago).map(l=>({...l,p})));if(!o.length){as(q.falta===0);if(x.valor)as.equal(C.pct(q.total,q.falta),100);break}
  const l=o[R(o.length)];as(!pg.some(y=>y.p===l.p&&y.k===l.k));pg.push({p:l.p,k:l.k,valor:l.valor});if(g===3)x.valor+=R(50000);if(g===5)x.pct=R(101);as(g<59)}}
r=C.item({...it,pct:100},[],0);as.equal(r.m.lista.length,0);
as.equal(C.total({tipo:'movel',modo:'convidado',valor:15000},120),1800000);
as.deepEqual(['1.500','1500,5','1.500,00','R$ 2.000','12.5',''].map(C.real),[150000,150050,150000,200000,1250,0]);
as.equal(C.sugere(100000,'2027-01-10',{'2027-01':40000},50000),10);as.equal(C.sugere(100000,'2027-01-10',{},50000),2);as.equal(C.mais('2027-11-30',3),'2028-02-29');
console.log('calculos ok');
