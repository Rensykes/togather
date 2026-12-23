# To Gather, il sito

Visita 3D del locale, elenco di dischi e birre, locandine degli eventi e un'area gestione per aggiornare tutto.
È un sito statico: gira su GitHub Pages così com'è, senza compilare niente. Dati, immagini e accessi stanno su Supabase.

Finché `config.js` è vuoto il sito funziona lo stesso, con dischi e birre di esempio.

## 1. Mettere online il sito

1. Nel repository apri **Settings > Pages**.
2. In **Source** scegli **Deploy from a branch**, poi il branch `main` e la cartella `/ (root)`. Salva.
3. Dopo qualche minuto l'indirizzo compare nella stessa pagina: `https://NOME.github.io/REPOSITORY/`.

Con un account gratuito il repository deve essere pubblico.

## 2. Creare l'archivio

1. Crea un progetto su [supabase.com](https://supabase.com), scegliendo una regione europea.
2. Apri **SQL Editor**, incolla tutto `supabase/1-archivio.sql` ed esegui.
3. Fai lo stesso con `supabase/3-dischi-e-eventi.sql`.
4. In **Authentication > Users** crea un account per ogni persona che gestirà le birre, con email e password, già confermato.
5. Sempre nel SQL Editor incolla `supabase/2-gestori.sql`, sostituisci le email di esempio con quelle vere ed esegui. In fondo compare l'elenco delle persone autorizzate. Non salvare le email vere su GitHub.
6. Nelle impostazioni di **Authentication** disattiva **Allow new users to sign up**. È una precauzione in più: chi non è tra i gestori non può comunque modificare niente.

## 3. Collegare i due

In `config.js` scrivi i due valori del progetto e salva su `main`:

- `url`: il Project URL, tipo `https://abcdefgh.supabase.co`
- `chiave`: la **Publishable key** (Settings > API Keys)

La chiave publishable è fatta per i siti pubblici. **La chiave secret (o service_role) non va mai messa qui**: se succede, revocala subito su Supabase.

## 4. Area gestione

Birre, dischi ed eventi si aggiornano da `gestione.html`. Il sito non la nomina da nessuna parte: si apre solo con il link privato, `gestione.html#CHIAVE`, e poi con email e password. Senza la chiave giusta la pagina dice "Pagina non trovata".

Il link serve a non mostrare l'ingresso. A proteggere i dati sono l'accesso e i permessi sul database.

**Cambiare la chiave.** Scegline una lunga e casuale, calcola la sua impronta SHA-256 e mettila in `config.js` alla voce `gestione`. Nella console del browser, su una pagina https:

```js
crypto.subtle.digest('SHA-256',new TextEncoder().encode('LA-NUOVA-CHIAVE')).then(b=>console.log([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')))
```

Non scrivere mai la chiave vera nel repository, che è pubblico.

- **Birre:** etichetta disegnata o da una foto, abbinamenti con i dischi, "Esaurita" per toglierla dalla visita.
- **Dischi:** copertina disegnata o da una foto. Nella vasca 3D ne stanno 40, i più recenti davanti. "Venduto" lo toglie dal sito senza cancellarlo.
- **Eventi:** locandina caricata o disegnata, e le bozze che vedono solo i gestori. Il giorno dopo la data l'evento lascia il posto al successivo; se non ce ne sono altri resta l'ultimo passato.

`dischi.json` serve solo quando `config.js` è vuoto.

## Prima di far girare il link

- Correggere birre, prezzi e dischi dall'area gestione: ora sono di esempio.
- Confermare gli orari in `index.html`.
- Togliere da `index.html` la riga `noindex` (tiene il sito fuori da Google) e la scritta "Sito in preparazione".

## Da sapere

- Il sito risponde su `togather.bytebakehouseinc.xyz`: il nome sta nel file `CNAME`, il record DNS su Cloudflare. Non cancellare il file.
- Cloudflare tiene in memoria script e stili per qualche ora. Quando ne modifichi uno, aumenta il numero `?v=` in `index.html` e `gestione.html`, così i visitatori ricevono subito quello nuovo.
- Quando qualcuno condivide il link, WhatsApp e i social mostrano `img/condivisione.jpg` (1200×630) e i testi `og:` in cima a `index.html`. Se cambia il dominio vanno aggiornati anche lì.
- Il piano gratuito di Supabase mette in pausa i progetti con poca attività per una settimana. Se succede, il sito resta visibile ma senza birre: si riattiva dal pannello di Supabase.
- GitHub Pages non è ammesso per siti rivolti soprattutto alle vendite online. Per un e-commerce serve un altro hosting: basta copiare questi file.
- La lista dei visitatori resta nel loro browser. Il negozio la riceve solo se premono "Chiedi al banco su WhatsApp" e inviano il messaggio, già scritto. Il numero sta in `config.js`, alla voce `whatsapp`: se è vuoto la lista sparisce dal sito.

## I file

| File | Cosa contiene |
|---|---|
| `index.html` | testi, stile e struttura |
| `config.js` | collegamento a Supabase |
| `gestione.html` | area gestione |
| `dischi.json` | dischi di esempio, senza archivio |
| `js/app.js` | visita 3D, elenco, atrio con le locandine |
| `js/birre.js`, `js/dischi.js`, `js/eventi.js` | come si leggono e si disegnano |
| `js/gestione.js`, `js/anteprima.js` | editor e anteprima 3D |
| `js/archivio.js` | tutto ciò che parla con Supabase |
| `js/base.js` | attrezzi comuni |
| `css/` | caratteri e stile dell'area gestione |
| `lib/`, `font/` | librerie e caratteri, con le loro licenze |
| `supabase/` | file SQL da eseguire una volta |
