# 6. Usage and cost

[Guide index](README.md) · Previous: [Safety, tools and keys](05-safety-and-tools.md) · Next: [Pro and linked apps](07-pro.md)

## See what you use

Employees run on your Claude subscription, so they use your limits (no pay-as-you-go bill). The **Usage** rings show the 5-hour and the weekly limit, split by office, with the percentage Claude Code reports.

<p align="center"><img src="../../screenshots/usage.png" alt="Subscription usage: the five-hour and weekly limits, with when they reset" width="100%"></p>

With several Claude accounts, each one has its own gauges.

## Why employees are cheap

- **They cost nothing while they wait.** An employee is not a running program.
- **Memory is in notes.** What matters is saved in notes, so a long conversation can be summarised without losing it.
- **Compaction.** Long conversations are summarised right after a job or during a pause, while Claude's cache is still warm. Before that, the employee saves what matters in its notes.
- **Light kit.** Only the tools you tick are loaded.
- **Effort per employee.** Simple roles can use a lower effort.
- **No courtesy messages.** Employees are told that every message wakes a colleague and costs.

In **Profile → Session** you see the size of each conversation and each wake-up.

## Brakes

In **Settings** you can limit how many employees work at once, how long a chain of messages can be, and how many wake-ups happen per hour. A **Stop** button halts everyone. When the subscription limit is reached, work stays in line and restarts by itself after the reset.

## Other models

An employee can run on **any OpenRouter model** instead of Claude, with your own key and **outside your Claude subscription**.

1. Create a key at [openrouter.ai](https://openrouter.ai) and add credit.
2. **Settings → Other models**: paste the key, press **Test**, then **Install OpenCode**.
3. In the employee's **Profile → Work**, choose **Engine → OpenCode** and write the model name.

Useful for simple jobs on cheaper models. These employees send what they read and write to OpenRouter and the model's provider.

## Codex and Antigravity

An employee can also run on **OpenAI’s models** with the Codex CLI, or on **Google’s models** with the Antigravity CLI, using your own ChatGPT or Google account.

1. Install the program and sign in (**Settings** shows if it is ready, in the **Codex** and **Antigravity** sections).
2. In the employee's **Profile → Work**, choose the **Engine**.

**Tools and skills.** Each engine has its own. In **Profile → Tools** you see what is installed in the engine of that employee (Codex, Antigravity or OpenCode) and you tick what they may use: nothing is turned on by itself. Claude account connections (Gmail, Drive, Chrome…) work with Claude Code only. A skill in the shared folder `~/.agents/skills` is offered to all three; Antigravity still shows its name to the employee even when unticked, but refuses to open it.

These two engines are new. What these employees read and write goes to OpenAI or Google.

## A model on your computer

<p align="center"><img src="../../screenshots/local-model.png" alt="Settings: Local model with Ollama and LM Studio buttons" width="100%"></p>

In **Settings → Local model** press **Ollama** or **LM Studio**, then give the employee a model starting with `local/`. No key, nothing to pay per use. Use a strong model: small ones often fail at the work.

Next: [Pro and linked apps](07-pro.md)
