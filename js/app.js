// La visita 3D e l'elenco. Le birre cambiano anche a pagina aperta; dischi ed eventi si leggono all'arrivo.
// La pagina funziona subito, anche mentre l'archivio risponde: dischi ed eventi si aggiungono appena arrivano.
(()=>{
TG.birre.ricarica();TG.birre.segui();const dati=Promise.all([TG.dischi.ricarica(),TG.eventi.ricarica()]);
const T=window.THREE,$=i=>document.getElementById(i),cv=$('c'),hd=$('h'),secs=[...document.querySelectorAll('main>section[data-s]')];
const still=matchMedia('(prefers-reduced-motion: reduce)');
const ease=t=>t*t*(3-2*t),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ramp=(x,a,b)=>ease(clamp((x-a)/(b-a)));
const SAGE='#78837c',INK='#382f31',RED='#cd1b0b',PAPER='#f4f1ea';

// le birre arrivano dall'archivio (birre.js) e cambiano mentre il sito e aperto
let BIRRE=[],tutteB=[];
const put=(id,s)=>{$(id).textContent=s};
let cerca='',genere='',quanti=50,birra=null,tray=new Set(),flt='tutto',pour=1;
const WA=String((window.CONFIG||{}).whatsapp||'').replace(/\D/g,'');
if(WA)try{tray=new Set(JSON.parse(localStorage.getItem('tg-tray')||'[]').filter(i=>typeof i==='string'))}catch(e){}
let TUTTI=[],DISCHI=[],N=0,sel=0;
const leggiDischi=()=>{TUTTI=TG.dischi.S.tutte.filter(d=>d.disponibile||tray.has(d.id)).map(d=>({...d,k:'d',who:d.artista,t:d.titolo,y:d.anno||'',g:d.genere,p:!d.disponibile?'Venduto':d.prezzo===null?'':TG.euro(d.prezzo),bg:d.fondo}));DISCHI=TUTTI.filter(d=>d.vasca&&d.disponibile).slice(0,TG.VASCA);N=DISCHI.length;sel=Math.min(4,Math.max(0,N-1))};
// le prossime date; se non ce ne sono, l'ultima passata
let prossimi=[],EVENTI=[],NE=0,selE=0;
const leggiEventi=()=>{const visibili=TG.eventi.S.tutte.filter(e=>e.pubblicato&&e.data);prossimi=visibili.filter(e=>!TG.passato(e)).slice(0,12);EVENTI=prossimi.length?prossimi:visibili.slice(-1);NE=EVENTI.length;selE=0};
const ricorda=()=>{try{localStorage.setItem('tg-tray',JSON.stringify([...tray]))}catch(e){}ui()},toggle=id=>{tray.has(id)?tray.delete(id):tray.add(id);ricorda()};
// la richiesta per WhatsApp: solo quello che è ancora in vendita, nell'ordine in cui è stato scelto
const richiesta=()=>[...tray].map(id=>{const d=TUTTI.find(q=>q.id===id&&q.disponibile),b=d?null:BIRRE.find(q=>q.id===id);return d?`${d.who}, ${d.t}${d.y?` (${d.y})`:''}${d.p?`, ${d.p}`:''}`:b?`Birra ${b.nome}, ${b.birrificio}, ${TG.euro(b.prezzo)}`:''}).filter(Boolean);
const messaggio=r=>`Ciao! Sul sito ho visto:\n${r.slice(0,40).map(x=>'- '+x).join('\n')}${r.length>40?`\ne altri ${r.length-40}`:''}\n${r.length===1?'È ancora disponibile?':'Sono ancora disponibili?'}`;
const cur=()=>BIRRE.find(b=>b.id===birra)||null,birraDi=d=>BIRRE.find(b=>b.dischi.includes(d.id))||BIRRE[Math.max(0,DISCHI.indexOf(d))%BIRRE.length]||null,liscio=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`']/g,'').toLowerCase();
function ui(){
  const d=DISCHI[sel],b=cur(),con=d&&birraDi(d),on=(el,id)=>{el.hidden=!WA;el.textContent=tray.has(id)?'Nella lista':'Aggiungi alla lista';el.setAttribute('aria-pressed',tray.has(id))};
  $('dcard').hidden=!d;$('dnote').hidden=!!d;if(!d)put('dnote',TG.dischi.S.stato==='carico'?'Carico i dischi…':TG.dischi.S.stato==='errore'?'Non riesco a leggere i dischi in questo momento. Riprova tra poco, o chiedi al banco.':'La vasca è vuota: si sta riempiendo. Chiedi al banco.');if(d){put('dw',d.who);put('dt',d.t);put('dy',[d.y,d.g].filter(Boolean).join(' · '));put('dp',d.p||'Al banco');$('pair').hidden=!con;put('dc',con?con.nome:'');put('dn',`${sel+1} di ${N}`);on($('dbook'),d.id)}
  $('bcard').hidden=!b;put('bnote',TG.birre.S.stato==='carico'?'Carico le birre…':TG.birre.S.stato==='esempi'?'Queste sono birre di esempio.':TG.birre.S.stato==='errore'?'Non riesco a leggere le birre in questo momento. Riprova tra poco, o chiedi al banco.':b?'':'Le birre sono finite. Torna presto.');$('bnote').hidden=!$('bnote').textContent;
  if(b){put('bw',b.birrificio);put('bt',b.nome);put('bx',b.frase);put('bp',TG.euro(b.prezzo));on($('bbook'),b.id);const m=[...new Set([con===b?d:null,...DISCHI.filter(q=>b.dischi.includes(q.id))])].filter(Boolean).slice(0,3);put('bc',m.map(q=>q.t).join(', '));$('bcp').hidden=!m.length}
  const ev=EVENTI[selE];$('ecard').hidden=!ev;put('enote',ev?'':TG.eventi.S.stato==='carico'?'Carico gli eventi…':TG.eventi.S.stato==='errore'?'Non riesco a leggere gli eventi in questo momento. Riprova tra poco.':'Nessuna data in programma, per ora.');$('enote').hidden=!!ev;
  if(ev){put('ew',prossimi.length?(selE?'Poi':'Prossimo appuntamento'):'Ultimo passato di qui');put('et',ev.titolo);put('eq',TG.quando(ev));put('ed',ev.descrizione);$('ed').hidden=!ev.descrizione;$('enav').hidden=NE<2;put('en',`${selE+1} di ${NE}`)}
  document.querySelectorAll('#chips button').forEach(q=>q.setAttribute('aria-pressed',q.dataset.id===birra));
  const r=richiesta();document.querySelectorAll('a.wa').forEach(a=>{a.hidden=!r.length;a.textContent=`Chiedi al banco su WhatsApp (${r.length})`;if(r.length)a.href=`https://wa.me/${WA}?text=${encodeURIComponent(messaggio(r))}`});
  $('invio').hidden=!tray.size;put('tray',r.length?`Elenco · ${r.length} in lista`:'Elenco');if($('dlg').open)lista(on);
  document.querySelectorAll('#flt button').forEach(q=>q.setAttribute('aria-pressed',q.value===flt));
}
function lista(on){
  const birre=tutteB.filter(q=>q.disponibile||tray.has(q.id)).map(q=>({id:q.id,k:'b',t:q.nome,who:q.birrificio,g:'Birra',p:q.disponibile?TG.euro(q.prezzo):'Esaurita',bg:q.fondo})),parole=liscio(cerca).split(/\s+/).filter(Boolean);
  $('gen').hidden=flt==='b';
  const ris=[...(flt==='b'?[]:TUTTI),...(flt==='d'||genere?[]:birre)].filter(a=>(flt!=='parte'||tray.has(a.id))&&(!genere||flt==='b'||a.g===genere)).filter(a=>{const s=liscio(`${a.who} ${a.t} ${a.g} ${a.y||''}`);return parole.every(p=>s.includes(p))});
  put('ntro',TG.dischi.S.stato==='carico'&&flt!=='b'?'Carico i dischi…':ris.length?`${ris.length} ${ris.length===1?'risultato':'risultati'}`:flt==='parte'&&!tray.size?'La lista è vuota. Aggiungi dischi e birre, poi chiedili al banco con un messaggio.':'Nessun risultato. Prova con un altro nome, o chiedi al banco.');
  const fk=document.activeElement&&document.activeElement.dataset.k;
  $('list').replaceChildren(...ris.slice(0,quanti).map(a=>{const li=document.createElement('li'),s=document.createElement('span'),n=document.createElement('b'),w=document.createElement('span'),p=document.createElement('b'),q=document.createElement('button');
    s.className='sw';s.style.background=a.bg;if(a.k==='d'&&a.foto){const im=new Image();im.loading='lazy';im.alt='';im.src=TG.A.urlFoto('copertine',a.foto);s.append(im)}n.textContent=a.t;w.append(n,document.createElement('br'),[a.who,a.y,a.k==='d'?a.g:''].filter(Boolean).join(' · '));w.className='nm';p.textContent=a.p||'Prezzo al banco';p.className=a.p?'pr':'pr no';q.type='button';q.dataset.k=a.id;on(q,a.id);q.setAttribute('aria-label',q.textContent+': '+a.t);q.onclick=()=>toggle(a.id);li.append(s,w);
    const i=DISCHI.indexOf(a);if(i>=0){const v=document.createElement('button');v.type='button';v.className='lk';v.textContent='Vedi nella vasca';v.setAttribute('aria-label','Vedi nella vasca: '+a.t);v.onclick=()=>{$('dlg').close();pick(i);go(1)};w.append(document.createElement('br'),v)}
    li.append(p,q);return li}));
  if(fk){const e=[...$('list').querySelectorAll('button')].find(q=>q.dataset.k===fk);e&&e.focus()}
  $('altri').hidden=ris.length<=quanti;put('altri',`Mostra altri ${Math.min(50,ris.length-quanti)}`)}
const pick=i=>{sel=clamp(i,0,N-1);ui()},pickE=i=>{selE=(i+NE)%NE;ui()},pickB=id=>{if(id!==birra){birra=id;pour=still.matches?1:0;newBeer()}ui()};
// la scena 3D, quando c'è, mette qui come aggiornarsi
let newBeer=()=>{},vestiVasca=()=>{},appendiLocandine=()=>{};
let chipSig='';
const suBirre=st=>{tutteB=st.tutte;BIRRE=tutteB.filter(b=>b.disponibile);const s=JSON.stringify(BIRRE.map(b=>[b.id,b.nome]));
  if(s!==chipSig){chipSig=s;const f=$('chips').contains(document.activeElement)&&document.activeElement.dataset.id;$('chips').replaceChildren(...BIRRE.map(b=>{const q=document.createElement('button');q.type='button';q.textContent=b.nome;q.dataset.id=b.id;q.onclick=()=>pickB(b.id);if(f===b.id)setTimeout(()=>q.focus());return q}))}
  if(!cur())birra=BIRRE[0]?BIRRE[0].id:null;newBeer();ui()};
$('prev').onclick=()=>pick((sel+N-1)%N);$('next').onclick=()=>pick((sel+1)%N);
$('eprev').onclick=()=>pickE(selE-1);$('enext').onclick=()=>pickE(selE+1);
const vediLocandina=async()=>{const e=EVENTI[selE];if(!e)return;const c=document.createElement('canvas');$('li').alt=`Locandina: ${e.titolo}, ${TG.quando(e)}`;TG.locandina(c,e,null);$('li').src=e.foto?TG.A.urlFoto('locandine',e.foto):c.toDataURL();$('loc').showModal()};
$('evedi').onclick=vediLocandina;$('lchiudi').onclick=()=>$('loc').close();$('loc').onclick=e=>{if(e.target===$('loc'))$('loc').close()};
$('dbook').onclick=()=>toggle(DISCHI[sel].id);$('bbook').onclick=()=>birra&&toggle(birra);
const go=i=>scrollTo({top:secs[i].offsetTop+(i&&i<4?innerHeight*.35:0),behavior:still.matches?'auto':'smooth'});
document.querySelectorAll('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();go(+a.dataset.go)});
$('pair').onclick=()=>{const b=birraDi(DISCHI[sel]);if(b){pickB(b.id);go(2)}};
$('tray').onclick=()=>{$('dlg').showModal();ui()};
$('cerca').oninput=e=>{cerca=e.target.value;quanti=50;ui()};$('gen').onchange=e=>{genere=e.target.value;quanti=50;ui()};$('altri').onclick=()=>{quanti+=50;ui()};cerca=$('cerca').value;
$('close').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
document.querySelector('#flt [value=parte]').hidden=!WA;$('svuota').onclick=()=>{tray.clear();ricorda();$('close').focus()};
document.querySelectorAll('#flt button').forEach(q=>q.onclick=()=>{flt=q.value;quanti=50;ui()});TG.birre.su(suBirre);
dati.then(()=>{leggiDischi();leggiEventi();$('gen').append(...[...new Set(TUTTI.map(d=>d.g).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'it')).map(g=>new Option(g,g)));vestiVasca();appendiLocandine();ui()});

function progress(){const vh=innerHeight;let p=0;for(let i=1;i<secs.length;i++)p+=ease(clamp((scrollY-(secs[i].offsetTop-vh*1.25))/(vh*1.3)));return p}
function chrome(p){const s=Math.round(p);hd.dataset.d=p>.35&&p<3.7&&scrollY<secs[4].offsetTop+innerHeight*.9||$('vero').getBoundingClientRect().top<50?1:0;hd.dataset.top=p<.3?1:0;
  document.querySelectorAll('nav a').forEach((a,i)=>i===s?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  secs.forEach((q,i)=>{const out=innerHeight-q.getBoundingClientRect().bottom;q.firstElementChild.style.opacity=i<4?1-clamp(out/(innerHeight*.35)):1})}

let gl=null;try{gl=T&&new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){}
// senza 3D restano le schede, con le foto del locale sullo sfondo
const senza3D=()=>{newBeer=vestiVasca=appendiLocandine=()=>{};document.body.classList.add('nogl');const u=()=>chrome(progress());addEventListener('scroll',u,{passive:true});u()};
if(!gl)senza3D();
else{
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
Promise.all([TG.omino,img(window.LEGNO||''),Promise.race([document.fonts.load('900 40px Unbounded'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}),Promise.race([dati,new Promise(r=>setTimeout(r,1500))])]).then(([om,wd])=>{try{build(om,wd)}catch(e){console.error('La visita 3D non parte:',e);gl.dispose();senza3D()}});

function build(om,wd){
T.ColorManagement.legacyMode=false;gl.outputEncoding=T.sRGBEncoding;gl.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.6:2));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.localClippingEnabled=true;
const S=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.03,60);S.background=new T.Color('#1d1a18');S.add(cam);
const V=(x,y,z)=>new T.Vector3(x,y,z),M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,envMapIntensity:.7,...o});
const add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o},box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
{const e=new T.Scene();e.background=new T.Color('#4e4944');const pl=(x,y,z,w,h,c,k)=>{const m=new T.MeshBasicMaterial({color:c,side:2});m.color.multiplyScalar(k);const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.lookAt(0,0,0);e.add(q)};
pl(6,5,4,3,6,'#fff1da',5);pl(5,3,-5,2,5,'#ffd9a0',5);pl(-6,4,3,1.5,6,'#ffffff',3);pl(0,8,0,6,3,'#ffd9a0',3);S.environment=new T.PMREMGenerator(gl).fromScene(e,.03).texture}
S.add(new T.HemisphereLight('#fdf3e6','#332c2a',.35));
const key=new T.DirectionalLight('#fff3e2',1.05);key.castShadow=true;key.shadow.mapSize.set(innerWidth<760?1024:2048,innerWidth<760?1024:2048);key.shadow.radius=4;key.shadow.bias=-.0004;key.shadow.normalBias=.004;Object.assign(key.shadow.camera,{left:-1.8,right:1.8,top:1.8,bottom:-1.8,near:.1,far:8});S.add(key,key.target);

// ---------- materiali presi dal locale
const wt=new T.Texture(wd||undefined);if(wd){wt.encoding=T.sRGBEncoding;wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(2,1);wt.anisotropy=8;wt.needsUpdate=true}
const rust=M(wd?'#8b7468':'#5b4234',{map:wd?wt:null,roughness:.7}),dark=M('#1c1919',{roughness:.6}),grey=M('#3d3f43',{roughness:.7}),steel=M('#d9dcdc',{roughness:.25,metalness:.9,envMapIntensity:1.3}),wood=M('#2b211d',{roughness:.5});
const green=M('#4c5941',{roughness:.95,side:2}),olive=M('#5b5c3c',{roughness:.95,side:2}),red=M('#7e2b2c',{roughness:.95,side:2}),floor=M('#4a4744',{roughness:.42,envMapIntensity:.5}),plaster=M('#a39c8a',{roughness:1,side:2});
const X=2.6,room=(z0,z1,w,c)=>{const L=z0-z1,m=(z0+z1)/2;add(box(.1,3,L),w,-X-.05,1.5,m,S,false);add(box(.1,3,L),w,X+.05,1.5,m,S,false);const v=add(new T.CylinderGeometry(X,X,L,48,1,true,0,Math.PI),c,0,2.7,m,S,false);v.rotation.set(Math.PI/2,0,Math.PI/2,'YXZ');v.rotation.set(-Math.PI/2,Math.PI/2,0,'XYZ');v.scale.set(.42,1,1)};
const fl=add(new T.PlaneGeometry(40,40),floor,0,0,-6,S,false);fl.rotation.x=-Math.PI/2;
const wallBox=(w,h,d,m,x,y,z)=>add(box(w,h,d),m,x,y,z,S,false);
for(const [z0,z1,w] of [[3,-6,green],[-6,-10.4,red]]){const L=z0-z1,m=(z0+z1)/2;wallBox(.1,3.2,L,w,-X-.05,1.6,m);wallBox(.1,3.2,L,w,X+.05,1.6,m);
 const g=new T.CylinderGeometry(X,X,L,40,1,true,-Math.PI/2,Math.PI);g.scale(1,1,.38);g.rotateX(-Math.PI/2);add(g,w===green?olive:red,0,3.1,m,S,false)}
wallBox(X*2,.28,.22,dark,0,2.75,-6);
// parete di fondo con porta sull'atrio
wallBox(X-.75,4.4,.12,red,-(X+.75)/2,2.2,-10.45);wallBox(X-.95,4.4,.12,red,(X+.95)/2,2.2,-10.45);wallBox(1.72,2,.12,red,.1,3.3,-10.45);
wallBox(.07,2.3,.18,dark,-.76,1.15,-10.45);wallBox(.07,2.3,.18,dark,.96,1.15,-10.45);wallBox(1.79,.08,.18,dark,.1,2.3,-10.45);

// ---------- copertine
const VUOTO={id:'x',artista:'To Gather',titolo:'',fondo:SAGE,testo:INK,motivo:0},copertine=()=>{const LC=innerWidth<760||N>24?384:512;return(N?DISCHI:[VUOTO]).map(d=>{const c=tex(LC,LC,(x,w)=>TG.copertina(x,w,d,null));if(d.foto)TG.foto('copertine',d.foto).then(i=>{if(i){TG.copertina(c.image.getContext('2d'),LC,d,i);c.needsUpdate=true}});return M('#cfcdc9',{roughness:.5,map:c})})},sg=box(.31,.31,.006),parete=new T.Group();S.add(parete);let cov=[],recs=[];
{const u=sg.attributes.uv;for(let i=0;i<u.count;i++)if(i<16||i>19)u.setXY(i,.012,.012)} // solo la faccia davanti porta la copertina
// parete dei dischi (sinistra) e cd (destra)
const ledge=(x,y,z,L)=>add(box(.12,.025,L),wood,x,y,z,S);
for(let r=0;r<4;r++)ledge(-X+.06,1.27+r*.42,-2.6,5.4);
{const cols=['#c9412f','#e2b23c','#d9d6cf','#2f5a74','#1c1919','#7a8a5c','#b86a2c'],im=new T.InstancedMesh(box(.01,.125,.14),M('#fff',{roughness:.25}),5*30),m4=new T.Matrix4();let n=0;for(let r=0;r<5;r++){ledge(X-.05,1.12+r*.2,-2.7,4.9);for(let k=0;k<30;k++){m4.setPosition(X-.05,1.2+r*.2,-.35-k*.16);im.setMatrixAt(n,m4);im.setColorAt(n++,new T.Color(cols[Math.floor(rnd()*7)]))}}S.add(im)}
add(box(.7,.95,5),rust,X-.35,.475,-2.7);add(box(.45,.95,5),rust,-X+.22,.475,-2.6);add(box(.8,1.05,1.5),rust,1.75,.525,-5.1);

// ---------- la vasca
const bin=new T.Group(),casse=new T.Group();bin.add(casse);bin.position.set(-.55,0,-2.6);bin.rotation.y=Math.PI/2;S.add(bin);
{const W=1.46,D=.74,t=.025,P=(w,h,d,x,y,z)=>add(box(w,h,d),rust,x,y,z,bin);P(W,.3,t,0,.8,D/2);P(W,.3,t,0,.8,-D/2);for(const x of[-W/2,-.245,.245,W/2])P(t,.3,D,x,.8,0);P(W,.03,D,0,.655,0);P(W,.6,D-.06,0,.33,0);add(box(W-.04,.06,D-.1),dark,0,.03,0,bin)}
// i dischi alla parete e nella vasca; si rifà quando arriva l'elenco
vestiVasca=()=>{cov.forEach(m=>{m.map.dispose();m.dispose()});parete.clear();casse.clear();cov=copertine();
 for(let r=0;r<4;r++)for(let k=0;k<13;k++){const m=add(sg,cov[(k*3+r*7)%cov.length],-X+.07,1.44+r*.42,-.2-k*.4,parete,false);m.rotation.set(0,Math.PI/2,0);m.rotateX(-.1)}
 for(const q of[-.49,.49])for(let i=0;i<11;i++){const g=new T.Group();g.position.set(q,.675,.27-i*.05);g.rotation.x=-.13-rnd()*.05;casse.add(g);add(sg,cov[(i*3+(q>0?4:1))%cov.length],(rnd()-.5)*.03,.155+rnd()*.012,0,g)}
 recs=DISCHI.map((d,i)=>{const g=new T.Group(),z=.27-i*Math.min(.052,.55/N);g.position.set(0,.675,z);casse.add(g);const m=add(sg,cov[i],0,.155,0,g);m.userData.i=i;return{g,m,z,a:-.13,h:0}})};vestiVasca();

// ---------- il disco, testa del personaggio
const R=.155,face=tex(1024,1024,(x,w)=>{const m=w/2,arc=(r,c)=>{x.fillStyle=c;x.beginPath();x.arc(m,m,r,0,7);x.fill()};arc(m,INK);
 for(let r=176;r<500;r+=2.7){x.strokeStyle=`rgba(255,245,240,${.03+.06*rnd()})`;x.lineWidth=1;x.beginPath();x.arc(m,m,r,0,7);x.stroke()}
 for(const r of[205,262,300,352,420,478]){x.strokeStyle='rgba(255,240,236,.2)';x.lineWidth=2.5;x.beginPath();x.arc(m,m,r,0,7);x.stroke()}
 arc(160,'#fff');arc(152,INK);arc(133,RED);x.fillStyle='#fff';x.textAlign='center';x.font='900 25px Unbounded, "Arial Black", Arial';x.fillText('TO GATHER',m,m-62);x.font='700 17px Arial';x.fillText('MUSIC and BEER SHOP',m,m+72);x.fillText('33 giri',m,m+100);arc(31,'#fff')});
const sheen=tex(512,512,(x,w)=>{const luci=[[0,0],[.06,.3],[.12,0],[.3,0],[.36,.12],[.42,0],[.5,0],[.56,.3],[.62,0],[.8,0],[.86,.12],[.92,0],[1,0]];x.beginPath();x.arc(w/2,w/2,w*.49,0,7);x.arc(w/2,w/2,w*.16,0,7,true);
 if(x.createConicGradient){const g=x.createConicGradient(.6,w/2,w/2);luci.forEach(([s,a])=>g.addColorStop(s,`rgba(255,248,236,${a})`));x.fillStyle=g;x.fill();return}
 // Safari prima del 16.1 non ha la sfumatura conica: la compongo a spicchi
 x.clip();for(let i=0;i<240;i++){const t=i/240,j=luci.findIndex(l=>l[0]>t),[s0,a0]=luci[j-1],[s1,a1]=luci[j],a=.6+t*Math.PI*2;x.fillStyle=`rgba(255,248,236,${mix(a0,a1,(t-s0)/(s1-s0))})`;x.beginPath();x.moveTo(w/2,w/2);x.arc(w/2,w/2,w/2,a,a+Math.PI/120);x.fill()}});
const edge=M('#1a1617',{roughness:.4}),disc=new T.Group(),plate=add(new T.CylinderGeometry(R,R,.0035,128),[edge,M('#fff',{map:face,roughness:.55,envMapIntensity:.45}),edge],0,0,0,disc);
{const s=new T.Mesh(new T.CircleGeometry(R,96),new T.MeshBasicMaterial({map:sheen,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));s.rotation.x=-Math.PI/2;s.position.y=.0021;disc.add(s)}S.add(disc);

// ---------- insegna: fondo salvia con foro che si apre, e il personaggio
const sign=new T.Group();cam.add(sign);const flat=new T.MeshBasicMaterial({color:SAGE,side:2}),iris=new T.Mesh(new T.RingGeometry(1,4000,128,1),flat);sign.add(iris);
const MH=1650/336*R,MW=1200/336*R,man=new T.Mesh(new T.PlaneGeometry(MW,MH),new T.MeshBasicMaterial({transparent:true,map:tex(1200,1650,(x,w,h)=>{if(om)x.drawImage(om,0,0,w,h);x.globalCompositeOperation='destination-out';x.beginPath();x.arc(351,351,338.5,0,7);x.fill()})}));sign.add(man);

// ---------- scaffale di Loop
const label=tex(1024,340,(x,w,h)=>{x.fillStyle='#ddd6dc';x.fillRect(0,0,w,h);if(om)x.drawImage(om,140,16,250,344);x.save();x.translate(440,h/2);x.rotate(Math.PI/2);x.textAlign='center';x.fillStyle=INK;x.font='900 42px Unbounded, "Arial Black", Arial';x.fillText('TO GATHER',0,-4);x.fillStyle=RED;x.font='900 44px Unbounded, "Arial Black", Arial';x.fillText('LOOP!',0,48);x.restore()});
const bg=new T.LatheGeometry([[0,0],[.029,0],[.031,.006],[.031,.122],[.0285,.138],[.0165,.163],[.0135,.178],[.0125,.21],[.0148,.212],[.0148,.226],[0,.227]].map(a=>new T.Vector2(...a)),20),bm=M('#22110a',{roughness:.12,envMapIntensity:1.5}),lg2=new T.CylinderGeometry(.0315,.0315,.078,24,1,true),lm=M('#fff',{map:label,roughness:.6});
{const rows=8,per=32,A=new T.InstancedMesh(bg,bm,rows*per),B=new T.InstancedMesh(lg2,lm,rows*per),m=new T.Matrix4(),q=new T.Quaternion(),up=V(0,1,0),one=V(1,1,1);let n=0;
 const z0=-6.55,L=2.95;add(box(.03,2.75,L),grey,-X+.02,1.37,z0-L/2,S,false);for(const z of[z0,z0-L])add(box(.24,2.75,.03),grey,-X+.12,1.37,z,S,false);
 for(let r=0;r<=rows;r++){const y=.13+r*.32;add(box(.24,.022,L),grey,-X+.12,y,z0-L/2,S,false);if(r<rows){const b=add(new T.CylinderGeometry(.0045,.0045,L,8),steel,-X+.235,y+.085,z0-L/2,S,false);b.rotation.x=Math.PI/2;
  for(let k=0;k<per;k++,n++){const p=V(-X+.16,y+.011,z0-.075-k*.0905);q.setFromAxisAngle(up,(rnd()-.5)*(k%3?.5:2));m.compose(p,q,one);A.setMatrixAt(n,m);p.y+=.068;m.compose(p,q,one);B.setMatrixAt(n,m)}}}
 for(const o of[A,B]){o.receiveShadow=true;S.add(o)}}
// frigo delle lattine, sulla destra
{const fr=new T.Group();fr.position.set(X-.35,0,-8.9);S.add(fr);add(box(.66,2.1,.75),dark,0,1.05,0,fr);const cold=new T.Mesh(box(.01,1.75,.62),new T.MeshBasicMaterial({color:'#b9cbe6'}));cold.position.set(-.335,1.1,0);fr.add(cold);const cc=['#cd1b0b','#e2b23c','#1f6f73','#d9d6cf','#d45c8a','#6f9a3a','#1d1a1b'],im=new T.InstancedMesh(new T.CylinderGeometry(.032,.032,.15,14),M('#fff',{roughness:.3}),40),m=new T.Matrix4();for(let i=0;i<40;i++){m.setPosition(-.38,.36+Math.floor(i/8)*.32,-.25+(i%8)*.071);im.setMatrixAt(i,m);im.setColorAt(i,new T.Color(cc[Math.floor(rnd()*7)]))}fr.add(im)}
// tavolo alto e sgabelli
const TB=V(-.9,1.02,-8),table=(x,y,z,w,d)=>{add(box(w,.03,d),wood,x,y-.015,z);for(const a of[-1,1])for(const b of[-1,1])add(box(.035,y-.03,.035),dark,x+a*(w/2-.04),(y-.03)/2,z+b*(d/2-.04))};table(TB.x,TB.y,TB.z,.75,.95);
for(const [x,z] of [[-1.75,-7.7],[-.9,-9],[-.9,-7]]){add(box(.36,.025,.36),dark,x,.7,z);for(const a of[-1,1])for(const b of[-1,1])add(new T.CylinderGeometry(.01,.01,.7,8),dark,x+a*.16,.35,z+b*.16)}

// ---------- bicchiere e birra scelta
const K=.0455,H=3.3,rad=y=>.72+.26*Math.pow(clamp(y/H),.8)+(y>H*.68&&y<H*.86?.07*Math.sin((y/H-.68)/.18*Math.PI):0),prof=(o,a,b)=>{const p=[new T.Vector2(.001,a)];for(let i=0;i<=40;i++){const y=mix(a,b,i/40);p.push(new T.Vector2(rad(y)-o,y))}return p};
const glass=new T.Group();glass.scale.setScalar(K);S.add(glass);
{const g=add(new T.LatheGeometry(prof(0,0,H),64),M('#ffffff',{transparent:true,opacity:.17,roughness:.04,envMapIntensity:2.2,side:2,depthWrite:false}),0,0,0,glass,false);g.renderOrder=3;const r=add(new T.TorusGeometry(rad(H),.025,10,64),M('#fff',{transparent:true,opacity:.6,roughness:.05}),0,H,0,glass,false);r.rotation.x=Math.PI/2}
const clip=new T.Plane(V(0,-1,0),0),lgeo=new T.LatheGeometry(prof(.05,.12,H-.05),64);{const n=lgeo.attributes.position,c=[];for(let i=0;i<n.count;i++){const k=mix(.62,1,clamp(n.getY(i)/H));c.push(k,k,k)}lgeo.setAttribute('color',new T.Float32BufferAttribute(c,3))}
const bmat=M('#d98316',{vertexColors:true,emissive:'#d98316',emissiveIntensity:.38,roughness:.15,clippingPlanes:[clip],side:2}),beer=add(lgeo,bmat,0,0,0,glass),fm=M('#fff1d6',{roughness:.95,emissive:'#6b5a3c',emissiveIntensity:.3}),foam=add(new T.CylinderGeometry(1,1,1,48),fm,0,0,0,glass),froth=new T.Group();glass.add(froth);
{const im=new T.InstancedMesh(new T.SphereGeometry(1,10,8),fm,110),m=new T.Matrix4();im.frustumCulled=false;for(let i=0;i<110;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*.88,s=.05+rnd()*.12;m.makeScale(s,s,s).setPosition(Math.cos(a)*d,-s*.35+(1-d*d)*.1,Math.sin(a)*d);im.setMatrixAt(i,m)}froth.add(im)}
const BN=90,bp=new Float32Array(BN*3),bd=[...Array(BN)].map(()=>[rnd()*6.283,Math.sqrt(rnd())*.98,rnd(),.25+rnd()*.5]),bub=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(bp,3)),new T.PointsMaterial({color:'#fff0c8',size:.0022,transparent:true,opacity:.75}));bub.frustumCulled=false;glass.add(bub);
const prods=new Map();
function prodotto(b){const sig=JSON.stringify([b.nome,b.birrificio,b.formato,b.etichetta,b.fondo,b.testo,b.foto,b.ritaglio]);let q=prods.get(b.id);if(q&&q.sig===sig)return;const a=q?q.a:0;if(q)q.m.butta();
 const c=document.createElement('canvas');TG.disegna(c,b,null);const m=TG.modello(T,b,c);m.g.position.set(TB.x+.02,TB.y,TB.z+.235);m.g.rotation.y=-.12;m.g.visible=false;S.add(m.g);q={m,a,sig};prods.set(b.id,q);
 if(b.etichetta==='foto')TG.foto('etichette',b.foto).then(i=>{if(i&&prods.get(b.id)===q){TG.disegna(c,b,i);m.ridisegna()}})}
newBeer=()=>{const b=cur();prods.forEach((q,id)=>{if(!tutteB.some(x=>x.id===id)){q.m.butta();prods.delete(id)}});if(!b)return;prodotto(b);const c=TG.COLORI[b.colore][1];bmat.color.set(c);bmat.emissive.set(c)};newBeer();

// ---------- atrio
{wallBox(.1,3.4,6,plaster,-2.9,1.7,-13.5);wallBox(.1,3.4,6,plaster,3,1.7,-13.5);wallBox(6,3.4,.1,plaster,0,1.7,-16);wallBox(6,1,.06,M('#6d675b',{roughness:1}),0,.5,-15.94)}
const TA=V(innerWidth<760?-.1:-.27,.95,-13.5);add(new T.CylinderGeometry(.24,.24,.025,40),dark,TA.x,TA.y-.0125,TA.z);add(new T.CylinderGeometry(.02,.02,TA.y-.03,12),dark,TA.x,TA.y/2,TA.z);add(new T.CylinderGeometry(.18,.2,.02,32),dark,TA.x,.01,TA.z);
const sofa=(x,z,a,w=1.7)=>{const g=new T.Group(),c=M('#4d5a3e',{roughness:.95});g.position.set(x,0,z);g.rotation.y=a;S.add(g);add(box(w,.24,.7),c,0,.3,0,g);add(box(w,.5,.18),c,0,.6,-.32,g);for(const q of[-1,1]){add(box(.16,.42,.74),c,q*w/2,.4,0,g);for(const r of[-1,1])add(new T.CylinderGeometry(.02,.015,.18,10),wood,q*(w/2-.08),.09,r*.28,g)}add(box(.4,.36,.12),M('#a5342c',{roughness:1}),-w*.28,.58,-.17,g).rotation.x=-.25};
sofa(.1,-15,0);sofa(-2,-13.5,Math.PI/2,1.3);sofa(2.1,-13.6,-Math.PI/2,1.3);
{const pt=M('#b36a45',{roughness:.9}),lf=M('#4f6b3a',{roughness:.9});for(const [x,z] of [[-2.3,-15.4],[2.4,-15.4]]){add(new T.CylinderGeometry(.2,.15,.36,24),pt,x,.18,z);for(let i=0;i<16;i++){const l=add(new T.SphereGeometry(.13,10,8),lf,x+(rnd()-.5)*.5,.6+rnd()*.75,z+(rnd()-.5)*.4,S,false);l.scale.set(1,.45,.7);l.rotation.set(rnd()*3,rnd()*3,rnd())}}}
// locandine appese a un cavo, davanti ai divani
const LZ=-14.35,passo=innerWidth<760?.9:.98,cavo=add(new T.CylinderGeometry(.004,.004,5.9,6),dark,.05,1.95,LZ,S,false);cavo.rotation.z=Math.PI/2;
const appese=new T.Group();S.add(appese);let locandine=[];
appendiLocandine=()=>{locandine.forEach(q=>{q.m.material.map.dispose();q.m.material.dispose()});appese.clear();locandine=(NE?EVENTI:[{titolo:'La prossima data arriva presto',data:'',fondo:RED,testo:PAPER}]).map((e,i)=>{
 const c=document.createElement('canvas');TG.locandina(c,e,null);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;
 const g=new T.Group(),m=add(new T.PlaneGeometry(1,1),M('#cfcfcf',{map:t,roughness:.95,envMapIntensity:.45,side:2,emissive:'#fff',emissiveMap:t,emissiveIntensity:.1}),0,0,0,g),molle=[-1,1].map(()=>add(box(.018,.06,.02),wood,0,0,.004,g,false));
 const misura=()=>{const k=c.width/c.height,h=Math.min(.92,.86/k),w=h*k;m.scale.set(w,h,1);m.position.y=-h/2-.015;molle.forEach((q,n)=>q.position.x=(n?1:-1)*w*.36)};misura();
 if(e.foto)TG.foto('locandine',e.foto).then(im=>{if(im){t.dispose();TG.locandina(c,e,im);misura();t.needsUpdate=true}});
 m.userData.i=i;g.position.set(.1+i*passo,1.95,LZ);appese.add(g);return{g,m,x:i,k:i?0:1}})};appendiLocandine();
// lampadine e lucine
const hm=new T.SpriteMaterial({map:tex(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,205,120,.9)');g.addColorStop(.3,'rgba(255,170,70,.28)');g.addColorStop(1,'rgba(255,160,60,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),bulbM=new T.MeshBasicMaterial({color:'#ffe2a3'});
const bulb=(x,y,z,s=1)=>{const b=new T.Mesh(new T.SphereGeometry(.045*s,16,12),bulbM);b.position.set(x,y,z);b.scale.y=1.2;S.add(b);add(new T.CylinderGeometry(.018,.018,.06,12),dark,x,y+.075*s,z,S,false);add(new T.CylinderGeometry(.003,.003,2.2,5),dark,x,y+1.2,z,S,false);const h=new T.Sprite(hm);h.scale.setScalar(.62*s);h.position.set(x,y,z);S.add(h)};
[[-1.3,2.3,-1.2],[.5,2.45,-1.9],[-1.5,2.15,-3.5],[.9,2.3,-3.7],[-.2,2.5,-4.8],[-1.6,2.2,-7.3],[-.3,2.35,-8.7],[.9,2.3,-7.6]].forEach(a=>bulb(...a));
{const N=150,im=new T.InstancedMesh(new T.SphereGeometry(.011,8,6),bulbM,N),m=new T.Matrix4();for(let i=0;i<N;i++){const r=i%5,t=Math.floor(i/5)/29;m.setPosition(mix(-2.8,2.9,t),2.55-Math.sin(t*Math.PI)*.38+Math.sin(t*37)*.012,-11.4-r*1.05);im.setMatrixAt(i,m)}S.add(im);
 [[-1.4,2,-14],[1.3,2.1,-13.9],[0,2.2,-15.2]].forEach(a=>bulb(...a,1.1))}
[[-.4,2.1,-2.4,1.5],[1.2,2.2,-4.6,1],[-.5,2.1,-7.9,1.7],[0,2.1,-12.7,1.7],[-.6,2,-14.8,1.1]].forEach(([x,y,z,i])=>{const l=new T.PointLight('#ffcb90',i,6.5,1.7);l.position.set(x,y,z);S.add(l)});

// ---------- regia
const KEY=[[0,[0,1.55,2.4],[0,1.35,-4],0,0],[.55,[.15,1.6,.5],[-.35,1.1,-4],0,0],[1,[.72,1.52,-2.6],[-.55,1.03,-2.6],-.17,.17],[1.5,[.95,1.6,-5.4],[-.9,1.2,-8],0,.1],[2,[.02,1.27,-7.98],[-.9,1.105,-7.98],.17,.17],[2.55,[.25,1.5,-9.7],[0,1.2,-13.4],0,.1],[3,[.2,1.42,-11.95],[.1,1.42,LZ],-.17,.17],[3.45,[.3,1.55,-11],[.05,1.3,-14],0,.1],[4,[.3,1.6,-10.9],[0,1.2,-14],0,0]];
const flatK=KEY.map(k=>[k[0],...k[1],...k[2],k[3],k[4]]);
function pose(p){let i=0;while(i<flatK.length-2&&p>flatK[i+1][0])i++;const a=flatK[i],b=flatK[i+1],h=b[0]-a[0],t=clamp((p-a[0])/h),t2=t*t,t3=t2*t,tg=(j,c)=>{const q=flatK[j-1],r=flatK[j+1];return q&&r?(r[c]-q[c])/(r[0]-q[0]):0};
 return a.map((v,c)=>c?(2*t3-3*t2+1)*v+(t3-2*t2+t)*h*tg(i,c)+(3*t2-2*t3)*b[c]+(t3-t2)*h*tg(i+1,c):p)}
let W=0,Hh=0,narrow=false,hv=0;const SG={d:1.19,x:0,y:0};
function size(){W=cv.clientWidth;Hh=cv.clientHeight;narrow=W<760;gl.setSize(W,Hh,false);cam.aspect=W/Hh;cam.fov=narrow?54:40;cam.updateProjectionMatrix();hv=Math.tan(cam.fov*Math.PI/360);
 const as=W/Hh;if(narrow){SG.d=Math.max(MH/.72/(2*hv),MW/.9/(2*hv*as));SG.x=0;SG.y=hv*SG.d*.74-MH/2}else{SG.d=MH/.88/(2*hv);SG.x=hv*SG.d*as*.46;SG.y=-hv*SG.d+MH/2}}
const q1=new T.Quaternion(),qF=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),qI=new T.Quaternion(),qB=new T.Quaternion().setFromEuler(new T.Euler(0,Math.PI/2,0)).multiply(qF),v1=V(),v2=V(),dp=V(),dq=new T.Quaternion(),Y=V(0,1,0);
let spin=0,last=0,ps=progress(),busy=true;
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;const g=progress();ps=still.matches?g:ps+(g-ps)*Math.min(1,dt*6);if(Math.abs(g-ps)<.0003)ps=g;
 if(!$('dlg').open&&!$('loc').open&&scrollY<secs[4].offsetTop+Hh*1.05)draw(ps,t/1000,still.matches?1:dt);else chrome(ps);requestAnimationFrame(frame)}
function draw(p,t,dt){
 chrome(p);secs[4].firstElementChild.style.opacity=ramp(p,3.5,3.85);const k=pose(p);cam.position.set(k[1],k[2],k[3]);cam.lookAt(k[4],k[5],k[6]);
 narrow?cam.setViewOffset(W,Hh,0,Hh*k[8]*1.25,W,Hh):cam.setViewOffset(W,Hh,-k[7]*W,0,W,Hh);cam.updateMatrixWorld();
 // vasca
 const s=1-Math.exp(-dt*9);let st=null;recs.forEach((r,i)=>{const max=Math.asin(clamp((.335-r.z)/.31,0,.5)),a=i<sel?max:-.13,h=i===sel?.3:0;r.a=mix(r.a,a,s);r.h=mix(r.h,h,s);r.g.rotation.x=r.a;r.g.position.y=.675+r.h;if(i===sel)st=r});
 // disco
 const o=Math.max(1-ramp(p,.12,.62),ramp(p,3.3,3.85));sign.visible=o>.001;
 const headX=SG.x+(351-600)/1200*MW,headY=SG.y+(825-351)/1650*MH;
 v1.set(headX,headY,-SG.d+.01);cam.localToWorld(v1);q1.copy(cam.quaternion).multiply(qF);
 if(st){st.g.updateWorldMatrix(true,false);v2.set(0,.155+.085,-.006);st.g.localToWorld(v2)}else bin.localToWorld(v2.set(0,1.2,0));
 const a=ramp(p,1.05,1.75),b=ramp(p,2.05,2.9),y0=.0025;
 dp.copy(v2).lerp(dq0(TB,y0),a);dp.y+=Math.sin(a*Math.PI)*.28;if(b>0){dp.lerp(dq0(TA,y0),b);dp.y+=Math.sin(b*Math.PI)*.3}
 dq.copy(qB).slerp(qI,a);dp.lerp(v1,o);dq.slerp(q1,o);disc.position.copy(dp);disc.quaternion.copy(dq);
 if(!still.matches)spin+=dt*1.5;plate.rotation.y=-(spin+p*4);
 // insegna
 if(sign.visible){const out=Math.max(1-ramp(p,.06,.42),ramp(p,3.55,4)),hole=Math.max(.0006,(1-Math.max(1-ramp(p,.1,.6),ramp(p,3.3,3.8)))*SG.d*hv*Math.hypot(1,cam.aspect)*2);iris.position.set(headX,headY,-SG.d-.01);iris.scale.setScalar(hole);man.position.set(SG.x,SG.y-(1-out)*MH*1.35,-SG.d);
  // l'insegna non risente dello spostamento dell'inquadratura
 }
 // birra
 pour=Math.min(1,pour+dt/1.5);const fall=ramp(p,1.5,1.82),fill=birra?ramp(p,1.72,2.02)*ease(pour):0;glass.visible=fall>.001&&o<.98;glass.position.copy(dq0(TB,.0045)).lerp(dq0(TA,.0045),b);glass.position.y+=Math.sin(b*Math.PI)*.3+(1-fall)*.75;
 const lv=mix(.14,H*.8,fill),fh=.02+.42*fill,r=rad(lv+fh)-.05;clip.constant=glass.position.y+lv*K;beer.visible=fill>.003;foam.visible=froth.visible=bub.visible=fill>.02;foam.position.y=lv+fh/2;foam.scale.set(r,fh,r);froth.position.y=lv+fh;froth.scale.set(r,1,r);
 if(bub.visible){for(let i=0;i<BN;i++){const q=bd[i],v=still.matches?q[2]:(q[2]+t*q[3]*.35)%1,y=.15+v*(lv-.15),rr=(rad(y)-.06)*Math.max(.86,q[1]);bp[i*3]=Math.cos(q[0])*rr;bp[i*3+1]=y;bp[i*3+2]=Math.sin(q[0])*rr}bub.geometry.attributes.position.needsUpdate=true}
 prods.forEach((q,id)=>{const g=q.m.g;q.a=mix(q.a,id===birra?1:0,1-Math.exp(-dt*8));g.visible=q.a>.02;g.scale.setScalar(Math.max(.001,q.a));g.position.y=TB.y+(1-q.a)*.12});
 if(p>2)locandine.forEach((q,i)=>{q.x=mix(q.x,i-selE,s);q.k=mix(q.k,i===selE?1:0,s);q.g.position.set(.1+q.x*passo,1.95,LZ-.12*(1-q.k));q.g.scale.setScalar(.84+.16*q.k);q.g.rotation.x=still.matches?0:Math.sin(t*.9+i*1.7)*.018});
 key.target.position.set(k[4],k[5]-.2,k[6]);key.position.set(k[4]+1.6,k[5]+2.6,k[6]+1.3);
 gl.render(S,cam)}
const tmp=V();function dq0(v,y){return tmp.set(v.x,v.y+y,v.z)}
// clic e trascinamento su dischi e locandine
const ray=new T.Raycaster(),pt=new T.Vector2();let dn=null;cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
const colpito=(e,l)=>{pt.set(e.clientX/W*2-1,1-e.clientY/Hh*2);ray.setFromCamera(pt,cam);const h=ray.intersectObjects(l)[0];return h?h.object.userData.i:-1};
cv.addEventListener('pointerup',e=>{const s=dn;dn=null;if(!s)return;const dx=e.clientX-s[0],giro=Math.abs(dx)>40?(dx<0?1:-1):0;
 if(N&&Math.abs(ps-1)<=.25){if(giro)return pick(sel+giro);const i=colpito(e,recs.map(r=>r.m));if(i>=0)pick(i===sel?(sel+1)%N:i)}
 else if(NE&&Math.abs(ps-3)<=.25){if(giro)return pickE(selE+giro);const i=colpito(e,locandine.map(r=>r.m));if(i===selE)vediLocandina();else if(i>=0)pickE(i)}});
addEventListener('resize',size);size();document.body.classList.add('ready');requestAnimationFrame(frame)}
}
})();
