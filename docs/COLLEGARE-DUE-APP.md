# Collegare due app Rebel Company

[🇬🇧 English](CONNECT-TWO-APPS.md) · 🇮🇹 Italiano

Due app su due computer si possono collegare, senza server. Una volta collegate, **ognuna decide quali dei suoi uffici l'altra può usare**. I dipendenti di un ufficio continuano a lavorare sul computer che lo possiede, con l'abbonamento Claude di quel computer: l'altra app è una finestra su di loro.

> **Stato della funzione:** costruita e provata tra due copie dell'app sullo stesso computer. **Non** è ancora stata provata tra due computer veri né su internet, e la cifratura (vedi sotto) è codice nostro che nessuno ha rivisto. La prima prova vera è anche una prova di questa guida: dicci cosa non è chiaro.

## 1. Dov'è l'altro computer?

Da qui dipende tutto. Il collegamento lo apre un'app verso l'altra, quindi **almeno una delle due deve poter essere raggiunta dall'altra**.

| Situazione | Cosa serve |
|---|---|
| **Stesso posto**: stessa Wi-Fi, stessa rete d'ufficio, o reti collegate tra loro | Niente da installare. |
| **Posti diversi**: un'altra casa, un'altra città, ogni computer dietro il proprio router | I due computer devono vedersi: **Tailscale** (o una rete privata simile) su entrambi. Senza, nessuno dei due può chiamare l'altro. |
| Un computer ha un indirizzo pubblico e una porta del router aperta | Funziona, ma espone una porta a internet: vedi *Sicurezza*. |

Gli indirizzi privati (`192.168.x.x`, `10.x.x.x`) esistono solo dentro una rete. Un codice che ne contiene uno funziona solo per i computer che lo raggiungono. Se provi e l'app dice che non raggiunge l'altra, o usi Tailscale oppure **crei il codice sull'altra app** (passo 3).

## 2. Attiva il collegamento
Apri **App collegate** (l'icona del collegamento). Premi **Attiva il collegamento**. L'app sceglie l'indirizzo Tailscale se Tailscale è attivo, altrimenti l'indirizzo della rete locale, e il pannello ti dice, in parole semplici, chi può raggiungerla. Se installi Tailscale dopo, premi **Usa l'indirizzo Tailscale**.

Se il sistema chiede di consentire le connessioni in entrata, consenti.

## 3. Collegati (un codice, in una direzione qualsiasi)
Il codice lo crea **una sola** delle due app: quella che l'altra riesce a raggiungere.

1. Su quell'app: *Collegati a un'altra app* → *Voglio dare un codice all'altra app* → scrivi un nome per l'altra app → **Crea codice**.
2. Premi **Copia il messaggio con le istruzioni** e mandalo all'altra persona **in privato** (non in un gruppo). Il codice vale **una volta sola** e scade dopo **24 ore**.
3. Sull'altra app: *Ho un codice* → incolla → **Collegati**.

Le due app compaiono come una scheda in **App collegate**, con un pallino verde. Se il pallino è arancione l'app è ancora in attesa; la scheda dice se qualcuno ha provato ed è stato rifiutato o se nessuno è arrivato (di solito è un problema di rete).

Se incollando compare «non riesco a raggiungere l'altra app», scambia i ruoli: crea il codice sull'app che ha fallito e incollalo nell'altra.

## 4. Scegli cosa condividere
Collegarsi **non condivide nulla**. Nella scheda di ogni app:

- **I loro uffici**: gli uffici che condividono con te. Compaiono nel tuo elenco uffici con l'icona del collegamento. Se non ce ne sono, puoi premere **Chiedi di condividere un ufficio**.
- **Condividi i miei uffici con …**: spunta gli uffici da prestare e i diritti:
  - nient'altro spuntato: possono **leggere** l'ufficio;
  - *Può anche scrivere messaggi e note*: possono parlare ai tuoi dipendenti e aggiungere note. I messaggi arrivano segnati come provenienti dalla loro app, **ma i tuoi dipendenti possono agire su di essi entro i loro permessi: dallo solo a chi consideri come te stesso.** Non possono mai approvare proposte né cambiare impostazioni;
  - *Può chiedere file*: possono sfogliare le cartelle dell'ufficio e chiedere file; approvi ogni richiesta.

Le modifiche valgono subito. Togli tutte le spunte per smettere di condividere.

## 5. Come si usa
- **Chat e note**: come in qualsiasi ufficio. I messaggi scritti dall'altra app compaiono nella tua chat.
- **File**: *File dalle app collegate* → *Sfoglia* → *Chiedilo*. Il proprietario riceve una notifica e sceglie *Consenti questo file*, *Consenti tutta la cartella* o *Rifiuta*. Il file arriva in `data/peer-downloads/` (pulsante *Mostra nella cartella*).
- **Inviare un file**: *Invia un file* → destinazione e file. Chi riceve accetta o rifiuta e sceglie dove salvarlo. Fino a 100 MB.
- **Tra dipendenti**: `msg Nome@app:ufficio "testo"`. Il comando `offices` elenca gli uffici delle app collegate con i loro indirizzi. «Accetta messaggi da quest'app» deve essere spuntato dal lato che riceve (spento di base: ogni messaggio sveglia un dipendente e usa l'abbonamento di quel computer).
- **Chi l'ha scritto**: i messaggi scritti dall'altra app arrivano ai tuoi dipendenti segnati «dall'app collegata «X» (NON il titolare)»; nessuno può spacciarsi per te.
- **I loro consumi**: dentro un ufficio che ti è stato prestato, la barra in alto mostra anche **gli anelli dell'abbonamento dell'app che lo presta** (tratteggiati, con il suo nome) accanto ai tuoi, perché quei dipendenti usano il suo abbonamento. Condivide solo le percentuali e la quota di quell'ufficio.
- **Dipendenti**: nella sezione **Dipendenti**, **Invia a…** manda una copia di un tuo dipendente a un'app collegata; aspetta nei suoi **Ricevuti** finché non lo accetta. Mai la conversazione né le tue credenziali.
- **Cambi di rete**: se un computer cambia Wi-Fi, prende un nuovo indirizzo o accende/spegne Tailscale, le due app si ritrovano da sole, senza un nuovo codice. Sulla stessa rete l'app che accetta dice «ci sono» ogni 10 secondi (UDP, porta dell'app + 2, con solo un'etichetta ricavata dal segreto dell'abbinamento), e ogni app tiene tutti gli indirizzi dell'altra da provare a turno.
- Il computer che possiede un ufficio deve essere **acceso e con l'app avviata**: i dipendenti girano lì.

## 6. Scollegare
**Scollega** sulla scheda chiude il collegamento da entrambi i lati (se l'altra app è online; altrimenti rimuovilo anche lì). Togliere tutte le spunte degli uffici ferma solo la condivisione.

## Sicurezza
- **Il collegamento è cifrato dall'app**: scambio di chiavi temporanee mescolato con il segreto monouso del codice, poi ogni messaggio è cifrato e autenticato (AES-256-GCM). Chi non ha il codice non può entrare, né leggere o modificare il traffico. Al primo collegamento il codice viene sostituito da un segreto permanente.
- **È codice nostro e nessun altro lo ha rivisto.** Finché non succede, non affidarti solo a quello: meglio Tailscale (o un'altra VPN/tunnel) che aprire una porta del router verso internet.
- **Non aprire una porta del router verso internet per questo.** Chiunque su internet potrebbe raggiungere la porta di collegamento dell'app e provare a collegarsi. Una rete privata come Tailscale la tiene irraggiungibile dagli estranei.
- Collegarsi non cede nulla; la condivisione è esplicita, per ufficio, con i diritti. Proposte, impostazioni, definizione dei dipendenti e azioni protette non passano mai da un collegamento. In lettura vengono nascosti prompt, comandi e contenuto delle proposte. Ogni trasferimento di file è approvato dal proprietario che riceve e i file non vengono mai eseguiti.
- I codici e i segreti stanno in `data/` con permessi solo per il proprietario. Chi può leggere la tua cartella `data/` può usare i tuoi collegamenti.
- Un collegamento è sicuro quanto la persona e il computer dall'altra parte.
- Ogni modifica e tentativo è registrato in `data/peer.log` (visibile nel pannello sotto *Attività recente dei collegamenti*).

## Se non funziona
| Sintomo | Causa probabile |
|---|---|
| «non riesco a raggiungere l'altra app a …» | I due computer non si vedono: reti diverse. Usa Tailscale su entrambi, o crea il codice sull'altra app. |
| La scheda del codice resta arancione, «nessuno ha ancora provato a collegarsi» | Uguale: l'altro computer non raggiunge questo. |
| «Tentativo rifiutato da …» | Il codice è già stato usato, ha più di 24 ore, o è stato scritto male: creane uno nuovo. |
| La scheda dice «non collegata: … ECONNREFUSED» | L'app dal lato raggiungibile è spenta o il suo collegamento è spento. Dopo un cambio di rete di solito le app si ritrovano entro un minuto (servono entrambe alla versione 0.13.2 o successiva); se non succede, riattiva il collegamento lì e crea un nuovo codice. |
| «la porta … è già in uso» | Un altro programma usa la porta del collegamento: cambiala in *Avanzate: indirizzo e porta*, poi **Applica**. |
| L'ufficio c'è ma i dipendenti non rispondono | È chiuso sul computer del proprietario, oppure quel computer è occupato o al limite d'uso. |
| Una scheda continua a dire «rifiutato» dopo che l'altro ha scollegato | L'altra app ha rimosso il collegamento mentre la tua era spenta: premi **Scollega** sulla tua scheda. |

## Collegamenti vecchi
I collegamenti creati prima di questa versione (a senso unico, con codice `RC1.`) funzionano ancora e compaiono in *Collegamenti vecchi a senso unico*. Sono in `http` semplice: usali solo dentro una rete privata. Per i dettagli di Tailscale vedi [COLLEGARE-APP-CON-TAILSCALE.md](COLLEGARE-APP-CON-TAILSCALE.md).
