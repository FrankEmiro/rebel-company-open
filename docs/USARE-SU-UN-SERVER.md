# Usare Rebel Company su un server

[🇬🇧 English](RUN-ON-A-SERVER.md) · 🇮🇹 Italiano

Per chi non vuole tenere acceso il proprio computer. Rebel Company gira su un piccolo server Linux sempre acceso, i dipendenti AI lavorano anche a computer spento e tu lo apri da browser o da telefono. La versione che gira sul tuo computer resta identica.

> **Stato: nuova.** È stata provata su un computer normale (accesso, frase sbagliata, blocco dopo cinque tentativi, nessun accesso senza login). Lo script di installazione è controllato nella sintassi ma **non ancora eseguito su un server vero**: se un passo non va, il messaggio dice cosa fare, e vogliamo saperlo.

## Cosa serve
- Un server Linux con **Ubuntu o Debian**, almeno **4 GB di RAM** più circa 0,25 GB per ogni dipendente che lavora insieme agli altri. Va bene un VPS di qualsiasi fornitore.
- Il tuo **abbonamento Claude** (non una chiave API). Fai l'accesso a Claude Code **una sola volta, sul server**, e i dipendenti usano quell'abbonamento come sul tuo computer. L'account è personale: non condividerlo con altre persone (vedi i termini di Anthropic).
- Facoltativo, **consigliato**: un account gratuito [Tailscale](https://tailscale.com) per raggiungere il server in privato. Il piano gratuito è per uso non commerciale: se lo usi per lavoro controlla le condizioni attuali.

## Installazione (un comando)
Collegati al server con SSH ed esegui:

```bash
curl -fsSL https://raw.githubusercontent.com/FrankEmiro/rebel-company-open/main/packaging/install-server.sh -o install-server.sh
sudo bash install-server.sh --tailscale
```

Installa Node.js, crea un utente `rebel`, scarica il programma in `/opt/rebel-company`, installa Claude Code per quell'utente, ti chiede di scegliere una **frase d'accesso** (12 caratteri o più) e installa un servizio che riparte da solo. Se vuoi, leggi lo script prima di lanciarlo: è corto.

Poi:
1. `sudo tailscale up` e fai l'accesso. Installa Tailscale anche sul tuo computer e sul telefono, con lo stesso account.
2. `sudo systemctl restart rebel-company`
3. Accedi a Claude una volta: `sudo -u rebel -H bash -lc claude`, scrivi `/login` e segui il link.

## Aprirlo
- **Con Tailscale:** dal computer o dal telefono apri `http://<indirizzo Tailscale del server>:4377` (sul server `tailscale ip -4` lo mostra). La pagina chiede la frase d'accesso. Il server non è visibile da internet.
- **Senza Tailscale (tunnel SSH):** lancia lo script senza `--tailscale`. L'app ascolta solo sul server stesso. Dal tuo computer: `ssh -L 4377:localhost:4377 tu@tuo-server`, poi apri `http://localhost:4377`. Non serve il login perché nel tunnel entri solo tu.

## Regole che ti proteggono
- Quando l'app ascolta su un indirizzo diverso dal server stesso, **non parte senza frase d'accesso**.
- Cinque frasi sbagliate bloccano quell'indirizzo per 15 minuti. Cambiando la frase tutti devono rifare l'accesso: `sudo -u rebel env OFFICE_DATA=/var/lib/rebel-company node /opt/rebel-company/bin/set-passphrase.js`.
- **Non aprire mai la porta sul firewall a tutto internet.** Senza HTTPS la frase viaggerebbe in chiaro. Tailscale cifra la strada. Se usi un altro modo (un tuo dominio con HTTPS), metti davanti un reverse proxy con certificato.
- I dipendenti eseguono comandi sul server con i permessi dell'utente `rebel`, non come root. La cassaforte sta in `/var/lib/rebel-company`.

## Cosa cambia su un server
- Non c'è uno schermo: le finestre del terminale non si aprono e i pulsanti che aprono Finder o la finestra delle cartelle non funzionano. Scrivi invece il percorso della cartella.
- Le cartelle dei progetti stanno **sul server**. Per metterci dei file usa il pulsante **File**, `scp`, `git`, oppure chiedi a un dipendente di scaricarli.
- **Niente browser per i dipendenti.** «Claude in Chrome» richiede un Chrome con l'estensione e i tuoi accessi: un server non li ha, quindi non funziona nulla che ne dipenda (social, siti dove sei collegato). Ricerca sul web e lettura di pagine non lo richiedono, e file, testi e codice funzionano come al solito. Gli strumenti collegati al tuo account Claude (posta, Drive) dipendono dal login di Claude fatto su quel server.
- **File dal browser:** il pulsante **File** (colonna a sinistra) apre la cartella di progetto dell'ufficio sul server: sfogli, scarichi, carichi (i file grandi a pezzi, un file esistente non viene mai sovrascritto) e crei cartelle. I file nascosti e la cartella dei dati dell'app non si vedono.
- I file scritti dai dipendenti stanno nella cartella di progetto dell'ufficio sul server (di norma `/home/rebel/Documents/Rebel Company`); i dati dell'app (dipendenti, messaggi, cassaforte, frase) sono in `/var/lib/rebel-company`.
- Dietro un proxy (un tuo dominio con HTTPS) avvia l'app con `OFFICE_TRUST_PROXY=1`: altrimenti tutti i visitatori sembrano il proxy e cinque errori di chiunque bloccano l'accesso per tutti.
- Le note vocali sono trascritte dal processore del server: lente su un server piccolo.

## Portare sul server la tua azienda locale
Non riparti da zero: nell'app sul tuo computer apri **Impostazioni → Sposta su un altro computer o su un server**, spunta «Includi anche i file delle cartelle di lavoro» se li vuoi, premi **Prepara il file** e scaricalo. Nella pagina del server apri la stessa finestra, scegli il file e premi **Importa e riavvia**.
- Porta uffici, dipendenti, messaggi, compiti, programmazioni, volti e **conversazioni** dei dipendenti (così si ricordano). Le cartelle vengono ricreate dentro la cartella di progetto del server.
- **Non** porta la cassaforte, la licenza e l'accesso a Claude: riempi di nuovo la cassaforte e fai il login di Claude sul server.
- L'importazione sostituisce quello che c'è sul server; una copia dei vecchi dati resta in `data/backups/before-import-*`, e se qualcosa va storto non cambia nulla.

## Aggiornare e copia di sicurezza
- Aggiornare: premi **Aggiorna** nell'app (dalla versione 0.155.1; nessuno deve lavorare). Se hai una versione più vecchia, la prima volta usa il comando: `sudo -u rebel git -C /opt/rebel-company pull --ff-only && sudo systemctl restart rebel-company`.
- Copia di sicurezza: copia `/var/lib/rebel-company` (database, cassaforte, impostazioni).
- Registro: `journalctl -u rebel-company -n 50`.

## Collaboratori sul server (modulo Pro «Team access»)

Con il modulo Pro **Team access** installato, ogni persona che inviti entra dallo stesso indirizzo con **il suo nome e una frase d'accesso che crei tu**. La pagina di accesso mostra un campo *nome* in più (tu lo lasci vuoto e usi la tua frase).

- Nella pagina del modulo scegli gli uffici e gli agenti che vede, i progetti in sola lettura, le cartelle e i tipi di file, e un limite di messaggi al giorno. Non vede mai Impostazioni, cassaforte, aggiornamenti o altri uffici: il server rifiuta quelle richieste, non solo lo schermo.
- La frase viene generata per te e la vedi **una sola volta**. Consegnala tu alla persona. Se la perde, ne crei una nuova: la vecchia e gli accessi aperti smettono subito di funzionare. Puoi anche mettere in pausa o rimuovere una persona quando vuoi.
- Cinque frasi sbagliate bloccano quel nome (e quell'indirizzo) per 15 minuti. Tutto quello che fa è nel registro attività del modulo.
- Prima di dare accesso al tuo abbonamento Claude, controlla i termini di Anthropic per il tuo piano: quello che scrivono i collaboratori viene eseguito con l'account Claude di questo server.
