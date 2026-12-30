// Gemeinsame Teile beider Apps: Baustellenauswahl mit Suche und „Was ist neu?“
window.Neu=(()=>{
  const el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p||{});e.append(...k);return e};
  const norm=s=>(s||'').trim().replace(/\s+/g,' ');
  const key=s=>norm(s).toLocaleLowerCase('de');
  document.head.append(el('style',{textContent:`
.wahl{padding:16px;max-height:calc(100dvh - 32px)}
.wahl ul{max-height:50dvh;overflow:auto;margin:10px 0}
.wahl li>button{min-height:48px;padding:10px 4px;font-weight:700;overflow-wrap:anywhere}
.neues{padding-left:18px;list-style:disc}.neues li{border:0;margin:8px 0}
input[data-wahl]{cursor:pointer}
.abger,.abger td{background:light-dark(#fbdad5,#6b2a22)}
.lk{all:unset;cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:8px 0;margin:-8px 0}
.lk:focus-visible{outline:3px solid var(--ink)}
`}));
  // ---------- Auswahl
  const q=el('input',{type:'text',autocomplete:'off',placeholder:'Suchen oder neu eintippen'});q.setAttribute('aria-label','Baustelle suchen');
  const ul=el('ul'),h=el('h2',{textContent:'Baustelle wählen'}),zu=el('button',{type:'button',textContent:'Abbrechen'});
  const dlg=el('dialog',{className:'wahl'},h,q,ul,zu);document.body.append(dlg);
  let names=[],pick=null;
  const match=(l,s)=>l.find(n=>key(n)===key(s));
  function draw(){
    const s=key(q.value),l=names.filter(n=>key(n).includes(s)).sort((a,b)=>s?key(b).startsWith(s)-key(a).startsWith(s):0);
    const item=(t,v)=>{const b=el('button',{type:'button',textContent:t});b.onclick=()=>{dlg.close();pick(v)};return el('li',{},b)};
    ul.replaceChildren(...l.map(n=>item(n,n)),...(s&&!match(names,q.value)?[item('„'+norm(q.value)+'“ neu eintragen',norm(q.value))]:[]));
    if(!ul.children.length)ul.append(el('li',{className:'empty',textContent:'Noch keine Baustellen. Oben den Namen eintippen.'}));
  }
  q.oninput=draw;zu.onclick=()=>dlg.close();
  q.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();const b=ul.querySelector('button');if(b)b.click()}};
  function wahl(input,get,done){
    input.readOnly=true;input.dataset.wahl='1';input.removeAttribute('list');input.setAttribute('aria-haspopup','dialog');
    const open=()=>{names=get();pick=v=>{input.value=v;if(done)done(v)};q.value='';draw();dlg.showModal();ul.scrollTop=0};
    input.addEventListener('click',open);
    input.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();open()}});
  }
  // ---------- Was ist neu?  (neueste zuerst; nur: 'chef' oder 'ma')
  const LISTE=[{nr:6,datum:'30.12.2026',punkte:[
    {t:'Tage „In Rechnung“',x:'Im Fenster der Baustelle kreuzt du links die Tage an, die du nach Stunden abrechnest. PDF, CSV und Lexware nehmen dann nur diese.',nur:'chef'}]},
  {nr:5,datum:'30.12.2026',punkte:[
    {t:'Tage für Lexware ankreuzen',x:'Beim Rechnungsentwurf kreuzt du an, welche offenen Tage übertragen werden.',nur:'chef'}]},
  {nr:4,datum:'30.12.2026',punkte:[
    {t:'Einzelne Tage abrechnen',x:'Tippe unter „Abrechnen“ auf eine Baustelle. Bei jedem Tag kannst du das Häkchen „Abgerechnet“ setzen, zum Beispiel für früher berechnete Stunden oder Festpreise.',nur:'chef'}]},
  {nr:3,datum:'30.12.2026',punkte:[
    {t:'Rechnungsentwurf in Lexware',x:'Am PC überträgst du unter „Abrechnen“ die offenen Stunden einer Baustelle als Entwurf nach Lexware. Verschickt wird nichts.',nur:'chef'}]},
  {nr:2,datum:'30.12.2026',punkte:[
    {t:'Neue Seiten',x:'Die App hat jetzt ein Menü: am PC links, am Handy unten.'},
    {t:'Abmelden',x:'„Abmelden“ und „Passwort ändern“ findest du unter „Betrieb“ bei „Mein Konto“.',nur:'chef'},
    {t:'Abmelden',x:'„Abmelden“ und „Passwort ändern“ findest du unter „Konto“.',nur:'ma'},
    {t:'Erinnerung am Monatsende',x:'Am letzten Tag des Monats erinnert dich ein Fenster daran, deinen Monatsbericht zu senden.',nur:'ma'},
    {t:'Mitnehmen',x:'Hier trägst du ein, was auf einer Baustelle gebraucht wird, zum Beispiel Bagger oder Rüttelplatte. Alle sehen die Liste und haken ab, was eingepackt ist.',nur:'ma'},
    {t:'Mitnehmen',x:'Unter „Planung“ siehst du, was für welche Baustelle gebraucht wird. Alle Mitarbeiter sehen die Liste und haken ab.',nur:'chef'},
    {t:'Passwort anzeigen',x:'Das Auge im Passwortfeld zeigt, was du getippt hast.'},
    {t:'Rückgängig',x:'Nach dem Ändern oder Löschen kannst du es einige Sekunden lang mit „Rückgängig“ zurücknehmen.',nur:'chef'},
    {t:'Tagesplanung',x:'Du planst, wer wann auf welcher Baustelle arbeitet. Der Mitarbeiter sieht es in seiner App und tippt auf „Starten“.',nur:'chef'},
    {t:'Baustelle antippen',x:'Unter „Abrechnen“ öffnet jede Baustelle ein eigenes Fenster mit Mitarbeitern, Tagen und Stunden.',nur:'chef'},
    {t:'Abgerechnet',x:'Im Fenster der Baustelle markierst du Stunden als abgerechnet. Sie bleiben stehen und werden rot.',nur:'chef'},
    {t:'Einträge ändern',x:'Tippe in den Listen auf das Datum, um einen Eintrag zu ändern oder zu löschen. Der Mitarbeiter sieht, was vorher dort stand.',nur:'chef'},
    {t:'Datensicherung',x:'Unter „Betrieb“ sicherst du alle Daten in eine Datei. Am PC fragt die App nach Änderungen von selbst danach.',nur:'chef'},
    {t:'Baustellenliste',x:'Unter „Betrieb“ pflegst du die Liste für alle und führst doppelte Namen zusammen.',nur:'chef'},
    {t:'Geplante Arbeiten',x:'Was dein Chef für dich geplant hat, steht oben. „Starten“ antippen, fertig.',nur:'ma'},
    {t:'Baustelle wählen',x:'Baustellen wählst du aus einer Liste mit Suche. Fehlt eine, tippst du den Namen ein.',nur:'ma'},
    {t:'Änderungen vom Chef',x:'Ändert dein Chef einen Eintrag, steht dabei, was vorher dort stand.',nur:'ma'},
    {t:'Abgerechnet',x:'Abgerechnete Einträge sind rot. Ändern kann sie nur noch dein Chef.',nur:'ma'}]},
   {nr:1,datum:'29.12.2026',punkte:[{t:'Start, Pause und Ende',x:'Oben auf „Start“ tippen, bei Feierabend auf „Ende“. Der Eintrag entsteht von selbst.',nur:'ma'}]}];
  const nd=el('dialog');document.body.append(nd);
  function neues(art,ls,button){
    const show=l=>{
      const teile=l.map(v=>[v,v.punkte.filter(p=>!p.nur||p.nur===art)]).filter(x=>x[1].length);
      const ok=el('button',{type:'button',className:'go',textContent:'Verstanden',onclick:()=>nd.close()});
      nd.replaceChildren(el('h2',{textContent:'Was ist neu?'}),...teile.flatMap(([v,p])=>[el('b',{textContent:v.datum}),el('ul',{className:'neues'},...p.map(x=>el('li',{},el('b',{textContent:x.t+': '}),x.x)))]),ok);
      nd.showModal();
    };
    nd.onclose=()=>{try{localStorage.setItem(ls,LISTE[0].nr)}catch(e){}};
    button.onclick=()=>show(LISTE);
    let g=LISTE[0].nr;try{g=+localStorage.getItem(ls)||0}catch(e){}
    const l=LISTE.filter(v=>v.nr>g);if(!l.length)return;
    // wartet, bis niemand tippt und kein anderes Fenster offen ist
    const t=setInterval(()=>{
      if(document.hidden||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName))return;
      clearInterval(t);show(l);
    },1000);
  }
  // ---------- Auge am Passwortfeld
  document.querySelectorAll('input[type=password]').forEach(i=>{
    const b=el('button',{type:'button',className:'auge',innerHTML:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="zu" d="M4 4l16 16"/></svg>'}),s=el('span',{className:'pw'});
    b.setAttribute('aria-label','Passwort anzeigen');b.setAttribute('aria-pressed','false');i.setAttribute('autocapitalize','none');i.setAttribute('spellcheck','false');
    i.replaceWith(s);s.append(i,b);
    b.onclick=ev=>{ev.preventDefault();const an=i.type==='password';i.type=an?'text':'password';b.setAttribute('aria-pressed',an)};
  });
  // ---------- Seiten mit Menü
  function seiten(ls,f){
    const kn=[...document.querySelectorAll('nav button[data-t]')];
    const zeig=t=>{
      if(!kn.some(b=>b.dataset.t===t))t=kn[0].dataset.t;
      for(const b of kn){const an=b.dataset.t===t;an?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');document.getElementById('t-'+b.dataset.t).hidden=!an}
      try{sessionStorage.setItem(ls,t)}catch(e){}
      if(f)f(t);scrollTo(0,0);
    };
    for(const b of kn)b.onclick=()=>zeig(b.dataset.t);
    let t='';try{t=sessionStorage.getItem(ls)}catch(e){}
    zeig(t);return zeig;
  }
  // ---------- Kurze Meldung, auf Wunsch mit „Rückgängig“
  const to=el('div',{id:'toast',hidden:true});to.setAttribute('role','status');let tt;
  function toast(m,undo){
    clearTimeout(tt);([...document.querySelectorAll('dialog[open]')].pop()||document.body).append(to);
    to.replaceChildren(el('span',{textContent:m}));to.hidden=false;
    if(undo)to.append(el('button',{type:'button',textContent:'Rückgängig',onclick:()=>{to.hidden=true;undo()}}));
    tt=setTimeout(()=>{to.hidden=true},undo?9000:3000);
  }
  // ---------- Neue Fassung von selbst laden, aber nie mitten in einer Eingabe
  function frisch(){
    if(!('serviceWorker'in navigator))return;
    const sw=navigator.serviceWorker,tipp=new Set();let war=!!sw.controller,neu=false;
    addEventListener('input',e=>tipp.add(e.target),true);
    const los=()=>{
      if(!neu||document.querySelector('dialog[open]')||!to.hidden)return;
      if([...tipp].some(i=>i.offsetParent&&i.value&&i.matches('textarea,input:not([type=date],[type=month],[type=checkbox],[type=file])')))return;
      if([...document.querySelectorAll('#pcancel,#plcancel,#cancel,#ncancel,#uback')].some(b=>b.offsetParent))return;
      neu=false;location.reload();
    };
    sw.addEventListener('controllerchange',()=>{if(war)neu=true;war=true});
    setInterval(los,3000);
    addEventListener('load',()=>sw.register('sw.js').then(r=>{
      const schau=()=>{if(!document.hidden)r.update().catch(()=>{})};
      document.addEventListener('visibilitychange',schau);setInterval(schau,6e5);
    }).catch(()=>{}));
  }
  // ---------- Mitnehmen: was wird wann auf welcher Baustelle gebraucht (für alle sichtbar)
  const isoTag=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const tag=n=>{const d=new Date();d.setDate(d.getDate()+n);return isoTag(d)};
  const arbeitstag=()=>{const w=new Date().getDay();return tag(w===5?3:w===6?2:1)}; // Freitag und Samstag: Montag
  const tagName=d=>d===tag(0)?'Heute':d===tag(1)?'Morgen':['So','Mo','Di','Mi','Do','Fr','Sa'][new Date(d+'T12:00').getDay()]+' '+d.split('-').reverse().join('.');
  function bedarf(box,o){ // o: get, sites, name, darf(r)=löschen erlaubt, add(liste), set(zeile,felder)
    const such=el('input',{type:'text',placeholder:'Baustelle suchen oder neu eintippen'}),ul=el('ul',{className:'mliste'});
    such.setAttribute('aria-label','Baustelle suchen');
    box.replaceChildren(el('p',{className:'note',style:'margin:0 0 12px',textContent:'Tippe auf eine Baustelle, um zu sehen oder einzutragen, was gebraucht wird. Alle Mitarbeiter sehen die Liste.'}),such,ul);
    const name=el('h2',{tabIndex:-1}),zu=el('button',{type:'button',textContent:'Zurück'}),li=el('div');
    const txt=el('textarea',{rows:3,placeholder:'z. B. Bagger\nRüttelplatte'}),dat=el('input',{type:'date'}),ok=el('button',{type:'submit',className:'go',textContent:'Eintragen'}),ms=el('p',{className:'msg'});
    ms.setAttribute('role','status');name.autofocus=true;name.style.outline='0';
    const form=el('form',{noValidate:true,className:'plane mform'},el('label',{className:'full'},'Was wird gebraucht? (jede Sache in eine eigene Zeile)',txt),el('label',{className:'full'},'Für welchen Tag?',dat),ms,el('div',{className:'row'},ok));
    const d=el('dialog',{className:'mdlg'},el('div',{className:'kopf'},name,zu),li,form);document.body.append(d);
    let site='';
    const zeigt=r=>r.date>=tag(0)||!r.done,sag=(t,e)=>{ms.textContent=t;ms.className='msg'+(e?' e':'')};
    const tu=async f=>{try{await f();render();return true}catch(e){render();sag(e.net?'Kein Netz, bitte später nochmal.':e.message,true);return false}};
    const nachTag=l=>{const g=new Map();for(const r of [...l].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.ts-b.ts))g.set(r.date,[...(g.get(r.date)||[]),r]);return [...g]};
    function zeile(r){
      const c=el('input',{type:'checkbox',checked:!!r.done});
      c.onchange=()=>tu(()=>o.set(r,{done:c.checked,done_by:c.checked?o.name():''}));
      const lb=el('label',{className:'mz'+(r.done?' weg':'')},c,el('span',{},el('b',{textContent:r.text}),el('span',{className:'sub',textContent:r.done?'Eingepackt'+(r.done_by?' von '+r.done_by:''):'Eingetragen von '+(r.employee||'Unbekannt')})));
      const z=el('li',{className:'mli'},lb);
      if(o.darf(r)){let arm=false;const b=el('button',{type:'button',className:'del',textContent:'Löschen'});
        b.onclick=()=>{if(!arm){arm=true;b.textContent='Wirklich?';return}tu(()=>o.set(r,{deleted:true}))};z.append(el('span',{style:'flex:none'},b))}
      return z;
    }
    function drin(){
      const l=o.get().filter(r=>key(r.site)===key(site)&&zeigt(r));
      li.replaceChildren(...(l.length?nachTag(l).flatMap(([t,x])=>[el('h3',{textContent:t<tag(0)?'Noch offen von '+tagName(t):tagName(t)}),el('ul',{},...x.map(zeile))]):[el('p',{className:'empty',textContent:'Für diese Baustelle ist nichts eingetragen.'})]));
    }
    function auf(s){site=s;name.textContent=s;txt.value='';dat.value=arbeitstag();sag('');drin();d.showModal();d.scrollTop=0}
    function render(){
      const m=new Map(o.sites().map(n=>[key(n),{n,l:[]}]));
      for(const r of o.get().filter(zeigt)){const k=key(r.site);if(!m.has(k))m.set(k,{n:r.site,l:[]});m.get(k).l.push(r)}
      const x=[...m.values()].map(v=>({...v,off:v.l.filter(r=>!r.done)})).sort((a,b)=>!!b.off.length-!!a.off.length||!!b.l.length-!!a.l.length||a.n.localeCompare(b.n,'de'));
      ul.replaceChildren(...x.map(v=>el('li',{},el('button',{type:'button',onclick:()=>auf(v.n)},el('span',{className:'t',textContent:v.n+' ›'}),el('span',{className:'k',textContent:v.off.length?v.off.length+' offen':v.l.length?'✓':''}),
        ...(v.off.length?nachTag(v.off).map(([t,y])=>el('span',{className:'r',textContent:(t<tag(0)?'Noch offen von '+tagName(t):tagName(t))+': '+y.map(r=>r.text).join(', ')})):[el('span',{className:'r',textContent:v.l.length?'Alles eingepackt':'Nichts eingetragen'})])))));
      if(!x.length)ul.append(el('li',{className:'empty',textContent:'Noch keine Baustellen. Oben den Namen eintippen.'}));
      if(d.open)drin();
    }
    form.onsubmit=async ev=>{
      ev.preventDefault();const l=txt.value.split('\n').map(norm).filter(Boolean);
      if(!l.length)return sag('Bitte eintragen, was gebraucht wird.',true);
      if(!dat.value||dat.value<tag(0))return sag('Bitte heute oder einen späteren Tag wählen.',true);
      ok.disabled=true;const t=Date.now();
      if(await tu(()=>o.add(l.map((x,i)=>({id:'m'+t.toString(36)+i.toString(36)+Math.random().toString(36).slice(2,8),employee:o.name(),date:dat.value,site,text:x.slice(0,200),done:false,done_by:'',deleted:false,ts:t+i}))))){txt.value='';sag('Eingetragen für '+tagName(dat.value).replace('Heute','heute').replace('Morgen','morgen')+'.')}
      ok.disabled=false;
    };
    zu.onclick=()=>d.close();
    wahl(such,o.sites,v=>{such.value='';auf(v)});
    return render;
  }
  return {el,norm,key,match,wahl,neues,seiten,toast,frisch,bedarf,tag};
})();
