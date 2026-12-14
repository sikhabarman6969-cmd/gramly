const C='gramly-v6',FILES=['./','./index.html','./manifest.json','./icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
});

/* ---------- push notifications ---------- */
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data?e.data.json():{};}catch(_){d={body:e.data?e.data.text():''};}
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cl=>{
    // App is open and on screen: the in-app toast/badge already covers it (iOS must always show one)
    if(!ios&&cl.some(c=>c.visibilityState==='visible'&&c.focused))return;
    return self.registration.showNotification(d.title||'Gramly',{
      body:d.body||'',
      icon:'./icon-192.png',
      badge:'./icon-192.png',
      tag:d.tag||undefined,
      renotify:!!d.tag,
      data:{url:d.url||'./'}
    });
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  const hash=url.includes('#')?url.slice(url.indexOf('#')):'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cl=>{
    const c=cl.find(x=>'focus' in x);
    if(c){if(hash)c.postMessage({hash});return c.focus();}
    return self.clients.openWindow(url);
  }));
});
