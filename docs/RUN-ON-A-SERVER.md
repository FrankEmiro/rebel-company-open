# Run Rebel Company on a server

🇬🇧 English · [🇮🇹 Italiano](USARE-SU-UN-SERVER.md)

For people who do not want to keep their own computer on. Rebel Company runs on a small Linux server that stays on, your AI employees keep working with your computer off, and you open it from a browser or a phone. The version that runs on your own computer stays exactly as it is.

> **Status: new.** It was tested on a normal computer (login, wrong passphrase, lock after five attempts, no access without login). The install script has been checked for syntax but **not yet run on a real server**: if a step fails, the message says what to do, and we want to hear about it.

## What you need
- A Linux server with **Ubuntu or Debian**, at least **4 GB of RAM**, plus about 0.25 GB for every employee that works at the same time. A VPS from any provider is fine.
- Your **Claude subscription** (not an API key). You sign in to Claude Code **once, on the server**, and the employees use that subscription, as on your computer. An account is personal: do not share it with other people (see Anthropic's terms).
- Optional, **recommended**: a free [Tailscale](https://tailscale.com) account to reach the server privately. Its free plan is for non-commercial use: check its current terms if you use it for business.

## Install (one command)
Connect to the server with SSH and run:

```bash
curl -fsSL https://raw.githubusercontent.com/FrankEmiro/rebel-company-open/main/packaging/install-server.sh -o install-server.sh
sudo bash install-server.sh --tailscale
```

It installs Node.js, creates a user called `rebel`, downloads the program to `/opt/rebel-company`, installs Claude Code for that user, asks you to choose an **access passphrase** (12 characters or more) and installs a service that restarts by itself. Read the script before running it if you wish: it is short.

Then:
1. `sudo tailscale up` and sign in. Install Tailscale on your computer and phone too and sign in with the same account.
2. `sudo systemctl restart rebel-company`
3. Sign in to Claude once: `sudo -u rebel -H bash -lc claude`, then type `/login` and follow the link.

## Open it
- **With Tailscale:** from your computer or phone open `http://<the server's Tailscale address>:4377` (`tailscale ip -4` on the server shows it). The page asks for the passphrase. The server is not visible from the internet.
- **Without Tailscale (SSH tunnel):** run the script without `--tailscale`. The app then listens only on the server itself. From your computer: `ssh -L 4377:localhost:4377 you@your-server`, then open `http://localhost:4377`. No login is needed because only you can enter the tunnel.

## Rules that protect you
- When the app listens on anything other than the server itself, **it refuses to start without a passphrase**.
- Five wrong passphrases lock that address for 15 minutes. Changing the passphrase logs everyone out: `sudo -u rebel env OFFICE_DATA=/var/lib/rebel-company node /opt/rebel-company/bin/set-passphrase.js`.
- **Never open the port on the firewall to the whole internet.** Without HTTPS the passphrase would travel in the clear. Tailscale encrypts the road. If you use another way (your own domain with HTTPS), put a reverse proxy with a certificate in front.
- The employees run commands on the server with the `rebel` user's rights, not as root. The vault stays in `/var/lib/rebel-company`.

## What works differently on a server
- There is no screen: terminal windows do not open, and the buttons that open Finder or a folder window do not work. Write the path of the folder instead.
- Your projects' folders live **on the server**. To put files there use the **Files** button, `scp`, `git`, or ask an employee to download them.
- **No browser for the employees.** "Claude in Chrome" needs a Chrome with the extension and your logins: a server has none, so nothing that depends on it (social networks, sites where you are logged in) works there. Web search and reading pages do not need it, and files, texts and code work as usual. Connectors of your Claude account (mail, Drive) depend on the Claude login done on that server.
- **Files from the browser:** the **Files** button (left column) opens the office's project folder on the server: browse, download, upload (big files in pieces, an existing file is never overwritten) and create folders. Hidden files and the app's data folder are not shown.
- Files the employees write are in the office's project folder on the server (by default `/home/rebel/Documents/Rebel Company`); the app's own data (employees, messages, vault, passphrase) is in `/var/lib/rebel-company`.
- Behind a reverse proxy (your own domain with HTTPS) start the app with `OFFICE_TRUST_PROXY=1`: otherwise every visitor looks like the proxy and five wrong tries from anyone lock the login for everybody.
- Voice notes are transcribed on the server's processor: slow on a small server.

## Move your local company to the server
You do not start from zero: in the app on your computer open **Settings → Move to another computer or server**, tick "Include the files of the working folders" if you want them too, click **Prepare the file** and download it. On the server's page open the same window, choose the file and click **Import and restart**.
- It carries offices, employees, messages, tasks, schedules, faces and the **conversations** of the employees (so they remember). The folders are re-created under the server's project folder.
- It does **not** carry the vault, the licence or the Claude sign-in: fill the vault again and sign in to Claude on the server.
- The import replaces what is on the server; a copy of the old data stays in `data/backups/before-import-*`, and if something goes wrong nothing is changed.

## Update and backup
- Update: press **Update** in the app (from version 0.155.1; nobody should be working). On an older version, the first time use: `sudo -u rebel git -C /opt/rebel-company pull --ff-only && sudo systemctl restart rebel-company`.
- Backup: copy `/var/lib/rebel-company` (database, vault, settings).
- Log: `journalctl -u rebel-company -n 50`.

## Team members on the server (Pro module "Team access")

With the Pro module **Team access** installed, each person you invite signs in at the same address with **their own name and a passphrase that you create**. The login page then shows an extra *name* field (you leave it empty and use your own passphrase).

- In the module's page you choose the offices and agents they see, read-only projects, folders and file types, and a limit of messages per day. They never see Settings, the vault, updates or other offices; the server refuses those requests, not only the screen.
- The passphrase is generated for you and shown **once**. Hand it to the person yourself. If it is lost, make a new one: the old one and every open session stop working at once. You can also pause or remove a person at any time.
- Five wrong passphrases lock that name (and that address) for 15 minutes. Everything they do is in the module's activity record.
- Before giving people access to your Claude subscription, check Anthropic's terms for your plan: what your team members write is run with the Claude account of this server.
