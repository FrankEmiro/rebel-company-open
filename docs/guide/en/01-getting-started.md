# 1. Getting started

[Guide index](README.md) · Next: [Your first company](02-first-company.md)

Rebel Company runs on your own computer. You open it in your browser at **http://localhost:4377**, and nothing leaves your machine except what the AI engine you choose sends to its provider (with Claude Code, to Anthropic).

## What you need

- A **Claude subscription** (the one you use with Claude Code). The employees use it, so they consume your limits. It is the main engine; employees can also run on [other models](06-usage-and-models.md#other-models).
- A Mac, a Windows PC (Windows 10 or later) or a Linux computer.
- Nothing else if you use the Mac app or the Windows installer: **Node.js is already inside**.

## Install

Pick the way that suits you. The first two need no terminal.

### Mac app (the easiest)

1. Open the [latest release](https://github.com/FrankEmiro/rebel-company-open/releases/latest) and download the file for your Mac: `RebelCompany-mac-arm64` for an Apple chip, `RebelCompany-mac-x64` for an Intel Mac. Not sure which? Apple menu → *About This Mac*.
2. Unzip it and drag **Rebel Company.app** to the desktop or to *Applications*.
3. Double-click it. The first time macOS may say "unidentified developer": right-click the app → *Open* → *Open*.
4. After a few seconds your browser opens on **http://localhost:4377**.

To turn it off, double-click **Ferma Rebel Company** (in the same zip).

### Windows installer

1. From the [latest release](https://github.com/FrankEmiro/rebel-company-open/releases/latest) download `RebelCompany-win-x64-<version>.zip` and unzip it (right-click → *Extract all*).
2. Double-click **Installa.bat**. It installs for your user only and creates an icon on the desktop.
3. The first time Windows may show a blue "Windows protected your PC" window: click *More info* → *Run anyway*.

### One click from the downloaded folder (Mac, Windows, Linux)

1. On GitHub press *Code → Download ZIP* and unzip it.
2. Install **Node.js 22.5 or later** (nodejs.org, the LTS version) and **Claude Code**, and sign in once.
3. Double-click `avvia.command` (Mac), `avvia.bat` (Windows) or `avvia.sh` (Linux).

### From the terminal

```bash
git clone https://github.com/FrankEmiro/rebel-company-open.git
cd rebel-company-open
npm start
```

## The first start

When the page opens you see a short **getting started guide**. It does three things:

1. **Choose the engine.** Claude Code is the normal choice; if it is not installed, the guide installs it for you. You can also choose Codex, Antigravity or OpenCode.
2. **Sign in** with your Claude subscription.
3. **Write the first message** to the General Management, the top-left employee.

Then open **Settings** and set:

- the **language** (English or Italian: the interface and the employees both follow it);
- the **company name** and, if you like, a **logo**.

<p align="center"><img src="../../screenshots/home.png" alt="The home screen: the company as a building, with departments, offices and employees" width="100%"></p>

## Where things live

| What | Where |
|---|---|
| The program page | http://localhost:4377 (only on this computer) |
| Your data (conversations, notes, tasks) | Mac app: `~/Library/Application Support/RebelCompany`. Windows: `%APPDATA%\RebelCompany`. Terminal: the `data/` folder next to the program |
| The folder employees work in | `Documents/Rebel Company` |

Updating or reinstalling the program never touches your data.

## Updates

The button under **Settings** shows the installed version. When a new one is out it becomes **Update to vX**, with the release notes. Press it, then restart when nobody is working.

> ⚠️ The app has **no login** and listens only on your computer. Never open it to the internet or to a network you do not control.

Next: [Your first company](02-first-company.md)
