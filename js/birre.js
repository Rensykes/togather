// Birre: archivio, etichette e forme. Lo usano sia la visita 3D (app.js) sia il pannello (gestione.js).
window.TG=(()=>{
const COLORI={paglierino:['Paglierino','#f0c95a'],dorata:['Dorata','#e9ac33'],ambrata:['Ambrata','#d07a1a'],rossa:['Rossa','#94401a'],scura:['Scura','#2a130b']};
const FORMATI={b33:{n:'Bottiglia 33',r:.0315,h:.08,y:.028},l33:{n:'Lattina 33',r:.033,h:.098,y:.01},l44:{n:'Lattina 44',r:.033,h:.143,y:.01}};
const ETICHETTE={colori:'Solo colori',foto:'Da una foto',casa:'Loop della casa'};
// si vedono solo finche config.js e vuoto
const ESEMPI=[
 ['b0',{nome:'Loop',birrificio:'To Gather',prezzo:5,formato:'b33',etichetta:'casa',fondo:'#ddd6dc',testo:'#382f31',colore:'ambrata',frase:'La birra della casa. In etichetta c’è lui, l’uomo disco.',dischi:['d0','d4'],disponibile:true,ordine:0}],
 ['b1',{nome:'No Autotune',birrificio:'Boia Brewing',prezzo:6,formato:'l44',etichetta:'colori',fondo:'#1d1a1b',testo:'#e2483a',colore:'dorata',frase:'Per chi le note le vuole vere, anche quelle storte.',dischi:['d2','d6'],disponibile:true,ordine:1}],
 ['b2',{nome:'Palm Sugar',birrificio:'LZO birrificio',prezzo:6,formato:'l44',etichetta:'colori',fondo:'#1f6f73',testo:'#f7d9b8',colore:'ambrata',frase:'Da bere con calma, mentre il lato B finisce.',dischi:['d3','d8'],disponibile:true,ordine:2}],
 ['b3',{nome:'Rude Elf',birrificio:'Clandestin Beer',prezzo:7,formato:'l44',etichetta:'colori',fondo:'#b3202a',testo:'#fff4dc',colore:'rossa',frase:'Quella delle feste. Non chiedere troppo.',dischi:['d1','d5'],disponibile:true,ordine:3}],
 ['b4',{nome:'Maracaibu',birrificio:'Godog',prezzo:6,formato:'l44',etichetta:'colori',fondo:'#eda42a',testo:'#23402c',colore:'paglierino',frase:'Caldo fuori, fresco nel bicchiere.',dischi:['d7','d9'],disponibile:true,ordine:4}]];
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,has=(o,k,d)=>Object.prototype.hasOwnProperty.call(o,k)?k:d;
const leggi=(id,d)=>({id,k:'b',nome:str(d.nome,28)||'Senza nome',birrificio:str(d.birrificio,28),prezzo:Number.isFinite(+d.prezzo)?+d.prezzo:0,formato:has(FORMATI,d.formato,'l44'),etichetta:has(ETICHETTE,d.etichetta,'colori'),
 fondo:hex(d.fondo,'#1f6f73'),testo:hex(d.testo,'#f7d9b8'),colore:has(COLORI,d.colore,'dorata'),frase:str(d.frase,90),dischi:Array.isArray(d.dischi)?d.dischi.filter(x=>typeof x==='string'):[],foto:/^[\w-]{8,64}$/.test(d.foto||'')?d.foto:null,
 ritaglio:Array.isArray(d.ritaglio)&&d.ritaglio.length===4&&d.ritaglio.every(Number.isFinite)?[...d.ritaglio]:[0,0,1,1],disponibile:d.disponibile!==false,ordine:Number.isFinite(d.ordine)?d.ordine:999});
const euro=n=>'€ '+n.toLocaleString('it-IT',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});

// ---------- archivio
const A=window.ARCHIVIO||null,S={stato:'carico',tutte:[],puo:null},ascolta=[]; // puo: true = gestore, false = account senza permessi, null = visitatore
const dillo=()=>ascolta.forEach(f=>f(S)),su=f=>{ascolta.push(f);f(S)};
let letto=0;
async function ricarica(){try{const r=await A.leggi();S.tutte=r.map(d=>leggi(d.id,d)).sort((a,b)=>a.ordine-b.ordine||a.nome.localeCompare(b.nome,'it'));S.stato='ok';letto=Date.now()}catch(e){if(S.stato!=='ok')S.stato='errore'}dillo()}
async function avvia(){
 if(!A){S.stato='esempi';S.tutte=ESEMPI.map(([i,d])=>leggi(i,d));return dillo()}
 A.accesso(p=>{S.puo=p;dillo()});await ricarica();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-letto>60000)ricarica()});
}

// ---------- foto delle etichette
const viste=new Map();
const foto=id=>{if(!id||!A)return Promise.resolve(null);if(!viste.has(id))viste.set(id,fetch(A.urlFoto(id)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>immagine(URL.createObjectURL(b))).catch(()=>{viste.delete(id);return null}));return viste.get(id)};
const immagine=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
let om=null;const omino=immagine('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(document.getElementById('omino')).replace(/currentColor/g,'#382f31').replace('<svg','<svg width="1200" height="1650"'))).then(i=>om=i);

// ---------- etichetta srotolata; il fronte sta a un quarto della larghezza
const W=1536;
function disegna(cv,b,ph){
 const f=FORMATI[b.formato],h=Math.round(W*f.h/(2*Math.PI*f.r));if(cv.width!==W||cv.height!==h){cv.width=W;cv.height=h}
 const x=cv.getContext('2d',{willReadFrequently:true}),mid=W*.25;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
 if(b.etichetta==='casa'){const k=W/1024,y=(h-340*k)/2;x.fillStyle='#ddd6dc';x.fillRect(0,0,W,h);x.setTransform(k,0,0,k,0,y);if(om)x.drawImage(om,140,16,234,322);x.translate(425,170);x.rotate(Math.PI/2);x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#382f31';x.font='900 40px Unbounded, "Arial Black", Arial';x.fillText('TO GATHER',0,-4);x.fillStyle='#cd1b0b';x.fillText('LOOP!',0,44);x.setTransform(1,0,0,1,0,0);return}
 if(b.etichetta==='foto'&&ph){const c=b.ritaglio,nw=ph.naturalWidth,nh=ph.naturalHeight,sx=c[0]*nw,sy=c[1]*nh,sw=Math.max(2,(c[2]-c[0])*nw),sh=Math.max(2,(c[3]-c[1])*nh),lim=78*Math.PI/180,half=Math.round(lim/(2*Math.PI)*W);
  // la foto e gia la proiezione di un cilindro: la srotolo sul davanti, dietro sfumano i colori dei bordi
  for(let i=-half;i<=half;i++){const u=sx+sw/2+(sw/2-1)*Math.sin(i/W*2*Math.PI)/Math.sin(lim);x.drawImage(ph,Math.max(0,Math.min(nw-1,u)),sy,1,sh,(mid+i+W)%W,0,1.5,h)}
  const avg=q=>{const d=x.getImageData(q,0,20,h).data,c=[0,0,0];for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)c[j]+=d[i+j];return c.map(v=>Math.round(v/(d.length/4)))},R=avg(mid+half-26),L=avg((mid-half+6+W)%W),p=mid+half,q=mid-half+W,g=x.createLinearGradient(p,0,q,0);
  g.addColorStop(0,`rgb(${R})`);g.addColorStop(1,`rgb(${L})`);x.fillStyle=g;x.fillRect(p,0,q-p+1,h);return}
 x.fillStyle=b.fondo;x.fillRect(0,0,W,h);const fit=(s,w,z)=>{do{x.font=`900 ${z}px Unbounded, "Arial Black", Arial`;z-=3}while(x.measureText(s).width>w&&z>14)};
 for(const m of[mid,mid+W/2]){x.strokeStyle=x.fillStyle=b.testo;x.globalAlpha=.3;x.lineWidth=h*.03;for(let i=1;i<5;i++){x.beginPath();x.arc(m,h*.86,h*.09*i+h*.04,Math.PI,0);x.stroke()}x.globalAlpha=1;x.textAlign='center';x.textBaseline='middle';
  const ls=[];b.nome.trim().split(/\s+/).forEach(w=>{const l=ls[ls.length-1];l!==undefined&&(l+' '+w).length<9?ls[ls.length-1]+=' '+w:ls.push(w)});const lh=Math.min(h*.17,h*.4/ls.length);ls.forEach((s,i)=>{fit(s,W*.3,lh*.88);x.fillText(s,m,h*.12+lh*(i+.5))});x.font=`700 ${Math.round(h*.055)}px Barlow, Arial`;x.fillText(b.birrificio,m,h*.93,W*.4)}
}
// ---------- bottiglia o lattina, in metri; il fronte guarda +x
let mt=null;
function modello(T,b,cv){
 const M=(c,o)=>new T.MeshStandardMaterial({color:c,...o});mt=mt||{v:M('#22110a',{roughness:.12,envMapIntensity:1.5}),t:M('#cd1b0b',{roughness:.4,metalness:.4}),a:M('#c9c9c6',{roughness:.3,metalness:.9})};
 const f=FORMATI[b.formato],g=new T.Group(),top=f.y+f.h,add=(q,m,y,s=true)=>{const o=new T.Mesh(q,m);o.position.y=y;o.castShadow=s;o.receiveShadow=true;g.add(o);return o};
 const tx=new T.CanvasTexture(cv);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;const lm=M('#fff',{map:tx,roughness:.4,metalness:.1});add(new T.CylinderGeometry(f.r,f.r,f.h,64,1,true),lm,f.y+f.h/2);
 if(b.formato==='b33'){add(new T.LatheGeometry([[0,0],[.029,0],[.031,.006],[.031,.122],[.0285,.138],[.0165,.163],[.0135,.178],[.0125,.21],[.0148,.212],[.0148,.226],[0,.227]].map(a=>new T.Vector2(...a)),48),mt.v,0);add(new T.CylinderGeometry(.0153,.0156,.011,32),mt.t,.222,false)}
 else{add(new T.CylinderGeometry(.027,f.r,.011,48),mt.a,top+.0055);add(new T.CylinderGeometry(f.r,.026,f.y,48),mt.a,f.y/2);add(new T.TorusGeometry(.0262,.0016,10,48),mt.a,top+.011,false).rotation.x=Math.PI/2;const l=add(new T.CylinderGeometry(.007,.007,.0015,24),mt.a,top+.0125,false);l.scale.x=1.5;l.position.x=.006}
 return{g,ridisegna(){tx.needsUpdate=true},butta(){tx.dispose();lm.dispose();g.children.forEach(o=>o.geometry.dispose());g.parent&&g.parent.remove(g)}};
}
return{COLORI,FORMATI,ETICHETTE,S,A,su,avvia,ricarica,leggi,euro,foto,immagine,omino,disegna,modello,dischi:[]};
})();
