// Verbindung zu Supabase (Anmeldung + Datenbank) ohne Zusatzbibliothek
window.Cloud=(()=>{
  const C=window.STUNDEN_CONFIG||{};
  const url=(C.url||'').replace(/\/+$/,''), key=C.key||'';
  const on=!!(url&&key);
  const SK='stundenkonto-session';
  let s=null;try{s=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
  const saveS=()=>{try{localStorage.setItem(SK,JSON.stringify(s))}catch(e){}};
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
  function logout(){s=null;try{localStorage.removeItem(SK)}catch(e){}}
  async function token(force){
    if(!s)throw err('Nicht angemeldet.',{auth:true});
    if(force||Date.now()>s.exp-60000){
      try{take(await auth('token?grant_type=refresh_token',{refresh_token:s.refresh}))}
      catch(e){if(e.status>=400&&e.status<500){logout();throw err('Anmeldung abgelaufen. Bitte neu anmelden.',{auth:true})}throw e}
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
  return {on,get user(){return s&&s.user},login,logout,rest,all};
})();
