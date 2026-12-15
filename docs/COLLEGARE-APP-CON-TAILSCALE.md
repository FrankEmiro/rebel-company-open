# Tailscale per due app Rebel Company

[🇬🇧 English](LINK-WITH-TAILSCALE.md) · 🇮🇹 Italiano

Usalo solo quando i due computer sono **in posti diversi** (un'altra casa o città) e non si vedono. Tailscale dà a ogni computer un indirizzo privato che funziona da qualsiasi posto, senza aprire nulla sul router. Il collegamento vero e proprio è descritto in [COLLEGARE-DUE-APP.md](COLLEGARE-DUE-APP.md).

> I dettagli di Tailscale qui sotto vengono dalla sua documentazione pubblica per come la conoscevamo quando è stata scritta questa guida, non da una prova sul tuo account: se una schermata è diversa, fidati della documentazione di Tailscale. **Il suo piano gratuito è per uso non commerciale**: se lo usi per lavoro controlla le condizioni e i prezzi attuali.

## 1. Installalo su entrambi i computer
1. Scaricalo da tailscale.com/download, installalo e accedi (Google, Microsoft, GitHub o Apple).
2. Controlla che sia collegato (icona nella barra dei menu / area di notifica).
3. Annota l'indirizzo Tailscale di ogni computer (`100.x.y.z`): nel menu di Tailscale, o in un terminale con `tailscale ip -4`.

## 2. Metti i due computer nella stessa rete Tailscale
Scegli una strada:
- **Invita l'altra persona nella tua rete.** Nel pannello di amministrazione (login.tailscale.com) → *Users* → invita la sua email. Accetta e accede con quella.
- **Condividi un solo computer.** Nel pannello → *Machines* → il computer → *Share…* e manda il link. L'altra persona lo accetta e vede solo quel computer. Più ordinato se non fa parte del tuo team.

Il computer che **verrà raggiunto** (quello che crea il codice) deve essere visibile all'altro. Se sono nella stessa rete, va bene uno qualsiasi.

## 3. Controlla che si vedano
Sull'altro computer, in un browser, apri `http://<indirizzo Tailscale del primo>:4378/peer/hello` (4378 è la porta di collegamento di base; usa quella mostrata nell'app).
- `{"error":"token"}` significa che il primo computer è raggiungibile: bene.
- Niente / timeout: Tailscale è spento da un lato, il computer non è ancora condiviso/invitato, oppure il suo firewall blocca l'app: consenti l'app.

## 4. Collega le app
Sul computer che verrà raggiunto: apri **App collegate** e premi **Usa l'indirizzo Tailscale** (o **Attiva il collegamento**: sceglie da solo l'indirizzo Tailscale se Tailscale è attivo). Il pannello deve dire **«Funziona da qualsiasi posto (rete privata)»**. Poi segui [COLLEGARE-DUE-APP.md](COLLEGARE-DUE-APP.md) dal passo 3: crea il codice e incollalo dall'altra parte.

Se prima l'app ascoltava su un altro indirizzo, **crea un nuovo codice**: quello vecchio contiene il vecchio indirizzo.

## Da tenere presente
- Con Tailscale la porta di collegamento non è esposta a internet. Senza, non aprire una porta del router per questo.
- Finora non è stato provato tra due computer veri.
