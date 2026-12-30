// Verbindung zu Supabase (Anmeldung + Datenbank) ohne Zusatzbibliothek
window.Cloud=(()=>{
  const C=window.STUNDEN_CONFIG||{};
  const url=(C.url||'').replace(/\/+$/,''), key=C.key||'';
  const on=!!(url&&key);
  const SK='stundenkonto-session';
  let s=null;try{s=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
  let gespeichert=!!s,runde=0; // runde zählt Abmeldungen: eine noch laufende Erneuerung darf danach nicht wieder anmelden
  const saveS=()=>{try{localStorage.setItem(SK,JSON.stringify(s));gespeichert=true}catch(e){gespeichert=false}};
  const lies=()=>{if(!gespeichert)return;try{const t=localStorage.getItem(SK);if(!t&&s)runde++;s=JSON.parse(t||'null')}catch(e){}}; // Stand der anderen App übernehmen
  addEventListener('storage',ev=>{if(ev.key===SK&&s&&!ev.newValue){lies();location.reload()}});
  const err=(m,x)=>Object.assign(new Error(m),x||{});
  const GERMAN={'Invalid login credentials':'E-Mail oder Passwort stimmt nicht.','Email not confirmed':'Die E-Mail-Adresse ist noch nicht bestätigt.'};
  async function auth(path,body){
    let r;
    try{r=await fetch(url+'/auth/v1/'+path,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)})}
    catch(e){throw err('Keine Verbindung zum Server.',{net:true})}
    const j=await r.json().catch(()=>({}));
    if(!r.ok){const m=j.error_description||j.msg||j.message||('Fehler '+r.status);throw err(GERMAN[m]||m,{status:r.status})}
    return j;
  }
  function take(j){s={access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,user:{id:j.user.id,email:j.user.email}};saveS()}
  async function login(email,password){take(await auth('token?grant_type=password',{email:email.trim(),password}));return s.user}
  function logout(){runde++;s=null;try{localStorage.removeItem(SK)}catch(e){}}
  async function token(force){
    lies();
    if(!s)throw err('Nicht angemeldet.',{auth:true});
    if(force||Date.now()>s.exp-60000){
      const r0=runde;
      try{
        const j=await auth('token?grant_type=refresh_token',{refresh_token:s.refresh});lies();
        if(r0!==runde||!s)throw err('Nicht angemeldet.',{auth:true});
        take(j);
      }
      catch(e){if(e.status>=400&&e.status<500){if(r0===runde)logout();throw err('Anmeldung abgelaufen. Bitte neu anmelden.',{auth:true})}throw e}
    }
    return s.access;
  }
  async function rest(path,opt={},retry=true){
    const t=await token();
    let r;
    try{r=await fetch(url+'/rest/v1/'+path,{...opt,headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json',...(opt.headers||{})}})}
    catch(e){throw err('Keine Verbindung zum Server.',{net:true})}
    if(r.status===401&&retry){await token(true);return rest(path,opt,false)}
    if(!r.ok){const j=await r.json().catch(()=>({}));throw err(j.message||('Fehler '+r.status),{status:r.status})}
    const txt=await r.text();return txt?JSON.parse(txt):null;
  }
  // Alle Zeilen holen, seitenweise (Supabase liefert max. 1000 pro Abfrage)
  async function all(path){const out=[];for(let off=0;;off+=1000){const p=await rest(path+(path.includes('?')?'&':'?')+'limit=1000&offset='+off);out.push(...p);if(p.length<1000)return out}}
  async function changePassword(password){
    const t=await token();
    let r;
    try{r=await fetch(url+'/auth/v1/user',{method:'PUT',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({password})})}
    catch(e){throw err('Keine Verbindung zum Server. Passwort ändern geht nur mit Netz.',{net:true})}
    const j=await r.json().catch(()=>({}));
    if(!r.ok){const m=j.msg||j.message||j.error_description||('Fehler '+r.status);
      throw err(/same/i.test(m)?'Das neue Passwort muss sich vom alten unterscheiden.':/at least|characters|weak/i.test(m)?'Das Passwort ist zu kurz oder zu einfach.':/reauth/i.test(m)?'Bitte ab- und wieder anmelden und es dann nochmal versuchen.':m)}
  }
  // "Passwort vergessen": Supabase schickt eine Mail mit Link zurück zur App
  async function recover(email,redirect){await auth('recover?redirect_to='+encodeURIComponent(redirect),{email:email.trim()})}
  // Rückkehr aus der Mail: Link enthält #access_token=…&type=recovery
  async function fromLink(){
    const h=new URLSearchParams(location.hash.slice(1));
    if(!h.get('type')&&!h.get('error'))return null;
    history.replaceState(null,'',location.pathname+location.search);
    if(h.get('error'))return {error:/expired|invalid/i.test(h.get('error_description')||h.get('error_code')||'')?'Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.':(h.get('error_description')||'Der Link funktioniert nicht.')};
    const at=h.get('access_token');if(!at)return null;
    let r;
    try{r=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+at}})}catch(e){return {error:'Keine Verbindung zum Server.'}}
    if(!r.ok)return {error:'Der Link ist abgelaufen. Bitte fordere einen neuen an.'};
    const u=await r.json();
    take({access_token:at,refresh_token:h.get('refresh_token'),expires_in:+h.get('expires_in')||3600,user:u});
    return {type:h.get('type'),user:s.user};
  }
  // Aufruf einer Supabase-Funktion (z. B. Lexware)
  async function fn(name,body,retry=true){
    const t=await token();
    let r;
    try{r=await fetch(url+'/functions/v1/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body)})}
    catch(e){throw err('Keine Verbindung zum Server.',{net:true})}
    if(r.status===401&&retry){await token(true);return fn(name,body,false)}
    const j=await r.json().catch(()=>null);
    if(!r.ok)throw err(j&&j.message||('Fehler '+r.status),{status:r.status});
    return j;
  }
  return {on,fn,get user(){return s&&s.user},login,logout,rest,all,changePassword,recover,fromLink};
})();
