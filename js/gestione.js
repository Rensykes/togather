// Area gestione: link privato, accesso, elenchi e moduli di birre, dischi ed eventi.
(async()=>{
const $=i=>document.getElementById(i),A=TG.A;
const el=(t,p={},...figli)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(p))k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...figli);return e};

// ---------- il link privato: in config.js c'è solo l'impronta della chiave, non la chiave
const impronta=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
{const attesa=String((window.CONFIG||{}).gestione||'');addEventListener('hashchange',()=>location.reload());
 if(!window.crypto||!crypto.subtle){$('chiusot').textContent='Apri questa pagina con un indirizzo che inizia per https.';$('chiuso').hidden=false;return}
 if(attesa&&await impronta(location.hash.slice(1))!==attesa){$('chiuso').hidden=false;return}}
document.title='Gestione To Gather';

// ---------- mattoni dei moduli
const camp=(id,nome,o={},nota='')=>el('label',{},el('span',{},nome,...(nota?[' ',el('small',{},nota)]:[])),el(o.tag||'input',{id:'f-'+id,type:'text',autocomplete:'off',...o}));
const scelte=(id,nome,o,tipo='radio',nota='')=>el('fieldset',{},el('legend',{},nome,...(nota?[' ',el('small',{},nota)]:[])),el('div',{className:'o'},...Object.entries(o).map(([v,t])=>el('label',{},el('input',{type:tipo,name:'f-'+id,value:v}),el('b',{},Array.isArray(t)?t[0]:t)))));
const due=(...c)=>el('div',{className:'due'},...c),largo=(...c)=>el('div',{className:'due a'},...c);
const val=id=>$('f-'+id).value.trim(),radio=id=>(document.querySelector(`[name="f-${id}"]:checked`)||{}).value,spunte=id=>[...document.querySelectorAll(`[name="f-${id}"]:checked`)].map(e=>e.value);
const prezzo=id=>{const s=val(id).replace(/[€\s]/g,'').replace(',','.');return s===''?null:/^\d+(\.\d+)?$/.test(s)?+s:NaN},scritto=n=>n?String(n.toFixed(n%1?2:0)).replace('.',','):'';
const metti=(id,v)=>{$('f-'+id).value=v},segna=(id,...v)=>document.querySelectorAll(`[name="f-${id}"]`).forEach(e=>e.checked=v.includes(e.value));
// grafica: disegnata coi colori oppure presa da una foto da ritagliare
const grafica=(nome,o,nota,extra=[])=>[scelte('grafica',nome,o),el('div',{id:'gcolori',className:'due'},camp('fondo','Fondo',{type:'color'}),camp('testo','Scritte',{type:'color'}),...extra),
 el('div',{id:'gfoto'},el('p',{},nota),el('span',{className:'file'},'Scegli una foto',el('input',{type:'file',id:'gfile',accept:'image/*','aria-label':'Scegli una foto'})),el('div',{id:'gcrop',hidden:true},el('img',{id:'gph',alt:'Foto da ritagliare',draggable:false}),el('div',{id:'gbox'})))];
const prezzoOk=(p,vuotoOk)=>p===null?vuotoOk:p>0&&p<10000;

const TIPI={
birre:{scheda:'Birre',titolo:'Le vostre birre',nuovo:'Nuova birra',sezione:'etichette',r:TG.birre,ritaglioSalvato:true,
 vuoto:()=>({nome:'',birrificio:'',prezzo:0,formato:'l44',etichetta:'colori',fondo:'#1f6f73',testo:'#f7d9b8',colore:'dorata',frase:'',dischi:[],ritaglio:[0,0,1,1]}),
 campi:b=>[camp('nome','Nome',{maxLength:28}),largo(camp('birrificio','Birrificio',{maxLength:28}),camp('prezzo','Prezzo',{inputMode:'decimal',placeholder:'6,50'})),
  scelte('formato','Formato',Object.fromEntries(Object.entries(TG.FORMATI).map(([k,f])=>[k,f.n]))),...grafica('Etichetta',TG.ETICHETTE,'Fotografala di fronte, da vicino e senza riflessi. Poi trascina un riquadro sull’etichetta, da bordo a bordo.'),
  scelte('colore','Colore della birra',TG.COLORI),camp('frase','Una frase per presentarla',{maxLength:90}),
  scelte('dischi','Sta bene con questi dischi',Object.fromEntries(TG.dischi.S.tutte.filter(d=>d.vasca&&d.disponibile||b.dischi.includes(d.id)).map(d=>[d.id,d.titolo])),'checkbox','tra quelli in vasca')],
 riempi:b=>{metti('nome',b.nome);metti('birrificio',b.birrificio);metti('prezzo',scritto(b.prezzo));metti('frase',b.frase);segna('formato',b.formato);segna('grafica',b.etichetta);segna('colore',b.colore);segna('dischi',...b.dischi)},
 dati:()=>({nome:val('nome'),birrificio:val('birrificio'),prezzo:prezzo('prezzo'),formato:radio('formato'),etichetta:radio('grafica'),colore:radio('colore'),frase:val('frase'),dischi:spunte('dischi')}),
 controlla:d=>!d.nome?['nome','Scrivi il nome della birra.']:!prezzoOk(d.prezzo)||d.prezzo>=1000?['prezzo','Scrivi il prezzo, per esempio 6,50.']:null,
 completa:(d,v)=>({...d,ordine:v?v.ordine:TG.birre.S.tutte.reduce((m,b)=>Math.max(m,b.ordine),0)+1}),
 nome:b=>b.nome,sotto:b=>[b.birrificio,TG.FORMATI[b.formato].n],destra:b=>TG.euro(b.prezzo),foto:b=>b.etichetta==='foto'?b.foto:null,
 interruttori:[['disponibile','In vendita','Esaurita']],
 conta:l=>{const n=l.filter(b=>b.disponibile).length,e=l.length-n;return`${n} in vendita, ${e} ${e===1?'esaurita':'esaurite'}. Le modifiche si vedono subito nella visita 3D.`},vuota:'Non c’è ancora nessuna birra. Aggiungi la prima.',salvata:'salvata: è già nella visita 3D.',eliminata:'eliminata.'},
dischi:{scheda:'Dischi',titolo:'I vostri dischi',nuovo:'Nuovo disco',sezione:'copertine',r:TG.dischi,
 vuoto:()=>{const i=Math.floor(Math.random()*TG.TINTE.length);return{artista:'',titolo:'',anno:null,genere:'',prezzo:null,vasca:inVasca()<TG.VASCA,fondo:TG.TINTE[i][0],testo:TG.TINTE[i][1],motivo:Math.floor(Math.random()*TG.MOTIVI),foto:null}},
 campi:()=>[camp('artista','Artista',{maxLength:80}),camp('titolo','Titolo',{maxLength:120}),due(camp('anno','Anno',{inputMode:'numeric',maxLength:4,placeholder:'1977'}),camp('prezzo','Prezzo',{inputMode:'decimal',placeholder:'Al banco'},'facoltativo')),
  camp('genere','Genere',{maxLength:40,list:'generi'}),el('datalist',{id:'generi'},...[...new Set(TG.dischi.S.tutte.map(d=>d.genere).filter(Boolean))].sort().map(g=>el('option',{value:g}))),
  ...grafica('Copertina',{colori:'Disegnata',foto:'Da una foto'},'Fotografala dritta e senza riflessi. Poi trascina un riquadro sulla copertina: diventa quadrata da sola.',[el('button',{type:'button',className:'vuoto',id:'motivo'},'Cambia disegno')]),
  scelte('dove','Dove si vede',{vasca:'Nella vasca 3D e nell’elenco',elenco:'Solo nell’elenco'})],
 riempi:d=>{metti('artista',d.artista);metti('titolo',d.titolo);metti('anno',d.anno||'');metti('prezzo',scritto(d.prezzo));metti('genere',d.genere);segna('grafica',d.foto?'foto':'colori');segna('dove',d.vasca?'vasca':'elenco');motivo=d.motivo;$('motivo').onclick=()=>{motivo=((motivo??-1)+1)%TG.MOTIVI;aggiorna()}},
 dati:()=>({artista:val('artista'),titolo:val('titolo'),anno:val('anno')===''?null:/^\d{4}$/.test(val('anno'))?+val('anno'):NaN,genere:val('genere'),prezzo:prezzo('prezzo'),vasca:radio('dove')==='vasca',motivo}),
 controlla:(d,v)=>!d.artista?['artista','Scrivi il nome dell’artista.']:!d.titolo?['titolo','Scrivi il titolo del disco.']:d.anno!==null&&!(d.anno>1899&&d.anno<2101)?['anno','Scrivi l’anno con quattro cifre, oppure lascialo vuoto.']:!prezzoOk(d.prezzo,true)?['prezzo','Scrivi il prezzo, per esempio 24,50, oppure lascialo vuoto.']:d.vasca&&!(v&&v.vasca&&v.disponibile)&&inVasca()>=TG.VASCA&&(!v||v.disponibile)?[null,vascaPiena]:null,
 completa:d=>d,nome:d=>d.titolo,sotto:d=>[d.artista,d.anno,d.genere],destra:d=>d.prezzo===null?'Al banco':TG.euro(d.prezzo),foto:d=>d.foto,
 interruttori:[['vasca','In vasca','Fuori vasca'],['disponibile','In vendita','Venduto']],
 conta:l=>{const n=l.filter(d=>d.disponibile).length;return`${n} in vendita, ${inVasca()} in vasca su un massimo di ${TG.VASCA}. I più recenti stanno davanti.`},vuota:'Non c’è ancora nessun disco. Aggiungi il primo.',salvata:'salvato: è già sul sito.',eliminata:'eliminato.'},
eventi:{scheda:'Eventi',titolo:'I vostri eventi',nuovo:'Nuovo evento',sezione:'locandine',r:TG.eventi,
 vuoto:()=>({titolo:'',data:'',ora:'',descrizione:'',fondo:'#cd1b0b',testo:'#f4f1ea',foto:null}),
 campi:()=>[camp('titolo','Titolo',{maxLength:60}),due(camp('data','Data',{type:'date'}),camp('ora','Ora',{type:'time'},'facoltativa')),camp('descrizione','Due righe per presentarlo',{tag:'textarea',maxLength:240,type:undefined},'ingresso, ospiti, prenotazioni'),
  ...grafica('Locandina',{foto:'Da un’immagine',colori:'Disegnata'},'Va bene il file della locandina, o una foto. Se serve, trascina un riquadro per tenerne solo una parte.'),
  scelte('stato','Quando salvi',{si:'Mostrala sul sito',no:'Tienila come bozza'})],
 riempi:e=>{metti('titolo',e.titolo);metti('data',e.data);metti('ora',e.ora);metti('descrizione',e.descrizione);segna('grafica',e.foto||!e.id?'foto':'colori');segna('stato',e.pubblicato===false?'no':'si')},
 dati:()=>({titolo:val('titolo'),data:val('data'),ora:val('ora')||null,descrizione:val('descrizione'),pubblicato:radio('stato')==='si'}),
 controlla:d=>!d.titolo?['titolo','Scrivi il titolo dell’evento.']:!/^\d{4}-\d\d-\d\d$/.test(d.data)?['data','Scegli la data dell’evento.']:null,
 completa:d=>d,nome:e=>e.titolo,sotto:e=>[TG.quando(e),TG.passato(e)?'passato':''],destra:()=>'',foto:e=>e.foto,
 interruttori:[['pubblicato','Sul sito','Bozza']],
 conta:l=>{const n=l.filter(e=>e.pubblicato&&!TG.passato(e)).length;return`${n===1?'1 data':n+' date'} in programma sul sito. Il giorno dopo, un evento sparisce da solo dalle prossime date.`},vuota:'Non c’è ancora nessun evento. Aggiungi il primo.',salvata:'salvato.',eliminata:'eliminato.'}};
const inVasca=()=>TG.dischi.S.tutte.filter(d=>d.vasca&&d.disponibile).length,vascaPiena=`La vasca è piena: ne contiene ${TG.VASCA}. Togli prima un disco.`;

let tipo='birre',puo=null,mod=null,base='',crop=[0,0,1,1],ph=null,nuova=false,motivo=0,occupato=false,vista=null,quanti=50; // mod: id in modifica, '' se è nuovo, null se si guarda l'elenco
const K=()=>TIPI[tipo],pieno=()=>crop.join()==='0,0,1,1';
let mostra3D;const anteprima=(t,d,i)=>{if(mostra3D===undefined){mostra3D=TG.anteprima($('gc'));if(!mostra3D)$('gh').textContent='Questo browser non mostra il 3D, ma puoi salvare lo stesso.'}if(mostra3D)mostra3D(t,d,i)};

// ---------- foto e ritaglio
// ritaglia e ridimensiona; con quadra riempie un quadrato tenendo il centro
const taglia=(i,c,max,quadra)=>{let w=i.naturalWidth*(c[2]-c[0]),h=i.naturalHeight*(c[3]-c[1]),x=i.naturalWidth*c[0],y=i.naturalHeight*c[1];if(quadra){const l=Math.min(w,h);x+=(w-l)/2;y+=(h-l)/2;w=h=l}const k=Math.min(1,max/Math.max(w,h)),q=document.createElement('canvas');q.width=Math.max(1,Math.round(w*k));q.height=Math.max(1,Math.round(h*k));const p=q.getContext('2d');p.fillStyle='#fff';p.fillRect(0,0,q.width,q.height);p.drawImage(i,x,y,w,h,0,0,q.width,q.height);return q};
const immagineFinale=()=>K().ritaglioSalvato?taglia(ph,[0,0,1,1],1400):tipo==='dischi'?taglia(ph,crop,512,true):taglia(ph,crop,1400);
const riquadro=()=>{const[a,b,c,d]=crop;Object.assign($('gbox').style,{left:a*100+'%',top:b*100+'%',width:(c-a)*100+'%',height:(d-b)*100+'%'})};
const mettiFoto=i=>{ph=i;$('gcrop').hidden=!i;if(i)$('gph').src=i.src;riquadro()};
function preparaFoto(){
 $('gfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const i=await TG.immagine(URL.createObjectURL(f));if(!i)return di('Questo file non si apre come immagine. Prova con un JPG o un PNG.',true);nuova=true;crop=[0,0,1,1];mettiFoto(i);di('');aggiorna()};
 let s=null;const c=$('gcrop'),pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(v=>Math.min(1,Math.max(0,v)))};
 c.onpointerdown=e=>{s=pos(e);c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!s)return;const q=pos(e);if(Math.abs(q[0]-s[0])>.03&&Math.abs(q[1]-s[1])>.03){crop=[Math.min(s[0],q[0]),Math.min(s[1],q[1]),Math.max(s[0],q[0]),Math.max(s[1],q[1])];riquadro();aggiorna()}};c.onpointerup=c.onpointercancel=()=>s=null}

// ---------- modulo
const di=(t,err)=>{$('msg').textContent=t;$('msg').className=err?'err':''};
const dati=()=>({...K().dati(),fondo:val('fondo'),testo:val('testo'),...(K().ritaglioSalvato?{ritaglio:crop.map(v=>+v.toFixed(4))}:{})});
const cambiato=()=>mod!==null&&(JSON.stringify([dati(),radio('grafica'),crop])!==base||nuova);
function aggiorna(){const g=radio('grafica');$('gfoto').hidden=g!=='foto';$('gcolori').hidden=g!=='colori';const d=dati(),i=g==='foto'&&ph?(K().ritaglioSalvato?ph:immagineFinale()):null;
 anteprima(tipo,K().r.leggi({...d,id:mod||'nuovo',nome:d.nome||'Nome',titolo:d.titolo||'Titolo',artista:d.artista||'Artista',foto:null}),i)}
function apri(id){const r=id?K().r.trova(id):null,d=r||K().vuoto();mod=id||'';nuova=false;crop=[...(d.ritaglio||[0,0,1,1])];
 $('campi').replaceChildren(...K().campi(d));metti('fondo',d.fondo);metti('testo',d.testo);K().riempi(d);preparaFoto();mettiFoto(null);base=JSON.stringify([dati(),radio('grafica'),crop]);di('');
 $('mtitolo').textContent=r?K().nome(r):K().nuovo;$('elimina').hidden=!r;$('elenco').hidden=true;$('modulo').hidden=false;inCima();aggiorna();$('campi').querySelector('input').focus({preventScroll:true});
 const f=r&&K().foto(r);if(f)TG.foto(K().sezione,f).then(i=>{if(mod!==id||nuova)return;if(i){mettiFoto(i);aggiorna()}else di('La foto salvata non si apre: scegline un’altra.',true)})}
const inCima=()=>{$('pannello').scrollTop=0;scrollTo(0,0)};
function chiudi(){mod=null;nuova=false;$('modulo').hidden=true;$('elenco').hidden=false;inCima();righe()}
const errore=e=>({permesso:'Questo account non può fare modifiche.',accesso:'L’accesso è scaduto: esci e rientra.',dati:'Uno dei campi non va bene: ricontrollali.',pesante:'La foto è troppo pesante.',credenziali:'Email o password non corrette.',troppi:'Troppi tentativi: aspetta qualche minuto.'}[e&&e.code]||'Non riesco a collegarmi. Riprova tra poco.');
// secondo clic per confermare
const conferma=(b,testo,serve,fn)=>{let t=0,o='';b.onclick=()=>{if(t||!serve()){if(t){clearTimeout(t);b.textContent=o}t=0;fn()}else{o=b.textContent;b.textContent=testo;t=setTimeout(()=>{t=0;b.textContent=o},4000)}}};
$('modulo').onsubmit=async e=>{e.preventDefault();if(occupato)return;const k=K(),d=dati(),g=radio('grafica'),v=mod?k.r.trova(mod):null,no=k.controlla(d,v);
 if(no){di(no[1],true);if(no[0])$('f-'+no[0]).focus();return}if(g==='foto'&&!ph)return di('Scegli una foto, oppure passa a un’altra grafica.',true);if(puo!==true)return di('Fai di nuovo l’accesso, poi salva.',true);
 occupato=true;let caricata=null;$('salva').disabled=true;di('Salvo…');
 try{let foto=g==='foto'&&v?k.foto(v):null;const prima=v?v.foto:null;
  if(g==='foto'&&(nuova||!foto||!k.ritaglioSalvato&&!pieno())){const b=await new Promise(r=>immagineFinale().toBlob(r,'image/jpeg',tipo==='dischi'?.82:.86));foto=caricata=await A.caricaFoto(k.sezione,b)}
  const riga=k.completa({...d,foto},v),id=mod?await A.cambia(k.r.tabella,mod,riga):await A.aggiungi(k.r.tabella,riga);caricata=null;
  if(prima&&prima!==foto)A.eliminaFoto(k.sezione,prima).catch(()=>{});
  await k.r.ricarica();vista=id;chiudi();$('stato').textContent=`${k.nome({...d})} ${k.salvata}`;
 }catch(x){di(errore(x),true);if(caricata)A.eliminaFoto(k.sezione,caricata).catch(()=>{})}
 occupato=false;$('salva').disabled=false};
$('campi').addEventListener('input',e=>{if(e.target.id==='gfile')return;di('');aggiorna()});
conferma($('indietro'),'Esci senza salvare',cambiato,chiudi);
conferma($('elimina'),'Elimina per sempre',()=>true,async()=>{const k=K(),r=k.r.trova(mod);if(!r||occupato)return;occupato=true;di('Elimino…');try{await A.elimina(k.r.tabella,r.id);if(r.foto)A.eliminaFoto(k.sezione,r.foto).catch(()=>{});await k.r.ricarica();chiudi();$('stato').textContent=`${k.nome(r)} ${k.eliminata}`}catch(e){di(errore(e),true)}occupato=false});
addEventListener('beforeunload',e=>{if(cambiato())e.preventDefault()});

// ---------- elenco
const liscio=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`']/g,'').toLowerCase();
const guarda=r=>{vista=r.id;const t=tipo,f=K().foto(r);anteprima(t,r,null);if(f)TG.foto(K().sezione,f).then(i=>{if(i&&vista===r.id&&tipo===t&&mod===null)anteprima(t,r,i)})};
function righe(){const k=K(),S=k.r.S;if(mod!==null||puo!==true)return;
 $('titolo').textContent=k.titolo;$('nuovo').textContent=k.nuovo;$('ricerca').hidden=tipo!=='dischi';document.querySelectorAll('#schede button').forEach(b=>b.dataset.t===tipo?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 $('stato').textContent=S.stato==='carico'?'Carico…':S.stato==='errore'?'Non riesco a leggere l’archivio. Controlla la connessione e ricarica la pagina.':S.tutte.length?k.conta(S.tutte):k.vuota;
 let l=S.tutte;if(tipo==='eventi')l=[...l.filter(e=>!TG.passato(e)),...l.filter(TG.passato).reverse()];
 if(tipo==='dischi'){const p=liscio($('cerca').value).split(/\s+/).filter(Boolean),f=$('filtro').value;l=l.filter(d=>(f==='vasca'?d.vasca&&d.disponibile:f==='venduti'?!d.disponibile:true)&&p.every(q=>liscio(`${d.artista} ${d.titolo} ${d.genere} ${d.anno||''}`).includes(q)));if((p.length||f)&&S.tutte.length)$('stato').textContent=l.length===1?'1 disco trovato.':`${l.length} dischi trovati.`}
 const fk=document.activeElement&&document.activeElement.dataset.k;
 $('lista').replaceChildren(...l.slice(0,quanti).map(r=>{const n=k.nome(r),v=el('button',{type:'button',className:'nm lk'},el('b',{},n),el('br'),k.sotto(r).filter(Boolean).join(' · '));v.dataset.k='v'+r.id;v.onclick=()=>guarda(r);
  const sw=k.interruttori.map(([c,si,no])=>{const b=el('button',{type:'button',role:'switch','aria-checked':String(r[c]),'aria-label':`${n}: ${si}`},r[c]?si:no);b.dataset.k=c+r.id;b.onclick=()=>inverti(k,r,c);return b});
  const m=el('button',{type:'button','aria-label':'Modifica '+n},'Modifica');m.dataset.k='m'+r.id;m.onclick=()=>apri(r.id);const d=k.destra(r);return el('li',{},v,...(d?[el('span',{className:'pr'},d)]:[]),el('span',{className:'azioni'},...sw,m))}));
 $('altri').hidden=l.length<=quanti;$('altri').textContent=`Mostra altri ${Math.min(50,l.length-quanti)}`;
 if(fk){const e=[...$('lista').querySelectorAll('button')].find(b=>b.dataset.k===fk);e&&e.focus()}
 const r=k.r.trova(vista)||l[0];if(r)guarda(r);else anteprima(tipo,k.r.leggi({...k.vuoto(),id:'nuovo',nome:'Nome',titolo:'Titolo',artista:'Artista'}),null)}
async function inverti(k,r,c){if(occupato)return;const entra=c==='vasca'?!r.vasca&&r.disponibile:c==='disponibile'&&k.r===TG.dischi&&!r.disponibile&&r.vasca;if(entra&&inVasca()>=TG.VASCA){$('stato').textContent=vascaPiena;return}
 occupato=true;vista=r.id;try{await A.cambia(k.r.tabella,r.id,{[c]:!r[c]});await k.r.ricarica()}catch(e){$('stato').textContent=errore(e)}occupato=false}
$('nuovo').onclick=()=>apri('');$('cerca').oninput=$('filtro').onchange=()=>{quanti=50;righe()};$('altri').onclick=()=>{quanti+=50;righe()};
$('schede').append(...Object.entries(TIPI).map(([t,k])=>{const b=el('button',{type:'button'},k.scheda);b.dataset.t=t;
 conferma(b,'Lascia senza salvare',cambiato,()=>{tipo=t;vista=null;quanti=50;chiudi()});return b}));

// ---------- accesso
const stato=()=>{const dentro=puo===true;$('g').hidden=!dentro;$('accesso').hidden=dentro;$('acampi').hidden=!A||puo===false;$('esci2').hidden=puo!==false;
 $('atesto').textContent=!A?'Il sito non è ancora collegato all’archivio: compila config.js seguendo le istruzioni nel README.':puo===false?'Hai fatto l’accesso, ma questo account non è tra i gestori. Va aggiunto con il file 2-gestori.sql.':'Entra con la tua email e la password.'};
$('accesso').onsubmit=async e=>{e.preventDefault();if(occupato)return;const m=$('email').value.trim(),p=$('pass').value;if(!m||!p){$('amsg').textContent='Scrivi email e password.';return}occupato=true;$('entra').disabled=true;$('amsg').textContent='Entro…';try{await A.entra(m,p);$('pass').value='';$('amsg').textContent=''}catch(x){$('amsg').textContent=errore(x)}occupato=false;$('entra').disabled=false};
conferma($('esci'),'Esci senza salvare',cambiato,()=>{mod=null;nuova=false;$('modulo').hidden=true;$('elenco').hidden=false;A.esci()});$('esci2').onclick=()=>A.esci();
stato();if(!A)return;
for(const k of Object.values(TIPI)){k.r.su(()=>{if(k===K())righe()});k.r.segui()}
A.accesso(async p=>{const prima=puo;puo=p;stato();if(p===true&&prima!==true){righe();await Promise.all(Object.values(TIPI).map(k=>k.r.ricarica()))}});
})();
