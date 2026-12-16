# Piano: centro notifiche di Rebel Company (schema da approvare)

Stato: decisioni del titolare prese (campanella in alto accanto a Keeper; agente-finito ≥ 60 s; avvisi sul computer con pulsante; telefono dopo). Passo 1 fatto nella 0.88.0.

## Cosa c'è oggi
- Solo toast che spariscono (richieste file e uffici delle app collegate, file ricevuti, progetti/agenti ricevuti) e un puntino sul pulsante «Linked apps».
- Nessun avviso quando un agente finisce un lavoro; nessun elenco da riguardare; niente avvisi sul computer.
- Le richieste dei collaboratori (modulo Collaboratori) compaiono solo sulla pagina del modulo, se è aperta.

## Idea in una frase
Una campanella sola in alto, con un numero. Dentro, una lista breve: in cima ciò che chiede una **decisione** (con i pulsanti già lì), sotto le **novità**. Un clic su una voce porta direttamente nel punto giusto.

## Cosa entra nella lista
**Da decidere** (restano finché non rispondi):
- richiesta di un collaboratore di aprire un file → «Solo questa volta / Consenti la cartella / Rifiuta» dentro la campanella;
- file chiesto o inviato da un'app collegata → Accetta / Rifiuta;
- un'app collegata chiede di condividere un ufficio;
- proposte del Direttore (modifiche all'azienda) → Apri / Applica;
- aggiornamento disponibile.

**Novità** (si segnano lette con un clic o da sole quando le guardi):
- un agente ha finito un lavoro → clic: si apre quell'ufficio, si seleziona l'agente, si scorre al suo ultimo messaggio;
- un compito passa in revisione o fatto;
- app collegate: file ricevuto, progetto o agente ricevuto, ufficio condiviso (raggruppati per azienda: «Zodiaco Co. · 3 novità»);
- un collaboratore si è collegato / ha scritto in un ufficio temporaneo.

## Regole per non disturbare
- «Agente ha finito» solo se il lavoro è durato almeno 60 secondi e tu non stai già guardando la sua chat (pagina visibile con quella chat aperta = nessun avviso).
- Più fini dello stesso agente si fondono in una sola voce.
- Avvisi sul computer (finestrina di sistema) solo con la pagina nascosta e solo per «Da decidere» e «Agente ha finito». Si attivano con un pulsante, mai da soli.
- Interruttore «Non disturbare» e possibilità di zittire un tipo di avviso.
- Titolo della scheda con il numero: «(3) Rebel Company».
- Niente suono per impostazione predefinita.

## Come si costruisce (tre passi, ognuno una release)
1. **Core**: tabella `notifications` nel database (le voci restano dopo il riavvio), campanella in alto, lista con azioni, «agente ha finito» con clic-focus, le richieste delle app collegate già esistenti spostate dentro (i toast restano come anteprima).
2. **API per i moduli**: i moduli Pro possono creare una voce con i suoi pulsanti. Così Collaboratori manda le richieste di file nella campanella.
3. **Telefono**: avvisi anche a pagina chiusa (richiede PWA + notifiche push; più lavoro, solo se serve).

## Limite da conoscere
Oggi le richieste dei collaboratori vengono gestite dalla pagina del modulo aperta nel browser (è lei il «ponte» col telefono del collaboratore). Per rispondere dalla campanella della pagina principale servono due strade: o la pagina principale carica anche il ponte del modulo, o il ponte passa nel server (già in elenco come miglioria). Finché non c'è, la campanella può mostrare la richiesta e portarti alla pagina Collaboratori con un clic, ma non rispondere da sola.

## Fatto nella 0.88.0 (passo 1)
Campanella, elenco su disco (notifications.json), «agente ha finito» con clic-focus, richieste e file delle app collegate, proposte del Direttore, «Non disturbare», avvisi sul computer, numero nel titolo. Il modulo può creare voci con core.notify. Non fatto: zittire un tipo singolo, pulsanti di risposta dentro la campanella (passo 2), telefono (passo 3).
