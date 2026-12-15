# Connect two Rebel Company apps

🇬🇧 English · [🇮🇹 Italiano](COLLEGARE-DUE-APP.md)

Two apps on two computers can be connected, with no server. Once connected, **each side decides which of its offices the other one may use**. The employees of an office keep working on the computer that owns it, with that computer's Claude subscription: the other app is a window on them.

> **State of this feature:** built and tried between two copies of the app on one computer. It has **not** been tried yet between two real computers or over the internet, and the encryption (see below) is our own code that nobody has reviewed. The first real test is also a test of this guide: tell us what is unclear.

## 1. Where is the other computer?

This decides everything. The link is opened by one app towards the other, so **at least one of the two must be reachable by the other**.

| Situation | What you need |
|---|---|
| **Same place**: same Wi-Fi, same office network, or networks joined together | Nothing to install. |
| **Different places**: another home, another city, each computer behind its own router | Both computers need to see each other: **Tailscale** (or a similar private network) on both. Without it neither computer can call the other. |
| One computer has a public address and a forwarded router port | Works, but it exposes a port to the internet: see *Safety*. |

Private addresses (`192.168.x.x`, `10.x.x.x`) only exist inside one network. A code that contains one works only for computers that can reach it. If you try and the app says it cannot reach the other one, either use Tailscale or **create the code on the other app instead** (see step 3).

## 2. Turn linking on
Open **Linked apps** (the link icon). Press **Turn on linking**. The app picks the Tailscale address if Tailscale is running, otherwise your local network address, and the panel tells you, in plain words, who can reach it. If you install Tailscale later, press **Use the Tailscale address**.

If the system asks whether to allow incoming connections, allow it.

## 3. Connect (one code, either direction)
Only **one** of the two apps needs to create a code: the one the other can reach.

1. On that app: *Connect to another app* → *I want to give a code to the other app* → write a name for the other app → **Create code**.
2. Press **Copy message with instructions** and send it to the other person **privately** (not in a group chat). The code works **once** and expires in **24 hours**.
3. On the other app: *I have a code* → paste → **Connect**.

The two apps now appear as a card in **Connected apps**, with a green dot. If the dot is orange, the app is still waiting; the card says whether anyone tried and was refused or nobody reached it yet (usually a network problem).

If pasting fails with “cannot reach the other app”, swap roles: create the code on the app that failed, and paste it in the other one.

## 4. Choose what to share
Connecting shares **nothing**. In each app's card:

- **Their offices**: the offices they share with you. They appear in your office list with a link icon. If there are none, you can press **Ask them to share an office**.
- **Share my offices with …**: tick the offices to lend, and the rights:
  - nothing else ticked: they can **read** the office;
  - *Can also write messages and notes*: they can talk to your employees and add notes. Messages arrive marked as coming from their app, **but your employees can act on them within their permissions: give this only to someone you trust as yourself.** They can never approve proposals or change settings;
  - *Can ask for files*: they can browse the office folders and ask for files; you approve each request.

Changes apply at once. Untick everything to stop sharing.

## 5. Using it
- **Chat and notes**: as in any office. Messages written from the other app show in your chat.
- **Files**: *Files from linked apps* → *Browse* → *Ask for it*. The owner gets a notification and chooses *Allow this file*, *Allow its whole folder* or *Deny*. The file lands in `data/peer-downloads/` (button *Show in folder*).
- **Sending a file**: *Send a file* → destination and file. The receiver accepts or denies and picks where to save it. Up to 100 MB.
- **Between employees**: `msg Name@app:office "text"`. The `offices` command lists the offices of connected apps with their addresses. “Accept messages from this app” must be ticked on the receiving side (off by default: every message wakes one employee and uses that computer's subscription).
- **Who wrote it**: messages written from the other app reach your employees marked “from the linked app “X” (NOT the owner)”; nobody can pass for you.
- **Their usage**: inside an office lent to you, the top bar also shows **the lending app's subscription rings** (dashed, with its name) next to yours, because those employees use its subscription. It shares only the percentages and that office's share.
- **Employees**: in the **Employees** section, **Send to…** sends a copy of one of your employees to a connected app; it waits in their **Received** until they accept. Never the conversation or your credentials.
- **Network changes**: if one computer changes Wi-Fi, gets a new address or turns Tailscale on or off, the two apps find each other again by themselves, with no new code. On the same network the accepting app says “I am here” every 10 seconds (UDP, app port + 2, carrying only a tag made from the pairing's secret), and each app keeps all the other's addresses to try in turn.
- The computer that owns an office must be **awake and running the app**: the employees run there.

## 6. Disconnect
**Disconnect** on the card ends the connection on both sides (if the other app is online; otherwise remove it there too). Unticking all offices only stops sharing.

## Safety
- **The connection is encrypted by the app**: an ephemeral key exchange mixed with the one-time secret of the code, then every message is encrypted and authenticated (AES-256-GCM). Someone without the code cannot join, read or change the traffic. The code is replaced by a permanent secret at the first connection.
- **That is our own code and has not been reviewed by anyone else.** Until it is, do not rely on it alone: prefer Tailscale (or another VPN/tunnel) over opening a router port to the internet.
- **Do not forward a router port to the internet for this.** Anyone on the internet could then reach the app's link port and try to connect. A private network such as Tailscale keeps it unreachable by strangers.
- Connecting gives nothing away; sharing is explicit, per office, with rights. Proposals, settings, employee definitions and protected actions never go through a connection. Reading hides prompts, commands and proposal contents. Every file transfer is approved by the receiving owner and files are never run.
- The codes and secrets are stored in `data/` with owner-only permissions. Whoever can read your `data/` folder can use your connections.
- A connection is only as safe as the person and the computer on the other side.
- Every change and attempt is logged in `data/peer.log` (shown in the panel under *Recent link activity*).

## If it does not work
| Symptom | Likely cause |
|---|---|
| “cannot reach the other app at …” | The two computers do not see each other: different networks. Use Tailscale on both, or create the code on the other app. |
| The code card stays orange, “nobody has tried to connect yet” | Same: the other computer cannot reach this one. |
| “refused attempt from …” | The code was already used, is older than 24 hours, or was typed wrongly: create a new one. |
| Card shows “not connected: … ECONNREFUSED” | The app on the reachable side is off or its link is off. After a network change the apps normally find each other again within a minute (both need version 0.13.2 or later); if they do not, turn linking on there and create a new code. |
| “port … is already in use” | Another program uses the link port: change it under *Advanced: address and port*, then **Apply**. |
| The office is there but the employees do not answer | It is closed on the owner's computer, or that computer is busy or at its usage limit. |
| A card keeps saying “refused” after the other side disconnected | The other app removed the connection while yours was off: press **Disconnect** on your card. |

## Older links
Links made before this version (one-way, with an `RC1.` code) still work and appear under *Older one-way links*. They are plain `http`: use them only inside a private network. To use Tailscale details, see [LINK-WITH-TAILSCALE.md](LINK-WITH-TAILSCALE.md).
