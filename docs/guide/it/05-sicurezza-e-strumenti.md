# 5. Sicurezza, strumenti e chiavi

[Indice della guida](README.md) · Precedente: [Organizzare](04-organizzare.md) · Prossima: [Consumi e costi](06-consumi-e-modelli.md)

## Le regole che ti proteggono

- Nessuno cambia i **propri** permessi, nemmeno il Direttore.
- **Assunzioni, nuovi permessi, nuovi strumenti e cancellazione di file** arrivano a te come proposta con ogni dettaglio e un avviso sul rischio. I piani hanno una casella per ogni passo.
- Di base i dipendenti non possono usare `sudo`, `rm`, `git push`, `git reset --hard` né `git add -A`.
- I messaggi dicono chi li ha scritti, quindi un'altra app o un collega non può spacciarsi per te.

## I permessi

Apri **Scheda → Permessi** di un dipendente.

<p align="center"><img src="../../screenshots/permissions.png" alt="La sezione Permessi: interruttori per lettura, modifica, terminale e web" width="100%"></p>

Quattro interruttori: **leggere file**, **modificare e creare file**, **qualsiasi comando del terminale**, **cercare sul web**. Ogni altra regola è una etichetta con una spiegazione in parole semplici. Un ricercatore che può solo leggere? Spegni gli altri.

Un dipendente può anche essere limitato a una **cartella di lavoro**, e chi sviluppa può lavorare nel **suo ramo git con il push bloccato**.

## Le approvazioni

Le proposte compaiono in alto. Controlla cosa cambia (le aggiunte in verde, le rimozioni barrate), poi **Approva**, oppure rispondi in chat per modificarla. Se non fai nulla, non succede nulla.

## Cancellare i file

Il comando `rm` non esiste. Se un file deve sparire, il dipendente lo propone e tu approvi; il file va nel **Cestino** e si può recuperare. Documenti di istruzioni, README, indici e `package.json` non si possono mai cancellare così.

## Strumenti: connessioni e skill

Apri **Scheda → Strumenti**.

<p align="center"><img src="../../screenshots/skills.png" alt="La sezione Strumenti: kit leggero o completo, connessioni e skill" width="100%"></p>

- **Kit leggero** (consigliato): il dipendente carica solo le connessioni e le skill che spunti. Risparmia molti token.
- **Kit completo**: tutto, compreso Claude in Chrome. Solo per chi ne ha davvero bisogno.
- Le **connessioni** sono i servizi che un dipendente può usare (Gmail, Drive, Calendar, Chrome, Slack, Notion…). Per aggiungerne una premi **Nuova connessione**: il Direttore legge la documentazione, ti spiega cosa verrà eseguito, aspetta il tuo sì e la installa.
- Le **skill** sono istruzioni scritte che il dipendente segue. Cercale su GitHub (in ordine di stelle, con anteprima prima di installare) o scrivi le tue con **Nuova skill**. Installa solo skill di cui ti fidi.

Puoi **salvare un kit** con un nome e applicarlo ad altri dipendenti con un clic.

## La Cassaforte

Password e chiavi API vanno nella **Cassaforte** (barra laterale), mai in chat.

<p align="center"><img src="../../screenshots/vault.png" alt="La Cassaforte con le credenziali, ognuna consentita solo ad alcuni dipendenti" width="100%"></p>

1. Premi **Nuova** e scrivi un nome come una variabile d'ambiente (`STRIPE_KEY`), il valore e a cosa serve.
2. Scegli **chi può usarla**: interi uffici o singoli dipendenti. Una chiave nuova non è usata da nessuno finché non scegli.
3. I dipendenti la ricevono come variabile d'ambiente e non la vedono mai in chat; se compare, appare come `[NOME]`.

Quando un dipendente ha bisogno di una chiave che non ha, in chat compare una **scheda**. Premi **Inserisci il valore** e scrivilo in una finestra separata: non entra mai nella conversazione.

La Cassaforte è cifrata sul tuo computer (Portachiavi di macOS o DPAPI di Windows). Puoi importare un file `.env` o crearne uno in una cartella di progetto.

> Un dipendente che può eseguire comandi può leggere le chiavi che gli sono state date. Dai ogni chiave solo a chi ne ha bisogno.

## Cosa esce dal tuo computer

Solo ciò che il tuo Claude Code invia ad Anthropic, più ciò che scegli di condividere con un'app collegata. I dipendenti che usano un altro modello (OpenRouter) inviano ciò che leggono o scrivono a quel fornitore: non usarli per dati riservati.

Prossima: [Consumi e costi](06-consumi-e-modelli.md)
