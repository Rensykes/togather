// Da dove arrivano i dischi. Per ora da dischi.json, una lista di prova.
// Per cambiare fonte (Discogs, foglio, archivio) basta riscrivere leggiDischi():
// deve restituire una lista di {id, artista, titolo, anno, genere, prezzo o null, vasca: true se va nella vasca 3D}.
{
const leggiDischi=()=>fetch('dischi.json').then(r=>{if(!r.ok)throw new Error('dischi '+r.status);return r.json()});
const testo=(v,n)=>typeof v==='string'?v.slice(0,n):'';
TG.pronti=leggiDischi().catch(()=>leggiDischi()).catch(()=>[]).then(l=>{TG.tuttiDischi=l.map(d=>({id:String(d.id),k:'d',who:testo(d.artista,80),t:testo(d.titolo,120)||'Senza titolo',y:d.anno||'',g:testo(d.genere,40),p:Number.isFinite(d.prezzo)?TG.euro(d.prezzo):'',v:d.vasca===true}));TG.dischi=TG.tuttiDischi.filter(d=>d.v).slice(0,40)});
}
