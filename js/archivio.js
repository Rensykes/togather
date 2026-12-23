// Tutto ciò che parla con Supabase sta in questo file: birre, foto e accesso.
// Per usare un altro servizio basta rifare window.ARCHIVIO con le stesse funzioni.
{
const c=window.CONFIG||{},url=String(c.url||'').trim().replace(/\/+$/,''),chiave=String(c.chiave||'').trim();
const segreta=k=>{if(k.startsWith('sb_secret_'))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch(e){return false}};
if(segreta(chiave))console.error('config.js contiene la chiave SEGRETA. Toglila, revocala su Supabase e usa quella "publishable".');
else if(url&&chiave&&window.supabase){
 const sb=supabase.createClient(url,chiave,{auth:{detectSessionInUrl:false}}),SEC='etichette',CAMPI='id,nome,birrificio,prezzo,formato,etichetta,fondo,testo,colore,frase,dischi,ritaglio,foto,disponibile,ordine';
 const tempo=()=>AbortSignal.timeout?AbortSignal.timeout(12000):undefined;
 const errore=(e,stato)=>{const t=String(e.code||e.statusCode||stato||''),m=String(e.message||'');return{code:t==='42501'||t==='403'||stato===403?'permesso':t==='PGRST301'||t==='PGRST303'||t==='401'||stato===401?'accesso':t==='23514'?'dati':t==='413'?'pesante':'rete',message:m}};
 const bene=r=>{if(r.error)throw errore(r.error,r.status);return r.data};
 // una regola di sicurezza che blocca una modifica non dà errore: restituisce zero righe
 const una=r=>{const d=bene(r);if(!d||!d.length)throw{code:'permesso',message:'nessuna riga modificata'};return d[0].id};
 window.ARCHIVIO={
  leggi:async()=>{let q=sb.from('birre').select(CAMPI).order('ordine');const s=tempo();if(s)q=q.abortSignal(s);return bene(await q)},
  aggiungi:async d=>una(await sb.from('birre').insert(d).select('id')),
  cambia:async(id,d)=>una(await sb.from('birre').update(d).eq('id',id).select('id')),
  elimina:async id=>una(await sb.from('birre').delete().eq('id',id).select('id')),
  caricaFoto:async blob=>{const id=crypto.randomUUID();bene(await sb.storage.from(SEC).upload(id,blob,{contentType:'image/jpeg',cacheControl:'31536000'}));return id},
  eliminaFoto:async id=>bene(await sb.storage.from(SEC).remove([id])),
  urlFoto:id=>`${url}/storage/v1/object/public/${SEC}/${encodeURIComponent(id)}`,
  entra:async(email,password)=>{const{error}=await sb.auth.signInWithPassword({email,password});if(error)throw{code:error.code==='invalid_credentials'?'credenziali':error.status===429?'troppi':'rete',message:error.message}},
  esci:()=>sb.auth.signOut({scope:'local'}),
  // f riceve: null = nessuno ha fatto accesso, false = account senza permessi, true = gestore
  accesso:f=>{sb.auth.onAuthStateChange((ev,s)=>{if(ev==='TOKEN_REFRESHED')return;setTimeout(async()=>{if(!s)return f(null);const r=await sb.from('gestori').select('utente').eq('utente',s.user.id);f(r.error?null:r.data.length>0)},0)})}
 };
}
}
