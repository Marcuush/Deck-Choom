# Builds the installable web app (PWA) from the Deck Choom page. Run: python3 build.py <path-to-index.html> <out-dir>
import sys,os,shutil,hashlib
src,out=sys.argv[1],sys.argv[2];os.makedirs(out,exist_ok=True)
s=open(src,encoding='utf-8').read()
head='''<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0f0e13"><link rel="apple-touch-icon" href="icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Deck Choom">'''
s=s.replace('<head>','<head><script src="firebase-config.js"></script><script src="fbshim.js"></script>',1)
s=s.replace('</head>',head+'</head>',1)
s=s.replace('</body>','<script>if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script></body>',1)
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s)
v=hashlib.sha1(s.encode()).hexdigest()[:10]
open(os.path.join(out,'manifest.webmanifest'),'w').write('''{"name":"Deck Choom","short_name":"Deck Choom","description":"Cyberpunk TCG deck builder, bots and practice games","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#0f0e13","theme_color":"#0f0e13","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}''')
open(os.path.join(out,'sw.js'),'w').write('''const C="dc-%s",F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","logo.webp","logo-home.webp","fbshim.js","firebase-config.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// network first for the page (so updates arrive), cache as the offline fallback
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))))});
'''%v)
here=os.path.dirname(os.path.abspath(__file__))
for f in ['icon-192.png','icon-512.png','fbshim.js','firestore.rules']:
  sp=os.path.join(here,f)
  if not os.path.exists(sp):sp=os.path.join(os.path.dirname(here),f)
  if os.path.abspath(sp)!=os.path.abspath(os.path.join(out,f)):shutil.copy(sp,out)
if not os.path.exists(os.path.join(out,'firebase-config.js')):open(os.path.join(out,'firebase-config.js'),'w').write('// paste the Firebase web config here to turn on sign-in\nwindow.FBCONF=null;\n')
for f in ['logo.webp','logo-home.webp']:
  sp=os.path.join(os.path.dirname(src),f)
  if not os.path.exists(sp):sp=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(src))),f)
  if os.path.abspath(sp)!=os.path.abspath(os.path.join(out,f)):shutil.copy(sp,out)
open(os.path.join(out,'.nojekyll'),'w').write('')
print('built',out,v)
