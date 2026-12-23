// Pannello: elenco, modifica e anteprima 3D. Si apre da "Gestisci le birre" o con #gestione.
TG.pronti.then(()=>{
const T=window.THREE,$=i=>document.getElementById(i),G=$('g'),F=$('gf'),S=TG.S,VUOTA={nome:'',birrificio:'',prezzo:0,formato:'l44',etichetta:'colori',fondo:'#1f6f73',testo:'#f7d9b8',colore:'dorata',frase:'',dischi:[]};
const scelta=(id,nome,o)=>$(id).append(...Object.entries(o).map(([k,v])=>{const l=document.createElement('label'),i=document.createElement('input'),b=document.createElement('b');i.type=nome==='gd'?'checkbox':'radio';i.name=nome;i.value=k;i.id=nome+k;b.textContent=Array.isArray(v)?v[0]:v;l.append(i,b);return l}));
scelta('gfmt','gfm',Object.fromEntries(Object.entries(TG.FORMATI).map(([k,f])=>[k,f.n])));scelta('getq','get',TG.ETICHETTE);scelta('gcol','gco',TG.COLORI);scelta('gdis','gd',Object.fromEntries(TG.dischi.map(d=>[d.id,d.t])));
const val=n=>(F.querySelector(`input[name=${n}]:checked`)||{}).value,segna=(n,v)=>{const e=$(n+v);if(e)e.checked=true};
let mod=null,base='',crop=[0,0,1,1],ph=null,nuova=null,occupato=false,vista=null; // mod: id in modifica ('' = nuova), nuova: foto appena scelta
const dati=()=>({nome:$('gnome').value.trim(),birrificio:$('gbir').value.trim(),prezzo:parseFloat($('gprezzo').value.replace(/[€\s]/g,'').replace(',','.')),formato:val('gfm'),etichetta:val('get'),fondo:$('gfondo').value,testo:$('gtesto').value,colore:val('gco'),frase:$('gfrase').value.trim(),dischi:[...F.querySelectorAll('input[name=gd]:checked')].map(e=>e.value),ritaglio:crop.map(v=>+v.toFixed(4))});
const cambiata=()=>mod!==null&&(JSON.stringify(dati())!==base||!!nuova);
const box=()=>{const[a,b,c,d]=crop;Object.assign($('gbox').style,{left:a*100+'%',top:b*100+'%',width:(c-a)*100+'%',height:(d-b)*100+'%'})};
const mostraFoto=i=>{ph=i;$('gcrop').hidden=!i;if(i)$('gph').src=i.src;box()};
const parti=()=>{const e=val('get');$('gfoto').hidden=e!=='foto';$('gcols').hidden=e!=='colori';anteprima(TG.leggi('x',{...dati(),nome:$('gnome').value||'Nome'}),ph)};
const di=(t,err)=>{$('gmsg').textContent=t;$('gmsg').className=err?'err':''};
function riempi(d){$('gnome').value=d.nome;$('gbir').value=d.birrificio;$('gprezzo').value=d.prezzo?String(d.prezzo.toFixed(d.prezzo%1?2:0)).replace('.',','):'';$('gfrase').value=d.frase;$('gfondo').value=d.fondo;$('gtesto').value=d.testo;segna('gfm',d.formato);segna('get',d.etichetta);segna('gco',d.colore);F.querySelectorAll('input[name=gd]').forEach(e=>e.checked=d.dischi.includes(e.value));crop=[...(d.ritaglio||[0,0,1,1])]}
function apri(id){const b=id?S.tutte.find(x=>x.id===id):null;mod=id||'';nuova=null;$('gfile').value='';riempi(b||VUOTA);mostraFoto(null);base=JSON.stringify(dati());di('');$('gft').textContent=b?b.nome:'Nuova birra';$('gdel').hidden=!b;$('gelenco').hidden=true;F.hidden=false;$('gp').scrollTop=0;parti();$('gnome').focus({preventScroll:true});
 if(b&&b.foto)TG.foto(b.foto).then(i=>{if(mod!==b.id||nuova)return;if(i){mostraFoto(i);parti()}else di('La foto salvata non si apre: scegline un’altra.',true)})}
function elenco(){mod=null;nuova=null;F.hidden=true;$('gelenco').hidden=false;$('gp').scrollTop=0;righe(true)}
// secondo clic per confermare
const conferma=(b,testo,fn)=>{let t=0,o='';b.onclick=()=>{if(t){clearTimeout(t);t=0;b.textContent=o;fn()}else{o=b.textContent;b.textContent=testo;t=setTimeout(()=>{t=0;b.textContent=o},4000)}}};
const errore=e=>({permesso:'Questo account non può modificare le birre.',accesso:'L’accesso è scaduto: esci e rientra.',dati:'Uno dei campi non va bene: controlla nome e prezzo.',pesante:'La foto è troppo pesante.',credenziali:'Email o password non corrette.',troppi:'Troppi tentativi: aspetta qualche minuto.'}[e&&e.code]||'Non riesco a collegarmi. Riprova tra poco.');
let sig='';
function righe(forza){
 const n=S.tutte.filter(b=>b.disponibile).length;$('gstato').textContent=S.stato==='carico'?'Carico le birre…':S.stato==='errore'?'Non riesco a leggere le birre. Controlla la connessione e ricarica la pagina.':!S.tutte.length?'Non c’è ancora nessuna birra. Aggiungi la prima.':`${n} in vendita, ${S.tutte.length-n} ${S.tutte.length-n===1?'esaurita':'esaurite'}. Le modifiche si vedono subito nella visita 3D.`;
 $('gnew').disabled=!S.puo;const s=JSON.stringify(S.tutte)+!!S.puo;if(s===sig&&!forza)return;sig=s;const fk=document.activeElement&&document.activeElement.dataset.k;
 $('gll').replaceChildren(...S.tutte.map(b=>{const li=document.createElement('li'),v=document.createElement('button'),n=document.createElement('b'),p=document.createElement('span'),sw=document.createElement('button'),m=document.createElement('button');
  v.type=sw.type=m.type='button';v.className='nm lk';v.dataset.k='v'+b.id;n.textContent=b.nome;v.append(n,document.createElement('br'),`${b.birrificio}${b.birrificio?' · ':''}${TG.FORMATI[b.formato].n}`);v.onclick=()=>guarda(b);p.textContent=TG.euro(b.prezzo);p.className='pr';
  sw.dataset.k='s'+b.id;sw.setAttribute('role','switch');sw.setAttribute('aria-checked',b.disponibile);sw.setAttribute('aria-label',b.nome+' in vendita');sw.textContent=b.disponibile?'In vendita':'Esaurita';sw.disabled=!S.puo;sw.onclick=async()=>{if(occupato)return;occupato=true;try{await TG.A.cambia(b.id,{disponibile:!b.disponibile});await TG.ricarica()}catch(e){$('gstato').textContent=errore(e)}occupato=false};
  m.dataset.k='m'+b.id;m.textContent='Modifica';m.setAttribute('aria-label','Modifica '+b.nome);m.disabled=!S.puo;m.onclick=()=>apri(b.id);li.append(v,p,sw,m);return li}));
 if(fk){const e=[...$('gll').querySelectorAll('button')].find(q=>q.dataset.k===fk);e&&e.focus()}
 const b=S.tutte.find(q=>vista&&q.id===vista.id)||S.tutte[0];if(b&&mod===null&&G.open)guarda(b)}
const guarda=b=>{vista=b;anteprima(b,null);if(b.etichetta==='foto')TG.foto(b.foto).then(i=>{if(i&&vista===b&&mod===null)anteprima(b,i)})};
async function salva(){
 if(occupato)return;const d=dati(),vecchia=mod?S.tutte.find(b=>b.id===mod):null;
 if(!d.nome){di('Scrivi il nome della birra.',true);return $('gnome').focus()}if(!(d.prezzo>0&&d.prezzo<1000)){di('Scrivi il prezzo, per esempio 6,50.',true);return $('gprezzo').focus()}
 if(d.etichetta==='foto'&&!ph)return di('Scegli una foto, oppure passa a “Solo colori”.',true);if(!S.puo)return di('Fai di nuovo l’accesso, poi salva.',true);
 occupato=true;let caricata=null;$('gsave').disabled=true;di('Salvo…');
 try{
  let foto=vecchia?vecchia.foto:null;
  if(d.etichetta==='foto'&&nuova){const k=Math.min(1,1400/Math.max(ph.naturalWidth,ph.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(ph.naturalWidth*k);c.height=Math.round(ph.naturalHeight*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(ph,0,0,c.width,c.height);
   const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));foto=caricata=await TG.A.caricaFoto(bl)}
  if(d.etichetta!=='foto')foto=null;
  const riga={...d,foto,disponibile:vecchia?vecchia.disponibile:true,ordine:vecchia?vecchia.ordine:S.tutte.reduce((m,b)=>Math.max(m,b.ordine),0)+1};
  const id=mod?await TG.A.cambia(mod,riga):await TG.A.aggiungi(riga);caricata=null;
  if(vecchia&&vecchia.foto&&vecchia.foto!==foto)TG.A.eliminaFoto(vecchia.foto).catch(()=>{});
  await TG.ricarica();vista={id};elenco();$('gstato').textContent=`${d.nome} salvata: è già nella visita 3D.`;
 }catch(e){di(errore(e),true);if(caricata)TG.A.eliminaFoto(caricata).catch(()=>{})}
 occupato=false;$('gsave').disabled=false}
F.onsubmit=e=>{e.preventDefault();salva()};F.addEventListener('input',()=>{di('');parti()});
$('gnew').onclick=()=>apri('');
{const b=$('gback');let t=0;b.onclick=()=>{if(!cambiata()||t){clearTimeout(t);t=0;b.textContent='Torna all’elenco';elenco()}else{b.textContent='Esci senza salvare';t=setTimeout(()=>{t=0;b.textContent='Torna all’elenco'},4000)}}}
conferma($('gdel'),'Elimina per sempre',async()=>{const b=S.tutte.find(x=>x.id===mod);if(!b||occupato)return;occupato=true;di('Elimino…');try{await TG.A.elimina(b.id);if(b.foto)TG.A.eliminaFoto(b.foto).catch(()=>{});await TG.ricarica();elenco();$('gstato').textContent=b.nome+' eliminata.'}catch(e){di(errore(e),true)}occupato=false});
$('gfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const i=await TG.immagine(URL.createObjectURL(f));if(!i)return di('Questo file non si apre come immagine. Prova con un JPG o un PNG.',true);nuova=f;crop=[0,0,1,1];mostraFoto(i);parti()};
{let s=null;const c=$('gcrop'),pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(v=>Math.min(1,Math.max(0,v)))};
c.onpointerdown=e=>{s=pos(e);c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!s)return;const q=pos(e);if(Math.abs(q[0]-s[0])>.03&&Math.abs(q[1]-s[1])>.03){crop=[Math.min(s[0],q[0]),Math.min(s[1],q[1]),Math.max(s[0],q[0]),Math.max(s[1],q[1])];box();parti()}};c.onpointerup=c.onpointercancel=()=>s=null}

// ---------- anteprima 3D, creata alla prima apertura
let scena=null,ult=null;const anteprima=(b,i)=>{ult=[b,i];if(scena)scena(b,i)};
function crea(){
 const cv=$('gc');let gl=null;try{gl=T&&new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){}if(!gl){$('gh').textContent='Questo browser non mostra il 3D, ma puoi salvare lo stesso.';scena=()=>{};return}
 T.ColorManagement.legacyMode=false;gl.outputEncoding=T.sRGBEncoding;gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
 const Q=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60);Q.background=new T.Color('#78837c');Q.fog=new T.Fog('#78837c',16,30);const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...o}),add=(g,m,x,y,z,p=Q,k=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=k;o.receiveShadow=true;p.add(o);return o};
 {const e=new T.Scene();e.background=new T.Color('#5d625e');const pl=(x,y,z,w,h,k)=>{const m=new T.MeshBasicMaterial({color:'#fff7ea',side:2});m.color.multiplyScalar(k);const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.lookAt(0,0,0);e.add(q)};pl(-6,4,4,2.5,8,4);pl(7,3,2,1.6,8,4);pl(0,9,0,8,3,3);Q.environment=new T.PMREMGenerator(gl).fromScene(e,.03).texture}
 const key=new T.DirectionalLight('#fff6e8',1.3);key.position.set(-5,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;Object.assign(key.shadow.camera,{left:-6,right:6,top:7,bottom:-4});Q.add(key);
 add(new T.CircleGeometry(40,48),M('#78837c',{roughness:1,envMapIntensity:.8}),0,0,0).rotation.x=-Math.PI/2;
 const prod=new T.Group();prod.position.x=-1.05;prod.scale.setScalar(1/.0455);Q.add(prod);const et=document.createElement('canvas');let m=null,fm='';
 const beer=M('#e9ac33',{emissive:'#e9ac33',emissiveIntensity:.35,roughness:.15});
 scena=(b,i)=>{TG.disegna(et,b,i);if(b.formato!==fm){m&&m.butta();m=TG.modello(T,b,et);prod.add(m.g);fm=b.formato}m.ridisegna();const c=TG.COLORI[b.colore][1];beer.color.set(c);beer.emissive.set(c)};
 const H=3.3,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rad=y=>.72+.26*Math.pow(cl(y/H),.8)+(y>H*.68&&y<H*.86?.07*Math.sin((y/H-.68)/.18*Math.PI):0),prof=(o,a,b)=>{const p=[new T.Vector2(.001,a)];for(let i=0;i<=40;i++){const y=a+(b-a)*i/40;p.push(new T.Vector2(rad(y)-o,y))}if(o)p.push(new T.Vector2(.001,b));return p};
 const B=new T.Group();B.position.set(1.15,.04,-.2);Q.add(B);add(new T.LatheGeometry(prof(.05,.12,H*.8),64),beer,0,0,0,B);const sch=M('#fff1d6',{roughness:.95,emissive:'#6b5a3c',emissiveIntensity:.3});add(new T.LatheGeometry(prof(.05,H*.8,H*.93),64),sch,0,0,0,B);let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 {const im=new T.InstancedMesh(new T.SphereGeometry(1,12,10),sch,120),x=new T.Matrix4(),R=rad(H*.93)-.05;for(let i=0;i<120;i++){const a=rn()*6.283,d=Math.sqrt(rn())*.88*R,s=.05+rn()*.12;x.makeScale(s,s,s).setPosition(Math.cos(a)*d,H*.93-s*.35+(1-d*d)*.1,Math.sin(a)*d);im.setMatrixAt(i,x)}B.add(im)}
 add(new T.LatheGeometry(prof(0,0,H),64),M('#fff',{transparent:true,opacity:.18,roughness:.04,envMapIntensity:2,side:2,depthWrite:false}),0,0,0,B,false).renderOrder=3;add(new T.TorusGeometry(rad(H),.025,10,64),M('#fff',{transparent:true,opacity:.6}),0,H,0,B,false).rotation.x=Math.PI/2;
 add(new T.CylinderGeometry(1.9,1.9,.04,96),M('#382f31',{roughness:.45}),1.15,.02,-.2);add(new T.CylinderGeometry(.62,.62,.042,64),M('#cd1b0b'),1.15,.021,-.2);
 const still=matchMedia('(prefers-reduced-motion: reduce)');let yaw=.12,vy=0,dn=null,w0=0,h0=0;cv.onpointerdown=e=>{dn=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(dn===null)return;vy=(e.clientX-dn)*.01;yaw+=vy;dn=e.clientX};cv.onpointerup=cv.onpointercancel=()=>dn=null;
 (function f(){requestAnimationFrame(f);if(!G.open)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;if(w!==w0||h!==h0){w0=w;h0=h;const a=w/h;gl.setSize(w,h,false);cam.aspect=a;cam.position.set(0,3.6,Math.max(12.5,9.6/Math.min(a,1.2)*1.25));cam.lookAt(0,2.05,0);cam.updateProjectionMatrix()}if(dn===null&&!still.matches){yaw+=vy;vy*=.93}prod.rotation.y=-Math.PI/2+yaw;gl.render(Q,cam)})();
 document.fonts.load('900 40px Unbounded').then(()=>ult&&scena(...ult)).catch(()=>{});TG.omino.then(()=>ult&&scena(...ult))}

const mostra=()=>{if(G.open)return;G.showModal();if(!scena)crea();if(mod===null)righe(true);else parti();if(ult)scena(...ult)};
document.querySelectorAll('.gopen').forEach(b=>b.onclick=()=>{$('dlg').open&&$('dlg').close();mostra()});
document.querySelectorAll('.gx').forEach(b=>b.onclick=()=>G.close());G.onclose=()=>{if(location.hash==='#gestione')try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}};
const rotta=()=>{if(location.hash==='#gestione')mostra()};addEventListener('hashchange',rotta);
TG.su(s=>{document.querySelectorAll('.gopen').forEach(b=>b.hidden=s.puo!==true&&!b.classList.contains('sempre'));if(mod===null)righe()});rotta();
// ---------- accesso
const accesso=()=>{const p=S.puo===true;$('gacc').hidden=p;if(!p){F.hidden=true;$('gelenco').hidden=true}else if(mod===null){$('gelenco').hidden=false;righe()}else F.hidden=false;
 $('ga1').hidden=!TG.A||S.puo===false;$('gaesci').hidden=S.puo!==false;$('gatesto').textContent=!TG.A?'Il sito non è ancora collegato all’archivio: compila config.js seguendo le istruzioni nel README.':S.puo===false?'Hai fatto l’accesso, ma questo account non è tra i gestori. Aggiungilo con il file 2-gestori.sql.':'Entra con la tua email e la password.'};
$('gacc').onsubmit=async e=>{e.preventDefault();if(occupato)return;const m=$('gemail').value.trim(),p=$('gpass').value;if(!m||!p){$('gamsg').textContent='Scrivi email e password.';return}occupato=true;$('gaok').disabled=true;$('gamsg').textContent='Entro…';try{await TG.A.entra(m,p);$('gpass').value='';$('gamsg').textContent=''}catch(x){$('gamsg').textContent=errore(x)}occupato=false;$('gaok').disabled=false};
for(const i of['gesci','gaesci'])$(i).onclick=()=>{mod=null;nuova=null;TG.A.esci()};
TG.su(accesso);
TG.avvia();
});
