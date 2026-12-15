/* Deck Choom on GitHub Pages: sign-in and cloud sync through Firebase (Auth + Firestore).
   Stands in for the Claude host's db and user services, so the app's own save/load code runs unchanged.
   With no config (window.FBCONF empty) or no connection, the app simply runs in local mode. */
(function(){
  if(window.claude)return;
  const C=window.FBCONF,AK=window.FBAPPCHECK;let AC=null;const V='10.14.1',base='https://www.gstatic.com/firebasejs/'+V+'/';
  const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
  let ready=null;
  function boot(){if(ready)return ready;ready=(async()=>{if(!C||!C.apiKey)return null;
      await load(base+'firebase-app-compat.js');await Promise.all([load(base+'firebase-auth-compat.js'),load(base+'firebase-firestore-compat.js')].concat(AK?[load(base+'firebase-app-check-compat.js')]:[]));
      const app=firebase.initializeApp(C);
      // App Check: proves each request comes from this app on this site, so a copied API key is useless elsewhere
      if(AK){try{firebase.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(AK),true);AC=firebase.appCheck()}catch(e){console.warn('App Check failed to start',e)}}
      const auth=firebase.auth(),fs=firebase.firestore();
      // only wait for a Google redirect result when this tab actually started one: otherwise getRedirectResult can stall for many seconds (third-party cookie checks)
      let pend=false;try{pend=sessionStorage.getItem('fbRedir')==='1';sessionStorage.removeItem('fbRedir')}catch(e){}if(pend){try{await auth.getRedirectResult()}catch(e){window.__fbErr=e}}
      const user=await new Promise(r=>{const un=auth.onAuthStateChanged(u=>{un();r(u)})});
      return {auth,fs,user}})().catch(()=>null);
    return ready}
  // App Check token for the app's own REST calls (visitor counter); null when App Check is off
  window.fbAppCheckToken=async()=>{if(!AK)return null;try{await boot();return AC?(await AC.getToken(false)).token:null}catch(e){return null}};
  const T=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
  window.claude={use:async k=>{const F=await T(boot(),60000);if(!F)return null;
    if(k==='user')return {id:async()=>F.user?F.user.uid:null,profiles:async ids=>{const o={};for(const i of ids)if(F.user&&i===F.user.uid)o[i]={name:F.user.displayName||F.user.email||''};return o}};
    if(k==='db')return F.user?{collection:p=>F.fs.collection(p)}:null;
    return null}};
  /* sign-in chip and dialog */
  const css=`.fbchip{display:inline-flex;gap:6px;margin-top:6px}.fbchip button{font:700 12px/1 "Chakra Petch",sans-serif;padding:6px 10px;background:#0f0e13;color:#02eafc;border:1px solid #02eafc;cursor:pointer}
  .fbdlg{position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:9999}.fbbox{background:#18171e;color:#ecebf3;padding:18px;width:min(92vw,360px);border-left:4px solid #fceb07}
  .fbbox h3{margin:0 0 10px;color:#fceb07}.fbbox input{width:100%;box-sizing:border-box;margin:6px 0;padding:10px;background:#0f0e13;color:#ecebf3;border:1px solid #2e2d39;font-size:16px}
  .fbbox button{margin:6px 6px 0 0;padding:9px 12px;font-weight:700;cursor:pointer;border:1px solid #02eafc;background:#0f0e13;color:#02eafc}.fbbox .pri{background:#fceb07;color:#0f0e13;border-color:#fceb07}.fbmsg{font-size:13px;color:#a3a1b0;min-height:18px;margin-top:6px}`;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  function dlg(F){const d=document.createElement('div');d.className='fbdlg';d.innerHTML=`<div class="fbbox" role="dialog" aria-label="Sign in"><h3>Sign in to Deck Choom</h3><p style="font-size:13px;margin:0 0 8px;color:#a3a1b0">Your cards, decks, bots and stats sync to every device you sign in on.</p>
    <button class="pri" data-g>Continue with Google</button><hr style="border:0;border-top:1px solid #2e2d39;margin:12px 0">
    <input type="email" placeholder="Email" autocomplete="email"><input type="password" placeholder="Password (6+ characters)" autocomplete="current-password">
    <div><button data-in>Sign in</button><button data-up>Create account</button><button data-rs>Forgot password</button></div><div class="fbmsg"></div><button data-x style="margin-top:10px">Close</button></div>`;
    const m=d.querySelector('.fbmsg'),[em,pw]=d.querySelectorAll('input'),done=()=>location.reload(),err=e=>{const c=(e&&e.code)||'',H={'auth/unauthorized-domain':'Google sign-in is blocked for this site: add marcuush.github.io under Authentication › Settings › Authorized domains in Firebase.','auth/operation-not-allowed':'This sign-in method is switched off: enable it under Authentication › Sign-in method in Firebase.','auth/popup-closed-by-user':'The Google window was closed before signing in.','auth/cancelled-popup-request':'Sign-in was cancelled.','auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/user-not-found':'No account with that email yet: tap Create account.','auth/email-already-in-use':'That email already has an account: tap Sign in.','auth/weak-password':'Use at least 6 characters.','auth/invalid-email':'That email address looks wrong.','auth/network-request-failed':'No connection to Firebase. Check your internet.'};m.textContent=(H[c]||((e&&e.message)||'Something went wrong').replace(/^Firebase: /,''))+(c?' ('+c+')':'')};
    d.querySelector('[data-g]').onclick=()=>{const p=new firebase.auth.GoogleAuthProvider();m.textContent='Opening Google…';F.auth.signInWithPopup(p).then(done).catch(e=>{if(/popup-blocked|operation-not-supported/i.test(e.code||''))(()=>{try{sessionStorage.setItem('fbRedir','1')}catch(_){}return F.auth.signInWithRedirect(p)})().catch(err);else err(e)})};
    d.querySelector('[data-in]').onclick=()=>F.auth.signInWithEmailAndPassword(em.value.trim(),pw.value).then(done,err);
    d.querySelector('[data-up]').onclick=()=>F.auth.createUserWithEmailAndPassword(em.value.trim(),pw.value).then(done,err);
    d.querySelector('[data-rs]').onclick=()=>F.auth.sendPasswordResetEmail(em.value.trim()).then(()=>{m.textContent='Reset email sent.'},err);
    d.querySelector('[data-x]').onclick=()=>d.remove();d.onclick=e=>{if(e.target===d)d.remove()};document.body.appendChild(d)}
  addEventListener('DOMContentLoaded',async()=>{if(!C||!C.apiKey)return;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    const host=document.querySelector('#fbHost')||document.querySelector('.brand');if(!host)return;const chip=document.createElement('div');chip.className='fbchip';host.appendChild(chip);chip.innerHTML='<button disabled>Connecting to your account…</button>';const F=await T(boot(),60000);
    if(!F){chip.innerHTML='<button disabled>Offline: sign-in unavailable</button>';return}
    if(F.user){chip.innerHTML='<button data-o>Sign out</button>';chip.querySelector('[data-o]').onclick=()=>F.auth.signOut().then(()=>location.reload())}
    else{chip.innerHTML='<button data-s>Sign in to sync</button>';chip.querySelector('[data-s]').onclick=()=>dlg(F);if(window.__fbErr){dlg(F);const e=window.__fbErr;window.__fbErr=null;setTimeout(()=>{const x=document.querySelector('.fbmsg');if(x)x.textContent='Google sign-in failed: '+((e&&e.code)||(e&&e.message)||'unknown error')},0)}}});
})();
