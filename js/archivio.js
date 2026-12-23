// Tutto ciò che parla con Supabase sta in questo file: tabelle, immagini e accesso.
// Per usare un altro servizio basta rifare window.ARCHIVIO con le stesse funzioni.
{
const c=window.CONFIG||{},url=String(c.url||'').trim().replace(/\/+$/,''),chiave=String(c.chiave||'').trim();
const segreta=k=>{if(k.startsWith('sb_secret_'))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch(e){return false}};
if(segreta(chiave))console.error('config.js contiene la chiave SEGRETA. Toglila, revocala su Supabase e usa quella "publishable".');
else if(url&&chiave){
 // la libreria di Supabase serve solo per accedere e scrivere: la carica gestione.html, non il sito
 const sb=window.supabase?supabase.createClient(url,chiave,{auth:{detectSessionInUrl:false}}):null;
 const errore=(e,stato)=>{const t=String(e.code||e.statusCode||stato||''),m=String(e.message||'');return{code:t==='42501'||t==='403'||stato===403?'permesso':t==='PGRST301'||t==='PGRST303'||t==='401'||stato===401?'accesso':/^2(3514|2)/.test(t)?'dati':t==='413'?'pesante':'rete',message:m}};
 const bene=r=>{if(r.error)throw errore(r.error,r.status);return r.data};
 // una regola di sicurezza che blocca una modifica non dà errore: restituisce zero righe
 const una=r=>{const d=bene(r);if(!d||!d.length)throw{code:'permesso',message:'nessuna riga modificata'};return d[0].id};
 // anche i browser senza AbortSignal.timeout smettono di aspettare
 const scade=ms=>{if(AbortSignal.timeout)return AbortSignal.timeout(ms);const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal};
 const testate=async()=>{const s=sb&&(await sb.auth.getSession()).data.session;return{apikey:chiave,...(s?{Authorization:'Bearer '+s.access_token}:{})}};
 window.ARCHIVIO={
  // Supabase restituisce al massimo 1000 righe per volta
  async leggi(tabella,ordine){const tutte=[];for(let da=0;;da+=1000){const r=await fetch(`${url}/rest/v1/${tabella}?select=*&order=${ordine},id&limit=1000&offset=${da}`,{headers:await testate(),signal:scade(8000)});
   if(!r.ok)throw errore(await r.json().catch(()=>({})),r.status);const d=await r.json();tutte.push(...d);if(d.length<1000)return tutte}},
  aggiungi:async(tabella,d)=>una(await sb.from(tabella).insert(d).select('id')),
  cambia:async(tabella,id,d)=>una(await sb.from(tabella).update(d).eq('id',id).select('id')),
  elimina:async(tabella,id)=>una(await sb.from(tabella).delete().eq('id',id).select('id')),
  caricaFoto:async(sezione,blob)=>{const id=crypto.randomUUID();bene(await sb.storage.from(sezione).upload(id,blob,{contentType:'image/jpeg',cacheControl:'31536000'}));return id},
  eliminaFoto:async(sezione,id)=>bene(await sb.storage.from(sezione).remove([id])),
  urlFoto:(sezione,id)=>`${url}/storage/v1/object/public/${sezione}/${encodeURIComponent(id)}`,
  entra:async(email,password)=>{const{error}=await sb.auth.signInWithPassword({email,password});if(error)throw{code:error.code==='invalid_credentials'?'credenziali':error.status===429?'troppi':'rete',message:error.message}},
  esci:()=>sb.auth.signOut({scope:'local'}),
  // f riceve: null = nessuno ha fatto accesso, false = account senza permessi, true = gestore
  accesso:f=>{sb.auth.onAuthStateChange((ev,s)=>{if(ev==='TOKEN_REFRESHED')return;setTimeout(async()=>{if(!s)return f(null);const r=await sb.from('gestori').select('utente').eq('utente',s.user.id);f(r.error?null:r.data.length>0)},0)})}
 };
}
}
