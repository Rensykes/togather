// Eventi: come si leggono e come si disegna una locandina quando non c'è l'immagine.
{
const {str,hex,idFoto}=TG;
const leggi=d=>({id:String(d.id),titolo:str(d.titolo,60)||'Senza titolo',data:/^\d{4}-\d\d-\d\d$/.test(d.data||'')?d.data:'',ora:/^\d\d:\d\d$/.test(d.ora||'')?d.ora:'',descrizione:str(d.descrizione,240),fondo:hex(d.fondo,'#cd1b0b'),testo:hex(d.testo,'#f4f1ea'),foto:idFoto(d.foto),pubblicato:d.pubblicato!==false});
const giorno=s=>{const[a,m,g]=s.split('-').map(Number);return new Date(a,m-1,g)},maiuscola=s=>s.charAt(0).toUpperCase()+s.slice(1);
// la data di oggi a Bari, qualunque sia il fuso di chi guarda
const oggi=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const passato=e=>e.data<oggi();
const quando=e=>e.data?maiuscola(giorno(e.data).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+(e.ora?', ore '+e.ora:''):'Data da scegliere';

function locandina(cv,e,ph){
 if(ph){const w=ph.naturalWidth||ph.width,h=ph.naturalHeight||ph.height,k=Math.min(1,1100/Math.max(w,h));cv.width=Math.round(w*k);cv.height=Math.round(h*k);cv.getContext('2d').drawImage(ph,0,0,cv.width,cv.height);return}
 const W=800,H=1130,x=cv.getContext('2d');cv.width=W;cv.height=H;x.fillStyle=e.fondo;x.fillRect(0,0,W,H);x.fillStyle=x.strokeStyle=e.testo;
 // il disco che sorge dal basso
 x.save();x.lineWidth=5;for(let r=150;r<=390;r+=30){x.globalAlpha=r%60?.35:.8;x.beginPath();x.arc(W/2,H-70,r,Math.PI,0);x.stroke()}x.globalAlpha=1;x.beginPath();x.arc(W/2,H-70,112,Math.PI,0);x.fill();x.fillStyle=e.fondo;x.beginPath();x.arc(W/2,H-70,20,Math.PI,0);x.fill();x.restore();
 x.fillRect(0,H-70,W,70);x.fillStyle=e.fondo;x.textAlign='left';x.textBaseline='middle';x.font=`900 25px ${TG.TITOLI}`;x.fillText('TO GATHER',56,H-34);x.textAlign='right';x.font='700 25px Barlow, Arial';x.fillText('Via Pasubio 192, Bari',W-56,H-34);
 x.fillStyle=e.testo;x.textAlign='left';x.textBaseline='alphabetic';
 if(e.data){const g=giorno(e.data);x.font=`900 150px ${TG.TITOLI}`;const n=String(g.getDate());x.fillText(n,50,190);const l=62+x.measureText(n).width+14;x.font='700 46px Barlow, Arial';x.fillText(maiuscola(g.toLocaleDateString('it-IT',{weekday:'long'})),l,120);x.fillText(maiuscola(g.toLocaleDateString('it-IT',{month:'long'}))+(e.ora?', '+e.ora:''),l,180)}
 // il titolo va a capo e si restringe finché sta in quattro righe
 const parole=e.titolo.split(/\s+/);let z=104,righe;do{z-=4;x.font=`900 ${z}px ${TG.TITOLI}`;righe=[''];for(const p of parole){const u=righe[righe.length-1],t=u?u+' '+p:p;x.measureText(t).width<=W-108||!u?righe[righe.length-1]=t:righe.push(p)}}while(z>30&&(righe.length*z*1.08>370||righe.some(r=>x.measureText(r).width>W-108)));
 righe.forEach((r,i)=>x.fillText(r,54,268+z*.8+i*z*1.08));
}
TG.eventi=TG.raccolta({tabella:'eventi',ordine:'data',leggi,ordina:(a,b)=>a.data<b.data?-1:a.data>b.data?1:a.ora<b.ora?-1:1,esempi:()=>[{id:'e0',titolo:'Dervishi T.',data:'2026-04-30',descrizione:'Cronache Sonore di Bari. Ingresso libero.'}]});
Object.assign(TG,{locandina,passato,quando,oggi});
}
