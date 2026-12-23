// Collegamento a Supabase. Senza questi due valori il sito funziona lo stesso, con birre di esempio.
// Si trovano nel progetto Supabase: "Project URL" e "Publishable key" (Settings > API Keys).
// La chiave "publishable" è fatta per stare in un sito pubblico.
// NON mettere mai qui la chiave "secret" (o "service_role"): darebbe a chiunque pieno accesso ai dati.
window.CONFIG={
  url:'https://aebxeqkxywpuclybhzhb.supabase.co',
  chiave:'sb_publishable_S_rTnap9xcmAoOjCu4KtTQ_Lxb83guD',
  // Impronta (SHA-256) della chiave che completa il link privato: gestione.html#CHIAVE.
  // La chiave vera non è scritta qui. Per cambiarla vedi il README.
  gestione:'fcdce828887496f263865ee8226bda21fdd158ff3e68068f8d8dca6a6451001f',
  // Numero WhatsApp del negozio: prefisso internazionale e numero, solo cifre.
  // Se è vuoto, la lista da chiedere al banco sparisce dal sito.
  whatsapp:'393714458311'
};
