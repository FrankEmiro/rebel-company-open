# 8. Problemi e domande

[Indice della guida](README.md) · Precedente: [Pro e app collegate](07-pro.md)

## La pagina non si apre

Apri **http://localhost:4377**. Se non risponde, riavvia l'app (doppio clic sull'icona o sul file `avvia`). Se è già in esecuzione, un secondo clic riapre solo la pagina. Il registro dell'app per Mac è in `~/Library/Logs/RebelCompany.log`.

## «Sviluppatore non identificato» (Mac) o «Windows ha protetto il PC»

I pacchetti non sono firmati con un certificato a pagamento. Mac: clic destro sull'app → *Apri* → *Apri*. Windows: *Ulteriori informazioni* → *Esegui comunque*. Si fa una volta sola.

## Il programma dice che Claude non ha fatto l'accesso

Apri Claude Code una volta e accedi con il tuo abbonamento, oppure usa la guida che si apre al primo avvio. Con più account controlla **Impostazioni → Gestisci gli account…**.

## Il computer è lento

Ogni dipendente che lavora è un processo separato di Claude Code, e ognuno usa memoria.

- Nelle **Impostazioni** abbassa il numero di dipendenti che lavorano insieme.
- Chiudi gli uffici che non usi (il tasto aperto/chiuso).
- Usa il **kit leggero** invece di quello completo.
- Se puoi, tieni la cartella di lavoro fuori da iCloud o Drive: sincronizzare tanti piccoli file rallenta tutto.
- Sul Mac apri *Monitoraggio Attività → Memoria* e guarda il grafico della pressione della memoria: verde va bene, giallo o rosso vuol dire troppi dipendenti insieme.

## Il lavoro si è fermato a metà

Forse è stato raggiunto il limite dell'abbonamento: il lavoro resta in coda e riparte dopo il ripristino. Controlla gli anelli dei **consumi**. Altrimenti premi **Stop** e scrivi al dipendente di proseguire.

## Un dipendente non risponde

Controlla che l'ufficio sia **aperto** e che il dipendente sia attivo (Scheda → Identità). Gli uffici chiusi tengono i messaggi in coda.

## Ho cambiato la cartella di lavoro e il dipendente ha dimenticato tutto

Le sessioni sono legate alla cartella: cambiarla azzera la sessione. Gli appunti restano.

## Due dipendenti si sono rovinati i file a vicenda

Due dipendenti che modificano gli stessi file nello stesso momento possono sovrascriversi: assegna file diversi, oppure dai a chi sviluppa un ramo suo.

## Un aggiornamento cancella i miei dati?

No. I dati stanno fuori dal programma (vedi [Per cominciare](01-per-cominciare.md#dove-si-trovano-le-cose)). Aggiorna quando nessuno lavora: l'aggiornamento riavvia il programma e chiude i lavori in corso.

## Dove segnalo un errore o faccio una domanda?

- Domande e idee: [Discussioni su GitHub](https://github.com/FrankEmiro/rebel-company-open/discussions).
- Errori: [Issues](https://github.com/FrankEmiro/rebel-company-open/issues).
- Problemi di sicurezza: vedi [SECURITY.md](../../../SECURITY.md).
- Aiuto per configurarla nella tua azienda: **info@cyberrebellion.site**.
