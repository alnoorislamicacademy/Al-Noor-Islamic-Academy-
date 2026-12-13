// Al Noor Islamic Academy - service worker
const CACHE='alnoor-v12';
const SHELL=['./','index.html','style.css','app.js','tasks.js','records.js','mahfuzat.html','images.js','edu-src.js','mgmt-src.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
// आइकन, ID card का QR और Excel की लाइब्रेरी भी पहले से रख लो
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const LIBS=['font-awesome/6.4.0/css/all.min.css','font-awesome/6.4.0/webfonts/fa-solid-900.woff2','font-awesome/6.4.0/webfonts/fa-brands-400.woff2','font-awesome/6.4.0/webfonts/fa-regular-400.woff2','qrcodejs/1.0.0/qrcode.min.js','xlsx/0.18.5/xlsx.full.min.js'].map(u=>CDN+u);
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.concat(LIBS).map(u=>c.add(u)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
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
    const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('index.html'):undefined);
    const net=fetch(r).then(async res=>{if(res&&res.ok)await c.put(r,res.clone());return res});
    if(!hit)return net;
    // इंटरनेट बंद या बहुत धीमा हो तो 3 सेकंड में फ़ोन में रखी फ़ाइल खोल दो
    const fresh=net.then(res=>res.ok?res:hit).catch(()=>hit);
    e.waitUntil(fresh);
    return Promise.race([fresh,new Promise(ok=>setTimeout(()=>ok(hit),3000))]);
  })());
});
