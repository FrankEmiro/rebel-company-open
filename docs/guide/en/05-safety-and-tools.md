# 5. Safety, tools and keys

[Guide index](README.md) · Previous: [Organizing](04-organizing.md) · Next: [Usage and cost](06-usage-and-models.md)

## The rules that protect you

- Nobody changes their **own** permissions, not even the Director.
- **Hiring, new permissions, new tools and deleting files** reach you as a proposal with every detail and a risk warning. Plans have a checkbox per step.
- By default employees cannot use `sudo`, `rm`, `git push`, `git reset --hard` or `git add -A`.
- Messages say who wrote them, so another app or a colleague cannot pass for you.

## Permissions

Open an employee's **Profile → Permissions**.

<p align="center"><img src="../../screenshots/permissions.png" alt="The Permissions tab: switches for reading, editing, terminal and web" width="100%"></p>

Four switches: **read files**, **edit and create files**, **any terminal command**, **search the web**. Every other rule is a chip with a plain-language explanation. A researcher who can only read? Switch the others off.

An employee can also be confined to a **working folder**, and developers can work in their **own git branch with push blocked**.

## Approvals

Proposals appear at the top. Check what changes (additions in green, removals struck through), then **Approve**, or reply in the chat to change it. If you ignore it, nothing happens.

## Deleting files

There is no `rm`. If a file must go, the employee proposes it and you approve; the file goes to the **Trash** and can be recovered. Briefings, READMEs, indexes and `package.json` can never be deleted this way.

## Tools: connections and skills

Open **Profile → Tools**.

<p align="center"><img src="../../screenshots/skills.png" alt="The Tools tab: light or full kit, connections and skills" width="100%"></p>

- **Light kit** (recommended): the employee loads only the connections and skills you tick. This saves a lot of tokens.
- **Full kit**: everything, including Claude in Chrome. Only for people who really need it.
- **Connections** are the services an employee can use (Gmail, Drive, Calendar, Chrome, Slack, Notion…). To add one, press **New connection**: the Director reads its documentation, explains what will run, waits for your yes and installs it.
- **Skills** are written instructions the employee follows. Search them on GitHub (sorted by stars, with a preview before installing) or write your own with **New skill**. Only install skills you trust.

You can **save a kit** under a name and apply it to other employees in one click.

## The Vault

Passwords and API keys go in the **Vault** (sidebar), never in the chat.

<p align="center"><img src="../../screenshots/vault.png" alt="The Vault with credentials, each allowed only to some employees" width="100%"></p>

1. Press **New** and write a name like an environment variable (`STRIPE_KEY`), the value and what it is for.
2. Choose **who can use it**: whole offices or single employees. A new key is used by nobody until you choose.
3. Employees receive it as an environment variable and never see it in the chat; if it shows up, it appears as `[NAME]`.

When an employee needs a key it does not have, a **card appears in the chat**. Press **Fill in the value** and type it in a separate window: it never enters the conversation.

The Vault is encrypted on your computer (macOS Keychain or Windows DPAPI). You can import a `.env` file or create one in a project folder.

> An employee that can run commands can read the keys it is given. Allow each key only to who needs it.

## What leaves your computer

Only what your own Claude Code sends to Anthropic, plus what you choose to share with a linked app. Employees that run on another model (OpenRouter) send what they read or write to that provider: do not use them for confidential data.

Next: [Usage and cost](06-usage-and-models.md)
