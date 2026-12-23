# To Gather, il sito

Visita 3D del locale, elenco di dischi e birre, pannello per gestire le birre.
È un sito statico: gira su GitHub Pages così com'è, senza compilare niente. Birre, foto e accessi stanno su Supabase.

Finché `config.js` è vuoto il sito funziona lo stesso, con cinque birre di esempio.

## 1. Mettere online il sito

1. Nel repository apri **Settings > Pages**.
2. In **Source** scegli **Deploy from a branch**, poi il branch `main` e la cartella `/ (root)`. Salva.
3. Dopo qualche minuto l'indirizzo compare nella stessa pagina: `https://NOME.github.io/REPOSITORY/`.

Con un account gratuito il repository deve essere pubblico.

## 2. Creare l'archivio

1. Crea un progetto su [supabase.com](https://supabase.com), scegliendo una regione europea.
2. Apri **SQL Editor**, incolla tutto `supabase/1-archivio.sql` ed esegui.
3. In **Authentication > Users** crea un account per ogni persona che gestirà le birre, con email e password, già confermato.
4. Sempre nel SQL Editor incolla `supabase/2-gestori.sql`, sostituisci le email di esempio con quelle vere ed esegui. In fondo compare l'elenco delle persone autorizzate. Non salvare le email vere su GitHub.
5. Nelle impostazioni di **Authentication** disattiva **Allow new users to sign up**. È una precauzione in più: chi non è tra i gestori non può comunque modificare niente.

## 3. Collegare i due

In `config.js` scrivi i due valori del progetto e salva su `main`:

- `url`: il Project URL, tipo `https://abcdefgh.supabase.co`
- `chiave`: la **Publishable key** (Settings > API Keys)

La chiave publishable è fatta per i siti pubblici. **La chiave secret (o service_role) non va mai messa qui**: se succede, revocala subito su Supabase.

## 4. Gestire le birre

In fondo al sito clicca **Area gestione** (oppure aggiungi `#gestione` all'indirizzo) ed entra. Dopo l'accesso trovi **Gestisci le birre** anche in alto, o dentro Elenco sul telefono.

## Dischi

L'elenco sta in `dischi.json` ed è **di prova**. Una riga per disco; `"vasca": true` lo mette nella vasca 3D (massimo 40), `"prezzo": null` mostra "Prezzo al banco". Non cambiare gli `id` già usati: le birre li usano per gli abbinamenti.
Per leggere i dischi da un'altra fonte si cambia solo `js/dischi.js`.

## Prima di far girare il link

- Correggere birre, prezzi e dischi: ora sono di esempio.
- Confermare orari ed eventi in `index.html`.
- Togliere da `index.html` la riga `noindex` (tiene il sito fuori da Google) e la scritta "Sito in preparazione".

## Da sapere

- Il piano gratuito di Supabase mette in pausa i progetti con poca attività per una settimana. Se succede, il sito resta visibile ma senza birre: si riattiva dal pannello di Supabase.
- GitHub Pages non è ammesso per siti rivolti soprattutto alle vendite online. Per un e-commerce serve un altro hosting: basta copiare questi file.
- "Metti da parte" salva la scelta solo nel browser di chi visita, non avvisa il negozio.

## I file

| File | Cosa contiene |
|---|---|
| `index.html` | testi, stile e struttura |
| `config.js` | collegamento a Supabase |
| `dischi.json` | elenco dei dischi |
| `js/app.js` | visita 3D ed elenco |
| `js/birre.js` | etichette e forme di bottiglie e lattine |
| `js/gestione.js` | pannello e accesso |
| `js/archivio.js` | tutto ciò che parla con Supabase |
| `lib/`, `font/` | librerie e caratteri, con le loro licenze |
| `supabase/` | file SQL da eseguire una volta |
