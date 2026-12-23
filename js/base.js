// Basi comuni al sito e all'area gestione: raccolte di dati, immagini, piccoli attrezzi.
window.TG=(()=>{
const A=window.ARCHIVIO||null;
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,scelta=(o,k,d)=>Object.prototype.hasOwnProperty.call(o,k)?k:d,idFoto=v=>/^[\w-]{8,64}$/.test(v||'')?v:null;
const euro=n=>'€ '+n.toLocaleString('it-IT',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});

// Una raccolta è una tabella dell'archivio. stato: carico, ok, errore, oppure esempi se config.js è vuoto.
function raccolta({tabella,ordine,leggi,ordina,esempi}){
 const S={stato:'carico',tutte:[]},ascolta=[],dillo=()=>ascolta.forEach(f=>f(S));let letto=0;
 const ricarica=async()=>{try{const r=A?await A.leggi(tabella,ordine):await esempi();S.tutte=r.map(leggi).sort(ordina);S.stato=A?'ok':'esempi';letto=Date.now()}catch(e){if(S.stato==='carico')S.stato='errore'}dillo();return S};
 // chi torna sulla pagina dopo un po' trova i dati aggiornati
 const segui=()=>document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-letto>60000)ricarica()});
 return{tabella,S,su:f=>{ascolta.push(f);f(S)},ricarica,segui,leggi,trova:id=>S.tutte.find(r=>r.id===id)||null};
}

const immagine=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
const viste=new Map();
const foto=(sezione,id)=>{if(!id||!A)return Promise.resolve(null);if(!viste.has(id))viste.set(id,fetch(A.urlFoto(sezione,id)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>immagine(URL.createObjectURL(b))).catch(()=>{viste.delete(id);return null}));return viste.get(id)};
const omino=immagine('img/omino.svg');

const TITOLI='Unbounded, "Arial Black", Arial';
// riduce il carattere finché la scritta sta nella larghezza
const stringi=(x,s,w,z)=>{do{x.font=`900 ${z}px ${TITOLI}`;z-=2}while(x.measureText(s).width>w&&z>14);return z+2};
return{A,str,hex,scelta,idFoto,euro,raccolta,immagine,foto,omino,TITOLI,stringi};
})();
