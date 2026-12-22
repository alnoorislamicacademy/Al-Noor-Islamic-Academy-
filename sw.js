// Al Noor Islamic Academy - service worker
const CACHE='alnoor-v67';
const IMG='alnoor-img'; // तस्वीरें: ऐप अपडेट होने पर भी फ़ोन में रहें
const SHELL=['./','index.html','fee.html','style.css','app.js','tasks.js','guide.js','records.js','mahfuzat.html','mahfuzat-img.css','images.js','edu-src.js','mgmt-src.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
// आइकन, ID card का QR और Excel की लाइब्रेरी भी पहले से रख लो
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const LIBS=['font-awesome/6.4.0/css/all.min.css','font-awesome/6.4.0/webfonts/fa-solid-900.woff2','font-awesome/6.4.0/webfonts/fa-brands-400.woff2','font-awesome/6.4.0/webfonts/fa-regular-400.woff2','qrcodejs/1.0.0/qrcode.min.js','xlsx/0.18.5/xlsx.full.min.js'].map(u=>CDN+u);
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{const c=await caches.open(CACHE);
    /* कोई फ़ाइल न आ पाए (धीमा नेट) तो पुरानी कॉपी साथ ले आओ, ताकि कोई पन्ना ख़ाली न रहे */
    await Promise.allSettled(SHELL.concat(LIBS).map(async u=>{try{await c.add(u.startsWith('http')?u:new Request(u,{cache:'reload'}))}catch(_){const o=await caches.match(u);if(o)await c.put(u,o)}}));
    await self.skipWaiting()})());
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==IMG).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  // Drive की किताबों की तस्वीरें: पहले फ़ोन से दिखाओ, पीछे से ताज़ा करो (ज़्यादा से ज़्यादा 60)
  if(r.method==='GET'&&r.destination==='image'&&/^(drive\.google\.com|lh\d\.googleusercontent\.com)$/.test(new URL(r.url).hostname)){
    const job=caches.open(IMG).then(async c=>{const hit=await c.match(r);
      const net=fetch(r).then(async res=>{if(res.ok||res.type==='opaque'){await c.put(r,res.clone());const k=await c.keys();if(k.length>60)await c.delete(k[0])}return res});
      return {hit,net}});
    e.respondWith(job.then(j=>j.hit||j.net));
    e.waitUntil(job.then(j=>j.net).catch(()=>{}));return;
  }
  // फ़ॉन्ट और बैनर भी फ़ोन में रख लो, ताकि बिना इंटरनेट ऐप वैसा ही दिखे
  if(r.method==='GET'&&/^(fonts\.googleapis\.com|fonts\.gstatic\.com|raw\.githubusercontent\.com|cdnjs\.cloudflare\.com)$/.test(new URL(r.url).hostname)){
    const got=caches.open(CACHE).then(async c=>{const hit=await c.match(r);
      const net=fetch(r).then(async res=>{if(res.ok||res.type==='opaque')await c.put(r,res.clone());return res});
      if(!hit)return net;net.catch(()=>{});return hit});
    e.respondWith(got);return;
  }
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return; // बाहरी (Firebase, YouTube वग़ैरह) को छुआ नहीं जाता
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    let hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&/(\/|\/index\.html)$/.test(new URL(r.url).pathname)?await c.match('index.html'):undefined); // सिर्फ़ मुख्य पन्ने के लिए index; mahfuzat/fee जैसे पन्ने के बदले ऐप न दिखे
    /* redirect होकर आई फ़ाइल पन्ना खोलने पर Chrome ठुकरा देता है (ERR_FAILED), इसलिए नई साफ़ कॉपी दो */
    if(hit&&hit.redirected)hit=new Response(hit.body,{status:hit.status,statusText:hit.statusText,headers:hit.headers});
    const net=fetch(r).then(async res=>{if(res&&res.ok)await c.put(r,res.clone());return res});
    if(!hit)return net;
    // इंटरनेट बंद या बहुत धीमा हो तो 3 सेकंड में फ़ोन में रखी फ़ाइल खोल दो
    const fresh=net.then(res=>res.ok||res.type==='opaqueredirect'?res:hit).catch(()=>hit);
    e.waitUntil(fresh);
    return Promise.race([fresh,new Promise(ok=>setTimeout(()=>ok(hit),3000))]);
  })());
});

// ---- ऐप बंद होने पर notification (best-effort): Android में इंस्टॉल किए PWA की Periodic Background Sync से ----
const idbo=()=>new Promise((ok,no)=>{const r=indexedDB.open('alnoor-sw',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const kget=async k=>{const d=await idbo();return new Promise(ok=>{const q=d.transaction('k').objectStore('k').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})};
const kset=async(k,v)=>{const d=await idbo();return new Promise(ok=>{const x=d.transaction('k','readwrite');x.objectStore('k').put(v,k);x.oncomplete=()=>ok();x.onerror=()=>ok()})};
async function bgCheck(notify){
  try{
    const c=await kget('cfg');if(!c||!c.rt||!c.mobile)return;
    const tr=await fetch('https://securetoken.googleapis.com/v1/token?key='+c.key,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(c.rt)});
    if(!tr.ok)return;const tok=(await tr.json()).id_token;
    const r=await fetch(c.fs.slice(0,-1)+':runQuery',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'students'}],where:{fieldFilter:{field:{fieldPath:'mobile'},op:'EQUAL',value:{stringValue:c.mobile}}}}})});
    if(!r.ok)return;
    const sig=(await r.json()).filter(x=>x.document).map(x=>x.document.name.split('/').pop()+x.document.updateTime).sort().join('|');
    const old=await kget('sig');await kset('sig',sig);
    if(notify&&old&&sig&&sig!==old)await self.registration.showNotification('Al Noor',{body:c.msg||'New update',icon:'icon-192.png',tag:'alnoor-upd'});
  }catch(e){}
}
self.addEventListener('periodicsync',e=>{if(e.tag==='alnoor-check')e.waitUntil(bgCheck(true))});
self.addEventListener('message',e=>{const d=e.data||{};if(d.t==='cfg')e.waitUntil(kset('cfg',d.cfg).then(()=>bgCheck(false)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')))});
