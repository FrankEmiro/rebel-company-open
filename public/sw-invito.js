// Service worker dell'invito: fa passare dal canale diretto SOLO le richieste dell'app aperta in /app-invito/.
// Tutte le altre pagine del sito restano intatte (richiesta normale).
const P=['/invito.html'];
const PRE='/app-invito';
let PAG=null; // id della pagina di invito che ha il canale attivo
self.addEventListener('message',e=>{if(e.data&&e.data.t==='hi'&&e.source)PAG=e.source.id});
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 e.respondWith((async()=>{
  let path=null;
  if(u.pathname===PRE||u.pathname.startsWith(PRE+'/')){path=(u.pathname.slice(PRE.length)||'/')+u.search}
  else if(e.clientId){const c=await self.clients.get(e.clientId);
   if(c){const cp=new URL(c.url).pathname;if(cp===PRE||cp.startsWith(PRE+'/'))path=u.pathname+u.search}}
  if(path===null)return fetch(e.request);
  const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const pg=(PAG&&await self.clients.get(PAG))||all.find(c=>P.includes(new URL(c.url).pathname));
  if(!pg)return new Response('Collegamento non attivo: riapri il link di invito.',{status:503});
  const body=['GET','HEAD'].includes(e.request.method)?null:await e.request.text();
  const ch=new MessageChannel();
  return new Promise(res=>{
   let ctrl;const stream=new ReadableStream({start(c){ctrl=c}});
   ch.port1.onmessage=m=>{const d=m.data;
    if(d.t==='head')res(new Response(d.stream?stream:(d.body||null),{status:d.st,headers:{'content-type':d.ct||'application/octet-stream','cache-control':'no-store'}}));
    else if(d.t==='chunk')ctrl.enqueue(d.b);
    else if(d.t==='end'){try{ctrl.close()}catch(_){}}
    else if(d.t==='err'){res(new Response('Errore canale',{status:502}))}};
   pg.postMessage({t:'req',path,method:e.request.method,body,ct:e.request.headers.get('content-type')},[ch.port2]);
   setTimeout(()=>res(new Response('Timeout canale',{status:504})),60000);
  });
 })());
});
