// Usado fora do Claude (GitHub Pages): guarda tudo neste navegador, com a mesma forma do banco do artifact.
// Também define o checklist inicial e a limpeza de documentos, que nuvem.js usa.
(()=>{
 const K='nosso-casamento',ouve=[];
 const T=[['Definir data, estilo e tamanho da festa',400],['Fechar o orçamento e quanto cada um paga por mês',395],['Fazer a primeira lista de convidados',390],['Visitar e reservar o local da cerimônia e da festa',365],['Reservar igreja ou celebrante',365],['Decidir se vão contratar assessoria',360],['Começar a reserva de emergência',350],['Contratar o buffet',330],['Contratar foto e vídeo',310],['Contratar DJ, banda ou músicos',290],['Contratar a decoração e as flores',270],['Procurar o vestido',270,'n'],['Escolher padrinhos e madrinhas',240],['Escolher o destino da lua de mel',230],['Conferir passaporte, visto e vacinas, se a viagem pedir',215],['Avisar a data aos convidados',180],['Comprar passagens e reservar hospedagem',170],['Escolher bolo e doces',150],['Escolher o traje do noivo',150,'m'],['Encomendar convites',140],['Reservar cabelo e maquiagem',135,'n'],['Montar a lista de presentes',125],['Comprar as alianças',90],['Perguntar ao cartório documentos, testemunhas e prazos',90],['Dar entrada na habilitação de casamento no cartório',75],['Enviar os convites',70],['Fazer a degustação e fechar o cardápio',60],['Escolher músicas da cerimônia e da festa',50],['Comprar ou fazer as lembrancinhas',45],['Confirmar a presença dos convidados',30],['Fazer a prova final do vestido e do traje',25],['Escrever os votos',20],['Passar o número final de convidados ao buffet',15],['Definir a distribuição das mesas',14],['Montar o cronograma do dia e enviar aos fornecedores',10],['Confirmar horário de chegada com cada fornecedor',6],['Conferir os pagamentos que vencem até o dia',5],['Fazer as malas da lua de mel',4],['Ensaiar a cerimônia',2],['Separar alianças, documentos e um kit de emergência',1],['Devolver roupas e itens alugados',-4],['Pegar a certidão e atualizar documentos, se alguém mudar de nome',-20],['Agradecer os presentes',-30],['Receber fotos e vídeo',-60]];
 const fase=d=>d>=350?'f12':d>=200?'f9':d>=100?'f6':d>=40?'f3':d>=10?'f1':d>=0?'f0':'fp';
 window.checklistInicial=()=>Object.fromEntries(T.map(([t,dias,resp='a'],i)=>['tarefas/c'+String(i+1).padStart(2,'0'),{t,dias,resp,fase:fase(dias),feito:false,criado:i+1}]));
 const NUM=['pct','parcN','parcM','k','valor','entrada','resPct','conv','qtd','dias','criado','orc','limN','limM','luaOrc'];
 window.limpaDoc=v=>{const d={};for(const[f,x]of Object.entries(v||{}))if(/^\w{1,30}$/.test(f)&&['string','number','boolean'].includes(typeof x))d[f]=NUM.includes(f)?+x||0:x;if('p'in d)d.p=d.p==='m'?'m':'n';return d};
 window.bancoLocal=null;
 try{localStorage.setItem(K+'-t','1');localStorage.removeItem(K+'-t')}catch{return}
 const le=()=>JSON.parse(localStorage.getItem(K)||'{}'),avisa=()=>ouve.forEach(f=>f());
 const guarda=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch{throw{code:'quota_exceeded'}}avisa()};
 if(localStorage.getItem(K)===null)guarda(window.checklistInicial());
 addEventListener('storage',e=>{if(e.key===K)avisa()});
 window.bancoLocal={
  doc:p=>({set:async d=>guarda({...le(),[p]:d}),update:async d=>{const o=le();if(!o[p])throw{code:'unavailable'};o[p]={...o[p],...d};guarda(o)},delete:async()=>{const o=le();delete o[p];guarda(o)}}),
  collection:c=>({onSnapshot(ok){const f=()=>ok({metadata:{fromCache:false},docs:Object.entries(le()).filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>({id:k.slice(c.length+1),data:()=>v}))});ouve.push(f);f()}}),
  dados:le,
  usado:()=>{const o=le(),c=window.checklistInicial();return Object.keys(o).some(k=>!c[k]||JSON.stringify(o[k])!==JSON.stringify(c[k]))},
  // Só aceita o formato do app: a cópia pode ter vindo de outra pessoa.
  abre(txt){const a=JSON.parse(txt);if(a?.app!==K||!a.dados||typeof a.dados!=='object')throw 0;const o={};
   for(const[k,v]of Object.entries(a.dados)){if(!/^(config|fornecedores|lua|pagamentos|reserva|tarefas|convidados|roteiro|cronograma)\/[\w-]{1,80}$/.test(k)||!v||typeof v!=='object')continue;
    o[k]=window.limpaDoc(v)}
   guarda(o)}}
})();
