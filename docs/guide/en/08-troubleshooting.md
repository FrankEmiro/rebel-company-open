# 8. Problems and questions

[Guide index](README.md) · Previous: [Pro and linked apps](07-pro.md)

## The page does not open

Open **http://localhost:4377**. If nothing answers, start the app again (double-click the icon or `avvia` file). If it is already running, a second click only reopens the page. The Mac app log is in `~/Library/Logs/RebelCompany.log`.

## "unidentified developer" (Mac) or "Windows protected your PC"

The packages are not signed with a paid certificate. Mac: right-click the app → *Open* → *Open*. Windows: *More info* → *Run anyway*. You only do it once.

## The program says Claude is not signed in

Open Claude Code once and sign in with your subscription, or use the guide that opens at the first start. With several accounts, check **Settings → Manage accounts**.

## The computer is slow

Every employee that works is a separate Claude Code process, and each uses memory.

- In **Settings** lower the number of employees that work at once.
- Close offices you are not using (the open/closed chip).
- Use the **light kit** instead of the full one.
- Keep your working folder off iCloud or Drive sync if you can: syncing many small files slows everything.
- On the Mac, open *Activity Monitor → Memory* and look at the memory pressure graph: green is fine, yellow or red means too many employees at once.

## Work stopped halfway

The subscription limit may have been reached: work stays in line and restarts after the reset. Check the **Usage** rings. Otherwise press **Stop**, then write to the employee to continue.

## An employee does not answer

Check that the office is **open**, and that the employee is active (Profile → Identity). Closed offices queue messages.

## I changed the working folder and the employee forgot everything

Sessions are tied to the folder: changing it resets the session. Notes are kept.

## Two employees broke each other's files

Two employees editing the same files at once can overwrite each other: assign different files, or give developers their own branch.

## Will an update erase my data?

No. The data lives outside the program (see [Getting started](01-getting-started.md#where-things-live)). Update when nobody is working: the update restarts the program, and that closes any job in progress.

## Where do I report a bug or ask?

- Questions and ideas: [GitHub Discussions](https://github.com/FrankEmiro/rebel-company-open/discussions).
- Bugs: [Issues](https://github.com/FrankEmiro/rebel-company-open/issues).
- Security problems: see [SECURITY.md](../../../SECURITY.md).
- Help setting it up for your company: **info@cyberrebellion.site**.
