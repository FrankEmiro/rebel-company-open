# 1. Per cominciare

[Indice della guida](README.md) · Prossima: [La tua prima azienda](02-prima-azienda.md)

Rebel Company gira sul tuo computer. La apri nel browser su **http://localhost:4377** e niente esce dalla tua macchina, tranne quello che il motore AI scelto invia al suo fornitore (con Claude Code, ad Anthropic).

## Cosa ti serve

- Un **abbonamento Claude** (lo stesso che usi con Claude Code). I dipendenti lo usano, quindi consumano i tuoi limiti. È il motore principale; i dipendenti possono usare anche [altri modelli](06-consumi-e-modelli.md#altri-modelli).
- Un Mac, un PC Windows (Windows 10 o successivo) o un computer Linux.
- Nient'altro se usi l'app per Mac o l'installatore per Windows: **Node.js è già dentro**.

## Installare

Scegli il modo che preferisci. I primi due non richiedono il terminale.

### App per Mac (la più semplice)

1. Apri l'[ultima versione](https://github.com/FrankEmiro/rebel-company-open/releases/latest) e scarica il file per il tuo Mac: `RebelCompany-mac-arm64` per i chip Apple, `RebelCompany-mac-x64` per i Mac Intel. Non sai quale hai? Menu Apple → *Informazioni su questo Mac*.
2. Decomprimilo e trascina **Rebel Company.app** sul desktop o in *Applicazioni*.
3. Fai doppio clic. La prima volta macOS può dire «sviluppatore non identificato»: clic destro sull'app → *Apri* → *Apri*.
4. Dopo qualche secondo il browser si apre su **http://localhost:4377**.

Per spegnerla, doppio clic su **Ferma Rebel Company** (nello stesso zip).

### Installatore per Windows

1. Dall'[ultima versione](https://github.com/FrankEmiro/rebel-company-open/releases/latest) scarica `RebelCompany-win-x64-<versione>.zip` e decomprimilo (clic destro → *Estrai tutto*).
2. Doppio clic su **Installa.bat**. Si installa solo per il tuo utente e crea un'icona sul desktop.
3. La prima volta Windows può mostrare una finestra blu «Windows ha protetto il PC»: clic su *Ulteriori informazioni* → *Esegui comunque*.

### Un clic dalla cartella scaricata (Mac, Windows, Linux)

1. Su GitHub premi *Code → Download ZIP* e decomprimi.
2. Installa **Node.js 22.5 o successivo** (nodejs.org, versione LTS) e **Claude Code**, ed effettua l'accesso una volta.
3. Doppio clic su `avvia.command` (Mac), `avvia.bat` (Windows) o `avvia.sh` (Linux).

### Dal terminale

```bash
git clone https://github.com/FrankEmiro/rebel-company-open.git
cd rebel-company-open
npm start
```

## Il primo avvio

Quando la pagina si apre trovi una breve **guida di avvio**. Fa tre cose:

1. **Scegli il motore.** Claude Code è la scelta normale. Se non è installato, la guida lo installa per te. Puoi scegliere anche Codex, Antigravity o OpenCode.
2. **Accedi** con il tuo abbonamento Claude.
3. **Scrivi il primo messaggio** alla Direzione, il dipendente in alto a sinistra.

Poi apri le **Impostazioni** e scegli:

- la **lingua** (italiano o inglese: la seguono sia l'interfaccia sia i dipendenti);
- il **nome dell'azienda** e, se vuoi, un **logo**.

<p align="center"><img src="../../screenshots/home.png" alt="La home: l'azienda come un palazzo, con reparti, uffici e dipendenti" width="100%"></p>

## Dove si trovano le cose

| Cosa | Dove |
|---|---|
| La pagina del programma | http://localhost:4377 (solo su questo computer) |
| I tuoi dati (conversazioni, appunti, compiti) | App Mac: `~/Library/Application Support/RebelCompany`. Windows: `%APPDATA%\RebelCompany`. Terminale: la cartella `data/` accanto al programma |
| La cartella dove lavorano i dipendenti | `Documenti/Rebel Company` |

Aggiornare o reinstallare il programma non tocca mai i tuoi dati.

## Aggiornamenti

Il pulsante sotto le **Impostazioni** mostra la versione installata. Quando ne esce una nuova diventa **Aggiorna a vX**, con le note. Premilo, poi riavvia quando nessuno sta lavorando.

> ⚠️ L'app **non ha login** e ascolta solo sul tuo computer. Non aprirla mai a internet o a una rete che non controlli.

Prossima: [La tua prima azienda](02-prima-azienda.md)
