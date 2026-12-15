# /rebel — your team of agents inside Claude Code

A free mod for [Claude Code](https://code.claude.com) (version 2.1.287 or later). You work in Claude Code, your [Rebel Company](../../README.md) team works next to you: see, approve and delegate without changing window.

## What you get

- **A line that is always there**: how many approvals are waiting, tasks to review, employees working.
- **Notifications** when an employee asks for your approval, finishes something to review or writes to you.
- **A panel** (`/rebel`) with approvals (Approve and Reject buttons), task board, messages, team (give a job to anyone) and the night shift.
- **Commands** that work on the spot.

| Command | What it does |
|---|---|
| `/rebel` | opens the panel |
| `/rebel status` · `approvals` · `board` · `messages` · `team` | the same things as text |
| `/rebel approve 3` · `/rebel reject 3` | decides a request |
| `/rebel ask Luca check the pricing page` | gives a job to an employee |

With **Rebel Company Pro** (each command needs its module; without it you see a short "Pro" line):

| Command | What it does |
|---|---|
| `/rebel tonight Luca write the draft` | adds the job to the Night shift list (switch the Night shift on in the app) |
| `/rebel night` | the night's jobs |
| `/rebel schedule Sara 09:00 check the new leads` | the same job every day |
| `/rebel report` | the weekly report |

The mod speaks the language of the app (English or Italian).

## Safety

- **Nothing changes without your yes.** Approving, rejecting and giving a job always ask first; the default answer is No, and if nobody can answer, nothing happens.
- A request that needs your key passphrase can be approved **only in the app**.
- It talks only to the app on **this computer** (`http://127.0.0.1:4377`; `REBEL_PORT` if yours uses another port). Nothing leaves your machine.
- What the `/rebel` commands print is shown to you and is not read by Claude.

## Install

```
/plugin marketplace add FrankEmiro/rebel-company-open
/plugin install rebel@rebel-company
```

Or, from a copy of this repository, try it without installing: `claude --plugin-dir integrations/claude-code-rebel`.

Without the mod you can still print the summary by hand: `node integrations/claude-code-rebel/scripts/rebel.js status`.

Not affiliated with Anthropic.
