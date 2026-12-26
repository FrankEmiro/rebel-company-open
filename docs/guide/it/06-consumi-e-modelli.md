# 6. Consumi e costi

[Indice della guida](README.md) · Precedente: [Sicurezza, strumenti e chiavi](05-sicurezza-e-strumenti.md) · Prossima: [Pro e app collegate](07-pro.md)

## Guarda quanto consumi

I dipendenti lavorano con il tuo abbonamento Claude, quindi usano i tuoi limiti (non c'è un conto a consumo). Gli anelli dei **consumi** mostrano il limite delle 5 ore e quello settimanale, divisi per ufficio, con la percentuale che indica Claude Code.

<p align="center"><img src="../../screenshots/usage.png" alt="Consumi dell’abbonamento: limiti delle 5 ore e settimanale, con l’ora in cui ripartono" width="100%"></p>

Con più account Claude, ognuno ha i suoi indicatori.

## Perché i dipendenti costano poco

- **Non costano mentre aspettano.** Un dipendente non è un programma acceso.
- **La memoria sta negli appunti.** Ciò che conta è salvato negli appunti, quindi una conversazione lunga si può riassumere senza perderlo.
- **Compattazione.** Le conversazioni lunghe vengono riassunte subito dopo un lavoro o durante una pausa, finché la cache di Claude è ancora calda. Prima, il dipendente salva negli appunti ciò che conta.
- **Kit leggero.** Si caricano solo gli strumenti che spunti.
- **Impegno per dipendente.** I ruoli semplici possono usare un impegno più basso.
- **Niente messaggi di cortesia.** I dipendenti sanno che ogni messaggio sveglia un collega e costa.

In **Scheda → Sessione** vedi la dimensione di ogni conversazione e di ogni risveglio.

## I freni

Nelle **Impostazioni** puoi limitare quanti dipendenti lavorano insieme, quanto può essere lunga una catena di messaggi e quanti risvegli ci sono ogni ora. Un pulsante **Stop** ferma tutti. Quando si raggiunge il limite dell'abbonamento il lavoro resta in coda e riparte da solo dopo il ripristino.

## Altri modelli

Un dipendente può usare **qualsiasi modello di OpenRouter** al posto di Claude, con una tua chiave e **fuori dall'abbonamento Claude**.

1. Crea una chiave su [openrouter.ai](https://openrouter.ai) e aggiungi credito.
2. **Impostazioni → Altri modelli**: incolla la chiave, premi **Prova**, poi **Installa OpenCode**.
3. Nella **Scheda → Lavoro** del dipendente scegli **Motore → OpenCode** e scrivi il nome del modello.

Utile per lavori semplici su modelli più economici. Questi dipendenti inviano ciò che leggono e scrivono a OpenRouter e al fornitore del modello.

## Codex e Antigravity

Un dipendente può usare anche i **modelli di OpenAI** con la CLI Codex, o i **modelli di Google** con la CLI Antigravity, con il tuo account ChatGPT o Google.

1. Installa il programma e accedi (le **Impostazioni** dicono se è pronto, nelle sezioni **Codex** e **Antigravity**).
2. Nella **Scheda → Lavoro** del dipendente scegli il **Motore**.

**Strumenti e skill.** Ogni motore ha i suoi. In **Scheda → Strumenti** vedi quello che è installato nel motore di quel dipendente (Codex, Antigravity o OpenCode) e spunti cosa può usare: niente si attiva da solo. I collegamenti dell’account Claude (Gmail, Drive, Chrome…) funzionano solo con Claude Code. Una skill nella cartella condivisa `~/.agents/skills` è proposta a tutti e tre; Antigravity ne mostra comunque il nome al dipendente anche se non spuntata, ma rifiuta di aprirla.

Questi due motori sono nuovi. Ciò che questi dipendenti leggono e scrivono va a OpenAI o a Google.

## Un modello sul tuo computer

<p align="center"><img src="../../screenshots/local-model.png" alt="Impostazioni: Modello locale con i pulsanti Ollama e LM Studio" width="100%"></p>

In **Impostazioni → Modello locale** premi **Ollama** o **LM Studio**, poi dai al dipendente un modello che inizia con `local/`. Nessuna chiave, niente da pagare a consumo. Usa un modello robusto: quelli piccoli spesso non riescono a lavorare.

Prossima: [Pro e app collegate](07-pro.md)
