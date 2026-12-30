const topics=['"sustained attention" AND (vigilance OR fatigue OR reading)','(PTSD OR "posttraumatic stress") AND ("eye tracking" OR "attention bias")','"mind wandering" AND attention','"source monitoring" AND memory','"emotion regulation" AND "inhibitory control"','"deliberate practice" AND learning','"moral disengagement" AND (workplace OR organization OR organisational)','"illusory truth" OR ("truth judgment" AND repetition)','("romantic partner" OR "partner perception") AND (idealization OR projection OR bias)','("epistemic curiosity" OR "state curiosity") AND (memory OR learning OR exploration)', '("self-affirmation" OR "self-concept clarity" OR "self-integrity" OR "moral defensiveness" OR "motivated reasoning") AND (identity OR self OR feedback)'];
const menu=document.querySelector('select'), out=document.querySelector('ol'), statusText=document.querySelector('#status'), btn=document.querySelector('button');
let busy=false;
async function scan(){
 if(busy||document.hidden)return;
 busy=true;btn.disabled=menu.disabled=true;
 const key='club-v1-'+menu.selectedIndex;
 statusText.textContent='Consultando Europe PMC…';out.replaceChildren();
 try{
 const date=new Date(Date.now()-180*86400000).toISOString().slice(0,10);
 const params=new URLSearchParams({query:'('+topics[menu.selectedIndex]+') AND SRC:MED AND FIRST_IDATE:['+date+' TO '+new Date().toISOString().slice(0,10)+'] sort_date:y',format:'json',pageSize:'50'});
 const r=await fetch('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+params,{signal:AbortSignal.timeout(18000),referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error();
 const rows=(await r.json()).resultList.result;
 let old=null;try{old=JSON.parse(localStorage.getItem(key))}catch{}
 const seen=new Set(old), batch=new Set();let count=0;
 for(const x of rows){
 if(!/^\d+$/.test(x.id)||!x.title||/^(retraction|withdrawn|correction|erratum)\b/i.test(x.title))continue;
 const id=(x.doi||x.id).toLowerCase();if(batch.has(id))continue;batch.add(id);
 const fresh=old&&!seen.has(id);if(fresh)count++;seen.add(id);
 const li=document.createElement('li'), a=document.createElement('a');
 a.href='https://pubmed.ncbi.nlm.nih.gov/'+x.id+'/';a.textContent=x.title;
 li.append((fresh?'NUEVO · ':'')+[x.firstPublicationDate||x.pubYear,x.journalTitle].join(' · '),document.createElement('br'),a);out.append(li);
 }
 let msg=old?count+' nuevos desde la consulta anterior':'Primera consulta de esta línea';
 try{localStorage.setItem(key,JSON.stringify([...seen].slice(-3000)))}catch{msg='Historial local desactivado'}
 statusText.textContent=new Date().toLocaleString('es-MX')+' · '+batch.size+' referencias · '+msg;
 }catch{statusText.textContent='Consulta fallida. Vuelve a intentar o busca directamente en PubMed.'}
 finally{busy=false;btn.disabled=menu.disabled=false}
}
menu.onchange=btn.onclick=scan;scan();setInterval(scan,3600000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!out.children.length)scan()})