# Changelog

Every release is a tag `vX.Y.Z` and a GitHub Release whose notes are the section below. The app compares its own
version (`package.json`) with the latest release and offers an **Update** button when it is older.

## 0.183.0
- **Vision now shows who you are with.** A new small panel at the bottom left shows the person you are talking to at their desk, or the office you are in, in 2D or 3D as you chose on the building. It follows you as you look around. Drag it to look from another side, click a person to go to their desk, press its button to switch between person and office, or hide it.
- The same panel, "Live view", can be dragged into your own Visions.
- **Rain that looks like rain.** In 3D the drops fall around the building and never inside the rooms, splash on roofs and ground and leave puddles, under a darker sky with the lamps on. The 2D view has new rain too, light or heavy as the weather of your city.
- **In 3D everybody looks like their picture.** Hair, skin, beard, glasses, hat and clothes now follow the face you see in the list. Change the face in the profile and the person in the building changes too. Whoever has an uploaded photo keeps the look of their generated face.
- **One button for Vision**, the planet at the top right. It is no longer next to 2D and 3D.

## 0.182.0
- **The 3D building tells you who needs you.** Whoever waits for your answer (a task to check or stopped, a proposal to approve) raises a hand and their room lights up in amber. A new button above the building, "2 waiting for you", takes you to them one after the other.
- **Walk around your offices.** A click now takes you close to an office or a person, without opening anything. A small bar moves you to the next office or the next person, with the arrow keys too, and Esc takes you back. To open, press "Open the office" or "Talk" on the bar, or double click. Once you are close, the plain wheel zooms.
- Whoever is at work now moves their hands on the keyboard.
- **Signs you can read.** From afar you see the name of each office, large, with how many are at work (green) and how many wait for you (amber). Get closer and you see the details and everybody's name. The wheel now goes towards what you point at.
- **People and rooms with real detail, drawn by us.** Everybody has a face, blinks, and has their own hair, clothes, glasses or headphones, always the same. The rooms have an Italian touch: arched windows with shutters and the sky of the hour, bookcases, pictures, a pinboard, round sofas, lemon and olive trees, and for the management a kitchen with the moka on the stove. In the evening the lamps make the open offices warmer.
- Up to nine people per room (they were six).
- **Much lighter.** When somebody starts or finishes, only that person changes: before, the whole building was built again. Turning it is smoother too, even with all the new detail: the smallest things are drawn only when you get close.
- Fixed: many people had white hair by mistake.

## 0.181.0
- **Your own Visions now have depth, and you can move in them.** The panel you look at stands straight in front of you, the others step back and turn towards you. Look around with ← →, with two fingers, by dragging the background or the top of a panel, or by clicking a panel. Nothing ever covers anything else, and the text in front of you stays sharp.
- **W always goes in, in the chat too.** The first W makes the panel large, the second one lets you write. Esc leaves the text box, S goes back.
- The magnifying glass pointer is gone: a click still makes a panel large. A small note reminds you of W and disappears after the first three times.

## 0.180.0
- **New: your own Visions.** Press + at the bottom left of Vision: every panel spreads out around an empty space, and you drag in the ones you want. People, chat, board, folders, apps, who is working now, decisions, offices, steps, files, a fixed chat with one person, or a single app.
- Up to six panels, always tidy: they find their place by themselves and never cover each other. Pull the bars to resize, drag a panel out to remove it.
- **Give each one a name and switch in a moment**, with a click or the keys 1 to 9. The default Vision stays as it is, on key 1. Your Visions are saved in the app, so you find them in every browser.
- With the keyboard, W makes the chosen panel large and S puts it back.

## 0.179.3
- **Vision: see the steps of whoever is working.** The panel next to the chat now shows what the employee tells while they work, in plain words and with the time, the latest first. Single commands no longer fill it: you still find them all in the **Activity** tab.

## 0.179.2
- **Fixed: the Claude account of a single employee can be chosen again.** The choice was missing from the employee's profile, so it could only be changed for the whole office from Settings. You find it in the **Work** tab, under the engine.

## 0.179.1
- **Vision handles board, folders and apps.** Opening the panel wide with W always brought back the notes, even with folders or apps chosen: now you see the one you chose.
- **Three buttons in the bar of Vision**: board, folders and apps, with the number of apps that wait for you. With the keyboard, ↓ takes you to the tabs, ← → change them, ↑ ↓ and W open a folder, a file or an app.
- **Apps open inside Vision**, in the center: W makes them larger, S or Esc closes them and goes back to the list. Notices about an app no longer close Vision.
- **New: the offices from anywhere in Vision**, with their button or the O key. You see who is working and what waits for you; W opens the card of an office, W again takes you in. The card also lists the offices inside.

## 0.179.0
- **New: apps built by your agents.** For a job that comes back often, an agent can now build a small app with its own memory: a register, a queue, something to follow over time. It replaces the long text file that gets lost. You find them in the right column, in the new **Apps** tab.
- **Agents and people use the same app.** The agents use it with commands, you with a page when a page is useful. The agent stays in charge and can change it when the job changes. The data stay.
- **The right column has three clear tabs: board, folders, apps.** The buttons of the board appear only with the board. The apps used in that office are on top, with the faces of the agents who use them.
- **You say yes first.** A new app waits for you and says in plain words what it asks for. You are asked again only when a new version wants something more.
- **Internet with your permission.** It reads only from the sites you approve. Before publishing or sending, you see exactly what leaves and press Send or No. Your keys stay in the Vault: the app never sees them.
- For each app you see who used it, what it read and what it sent. You can turn it off, or open it to every office.
- Apps are in the automatic copy and in the move to another computer.
- For now they stay on your computer: exchanging them with others comes later.
- To start, write to an agent: "Build an app to follow the quotes I sent".

## 0.178.1
- **Fixed: an employee sometimes took a minute and a half to start.** After a long job the app summarizes the conversation. If you wrote during the summary, or just after it, the app took its own writing for someone using the conversation in a terminal, and waited 90 seconds. Now they start within a few seconds. The wait stays when a terminal or the phone is really using the conversation.

## 0.178.0
- **An assistant for the tools of who already works for you.** In the employee's profile, "Tools" tab, press **Find the right tools with the assistant**. It is the guide of the hire, for a person you already have: what they need the tools for, which tools, a trial, done.
- **First what you already have.** A colleague you choose looks at what the employee has now, at the skills and connections of this computer and at the register, and says what to keep, add or take away, and why. You follow one piece of advice, or all of them with a button.
- **Then online, if you want.** Choose "Look online too" to look for new tools, or "Only what we already have". The same choice is now in the guided hire too.
- Only the tools change: name, instructions and conversation stay as they are. If it does not convince you, one button puts back what they had before.
- At the end you can, if you wish, add the new job to their instructions, or turn off the full kit so that they use only the tools chosen.
- For now it works with employees on the Claude engine. The searches and the trials use your subscription and start only when you press.
- New Mac and Windows packages, the first since 0.84.0.

## 0.177.0
- **A microphone in every text field.** Go into a field, or pass over it with the mouse, and a small microphone appears: press it and speak instead of typing. It works for new tasks, instructions, notes, projects, scheduled tasks, searches and in Vision.
- What you say goes where the cursor is, and you can correct by hand while it listens. Press the button again, Enter or Esc to stop. If you press "Save" while speaking, the text said so far is kept.
- It is not shown where passwords, keys, codes and permission rules go. Like the microphone of the chat, it uses the speech recognition of the browser (Chrome or Safari).

## 0.176.0
- **The trial before the hire is now a workbench.** You see everything the new employee has in hand, and you add or take away skills and connections, one or many, as often as you like. When it is what you need, you hire them with exactly those.
- **Several tools together.** Before, each trial used one new tool at a time. Now what you add stays until you take it away.
- **The trial goes on.** The employee remembers what you have done together and is told what is new. If you prefer a clean comparison, tick "Start from a new conversation". Their conversation also stays after the hire.
- Add from the trial itself: the tools found, what is already connected, the register, a link or a new search. In large collections you can search among the skills, and the ones named in the search are already ticked. Nothing is downloaded until you press "Add".
- Taking a tool away asks why (optional): the answer stays in the register.
- Fixed: discarding a tool, or hiring, also removed the connections given from the employee's profile, for example Chrome. Now they stay.
- Fixed: if GitHub does not answer, the guide says so and lets you try again, instead of asking for a connection.

## 0.175.0
- **Calendar of the scheduled tasks.** A new icon next to the bell opens the scheduled tasks of every office, by month or by week, each with the color of its office. Press an office to hide it.
- You see what is coming, what already started and what did not start. Tasks that repeat many times a day take one line, with how many times.
- Press a task to read its instructions and who does it, change it, turn it off or open the chat. The tasks that are off are listed at the bottom. On a phone it becomes a list by day.
- It uses the Pro module "Scheduled tasks".

## 0.174.0
- **Hire step by step.** "Hire" now asks: **Guide me** or **I do it myself** (the form of before). The guide has five steps: who they are (name, face, character), what they do (written or dictated, with a real example of the work), which tools, a trial, and the hire. It saves by itself: close it and come back when you like.
- **It looks for the tools with you.** An employee you choose searches, with Google's AI in Chrome if they have it, and brings back a few cards: what the tool does, what it costs, what to watch out for. The app reads stars, date and license from GitHub itself and refuses projects that do not exist. The search starts only when you press and installs nothing.
- **Try before you hire.** The new employee does your real example, first without tools and then with one tool at a time, and you compare the results. Then **Keep it** or **Discard it**: a discarded tool is disconnected. In the trials they are told to stop at the draft.
- **Register of the tools**, one for the whole company: what was tried, for which work, how it went and why. Every search starts from there. If a discarded tool has been updated since, it says so.
- For each skill of a GitHub project you read what it is for, and hidden second copies are no longer listed.
- **Skills taken from a collection work on their own.** Many collections keep common rules and scripts outside the single skills: now each skill brings the ones it uses. The entry for a whole collection too big to install is no longer listed, and you can tick all the skills together.

## 0.173.0
- **One bell for everything.** The bell opens one window with three tabs: **To do** (what waits for you, in all the offices), **News** (what happened) and **Advice** (the checks of the Keeper, which no longer has its own button). The number on the bell counts only what waits for you; news and advice you have not seen yet are a small dot.
- **To do: one card at a time.** What was done, what is still open or needed from you, the files, the chat and the task on its board. Requests to approve and problems to solve, such as a backup that did not work, are at the top.
- **Looks good**, **Redo** (you write what should change and it goes to who did the work) or **Later** (it comes back tomorrow). A blocked task asks for your answer instead. If you close something by mistake, reopen it with one press.
- Who is stopped comes first, then the work with something still open.
- **Old finished work, closed all together.** Tasks in review for more than two weeks are in a list of their own, by office: take the tick off the ones you want to keep and close the rest with one button. Files and conversations stay where they are.
- On a phone, the on/off button of the office no longer goes off the edge of the screen.
- **The "In short" voice no longer starts two or three times together** when the app is open in several windows. The windows decided on their own who reads, and in the same instant they could all say yes; now the program chooses one. Two windows never speak over each other.
- If a task changes while you are deciding, it is left as it is. It works without AI and uses none of your subscription.

## 0.172.0
- **Automatic backup, off by default.** Settings > Automatic backup: choose a folder, better on an external disk, and turn it on. Once a day it saves offices, employees, messages, tasks, notes and conversations; it keeps the last copies (7 unless you change it) and removes the oldest.
- It takes little space: conversations are kept once and redone only when they change. The files of the working folders are optional.
- **Restore with a button**, after a last confirmation; the data of now is set aside first. On a new computer, choose the folder of the old copies and restore from there.
- If the disk is missing or full, the bell tells you. The Vault is saved encrypted and opens only on the computer where it was made.
- **Reading aloud on a Mac: no more cut or repeated pieces.** The sound is prepared first, on your computer, and then played; before, it was spoken live and a busy computer could break it.

## 0.171.0
- **Vision: sharp text.** The room is in 3D while you move; when you stop, the panel in front of you is drawn flat, at its true size. Chat, documents, board and list are easier to read, above all on screens that are not Retina. The panels at the sides stay in 3D.
- A chat and the document beside it now stand straight in front of you, and so does the box where you write.
- **The "In short" voice no longer gets cut off when the app is open in two windows**: only one of them reads. Before, each window stopped the voice of the other.
- With a voice installed on your computer, long texts are read in one go, without the small breaks between pieces.

## 0.170.0
- **Vision: press the text to read it up close.** Press the chat, or the document open beside it, and it comes in front of you with much larger text: no more zooming on small screens. The paragraph you were reading stays under your eyes.
- With a document open, ← and → pass from the document to the chat and back; W brings the document close. You can write and dictate with the chat up close.
- Esc, S or a press outside puts everything back. PDFs, web pages and tables have an enlarge button at the top of their panel.
- Links, buttons and selecting text with the mouse work as before.

## 0.169.0
- **Vision: press M to talk.** M turns the microphone on and brings you back to the chat; M again turns it off. What you say is written in the message box: press Enter to send it. If "send by itself" is on for dictation, it leaves when you turn the microphone off.
- While you are typing, M is just a letter. The key is in the small legend at the bottom right.
- Leaving Vision turns the microphone off and keeps your words in the box, without sending them.

## 0.168.1
- **Vision with your hand: the press with thumb and index finger now works.** When the index finger bent to meet the thumb it was taken for a closed hand and ignored. "Touching" now also adapts to how open your hand usually is, and a quick touch is enough on slow computers.
- With the hand you can also enter the offices of the building (2D and 3D), change tab, open a file named in the chat and go back to the company.
- The light gets smaller while your fingers close and makes a ring when the press is seen. If there is nothing to open there, it says so.
- **Keyboard keys always in sight in Vision**: a small legend at the bottom right. Hide it with ×, bring it back with the keyboard button in the bar; your choice is remembered.
- The Vision planet in the top bar is as big as the bell.

## 0.168.0
- **Vision with your hand (optional, off by default).** Press the hand in the bottom bar: the camera sees your index finger and a light follows it. Touch thumb and index finger to open what is lit, hold an open hand still to go back, bring the light to the left or right edge to turn, to the top or bottom to scroll.
- **Calibrate**: point where your arm is comfortable and that becomes the center of the screen. It is remembered.
- The camera never starts by itself, a red dot shows when it is on, and it goes off when you leave Vision or hide the page for half a minute. The images stay on your device: nothing is recorded or sent.
- The hand reader (Google MediaPipe, 18 MB) is downloaded only the first time someone turns the hand on, checked, and then works without internet.
- On slow computers the light can jerk: the app says so, and the same button turns it off.
- With the hand you cannot approve, reject or change the status of a task, so nothing is decided by mistake.

## 0.167.0
- **Vision with the keyboard.** ← → look around (A and D do the same). ↑ ↓ choose: a person, a task, an office, a file, a line in a card; in a chat or an open file they scroll. **W** (or Enter) opens what you chose; with nothing chosen it opens the panel wide or, in the middle, puts you in the text box. **S** goes back one step at a time and never leaves Vision. A short reminder appears the first time.
- While you write, letters are letters: the keys move you only when you are not typing. In an empty text box the arrows still look around.
- Approving, rejecting and changing the status of a task are never reached with ↑ ↓ and W, so nothing is decided by mistake.

## 0.166.0
- **Vision: "While you were away".** Press the light of the General Director: everything since you last looked, from every office, in one card. What to decide, what to check, what was finished, what is stopped. Open one thing, settle it, and you are back on the list. The light shows how many decisions and finished jobs are new. "Write to" the Director is in the same card.
- **Tasks to check: "Looks good" or "Redo".** Looks good closes the task. Redo asks what should change, writes it on the task and sends it to the person in charge.
- A file attached to a task opens at the desk of the person in charge, beside the chat.
- **Offices** now show who is working, what is stopped and the latest files of everyone.
- **Messages between colleagues**: in the "Traffic between colleagues" tab, press a line to read the whole exchange between the two.
- Esc on a desk goes back at once when the text box is empty.

## 0.165.0
- **Vision: a desk for every person.** Press someone and you sit at their desk: the whole chat in the middle, ready to write; on the left what they are doing in plain words, their open tasks, the messages still to read and, only when needed, what waits for you; on the right the latest files they made, newest first, with a preview. A side with nothing to say is not shown.
- **A file beside the chat**: press a file (or a file named in the chat) and it opens next to the conversation. Write the changes while you look at it: the file is attached to your next message by itself (remove it with ×), and when the person edits it, it updates in front of you with the new parts lit up for a moment. Markdown, text, tables, web pages, images, PDF, audio and video open here; other files open in their own program.
- **Profile** in the bottom bar opens memory, permissions and model. Esc goes back one step at a time: file, desk, everyone, normal page.
- Pressing someone of another office still opens their card first, to have a look; "Open chat" takes you to their desk.
- Long file paths in the activity line now keep the name of the file instead of cutting it off.

## 0.164.0
- **Vision: panels face you.** When you look to a side you now move in front of that panel, and it turns to you with one soft sway. The panels next to it stay angled, so the wall is still a wall.
- **Open a panel wide**: press its title or an empty spot (or the new button in the bottom bar). The board becomes columns with the details of each task, the list and the two outer panels show more, and the other panels step back. Press again, or Esc, to close it.
- **What you press comes to you**: a task, a person, an office or a decision opens as a large card in front of you. Change the status or the assignee of a task, read the latest messages of a person and write back, see who is working in an office, hold to approve a decision. Esc or a press outside puts it back.
- A panel at the side only comes to the front with the first press, so nothing is pressed by mistake.
- Vision opens much more smoothly: everything is painted first, then it only moves.
- In Vision, pressing a person or an office now opens their card. "Open chat" and "Enter the office" take you there.

## 0.163.0
- **Vision, rebuilt**: press the planet in the top bar and the page you are on lifts off the screen and bends around you. The list, the chat and the board become glass panels on a curved wall, and every button keeps working as before. It replaces the Vision of 0.162.
- Two more panels stand further out: **Right now** (who is working and on what, and every office) on the left, **For you** (decisions one at a time, hold to approve, and finished jobs) on the right. The light above the chat is the General Director: press it to talk.
- Look around with the left and right arrows, two fingers sideways, by dragging the background, or with the small bar at the bottom. Esc returns to the center, then to the normal page.
- It follows your theme: light, dark and your own accent color. Messages between people fly across the wall as they are sent.
- Vision now needs a window wider than 1100 pixels, so it is not available on phones. Old Vision links open the matching page with Vision on (on narrower windows, just the page).

## 0.162.0
- **Vision**, a new full-screen way to run the company (button next to 2D / 3D): offices are glass lenses around General management, and messages fly between them live. Press an office to go in, press a person to talk; one field at the bottom always writes to whoever you are looking at.
- **Waiting for you**: decisions arrive one at a time with all their details. Hold the button to approve, so a stray click approves nothing. Finished jobs are listed below.
- What people do is said in plain words ("Writes newsletter.md"), under the name of their office. You choose what to see: activity, messages between colleagues, answers for you.
- Moves: Esc or pinch to go back, arrows or a sideways swipe for the next office, `/` to jump to anyone. The sky follows the time of day. On a slow or busy computer the ornaments switch off by themselves.
- Offices of linked apps are not shown in Vision yet: find them in the 2D and 3D views.

## 0.161.0
- **Edit a temporary office**: a new **Edit** button opens one window with name, goal, shared folder, message budget, how you talk with them and who takes part. Add or remove several people and save once.

## 0.160.0
- **Employees and Directors can open temporary offices** (Pro module “Temporary offices” 1.2 or later), with the command `room`. You get a notice and can add messages or close it. Limits: one open at a time each, at most 40 messages, never switches on an office that is off.
- **Directors can take part** in a temporary office, also in the ones you open.

## 0.159.0
- **Take an employee out of a temporary office** (Pro module “Temporary offices”): each name at the top has an **×**. The employee stays in their own office; the messages already exchanged and the board stay. At least two must remain.

## 0.158.0
- **Reopen a temporary office** (Pro module “Temporary offices”): a closed one now has a **Reopen** button. Same employees, goal, folder and history; if its messages were used up it gets 20 more.

## 0.157.1
- **Notification bell**: a bit bigger, with the number on top of the icon, the same look as the Keeper button next to it. Fixed: with the left list hidden, the numbers on these two buttons disappeared.

## 0.157.0
- **More desks in the 3D view**: eight shapes (wood panels, steel legs, corner desk, drawer unit, trestles, executive, glass, coloured top), four screen setups (one, two, wide, laptop) and things on the desk: mug, books, plant, lamp, papers. Each employee always keeps the same one.

## 0.156.0
- **Weather in the office view** (optional): press the cloud button next to 2D / 3D and write your city. Clouds, rain, snow, fog and thunder follow the real sky there, and the temperature shows on the button. It is off until you turn it on. Only the city is sent: to OpenStreetMap to find it, then its position to MET Norway for the forecast.

## 0.155.2
- **Softer 3D view**: the building and the landscape keep their light day colours even with the dark interface. Morning, day, evening and night are still different, and night stays easy to read.
- Fixed: at startup the 3D view could be created twice, so the one on screen did not follow the time of day or the changes in the offices.

## 0.155.1
- **Update button on a server**: an app installed with the server script (a clone of the public repository) can now update itself from the button, instead of saying it is a development copy. If you changed program files by hand, it leaves them alone and tells you. To get this fix, update once from the terminal.
- The server install script can be run again to update (it no longer stops on git's folder ownership check).

## 0.155.0
- **Kits as files** (`.rebel-kit`): a new *Kits* tab in Exchange. A saved kit travels with the files of its skills and with how to add its MCP connections, never the keys. Before importing you see everything and tick what to add; the kit is then saved among yours. Account connectors (Gmail, Drive…), Chrome and plugin skills travel by name only.
- Importing is free. Exporting is part of the Pro module *Share employees and projects* (1.4.0).

## 0.154.0
- **Skills as files** (`.rebel-skill`): a new *Skills* tab in Exchange. Before adding one you read every file in it, see who signed it and where it came from, and choose the engine (Claude Code, Codex, Antigravity, OpenCode). It is never copied to the others.
- **Connections as files** (`.rebel-mcp`): a new *Connections* tab. The file holds how to add an MCP server and the names of the keys it needs, never the keys. You see exactly what will run before saying yes; if keys are needed, your Director sets it up with you.
- Importing is free. Exporting is part of the Pro module *Share employees and projects* (1.3.0).

## 0.153.0
- **Exchange**: the *Employees* and *Projects* buttons at the bottom left are now one window, with tabs for employees, teams, offices and company, projects, import and received.
- **One import for every file**: employee, team, office or company, and project files all go in the same place.
- Offices and the whole company can now be exported from this window too (they are still in the office settings).

## 0.152.0
- **Offices as files** (`.rebel-office`): one office, a whole department or division (with its tree), or the entire company, in one signed file with employees, skills, projects and look.
- **Import is free**: in *New office* or in *Employees > Import*. You see who is inside before anything is added; new offices are added, nothing is deleted, projects arrive as drafts, and if something goes wrong nothing is left half done.
- **Export** is in the office settings (needs the Pro module *Share employees and projects* 1.2.0). Conversations, task board, files, credential values, webhooks and scheduled tasks never go in the file.

## 0.151.0
- **Webhooks**: in an employee's profile, **Webhook** tab, create a secret address. When another program calls it (POST), the employee wakes up and does the job you wrote, with the data received, marked as outside data. Up to 60 calls an hour and 20 waiting; on, off, test and delete. On your own computer the address works only for programs running there; in server mode online services can call it too.

## 0.150.0
- **Saved kits for Codex, Antigravity and OpenCode** too: save the ticked tools and skills with a name and give them to another employee of the same engine with one click.
- Hiring an employee on these engines now keeps the tools and skills you ticked.

## 0.149.2
- The **Tools** tab of Codex, Antigravity and OpenCode employees now looks like the Claude one: cards to tick, search, counter, refresh and “How to add one”.
- Skill descriptions written on more than one line are now shown.

## 0.149.1
- Commands that start with a full path (`/usr/local/bin/…`) now have the **Run** button again, instead of **Put in the chat**.

## 0.149.0
- **Tools and skills for Codex, Antigravity and OpenCode.** The employee’s profile lists the MCP servers and skills installed for their engine; tick what they may use. Nothing is on by default, and your own installations are never changed.
- Employees on these engines no longer get every skill of the shared folder `~/.agents/skills`: only the ticked ones (Antigravity still shows the names, but cannot open the others).
- Their instructions now name the tools of their own engine, not the Claude Code connections.

## 0.148.0
- The getting started guide now offers **Codex** and **Antigravity** too, next to Claude Code and OpenCode: it shows the official install and sign-in commands, notices by itself when you are done, and new employees start with the engine you chose.
- README and user guide: Rebel Company is presented as multi-engine (Claude, Codex, Antigravity, OpenRouter, local models), not Claude only.

## 0.147.0

- New engine: **Codex** (OpenAI’s `codex` CLI), also with a free ChatGPT account (limited use). Install it and run `codex login` yourself, then choose it in an employee’s profile; the model is optional. Permissions are enforced by the Codex sandbox: writing only in the working folders (and only if the employee may edit), internet only if Bash or web access is allowed, forbidden commands turned into Codex rules. Connected tools, skills and the first-run guide do not cover this engine yet.
- Each Codex employee has a Codex home of their own, so your Codex plugins, skills and memories are not shared with them; your sign-in is linked, not copied.
- Settings → Codex (OpenAI) shows whether it is installed and signed in.

## 0.146.0

- New engine: **Antigravity** (Google’s `agy` CLI). Install it and run `agy login` yourself, then choose it in an employee’s profile; the model is optional. Messages, office commands, files and resumed conversations work; allowed and forbidden tools are turned into Antigravity permission rules for each wake-up. Connected tools, skills and the first-run guide do not cover this engine yet.
- Settings → Antigravity (Google) shows whether it is installed and signed in.
- "Reset session" now also forgets the OpenCode conversation.

## 0.145.0

- Teams are now files you import, not built-in presets: drop a `.rebel-team` file in Employees > Import, choose who to add and into which office. The signature is checked and everything is validated before anyone joins.
- Export a team (Pro module “Share employees and projects” 1.1.0): pick several employees of an office and download them as one signed file, with secrets removed.
- Removed the four ready-made teams added in 0.144.0.

## 0.144.0
- Daily usage limit (in new tokens) for each employee and for each office: a warning at 80%, then no new job starts until midnight and messages stay queued. A job already running is not cut.
- Ready-made teams (marketing, software, customer support, research): hired in one click from the Hire window, with role, instructions and basic permissions.

## 0.143.0

- Board: in the side board the Detective style no longer paints the brown cork background (too heavy); the cork stays on the wide wall.

## 0.142.0

- Board wall: **frames**. Add a titled frame (button "Frame"), drag it and the notes inside move with it, resize it from the corner, rename it with a double click, zoom to it with the magnifier. "Fit" now includes the frames.
- Board wall: **suggested links**. The button "Suggest links" asks the Director to look at the open tasks and propose links; each proposal is a dashed orange line with a "?": click it to accept or dismiss.
- Employees can now link tasks themselves: `task add "title" --after N` (waits for N), `--blocks N`, `--related N`, and `task link A depends|blocks|related B` (add `--suggest "why"` to only propose it). `task list` shows what a task waits for. The reply to `task add` reminds them.
- Server: new table `frames` and routes `/api/frames`; links can carry a suggestion (`sug`, `why`).

## 0.141.0

- Board: the style button (Office / Detective) is now also in the side board, not only in the wide wall. Detective in the side board shows the cork look.

## 0.140.0

- Board: new **Office** style for the notes (clean cards with a thin colour stripe). The old chalkboard look stays as the **Detective** style (cork board, paper notes, pins, red string); the style is chosen from the wall.
- Board wall: the board opens wide (button next to the title). Notes can be placed freely (drag), the view pans and zooms (Ctrl/Cmd + scroll), notes can be linked by pulling the dot of a note onto another: "first this, then that", "this blocks that", or just linked. A note that waits for an unfinished one shows "Waits for #n".
- Board wall: **Arrange** puts the notes in order by status, person, links or in a grid; quick note field; "Show done"; click a note to open it (person, status, notes, delete). Positions and links are saved in the office.
- Server: tasks get a place (`bx`, `by`) and links; moving or linking a note does not change its "last updated" time.

## 0.139.0

- 2D building: calmer, more professional look. Neutral rooms with a thin stripe in the office colour, smaller overlapping faces (a pulsing ring shows who is working), no window decoration.

## 0.138.0

- 3D: the room under the mouse now glows in the colour of its office (visible in light mode too), instead of plain white.
- 3D: fixed the flash of the far view while an office is opening; the previous view comes back only after the overview is hidden.

## 0.137.0
- **3D: sun, hover and labels.** The sun now travels higher in the sky and no longer hides behind the company sign at noon. The room under the mouse is highlighted with a soft glow as well as its outline. Room labels and speech bubbles are drawn in a second pass on top of everything, so nothing in the building can cover them.

## 0.136.0
- **3D: less repetition in the offices.** Desks come in seven wood tones (oak, walnut, maple, grey laminate…), monitors have different frame colours, screen tints and little pictures (code, chart, text, terminal, dashboard), shirts and chairs lean towards different colours, people differ a little in height and every desk sits slightly off its row. Same sizes, only colours and textures: no extra draw calls.

## 0.135.0
- **3D: company sign and better materials.** The sign is now lifted above the roof on two posts (it no longer sinks into the Management ceiling) and looks like a real company sign: dark glass with a sheen, brushed-metal frame, glowing edge strips and, besides the name, your company logo in a round badge (or the initial of the name if there is no logo). The roof has a tile texture, and the wood (desks, shelves, floors) now has planks of different tones, long grain, figures, knots and pores.

## 0.134.0
- **3D: real-looking materials.** Floors look like wooden planks, walls like plaster, slabs like concrete, desks and shelves have wood grain and the chair cushions a woven cloth. The textures are small pictures (128-256 px) drawn by the code once, so nothing is downloaded and the draw calls stay the same (235 on a company with 11 offices): textured surfaces are still fused.

## 0.133.0
- **3D: chairs, plants and bookshelves.** Every office room now has chairs at the desks, a plant in a corner and, when the team is small, a bookshelf with books and a mug. The pieces were modelled in Blockbench (source in `assets-src/furniture.bbmodel`), are read from a small module and fused like the rest, so the cost stays low (about 235 draw calls on a company with 11 offices).

## 0.132.0
- **Local connections now work on every Claude account.** A connection saved on your computer (for example a local Blockbench) showed as active but was never loaded by employees that use another Claude account, because that account has its own settings folder. Now the app passes those connections to the employee when they are ticked in the Tools tab.

## 0.131.0
- **3D: a more realistic look, same cost.** Furniture has softly rounded edges, glass and shiny parts reflect a soft sky, and people and desks cast a soft shadow on the floor (all the shadows are one single mesh).

## 0.130.0
- **3D: even lighter.** The see-through parts (glows, floors, halos under people) are fused too: on a big company about 750 draw calls are now about 220. The picture is the same.

## 0.129.0
- **3D: much lighter on the processor and the graphics card.** Solid objects that look the same are fused into one (about 750 draw calls became about 320 on a big company), the shadow map is 4 times smaller and is redrawn only when the building or the sun changes, and when nothing moves and nobody touches it the building draws nothing at all.

## 0.128.0
- **3D: the camera glides into the room you click**, then the office opens (the previous view is kept; no animation with reduced motion).
- **3D: lighter on the computer.** After a few seconds without touching it the building redraws at 30 frames a second instead of 60, and it stops completely when scrolled out of view or in a hidden tab.

## 0.127.0
- **3D: the neon rings are visible.** The ring under each person now sits above the floor and is more colourful.

## 0.126.0
- **3D: the little people glow like neon.** In an open office every employee is now lit (body, head and hair give off their own light) and stands on a neon ring in the colour of the office; the ring pulses for whoever is working.

## 0.125.0
- **3D: open offices are brighter at night.** An open office now glows clearly in the dark (stronger light on its floor and wall, more ambient and moonlight), so the building no longer looks switched off after sunset.

## 0.124.0
- **3D: speech bubbles and task counts.** Every employee who is working now has a speech bubble above their head, and each room's sign shows how many tasks are open in that office.

## 0.123.0
- **3D on touch screens.** On phones and tablets the hint under the building now says "Drag to rotate · Pinch to zoom" instead of mentioning Ctrl and the mouse wheel.

## 0.122.0
- **3D: a landscape around the building.** The building no longer floats in the void: a lawn that fades out, a road and a plaza at the entrance, a pond, trees, bushes and distant hills (darker with the dark theme and at night).
- **3D: the Management floor now looks as active as it is.** Its wall and glowing strip light up when General Management is open, and its label and tooltip show open/closed and how many are working.

## 0.121.0
- **A sky that follows the clock.** The overview (flat and 3D) now has a sky behind the building that follows the local time: dawn, day, sunset, night with stars, with the sun or the moon crossing it. In 3D the light follows too (the sun moves and turns warm at sunset, dim and bluish at night). The 3D look is also softer: soft shadows, less shine on frames and glass, a gentler fill light.

## 0.120.0
- **3D: all the building shapes and linked companies.** The 3D overview now follows the shape you chose for the company: tower, loft (sawtooth roof, brick slab, up to five rooms wide), house (pitched roof, chimney, lawn) and campus (one small house per office around a lawn, Management at the back, a free plot to create a new office). Offices of linked apps appear as amber annexes joined by a walkway (greyed out when that app is offline). The picture also refreshes at once when the data changes.

## 0.119.0
- **A real 3D building.** The overview has a 2D / 3D switch. In 3D the company is a true building (three.js r187, MIT, bundled in `public/assets/three`, loaded only when you pick 3D, no network needed): glass floors, one room per office with its people at their desks (screens glow when someone is working), a penthouse for Management, a sign and an antenna on the roof. Drag to rotate, Ctrl or Cmd + scroll to zoom, hover a room for its details, click it to go in. The first shape is the tower; if the computer has no 3D graphics the app stays on the flat view. This replaces the lighter CSS 3D of 0.118.0 (kept in the branch `3d-css-v0.118.0`). The server serves the new files from `/assets/` (only `.js`, LICENSE and README).

## 0.118.0
- **The company building in 3D.** In the overview the building now has depth: glass sides, a floating sign and a soft shadow on the ground. Drag the background (or use the round buttons) to rotate it, double-click the background to reset, and it follows the pointer a little. A cube button switches back to the flat view. The view is remembered.

## 0.117.0
- **Round Overview button.** A round button with the building icon sits before the subscription counters on every screen. One click takes you straight to the company overview, the building with its offices.

## 0.116.0
- **The Keeper tidies offices that share a folder.** If several offices still work in the company folder itself, the Keeper (Tips) shows what each would get: an existing folder that matches its name (for example "Marketing" gets 05-marketing) or a new one. One button gives each office its own folder. Nothing is moved: the files and the paths linked to the board stay valid and the employees keep their conversations. The folders of the offices that already have their own, and sub-offices inside their parent, are left alone.

## 0.115.0
- **A rule for folders.** A new office gets its own folder (named after it) inside the company folder — or inside the folder of the office that contains it. A new project gets its own folder inside its office, and a temporary office already did. You can still type another folder by hand: the automatic one is only the default. Same on a server.
- **Files is now an explorer of the whole company.** Chips at the top switch between the company and each office; the folders are coloured by the office (or temporary office, or project) they belong to, and show its name. A folder shared by several offices, or the company folder itself, stays neutral.

## 0.114.0
- **Server: a hook for collaborators.** A Pro module can now give people their own name and passphrase on a server. The login page shows an extra "name" field only when such a module is installed (the owner leaves it empty); the module decides what each collaborator may do. Without the module nothing changes and nobody else can enter. Same lock after five wrong tries.

## 0.113.1
- **Sign in to Claude from the app, also for the main account.** In **Settings → Claude accounts** the main account now has **Sign in** and **Check** like the others, and the sign-in address is a clickable link (also shown as text to copy). Useful on a server, where there is no browser to open by itself.

## 0.113.0
- **Move a whole company to another computer or to a server.** New **Settings → Move to another computer or server**. *Export everything* makes one file with the offices, employees, messages, tasks, projects, schedules, faces and the conversations of the employees (so they keep their memory), and, if you tick it, the files of the working folders. *Import* on the other side puts everything there: the folders are re-created under that computer's project folder and the paths of the employees are rewritten. The vault, the licence and the Claude sign-in never travel. The import is applied at the next start (the program restarts itself), keeps a copy of the old data in `data/backups/before-import-*` and undoes itself if something fails.
- Server installer: the service now runs with `REBEL_SUPERVISED=1`, so a restart from the app (update, import) is done by systemd without a second copy of the program.

## 0.112.2
- Server: a new installation on a server used the whole disk as its project folder, because the installer had already created the data folder with the passphrase. Now it starts in `~/Documents/Rebel Company` like any new installation (Files button, employees' working folder).

## 0.112.1
- Files: an office whose folder is the whole disk (the Company office) says to open an office with its own folder, instead of showing an empty list.

## 0.112.0
- **Files from the browser.** New **Files** button: browse the office's project folder, download files, upload files (big ones in pieces of 4 MB, up to 2 GB; an existing file is never overwritten) and create folders. It never leaves the folder, ignores hidden files and the app's data folder, and does not follow links outside. It works locally too, and it is what a server needs because there is no Finder.

## 0.111.1
- **Server mode: lock-out per visitor.** Behind a reverse proxy every visitor reached the app from the proxy's address, so five wrong passphrases from anyone locked the login for everybody. With `OFFICE_TRUST_PROXY=1` the address written by the proxy is used. Server guides now say what does not work on a server (no Chrome for the employees) and where the files are.

## 0.111.0
- **Rebel Company on a server.** New setting `OFFICE_HOST`: with an address other than this computer the app listens there and shows a login page with an **access passphrase** (one owner; stored only as a scrypt hash; five wrong tries lock that address for 15 minutes; changing it logs everyone out). Without a passphrase it refuses to start. Calls made from the server itself (the employees' helper calls) need no login; requests forwarded by a proxy do. In server mode terminal windows are off and the folder picker says to write the path. `node bin/set-passphrase.js` sets the passphrase.
- **One-command installer** for Ubuntu/Debian (`packaging/install-server.sh`, optional `--tailscale`): Node.js, a `rebel` user, Claude Code, the passphrase and a service that restarts by itself. Guide: `docs/RUN-ON-A-SERVER.md` (English) and `docs/USARE-SU-UN-SERVER.md` (Italian). The installer has not yet been run on a real server. Local use is unchanged.

## 0.110.0
- **Wake-up diary, complete.** An employee with mail waiting is now explained also when he is held by a session open in a terminal or on the phone, when his Manager is switched off, and when the Claude account is at its limit (until the reset time). Before, these cases were silent.
- **Reminder for open tasks.** A task left "in progress" by an employee who is idle and has had no news for 30 minutes (setting `task_nudge_min`, 0 = off) gets ONE reminder: continue it, or set review/blocked with a note. It is written in his activity log too.
- **Same name, two Managers.** The organisation warnings now flag two offices whose Managers have the same name.

## 0.109.1
- README (English and Italian): new home screenshot (a company with departments and divisions, light theme) and the promo video thumbnail now full width and in high quality.

## 0.109.0
- Updates: the repository is now public, so the "Version and updates" window no longer asks for a GitHub token. The field only appears if a token is already saved or if GitHub refuses the request.
- Publishing: `packaging/open-sync.sh` now stops if the snapshot contains keys, private paths, personal email addresses or database files, and it creates the GitHub Release of each new version (notes = its section of this file), so the Update button always finds it.
- GitHub: added `SECURITY.md` (how to report a problem privately) and issue templates for bugs and ideas.

## 0.108.2
- README (English and Italian): promo video on YouTube under the presentation (English video in the English README, Italian video in the Italian one).

## 0.108.1
- README (English and Italian) prepared for the public launch: Pro is released gradually through a request form, with the first testers free; new highlights for offices inside offices and several Claude accounts.

## 0.108.0
- Computer control (Freefall): in the employee's Tools tab, a new "Computer control" panel. It checks that the Mac can run Freefall (Apple silicon, macOS 14 or later), asks the Director to connect it with safety rules (dry run, your OK in the chat before any real action, one employee at a time), lists who can use it and has a "Turn off for everyone" button. Freefall itself is not part of the app and has not been tested by us.

## 0.107.0
- Sidebar: Collaborators and Linked apps are now in the same box as Employees, Projects, Modules and Vault (they were small icons next to Settings).

## 0.106.0
- Claude accounts: new button "Use for the whole company" on every account (Settings > Manage accounts). It sets that account for every office and clears the choices made for single employees, so the whole company really changes account together (before, only the office you were in changed, and offices or employees with their own choice kept the old account).

## 0.105.0
- Usage gauges follow the Claude account: each account has its own readings (5 hours and week), read with that account's own login, and the gauges and the usage page show the account of the office you are in. Before, they always showed the main account, even after switching.

## 0.104.0
- The limits of the organisation advice (operatives per Manager, Managers per Director) can be changed in Settings (defaults 6 and 3).
- When a Manager is switched on again, the tasks that were passed up to his superior come back to him: the copy above is closed and his own task returns to "todo".

## 0.103.0

- **Levels of the organisation, for every company.** Each office now has a level taken from its place in the tree, with its own title for the Director: General Director (General Management), Department Director (an office on top that holds others), **Division Manager** (an office that holds others and sits inside another), Office Manager (a plain office). `offices` shows the title, and the profile switch reads "Division Manager active" for a division.
- A Division Manager can be switched off like an Office Manager: his mail and tasks go to the Director above and the offices under the division answer to that Director. Only the Director of a department (top level) cannot be switched off; the plan step `manager_off` now follows the same rule.
- The warnings (more than 6 operatives, more than 3 active Managers) now also name divisions.

## 0.102.0

- **Choose who leads an office.** New plan step `set_manager` (`{"type":"set_manager","office":"Name","employee":"Name"}`) and command `office.js set-manager "Office" "Employee" --why "reason"` (a proposal the owner approves). The old Director stays in the office as an operative, nothing is deleted. General Management can use it everywhere, a department Director in the offices under him.
- **Wake-up diary.** When an employee has had mail waiting for more than 3 minutes without being woken, the office writes in his activity log why (session open in a terminal or on the phone, all parallel slots busy, hourly limit reached, still busy with a job), again every 10 minutes while it lasts. It helps to understand who "falls asleep".

## 0.101.0

- **Manager on / off for each office.** In the profile of an office Director there is a new switch "Manager active". With the Manager off he does not wake up and costs nothing, but nothing of his is deleted (role, instructions, skills, notes, history). His mail goes to the Director of the department above (or to General Management), his open tasks are passed up with the note "passed on … because the Manager was switched off", and the operatives answer to that Director. The Director of a department and General Management cannot be switched off.
- Command `office.js manager off|on "Office" --why "reason"` (a proposal the owner approves) and plan steps `manager_off`, `manager_on`, `deactivate_employee`, `remove_employee` (the employee is disabled, not erased; the Director of an office cannot be removed this way). General Management can use them everywhere, a department Director in the offices under him.
- `offices` now shows Manager on/off, the number of operatives and a warning (not a block) beyond 6 operatives per Manager, 3 Managers per department Director, or more than 6 operatives supervised directly.

## 0.100.1

- Pro subscription: together with the code and the random installation id, the app now also sends its own version and the versions of the Pro modules the service offers (nothing else, no private modules). The owner of the Pro service sees them in the control page.

## 0.100.0

- Pro subscription: a code now works on one installation at a time (the limit is set by the Pro service). The app sends a random installation id with the code; a second computer gets "already used on another installation". Modules > Pro subscription > Advanced has "Free this installation" to move the code to another computer; an installation not seen for 14 days frees its place by itself.

## 0.99.5

- Fix: the "Move to another office" box was dropped by the tabbed employee card (it never showed). It is now in the Identity tab, under Name and Role.

## 0.99.4

- Employee card: the "Move to another office" box is now near the top (after Name and Role) instead of at the bottom. For an office Director it is shown disabled with a note that the Director cannot be moved.

## 0.99.3

- Sidebar list: instead of colored borders, offices inside offices hang from a thin hierarchy line with rounded elbows, with more space between groups for readability. The Department/Division label is plain small text so it is no longer cut.

## 0.99.2

- In the sidebar list, offices inside offices are more compact: smaller icon, smaller text, a single line of details and less indent. The Department/Division label moved under the name so the name is no longer cut.

## 0.99.1

- In the company building, the office that holds others (a department or division) is no longer a square among the others: it is drawn as a penthouse, a wide strip with a crown at the top of its box, like General Management. The offices inside are the rooms below it.

## 0.99.0

- Company building: offices inside offices are now drawn inside each other. An office that holds others is a box with its name and label (Department or Division), its own room and the rooms of the offices inside; a department inside a division is a box inside the box. Rooms inside boxes are smaller and the employees are drawn smaller, so everything fits.
- Dragging an office onto the band of a box puts it inside; the "No department" band takes it out.

## 0.98.0

- Folder view of offices inside offices. In the list: an office that holds others has an arrow to open and close it, with the offices inside indented below; the open/closed state is remembered. A small label says Department (holds offices) or Division (holds departments); the color of the group has its own dot.
- In the building: the band of each group shows the path (for example "Sales › Italy") and its label, and groups follow the tree order.
- While you drag an office in the list, a "Top level" band appears to take it out of any office.

## 0.97.0

- Offices inside offices: an office can now hold other offices. What used to be a "department" is just an office that holds others, with its own Director: he leads the offices inside, General Management writes only to him and he is linked with their Directors. No more separate Director for the department.
- In the office window and in "New office", the "Department" box is now "Inside the office": choose the office that holds it (up to three levels, no loops). Dragging an office onto a department band still works.
- Offices already grouped in a department are converted at start: the office that was its Director's (or the department's own office) becomes the holder; if there was none, an office with the department's name is created.
- Deleting an office that holds others moves the offices inside up one level. Names are unique only inside the same holder.
- Plans from General Management: `dept` is now the name of the holding office (created if missing); the text of its instructions changes (its cache only).
- Not yet: folder-like view of nested offices in the list and in the building (next release); the "+" person button of 0.96.0 is gone.

## 0.96.0

- A department can have a Director of its own (optional): the button with the "+" person in the department band (list and building), or the button in the office window, creates an office with only a Director, inside the department, and sets him as the department's Director. He is linked with the Director of every other office. He shows first in the list of his department. Deleting that office takes the department's Director away. Also `POST /api/departments/director` {dept} and the plan step `{"type":"dept_director","dept":"..."}`.

## 0.95.0

- Departments with a Director: in the office window, "Director of the department" (one employee of one of its offices). General Management writes only to him and he sorts the work out; he is linked directly with the Director of every other office of the department. The `offices` command shows each department and its Director.
- An office name is now unique only inside its department: "Advertising" can exist in "Acquisition" and in "Delivery". Offices can be addressed as "Department/Name".
- General Management plans have new options: `dept` in the `office` step, `dept` and `dept_director` in `office_settings`, and a new `move_employee` step (also towards an office created earlier in the same plan). The text of General Management's instructions grows by one paragraph.

## 0.94.0

- Move an employee to another office: in the employee's profile, "Move to another office". The employee keeps instructions, skills, connections, the Claude Code conversation (same working folder), history, schedules, picture and own permissions; direct links and temporary offices follow the new address. The name must be free in the new office (or it can be changed). The Director and employees who are working cannot be moved. Tasks assigned to the employee stay in the old office. Also available as `POST /api/move-employee` {from, employee, to, name?}.

## 0.93.0

- Several Claude accounts on the same computer. Settings > "Manage accounts…": add an account, press Sign in (the Claude page opens in your browser; the app never sees the password), check it, rename or remove it. Choose the account of the whole office in Settings, or of a single employee in the profile ("Same as the office" by default). Each account has its own sign-in folder and its own limits; conversations, skills and settings are shared, so an employee can change account and keep the same conversation. Nothing changes if you add no account.

## 0.92.0

- New `POST /api/file-bytes`: sends the bytes of a file (images, PDF, documents, video, audio; safe types only, up to 25 MB), with the same lookup as opening a file. The Team access module uses it so a collaborator can view the files the owner allows.

## 0.91.2

- Board: a file linked to a task now opens also when the task belongs to another office (board of a temporary office), and a path written relative to a colleague's folder is found too.

## 0.91.1

- Departments: removed the dropdown (offices move by drag and drop); fixed the color swatch, which showed as a tall oval instead of a small circle.

## 0.91.0

- Departments: drag an office onto a department band (in the list or in the building) to move it there; dropping it among the offices of another department does the same. Drag onto "No department" to take it out.

## 0.90.0

- Departments: each one has a color (small round swatch on its band, in the list and in the building; it is the same for all its offices). An office can be moved to a department, or out of it, with a dropdown that appears on the office in the list and in the building; "New department…" creates one on the spot.

## 0.89.1

- Fix: the notification bell panel opened black (it used colours that do not exist in the theme); it now follows the dark and light themes.

## 0.89.0

- Departments: an office can optionally belong to a department (field in the office window and when creating one). The list on the left and the company building group the offices by department, with its name on a band; offices without one stay in their own group.
- Fix: the message box could stay hidden when going from Activity back to Chat (it was only shown at the end of a redraw that is skipped while text is selected).

## 0.88.2

- Linked apps can now put entries in the bell: a link that was up for a while and drops shows up in News (and is marked read when it comes back).

## 0.88.1

- Bell: a Pro module can now add entries whose click opens the module's own page, and can mark its entries as read (used by Team access for file requests from collaborators).

## 0.88.0

- Notification bell (top right, next to the Keeper): one list with what needs you (a linked app asking for or sending a file, a linked app asking to share an office, a proposal from the Director) and what is new (an employee finished a job that took a minute or more, a file arrived). Clicking an entry takes you there: an employee's finished job opens that office with that employee selected. The count also shows in the tab title.
- No alert for a job when you are already looking at that employee's chat. «Do not disturb» mutes the alerts; «Turn on alerts on this computer» (a button, never automatic) shows a system notification when the page is hidden.
- The list is kept on disk, so it survives a restart. Pro modules can add their own entries (core.notify).

## 0.87.0

- Phone: the left list (employees, offices, projects) was hidden on small screens, so on a phone you could not pick who to talk to. There is now a menu button at the top that opens it as a drawer. It makes the whole app usable from a phone, not only for invited team members.

## 0.86.0

- «Invite a team member» is now a Pro module (Team access from the browser). It adds a simple view for the guest (no settings, Vault, hiring or updates), the agents each person can talk to, a daily message limit, several people at once, a record of what they do, and pause or disconnect at any time. Their messages reach the agents marked as not coming from the owner.

## 0.85.0

- Invite a team member: new button in the sidebar. You get a link to send on WhatsApp; the person opens it in the phone or browser, sends back a reply code, and you paste it. They get a direct connection to your computer, nothing to install and no server in between. They can chat and see the office, but not the Vault, settings, files, commands or updates.

## 0.84.0

- Chatting is quicker: after answering you, an employee stays on for 5 minutes, so your next message starts right away. No tokens are used while waiting.

## 0.83.0

- Chat: one centred column, day separators, a button to jump to the latest message, the two voice options inside a small menu, and links written as [name](file) are now clickable.
- The top of the board lines up with the chat tabs, and the narrow side bar keeps everything reachable as icons.
- "Office open" and "Stop" show only their symbol; the words come out when you hover.
- The company building fits the offices you have (no more empty plots) and comes in four shapes, with your own roof color (Look of the company).
- New: AI can draw your own building (a lighthouse, a ship...), and AI looks now know the current layout.

## 0.82.0

- What you are writing stays with the employee: switching chat shows that chat's own text and attachments, and you find yours when you come back. The text survives a page reload.
- Much faster chat: opening a conversation draws its last 60 messages (scroll up for the earlier ones), and while someone works only the rows that change are redrawn instead of the whole conversation.
- A conversation you already opened appears at once when you go back to it.

## 0.81.0

- New look for the side bar and the top bar: separate rounded cards on a light background instead of one solid block. Same functions.
- Chat, Activity and the other tabs are rounded buttons with an icon. The Keeper is an icon with its counter; the usage rings are smaller.
- On a phone the top bar is on two rows, so the employee's name stays readable.

## 0.80.3

- Narrow right column: the board and folders titles are no longer shown cut off. Two icons stay, with the name on hover; a click opens the column on that view.

## 0.80.2

- **Windows:** the app now starts even without Claude Code, and the getting started guide in the browser installs it and signs you in (before, a warning window stopped you). New install instructions, and the scripts in the package have Windows line ends.
- Mac package: building the disk image no longer fails silently.

## 0.80.1

- In the getting started guide you now choose the program first, **Claude Code or OpenCode**, and only for OpenCode where the models come from: OpenRouter or your computer.

## 0.80.0

- **The getting started guide asks which AI to use**: Claude (recommended, with your subscription), other models paid per use through OpenRouter, or a model on your computer (Ollama, LM Studio). The choice is the engine of the sample team and of new employees; you can still change it for each employee.
- OpenCode (used by the other two choices) now installs without Node.js or npm on the computer: it did not work on a clean Mac.

## 0.79.0

- **Getting started guide** for new installations, in three steps: install the engine (Claude Code, with Anthropic's official installer), sign in to your Claude account, write the first message. No Terminal needed. It opens by itself on a new installation or when the engine or the sign-in is missing; you can reopen it from Settings.
- The Mac app now starts even without Claude Code, and the guide installs it. The Mac instructions explain how to open an unsigned app on macOS 15 and later.
- A new installation starts in the computer's language (Italian or English).
- The installer needs macOS 13 or later: on older Macs the guide says so.

## 0.78.0

- The **Keeper** can now put a scattered project back together. If a project has several folders lying around outside your company folder (for example `shop`, `shop-pro` and `ShopArchive` on the Desktop), it tells you. You answer "It is fine like this" or "Put them together".
- You choose where the common folder goes and which folders move, then you see the plan: every move, what changes in your offices, what blocks it and which of your documents still name the old place. Nothing moves until you press **Move them**.
- Folders stay separate (they only get a common one). Employees' folders and instructions, task files, scheduled jobs and the Claude Code chats of those folders follow. Nothing is deleted or overwritten, and **Undo** puts everything back.
- No AI and no usage: the app does it by itself.

## 0.77.2

- In the Keeper you can change a waiting task right from the list: **Done** closes it, or pick another state. The row stays there until you open the window again, so a mistake can be undone.

## 0.77.1

- The Keeper opens at once: it shows the last check and replaces it when the new one is ready.
- **Open** on a waiting task now takes you to that very task: the board opens on it, with the note highlighted and its description shown. Project steps open their project; requests to approve open where you approve them.

## 0.77.0

- New **Keeper** button at the top: it tells you what is worth fixing. The checks are done by the app itself (no AI, no usage) and nothing happens unless you press a button.
- **Disk almost full**: see which folders of your offices take the space and select them in Finder or Explorer. It deletes nothing.
- **Work waiting for you**: blocked tasks, tasks in review for more than a day, requests to approve.
- **Programs left running** (macOS and Linux): test servers started from a working folder and still listening after an hour can be closed.
- **Very long conversations**: summarize one now.

## 0.76.3

- On Windows the Folders buttons say **Open in Explorer** / **Show in Explorer** and work with folders that have spaces in their name.
- On Windows opening a file from the app now quotes its path, so a name containing “&” can no longer be read as a command.

## 0.76.2

- In the Folders tab every folder has an **Open in Finder** button that opens the folder itself (before it was only selected inside its parent folder). Files keep **Show in Finder**.

## 0.76.1

- Picking an employee from the side list or from their office now shows them as usual, even if they belong to a temporary office: the temporary office's bar, task board and folders appear only when you get to them from the temporary office itself.

## 0.76.0

- The Folders tab now opens on **Where they worked**: only the folders where employees really created or changed files, newest first, with who and when — even outside their working folder. It is read from the session history, so past work is there too and it costs no tokens.
- Inside those folders you see the files they wrote, plus (greyed) what is new since they worked there, such as packages built by a command. **All folders** shows the previous view.
- In a temporary office it shows only the work born there, recorded from this version on.

## 0.75.0

- A temporary office used **One at a time** now has **its own task board**: only the tasks born there, with the office each one lives in. The same task is also on the board of that employee's office, with the name of the temporary office. Older tasks stay where they are.
- It also has **its own shared folder**: choose it when you open the office (or leave it empty and the app creates one), or set it later from the Folders tab. Folders shows the shared one first, and **Whole team** means the members of the temporary office.

## 0.74.0

- New **Folders** tab next to the board: the working folders of the selected employee or of the whole team, down to the single file. Click a file to open it (Markdown, text and CSV preview in the app), or use **Show in Finder**. Zip, dmg and other programs are never launched: they are shown in Finder.
- Files attached to an open task have a pin; files can be sorted by name or newest first.
- Fix: opening a folder from a link now says that the folder was opened.

## 0.73.2

- The Pro page and the box of a locked feature now say the launch price: €22 a month, locked in for the first 100 customers.
- README: screenshots of the weekly report and of the `/rebel` mod panel.

## 0.73.1
- `/rebel` panel redrawn: header with coloured counters, one colour per office, approvals in their own box, board grouped by status, team grouped by office, clearer empty states. After a confirmation the keyboard now stays on the panel.

## 0.73.0
- The `/rebel` plugin for Claude Code is now a mod (needs Claude Code 2.1.287 or later): a status line, notifications, a panel, and commands to approve, reject and give jobs to employees without leaving the terminal. Everything that changes something asks first; requests that need the key passphrase stay in the app. With Pro modules installed: `/rebel tonight`, `schedule`, `night` and `report`.

## 0.72.0
- Update channel (Version and updates): **Stable** (default, only published releases) or **Latest versions** (every version tagged on the repository, even without a release or packages). Both install the same way: check, copy of the current code, restart. The release notes of a tagged version are taken from this changelog.

## 0.71.0
- New Pro feature "Activity and weekly report" (Modules > Pro > Open): a saved record of what the employees did (work sessions, tasks, approvals; kept 24 months on your computer, searchable, exportable to CSV) and a weekly report in the chat with tasks closed, approvals, work sessions and an approximate usage, compared with the week before. You choose the day and time. The usage is approximate and the report says so.
- The free version does not change; the new feature appears locked with its explanation page like the other Pro ones.

## 0.70.0
- New free plugin for Claude Code, `/rebel` (folder `integrations/claude-code-rebel`): shows approvals waiting, the task board and the latest messages from your agents, right in the terminal. Read-only: it never approves or changes anything, and it only talks to the app on your own computer. Install: `/plugin marketplace add FrankEmiro/rebel-company-open`, then `/plugin install rebel@rebel-company`.
- The app itself does not change.

## 0.69.0
- New page "What Pro does" (Modules > Pro, or from the box of any locked feature): the seven Pro features, each with a concrete example. Nothing pops up by itself.
- Quiet lines in empty places, only while the feature is not unlocked: temporary offices (empty list), empty task board (scheduled tasks), office mail (linked apps). A click explains the feature. With the module installed, the empty list of temporary offices says how to start one.
- The free version loses nothing.

## 0.68.1
- Night shift (Pro): the separate button in the left panel is gone; it now opens from its card in Modules (button Open), like the other Pro modules.

## 0.68.0
- Temporary offices: you can add more employees to an office that is already open (button "Add employees" in the temporary office window). The new ones read the goal and the colleagues; the others are told who joined. Up to 8 in total. Needs the Pro module "Temporary offices" 1.1.0.

## 0.67.3
- README (English and Italian): new screenshots for the local model, the face editor and identity tab, hiring from an existing chat, skill search on GitHub and the seven Pro features. No change to the program.

## 0.67.2
- README (English and Italian) and NOTICE: the clients line now says clearly that you can charge for your work but not for the software itself; the history of older licences is no longer listed; the local-model status is up to date. No change to the program.

## 0.67.1
- README updated (English and Italian): left panel sections, licence and Pro list. No change to the program.

## 0.67.0
- The sections of the left panel (employees, summoned, projects, offices, temporary offices) now open and close with a click on their title, and remember it. A closed one shows how many items it holds.
- No more blinking: the lists are updated only where something changed, so the quick buttons stay still under the mouse.
- Smoother drag and drop: the drop mark no longer flickers, the lists do not redraw while you are dragging, and offices move as soon as you drop them.
- New buttons to narrow the left panel and the task board.

## 0.66.0
- New licence (PolyForm Shield 1.0.0): Rebel Company is now free to use inside companies too. You can also install it for a client and charge for your work.
- Still not allowed: selling it, offering it as a service, or making a competing product.
- Rebel Company Pro stays the paid subscription for its seven extra features.

## 0.65.0
- New Pro feature, **Night shift**: write the jobs that can wait and your employees do them at night, using the subscription usage you would otherwise lose. You choose the hours and how much of the week to keep for yourself, it never uses up your morning, and in the morning you get a report.

## 0.64.0
- Employees can now run on a model on your own computer: in Settings → Local model press Ollama or LM Studio (or write another address), then give the employee a model starting with `local/`. No key needed.
- If that program is switched off, you get a clear message instead of an employee that never answers.
- Buttons that should be hidden in Settings (such as “Install OpenCode” when it is already installed) are now hidden.

## 0.63.2
Employees on OpenCode (any model), tested with real agents and fixed:
- They now work in their own folder (before, they worked in the folder the app was started from).
- Several of them can start together the very first time (before, some failed).
- Changing their working folder no longer leaves them silent for ever.
- “Stop” also closes the commands they had started.
- The model suggestions in the profile show the real model names.
- Installing OpenCode: fixed on Windows, and a clear message when Node.js is missing.

## 0.63.1

- The GitHub page now says clearly what is free and what is Pro, and that using Rebel Company at work needs a licence (included in Pro).
- New screenshots.
- Updates and the “Source code and licence” link now point to the public repository, so a downloaded copy can find new versions.

## 0.63.0
- **New look for the Modules window**, like the Employees and Projects windows: a header with how many Pro features are active, the subscription box on top and one card for each feature.
- An active Pro feature no longer has a “Remove” button: it comes with the subscription. The button stays on content modules, and on a feature that does not work (so you can load it again).

## 0.62.3
- Saving a licence code now checks it right away and installs your Pro modules: no need to press “Check updates” too. Pressing “Save” with an empty field no longer erases the saved code.
- The box of a locked Pro feature has a new “I have a code” button that takes you straight to the licence field.
- The Projects window has a “New project” button.

## 0.62.2
- “Discover the module” on a locked Pro feature now opens the Pro section of the Rebel Company page, not the home page of the site.

## 0.62.1
- The Pro subscription service is now online and its address is built into the app: you only type your licence code. The address can still be changed under “Advanced”.

## 0.62.0
- **Pro subscription: licence code and automatic module updates.** The Modules window has a new box where you type the licence code you received. Once a day (or with “Check updates”) the app asks the update service which modules your code includes and installs the newer ones. Only the licence code is sent. Every file is verified (signature, trusted publisher, expiry) before it is installed; an ended subscription does not remove anything: the module works until its date, then it locks.
- Modules for subscribers are signed with a dedicated key (trusted from this version), separate from the main key.

## 0.61.5
- **Two separate buttons in the employee profile.** “Reset session” forgets the conversation (the notes stay); the new “Restart session” keeps the conversation and only restarts the process, so plugins and tools are reloaded at the next wake.

## 0.61.4
- **“Restart session” instead of “Reset session”.** The button in the employee profile (and its messages) now says restart: the conversation starts fresh, the notes stay.

## 0.61.3
- **Pro features: most attractive first.** Linked apps, project quality and scheduled tasks now come at the top of the list.

## 0.61.2
- **Modules window: a big upload button in each tab.** “Load your Pro file” in the Pro features tab and “Load a content file” in the Content tab. “I already have the file” on a locked feature now opens the file chooser straight away.

## 0.61.1
- Maintenance: `packaging/build-linux.sh` builds the Linux package (x64 and arm64, Node included, a start script). Installers for macOS, Windows and Linux are now built for every release.

## 0.61.0
- **Modules window in two tabs.** “Pro features” and “Content” are now two separate tabs, each with its own counter, instead of one long list.

## 0.60.0
- **Modules window, clearer.** It is now split in two: **Pro features** (every feature of the catalog, with “active / not installed”, the lock and a “Discover the module” button for those you do not have, plus a count such as “2 of 6 installed”) and **Content** (employees, projects and skills brought by modules). Modules with other content appear below.

## 0.59.1
- Maintenance: `packaging/open-sync.sh` publishes a clean snapshot (no history, no internal plans) of each release to the twin repository `rebel-company-open`.

## 0.59.0
- **Sixth Pro feature as a module: “Temporary offices”.** Opening a temporary office and writing in it are now the signed module `pro-rooms` (routes under `/api/plugin/pro-rooms/…`). Without it the New button stays visible with a lock and a box. Viewing, extending, closing and removing the offices that already exist, and the message routing between their members, stay in the app.
- With this, the six functions planned for the Pro modules are all extracted.

## 0.58.0
- **Fifth Pro feature as a module: “Share employees and projects”.** Building the signed packages (employee `.rebel-agent`, project `.rebel-project`), exporting them and sending them to a linked company is now the signed module `pro-share` (routes under `/api/plugin/pro-share/…`). Without it the Export and Send buttons stay visible with a lock and a box. Importing and receiving (and the content of the modules) stay in the app.
- Modules receive `api.core` (shared helpers of the app). The modules are now loaded at the end of the start, when everything is ready.

## 0.57.0
- **Fourth Pro feature as a module: “Linked apps”.** The whole link between companies (pairing, lent offices, messages to colleagues of other apps, file requests, and sending employees and projects) is now the signed module `pro-linked-apps`. Without it the Linked apps button stays visible with a lock and a box; the sending buttons answer that it is part of the Pro module. Existing links are kept on disk and reconnect when the module is installed.
- New hook for modules: `api.setPeer` (the module provides the link; the core only keeps an empty facade).

## 0.56.0
- **Third Pro feature as a module: “Scheduled tasks”.** The scheduler, the owner's window routes and the employees' `schedule` command are now the signed module `pro-scheduled`. Without it the Scheduled button stays visible with a lock and a box; the agents' command answers that it is part of the Pro module. Existing schedules stay in the database and work again when the module is installed.
- New hooks for modules: `api.helperRoute` (commands of the employees), `api.eachOffice` (code for every office, also those opened later) and `api.interval` (timers stopped when the module is removed).

## 0.55.0
- **Second Pro feature as a module: “Project quality”.** Test a single step, Improve (the Director rewrites only that point of the protocol), notes for the project and Stop are now the signed module `pro-project-quality` (routes under `/api/plugin/pro-project-quality/projects/<id>/…`). Without the module the buttons stay visible with a lock and a box explains the module. Marks on the points, the history and the notes the agents write themselves stay in the app.

## 0.54.0
- **Pro features as modules, first one: “Turn into a skill”.** Its code is no longer in the app: it is the signed module `pro-forge-skill`. Without the module the button stays visible with a lock; a box explains what the feature does, with “Discover the module” and “I already have the file” (opens Modules). With the module installed everything works as before.
- New extension points for modules: plan steps (`api.stepType`), `propose` kinds (`api.proposeKind`), what plugins may use of an office (`pluginApi`) and page slots (`REBEL.on / bind / steps`), described in docs/MODULES.md. Features already downloaded in older versions stay in those versions.

## 0.53.0
- **Modules with code (plugins).** A module can now carry features, not only content: `plugin/server.js`, `client.js`, `client.css` (see docs/MODULES.md). The code is installed only if the module is signed by a trusted publisher (`lib/trusted-publishers.json`, plus fingerprints the owner adds in `<data>/trusted-publishers.json`); the signed file is verified again at every start and an expired licence leaves the plugin dormant. Routes under `/api/plugin/<id>/…`, `REBEL.has('feature')` on the page, no restart needed to install or remove.
- The Modules window shows when a module contains code, whether its publisher is trusted, and whether the feature is active.

## 0.52.1
- **Turn into a skill** moved from the bottom of the employee card to the **Skills** section, next to “Find on GitHub” and “New skill”: it is another way to create skills, from what people know.

## 0.52.0
- **Modules.** A *module* is a `.rebel-module` file with ready-made content: skills, ready-made employees and project templates, signed by whoever made it. New **Modules** button in the sidebar: open the file, see who signed it (with the key fingerprint), whether it is for a named licensee, when it expires and exactly what it contains, then install. Skills are saved in the app's skills folder; employees and projects wait in the Employees and Projects windows, where you decide as usual. A module never runs code. A file that is not signed, was changed or has expired cannot be installed. Installing a newer version of the same module updates only the skills that module put there. Removing a module removes its skills.
- For publishers (for example paid packs delivered after a purchase): `node bin/make-module.js <folder> --key author-key.json [--publisher "Name"] [--licensee "Buyer"] [--expires YYYY-MM-DD]` builds and signs the file from a folder (see docs/MODULES.md). The personal file, signed with the buyer's name and expiry, is the licence.

## 0.51.0
- **Turn an employee's knowledge into a focused skill.** In the employee's card, the new button *Turn into a skill* starts a guided process: the employee looks through their notes, closed tasks and chats and proposes 3 to 6 competences (with how much experience they have in each); you choose one (or write your own); they keep only what serves that competence (steps that worked, mistakes to avoid, your decisions that still hold, key commands) and leave out the chronicle; they test the draft as a new colleague on a small real task; then they offer it. You read it in the approvals list (with the test they did and the full text) and, when you approve, it is saved on this computer in the app's skills folder, ready to assign to anyone.
- New command for employees: `propose save-skill --dir "folder" --slug name --competence "..." --test "..." --why "..."`. Nothing is saved without your approval.

## 0.50.0
- **“In brief” block in every employee message.** When an employee writes to you at length, they now add at the end 2 to 4 short lines with the heart of the situation and what you have to do or decide. In the chat it shows in a highlighted box, with its own speaker button that reads aloud only that block (the button below the message still reads everything). A new check-box under the message box, *read the brief aloud*, reads it by itself when a new message arrives. It applies to all employees, Directors and General Management included; it starts working for each employee at their next wake-up after a restart.
- The employees' base instructions changed by one line: every employee's cached context is rebuilt once.

## 0.49.0
- **Temporary offices, two ways.** *All together* is the shared chat. *One at a time*: you talk with each employee in their own chat, as in a normal office, while they keep writing to each other directly. A strip above the chat switches from one to the other, shows what they write to each other and brings you back to the shared chat. You can choose it when you open the temporary office (nobody starts until you write) or switch at any time.
- Fixed: in temporary offices an employee could show a different face from the one in their chat.

## 0.48.0
- **Temporary offices.** Put 2 to 8 employees of any office together, **without Directors**: they write to each other directly. *Temporary offices → New* in the left list: choose who takes part, what they have to do, who starts and how many messages they can exchange. Each one stays in their own office with their memory and tools, and receives the explanation of the temporary office with the first message.
- The temporary office has its own window with the whole conversation, their reports to you, a box to write to everybody or to one of them, **+20 messages** when the budget is used up and **Close**: closing ends the direct line and drops what was still queued. The message budget replaces the usual anti back-and-forth brakes, so costs stay under your control.

## 0.47.0
- **Directors give agents the skills you ask for.** A new hire can come with skills and connections, and an agent already hired can now be changed (`propose update Name --add-skills …`, or the `update_employee` step of a General Management plan). Directors can look for skills on this computer and on GitHub (`skill list | search | repo | show`). A GitHub skill is pinned to one version, shown in the approval card with its link, and downloaded only when you approve.
- Fixed: connections written by name (for example “Chrome”) in a hire were saved but not recognized. Skill and connection names that do not exist are now refused at once instead of being silently ignored. Employees with the full kit also get the skills installed inside the app.
- **Copy several messages at once.** In a chat, the check-box icon on a message starts the selection: click the other messages (Shift picks everything in between), then *Copy*. Each message is copied with its author, date and time.

## 0.46.0
- **Easier installation for people who are not programmers.** Mac: `packaging/build-mac.sh` now also builds a **disk image (`.dmg`)** with the app, a shortcut to Applications and a short guide for the first opening. Windows: new `packaging/build-win.sh` builds a package with **Node included** and an **`Installa.bat`** (double-click: installs for the current user without administrator rights, creates the desktop and Start menu shortcuts, starts the app with no black window, and a *Stop Rebel Company* shortcut). If Claude Code is missing the app says so and opens the install page.
- No paid signatures: both packages are unsigned, and the guides (`LEGGIMI.txt`, README) explain the one-time “unidentified developer” / “Windows protected your PC” step. The Windows package has not been tried on a real Windows machine yet.

## 0.45.0
- **New licence: PolyForm Noncommercial 1.0.0.** From this release Rebel Company can be used, studied, modified and shared for noncommercial purposes only (personal use, research, hobby, charities, schools, public bodies). Commercial use needs a separate licence: info@cyberrebellion.site. The attribution notice stays. Copies already received under the MIT (up to 0.24.1) or AGPL v3 (0.25.0 to 0.44.0) licences stay under them. Updated LICENSE, NOTICE.md, CONTRIBUTING.md, `package.json` and the note in Settings.
- README (English and Italian) updated: projects with steps, sharing projects, skills search and new connections, and the new licence section.

## 0.44.0
- **New “Projects” button in the left sidebar** (above the Vault), opening a window like “Employees”: **My projects** (every project of every office, with search, office filter, progress and the buttons Open, Export and Send to…), **Import** (drop or choose a `.rebel-project` file) and **Received** (projects sent by linked companies, with a badge on the button). Export and Send work from here for any office's project.

## 0.43.0
- **Projects can be sent to a linked company.** On the project screen the **Send to…** button (next to Export) sends a copy of the project (same content as the file: no results, files or folders; secrets removed) to a connected linked company, with an optional message and the choice of including the project notes.
- **Received projects** wait in the Projects window, under “Received from linked companies”: **See and import** opens the same screen as importing a file (signature, who takes each step) and creates a draft; **Decline** removes it. A message tells you when one arrives. The other app must be updated to this version to receive projects.

## 0.42.0
- **New: projects can be exported and imported, like employees.** On the project screen the **Export** button saves a signed `.rebel-project` file: goal, rules, steps with protocols, “done” targets and what to hand over, who does each step (only their role, skills and connections, as a hint) and, if you choose, the project notes. It never contains results, files, conversations or the computer's folder (the project folder becomes a placeholder, secrets found in the texts are removed, and you are warned if other computer paths remain).
- **Import a file** (in the Projects window): you see the name, goal and signature (“signed by …”, or a warning if the file was changed), choose who takes each step among the agents of this company (suggested by name or role; “nobody yet” leaves a note of who is needed), and it is created as a **draft**. Skills and connections are not installed.
- Sending a project straight to a linked company is not included yet.

## 0.41.0
- **New: “New connection” button in the Tools tab** (next to “New skill”). You write the name (optional) and the link to the documentation of the MCP server (or the instructions) and send it to the Director. They read the docs, tell you in the chat what exactly will run and what data it will reach, wait for your yes, install it with `claude mcp add --scope user`, ask for keys through the Vault (never in the chat) and tell you to press “Refresh the list” and tick it for the employees who need it. Nothing is installed or assigned without your OK.

## 0.40.0
- **New: find skills on GitHub from the employee's Tools tab.** “Find on GitHub” searches by keyword (as you would on Google) and lists repositories ordered by stars, with the last update, the license and warnings (not updated for over 2 years, archived). Open a repository to see the skills inside it, **read** the `SKILL.md`, then **install** with one click (a confirmation asks if you read it). The skill is ticked for that employee.
- Installed skills are kept **inside the app** (`skills/` in the data folder, group “Installed from GitHub”), apart from your own `~/.claude/skills`; each card has a button to remove it. Limits: 40 files and 2 MB per skill, no path tricks, nothing is executed.
- Uses only GitHub's public search (no account needed, about 10 searches a minute) and `raw.githubusercontent.com`; no third-party program is installed or run.

## 0.39.0
- **Projects no longer stop for a missed threshold.** The wake-up message of a step now says: the protocol points are results to reach (the agent picks the method); if a point or the target is only partly reached, do not stop: close the step with what exists and start the note with `COMPLETE:` or `PARTIAL x of y: reason`. “Blocked” is kept only for a real obstacle (tool down, login or check requested, file missing). “Done when” is now “Target”.
- **Result on the card:** each step shows a green “Complete” or an amber “Partial: …” pill taken from its note, and when the project ends the message to the owner lists the result of every step.
- **Lean protocols:** when a protocol has more than 6 points the Director gets a hint to rewrite it with 4–6 result points.
- **Tools, not tokens:** steps are told to write one small script in the project's `strumenti` folder for any mechanical or repeated operation (duplicates, CSV merges, counts, keyword scores) and to reuse it, keeping their own reasoning for what needs judgment.

## 0.38.4
- **Project screen: Notes, Rules and History now sit below the steps** instead of on the right, so they no longer cover the step cards (on a wide screen they line up side by side).
- **Nicer step lanes and cards:** numbered pill on each step, status in colour, a coloured bar on top of each card (violet working, green done, red blocked), softer corners and shadows, tidy boxes for “deliver” and “now doing”, and Test / Improve buttons on one row.

## 0.38.3
- **Fix: the compact left list still looked broken with real data.** The small faces inside group and project tiles were blown up to full size and overlapped the other rows, and the office tiles disappeared. Tiles now keep their little faces inside, and offices show as their coloured icon.

## 0.38.2
- **Fix: the compact left list looked broken.** Faces were cut off, half-hidden arrows and badges stayed on screen and the rows kept their wide shape. Now the compact strip shows only one round face per employee, project or group, centred, with a ring on the open one and no scrollbar.

## 0.38.1
- **Fix: the hide buttons for the left list and the board did nothing inside a project.** They now work on every screen, project included, and share the same remembered choice as the project's own hide buttons (the columns shrink to a narrow strip instead of vanishing, so they can always be reopened).

## 0.38.0
- **New: hide the left list and the task board in any screen.** A small button at the top of the left sidebar and one in the board header shrink them to a narrow strip (faces only on the left, a single button on the right); click again to open them. The choice is remembered. Inside a project the existing hide buttons keep working.

## 0.37.0
- **Fix: a command that asks for the passphrase could not be answered in the app.** The “Run here” window started the command with the keyboard disconnected, so a program like the licence release (`node release.js`, which asks for the private key's passphrase) read an empty input, printed its question and ended in 0 seconds, with nowhere to type. Now the command runs with its keyboard connected: when it stops to ask something, the window shows **what it asks** and a **field to answer** (a hidden password field when the question is about a passphrase, password, key or token) with “Send” and “Stop the command”. What you type goes straight to the program through the local server and is **never written in any log**; the program does not echo it either. Closing the window stops a command still waiting. Commands that do not ask anything behave as before (120 seconds limit, result and output).
- “Open in Terminal” stays available for anything that needs a real terminal.

## 0.36.1
- **Fix: opening a chat could leave it at its beginning.** When you landed in the Director's chat after sending a message from a project (or came back to a chat from a project screen, or switched employee while the previous chat was scrolled up), the conversation stayed at the top and you had to scroll to the end every time. Now a conversation you open always starts at its **last message**: the first time real data is shown for it the view goes to the end (again after the layout settles, because the area could be hidden at that moment), and coming back from a project to a chat does the same.

## 0.36.0
- **The Directors can read what happened, on demand.** Instead of a summary that costs tokens every time, the Directors (and the general management, for every office) get three read-only commands and decide case by case what to read: `project show PROJECT [--step ID]` (the project at a glance, or one step in full: protocol, marks ✓/✗ with their notes, “done when”, files, notes of the step and of the project), `project runs PROJECT STEP` (the runs of whoever did the step: when, how long, tokens, tools used — e.g. how many screenshots —, errors) and `project run PROJECT STEP [N] [--type tool|text|error] [--q word] [--limit L] [--from K]` (the events of one run, a page at a time: the commands run, the agent's own words, the errors; filterable by word). Only Directors can use them; an office Director reads only their own office.
- **“Improve” is now light.** The message to the Director no longer carries the protocol and the notes: it carries the owner's feedback, the point he indicated and the commands above, with the instruction to read little and only what is needed, to open the produced files if the quality has to be judged, and then to change only what is needed in the protocol and tell the owner what was found and changed.
- The Directors' instructions mention the three commands (the other employees keep their cache).

## 0.35.2
- **Points of the protocol: the agents were not marking them.** The tick-as-you-go worked, but in the first real run the employee received the instruction at the very end of a long message and never ran it, so the card showed ▶ on point 1 while they were already verifying profiles. Now: the instruction is **right after the points** of the protocol, worded as an obligation (“mark each point BEFORE starting the next one; a step whose points are not marked is not trusted”), and there is a **short command** instead of the long one: `point PROJECT STEP N ok|fail "short result"` (with `--office OFFICE` for the projects of the general management).
- **The card no longer lies.** If a step is running and the agent has not marked a single point, the ▶ is not shown and the card says so (“the agent has not marked any point yet: they may be further ahead than shown”); once the first point is marked, ✓ and ▶ follow the real progress.
- **A livelier “in progress” colour.** The dull gold is replaced by a violet (brighter in the dark theme, deeper in the light one) on the running step's column, card, current point and live activity line, with a soft glowing pulse (off if the system asks for reduced motion).

## 0.35.1
- **Protocol points are folded.** On the step cards each point of the protocol is now a single line cut with “…”; **click it to unfold** it (full text, with the result note the employee wrote) and click again to fold it. A small “Unfold all / Fold all” button does it for the whole step. The card is much shorter, and the ticks (✓ ✗ ▶ ○) stay visible on the folded lines. A very long point no longer widens the card.

## 0.35.0
- **More room on the project screen.** Three small buttons at the top right of the project screen: **hide/show the left list**, **hide/show the board**, and **full screen** (both at once; press it again to come back). The choice is remembered, and it only applies while you are on a project screen: leaving it, everything comes back by itself.
- **A project page that is easier to read.** The page is now laid out in two parts: the steps (wider cards) on the left and, on the right, three panels that follow you while you scroll: **Notes** (each note is a small message with who wrote it, when and which step or point it refers to; yours are highlighted), **How they work together and hand over** and **History**; every panel can be folded and remembers it. When the screen is narrow (or the side columns are shown) the panels go below the steps; with full screen they sit beside them. Bigger title and text.

## 0.34.0
- **Points of the protocol ticked live.** After EACH point the employee marks it (`task update ID --point N --result ok|fail --note "short result"`, or `project update … --point N` for a project of the general management). On the step card the protocol shows ✓ done, ✗ failed (red, with the note), ▶ the point being worked on and ○ the ones still to do, with “N of M points” in the title; the protocol of a running step opens by itself. The marks start from zero every time the step starts.
- **Stop button.** A red **Stop** appears in the project screen while someone is working: it interrupts every employee working on a step of the project (also those of other offices, and test runs), cancels the project messages still waiting for them, and puts the project in **pause**. The interrupted steps go back to “to do” and restart from the beginning when you press Resume: no more tokens spent on a project that is going wrong.
- **Project notes, tied to a step and a point.** Every project has a **Notes** section on its screen: you write a note for the whole project, for one step or for one point of a step's protocol; the employees taking part write theirs with `project note PROJECT "what you noticed" [--step ID] [--point N]` (they are told to, when something should be done differently or tripped them up) and read them: the notes of a step arrive in its wake-up message (“PROJECT NOTES”), and the Director also gets them when you ask to improve the step. Points with notes show a small mark. This is how the project improves itself without anyone silently rewriting the protocol.

## 0.33.1
- **Fix: an agent's face in a project was different from the one in their office.** Two causes. In the general management the member was named `Name@officeid` and the face was generated from that text, so it came out different; now it is drawn from the employee's own name, exactly like in the office. And for employees with an **uploaded picture** the project (and the “Summoned” list) received the raw setting instead of the address of the picture, so it fell back to a generated face; now they get the same picture as in the office.

## 0.33.0
- **Improve one point of the protocol.** In the project screen every point of a step's protocol has a small chat button; the “Improve” box also has a “Which point?” menu (or “the whole step”). The Director receives the point the owner is talking about and changes **only that point** (and what is strictly needed around it), leaving the others as they are.
- **Test up to point N.** The Test button now opens a small window: you choose **“the whole step”** or **“up to point N”**, and write the optional test input. With a partial test the employee receives only points 1 to N, an explicit order to stop there, and no “done when” or hand-over (they are not due yet); the step's history says “Test started: points 1 to N”. So you can tune the first part of a long step without redoing all of it every time.

## 0.32.0
- **Edit a project in place, on its own screen.** The “Edit” button no longer opens the old window: it turns the project screen itself into an editor. The name, goal, rules and shared folder become fields; every step card shows its fields (agent in charge — with the real agents of all offices —, title, step number, what it hands over, protocol, “done when”, and “agent needed” when there is nobody), plus Test, Improve and Delete step. Every field is **saved as soon as you leave it** (nothing to press), and the screen does not redraw under your hands while you type. You can add a **new step** (new column) or a **parallel step** (same column), delete a step, save the project as a template or delete it; “Done editing” goes back to the reading view.
- Creating a project by hand or from a template now lands directly in the screen, already in edit mode. The Projects window keeps only what it is good for: the list, “describe it in words”, new project, templates and the improvement box. Deleting a step of a running project makes the next one start if it was the last one open.

## 0.31.0
- **Every project step has ONE real agent in charge.** Not an office, not a free-text name: an active employee that exists. In the general management the agent is written `Name@officeid` (e.g. `Edoardo@rete-vendita`), the step goes **straight to that person** (no more passing through the office Director) and they report it themselves with `project update PROJECT STEP --office OFFICE --status review …`; the card shows their face. An agent can report only on steps assigned to them. Steps already assigned to a bare office name keep working but are marked “assign a specific agent” and must be changed in Edit before the project can start.
- **Choosing the agent.** The Directors (and the general management) see who exists with the new `project team` command: every active agent with role, skills and connections, plus the connections and skills available on this computer. The window's step menus now list the real agents (with office and role). Names that do not exist are refused with the list of valid ones; **the project cannot start until every step has an agent**.
- **When nobody fits.** The Director does not invent a name: he proposes what is missing (an office, or a hire with `propose hire … --skills "…" --connections "…" [--full-kit]`, also as a `hire` step of a plan with `skills`, `connections`, `full_kit`) and adds the step **without agent** with `--needs "role, skills, connections"`; the card says “Agent needed” with that description, and the “add step” form has the same field. When you approve the hire, the Director (or you, in Edit) assigns it.
- Only the Directors' instructions changed (other employees keep their cache).

## 0.30.0
- **Test one step on its own, and improve it by chatting.** Every step card in the project screen has two new buttons. **Test** runs only that step (also with the project in draft, paused or finished; not while it is running): you can write an optional test input (the previous steps have not run), the employee in charge receives the usual message with the protocol plus a clear “TEST RUN” banner, and when they finish nothing else starts: the result (note, files) stays on the card with a “test finished” mark, and the step goes back to *to do* when the project really runs. **Improve** opens a box (you can dictate) where you write what was wrong: it goes to the Director together with the current protocol, the “done when” and the last notes of the step, and you land in their chat; the Director changes **only what is needed** in the protocol (modular), keeps the other points and tells you in 3 lines what changed, so you can press Test again.
- The wake-up message is now built by one function shared by the real run and the test, so they cannot drift apart.

## 0.29.1
- **Fix: in the project screen the step cards were covered by the “How they work together and hand over” block.** The blocks of the screen were squeezed to fit the window height, so the cards (more so with the protocols open) ended up underneath the rules. Now no block is squeezed: the screen grows and scrolls.

## 0.29.0
- **Every project step now has a protocol.** A step is no longer a vague “what to do”: it carries a **protocol** (precise numbered points, in the order they must be done: which files or tools, which commands, which format, what to check) and a **“done when” criterion** you can verify. The employee in charge receives the protocol in the wake-up message with the order to follow it exactly, never skip, merge, reorder or improvise, and to stop and mark the step *blocked* (saying which point and why) instead of inventing a workaround. When they finish, the note must report every numbered point with its result and whether the “done when” condition is met. The same step is thus done the same way every time.
- **Where you see and edit it.** In the project screen each card has a collapsible “Protocol · N points” with the “done when” line; steps without a protocol are marked in red. In the project window each step has editable protocol and “done when” fields (and the “add step” form too); starting a project with steps that have no protocol asks for confirmation. Templates keep the protocols.
- **The Directors write them.** The instructions of the Directors (and of the general management) now require a precise protocol and a “done when” for every step (`project step … --protocol "point 1 | point 2 | …" --criteria "done when …"`, `task update ID --protocol … --criteria …`), forbid vague points, and tell them to ask you when they do not know enough to be precise. The command warns when a step is added without a protocol.

## 0.28.1
- **Fix: the project window jumped back to the top while you scrolled.** The window and the project screen were redrawn at every refresh of the office (even when nothing had changed), and each redraw sent the scroll back to the start. Now they are redrawn only when their content really changes, and when it does the scroll position is kept.
- **The Director now talks with you before building a project.** After “Describe it in words → Send”, the window closes and you land in the Director's chat: they ask what is missing (up to 3 short questions per message: goal, who takes part, what each one does and hands over, order) and keep talking until it is clear; only then they build the project, and its screen **opens by itself**. The same holds when you ask in the chat, and for the general management (with offices instead of people).

## 0.28.0
- **Projects are groups, with their own screen.** A new **Projects** section on the left (on the home: all projects; inside an office: only its own) works like “Summoned”: each project is a group row with the faces of the people taking part, a progress bar and an arrow that opens the members, each with its state (waiting / working / delivered / blocked). Clicking a member opens their chat; clicking the project opens the **project screen**: the steps as columns from left to right with arrows, a card per person (face, state, live activity, what they hand over, last note, files you can open), start / pause / edit, the rules and a history. In the general management the members are the **offices** (a click goes inside that office).
- **The board is clean again.** The steps of a project are no longer sticky notes: the board shows one card per project (progress and current step), and a click opens the project screen.
- **Where you create them.** The “Projects” button left the board: it is now among the round tools of every **Director** (and of the general management). The Director **interviews you** (one message, up to 3 short questions) before building the project; you can also turn a **group of summoned colleagues of the same office into a project** with the new arrow on the group row: the Director asks what each one must do and in which order.
- Only the Directors' instructions changed (other employees keep their cache).

## 0.27.2
- **The general management can build projects too.** Every Director, including the general management, now knows how to create a project just by chatting (or talking) with them. In the general management the steps are assigned to **offices**: when a step wakes the management, they pass it to the Director of that office and close the step when the office reports back. The Projects window also works in the company office. Only the management's own instructions grew.

## 0.27.1
- **Projects built by the AI, by talking.** In **Projects → Describe it in words** you can now **dictate** with the microphone; after sending, the window waits and **opens the project by itself** as soon as the Director has built it (draft, with real colleagues as assignees), ready to check and start. The Director also knows the project commands now, so you can simply tell them in the chat (even by voice from your phone) "organize this work between Tommaso and Matteo…" and they build the project; if something essential is missing they ask you ONE short question first. They never start it: you do. (Only the Director's own instructions grew, so the other employees keep their cache.)

## 0.27.0
- **New: Projects.** Offices and employees were static; now a **Project** gives them a goal and a way of working together. A project has a goal, rules ("how we hand over to each other"), an optional shared folder and ordered **steps**. Each step is a board task with someone in charge, a "what it hands over" line and a step number (same number = in parallel). When you start the project the first step wakes; when a step goes to review or done the next one wakes by itself, with the goal, the rules, the team and what the previous step handed over (notes and files). When every step is done the project closes and you get a message. Pause and resume are there too.
- **Where:** the new **Projects** button in the board header. You can create a project by hand, **describe it in words** (the Director turns it into a draft with real colleagues as assignees; you start it), save it as a **template** and reuse it. Board notes that belong to a project show a small "project · step" tag.
- Employees can draft projects with `project add`, `project step`, `project list` (only the owner starts them). The employees' instructions text is unchanged, so nobody loses the cache: the commands are explained in the Director's message.

## 0.26.4
- **Fix: the text stayed in the message box after sending.** The message was sent correctly, but the box was filled again with the same text. Cause: sending while the voice dictation was on only "stopped" it, and the browser still delivered the last words, which rewrote the box. Now sending cancels dictation at once, and if the same text reappears after sending the box is cleared again.

## 0.26.3
- **Fix: on Windows the chat text could not be selected with the mouse.** While the mouse button was held down the chat could be redrawn (new message, state change), which cut the selection at its start. Now the chat is not redrawn while the button is down in it, and it is redrawn at once when you let go and nothing is selected.

## 0.26.2
- **Fix: "I cannot find «note-interne/…» in the project".** A colleague who works in a sibling project (for example Tommaso in `plan_b/kit-resilienza`) writes a path relative to their own folder, and the app only looked in the opener's folders. Now, when a relative path is not found there, the app also looks in the folders next to them (up to two levels up, never the whole home folder) for a file whose path ends the same way, and takes the most recent one. Paths with `..` and files outside those folders are still refused.

## 0.26.1
- **Fix: video and audio files could not be opened from the app.** Clicking an `.mp4` answered "this type of file cannot be opened from the app (for safety)". Video (mp4, m4v, mov, webm, mkv, avi), audio (mp3, m4a, wav, aac, ogg, flac) and a few more images (heic, tiff) now open with the computer's own app, they become clickable in chats and get their own icon as attachments. Programs and scripts stay blocked.

## 0.26.0
- **New: CSV preview.** A `.csv` or `.tsv` file named in a chat or attached to a task now opens inside the app as a table, like Markdown files: the separator (comma, semicolon, tab, pipe) is recognised by itself, quoted cells with commas or line breaks are read correctly, the header stays visible while you scroll, a click on a column sorts it (numbers too, also written the Italian way such as 1.234,50), and a box filters the rows. "Source" shows the plain text; with Cmd/Ctrl-click the file opens in its own app, as before. Large files show the first 2,000 matching rows.

## 0.25.4
- **Fix: the phone session of an employee with extra folders sent you to the Terminal.** Recent Claude Code versions ask "Adding a new directory… do you trust it?" for every extra folder at each start, even inside a trusted folder, and they draw the screen in a way the app could no longer read: the question stayed invisible and after a while the app suggested opening a window. Now Rebel Company asks you first, once, whether you trust the employee's folders (all of them in one question), and the questions Claude Code asks in the background are shown again with the buttons to answer from the app.

## 0.25.3
- **Fix: a file attached to a board task could not be opened when it was outside the project folders.** An employee who works in another folder (for example a product kept outside the office) attaches its file to a task, but clicking it answered "I cannot find … in the project". A file listed by its full path among a task's attached files now opens; other files outside the project are still refused.

## 0.25.2
- **Fix: employees with the light kit were never compacted, and paid for it at every job.** For them Claude Code's own commands are turned off, so `/compact` answered "isn't available in this environment" without reporting an error: the app wrote "Conversation compacted", the conversation kept growing, and the next job tried again, each time with a notes step that rewrote the whole conversation in the cache. The compaction now runs with the commands on, and a refused `/compact` is recognised and not retried for six hours.
- **Fix: the notes step before a compaction no longer misses the cache.** It ran with a slightly different environment from normal jobs, which changes the tools Claude sees, so the whole conversation was written to the cache again (up to 200,000 tokens) a few seconds after the job had written it. Every job of an employee now uses the same environment.

## 0.25.1
- **Fix: protected requests (issue a licence, sign the manifest) did not start.** The employees' rules write the command as `request-action …`, but the office command only understood it as `propose request-action …` and answered with its list of commands. Both forms now work.

## 0.25.0
- **New licence: GNU AGPL v3 with attribution.** Rebel Company stays free to use, study, modify and share, also in companies. What changes from this release:
  - whoever distributes it or offers it over a network, modified or not, must publish the source code under the same licence;
  - every copy and every version based on it must keep, in the interface and in the README, the notice **"Based on Rebel Company by Cyber Rebellion"** with the link to cyberrebellion.site (additional terms under section 7(b), see `NOTICE.md`);
  - a **commercial licence** is available for whoever wants to modify it without publishing the code: info@cyberrebellion.site.
  - Releases up to 0.24.1 remain available under the MIT licence they were published with. Contributions are accepted with a contributor licence agreement (`CONTRIBUTING.md`).
- **Settings, at the bottom:** the attribution, the licence with a link to the source code, and who to ask for custom MCP tools, agents and integrations.
- **Profile → Tools → How to add one:** a link for when the tool you need does not exist yet.
- **The self-update works without a GitHub token** when the repository is public (a private repository still needs one).
- README (English and Italian): who we are and what we offer around Rebel Company, how to reach us, and the new licence in short.

## 0.24.1
- **Fix: the app's chat stopped copying a terminal or phone conversation.** Recent Claude Code versions write single lines of over 2 MB in the session file (screenshots and images). The copy read the file 2 MB at a time, found no end of line and stayed stuck there: from that point nothing said on the phone or in the terminal reached the app's chat. Those giant lines are now skipped (they are never chat) and the copy carries on.

## 0.24.0
- **Hire an employee straight from a Claude Code session, with no instructions to write.** **+ Hire** now starts with **From a Claude Code session**: pick a chat you already have and it becomes an employee that carries on as it is and can talk with everyone in the office.
  - Same conversation, same folder, and the **same model** the session was using (read from the session, so an Opus chat stays on Opus).
  - No role or instructions: the employee only gets the office rules (messages, notes, board) and is told to keep working as it did. You can add instructions later in the Profile if you want.
  - Optional name (otherwise the folder's name) and **Light** or **Full kit** (all your connections and skills, like in your terminal).
  - **Copy** (recommended) leaves the original free to go on in the terminal; **Adopt** continues exactly that session (refused if another employee already continues it).

## 0.23.1
- **Documentation brought up to date with every feature up to 0.23.** No change to the app.
  - The full reference (`docs/FEATURES.md`, `docs/FUNZIONALITA.md`) is now organised by topic with a table of contents, and covers what was missing: the Vault's credential requests, who-wrote-it headers, phone sessions receiving colleagues' messages, the board's progress bar and filters, report links, Run on Windows (Git Bash / PowerShell), `/plugin` commands, linked apps finding each other after a network change, the lending app's usage rings, the full list of data files.
  - New section **Memory and saving tokens**: how the one-hour cache, compaction after a job and during a pause, notes before compacting, the light kit and the brakes keep employees cheap.
  - README (English and Italian): new highlights for the Vault, portable employees, voice notes, AI looks and smart compaction; Vault in the security table; updated platform notes; links to the changelog and the token guide.
  - Connection guides: network changes, sending employees, the lending app's usage, message marking.

## 0.23.0
- **Fewer tokens on the first wake-up after a pause.** The cache of a conversation lasts one hour: after that, the first wake-up writes the whole conversation to the cache again (for a long one, the most expensive moment of the day).
  - An employee who has been still for **50 minutes** with a conversation over **60,000 tokens** is now compacted then, while the cache is still warm: compacting costs little and the next wake-up starts from a short summary.
  - The compaction after a job now starts at **100,000** tokens (was 200,000).
  - Skipped when work is waiting, when the session is open in the terminal or on the phone, and with the 5-minute cache of usage credits.
- **Notes before compacting.** Before every compaction the employee gets one short turn to save in their notes what is not there yet: decisions, preferences, open work, restart point.
- **The compaction is one closed line in the chat**, “conversation compacted (was N tokens)”: a click opens the summary.

## 0.22.1
- **The quick tools also appear on the Summoned employees on the home.** Hovering a summoned employee shows the same small bar: **Send back to the office**, **Phone**, **Scheduled**, **Profile**.
  - For an employee of another office the app first opens their chat on the home, then the tool (the windows work on that employee's office).
  - Sending back the employee whose chat is open takes you to their office, as the button in the chat header does.

## 0.22.0
- **The employee tools are also in the list on the left.** Hovering an employee shows a small bar at the bottom right of their row with **Summon to home / Send back to the office**, **Phone** (green when on, orange when closed), **Scheduled** and **Profile**, the same as the round button of the chat header.
  - They act on that employee without changing the chat you have open; clicking the rest of the row opens their chat as before.
  - On touch screens the bar stays visible on the selected employee.

## 0.21.0
- **Board: more drag and drop, and a modern frame.**
  - The **files attached to a note** can be dragged to change their order (the first one is the main one).
  - A note dragged by its grip onto **another group** (onto its notes, or onto its title, even when the group is closed) **changes status** and lands where you dropped it. Within its group it still changes the order.
  - The board's frame is no longer a square wooden frame: a rounded card with a soft shadow, in both themes; rounded fields in the “New task” tray.

## 0.20.2
- **Fix: on Windows without Git Bash the ▶ buttons of chat commands said “Git Bash not found”.** Recent Claude Code on Windows does not need Git Bash (it runs commands with PowerShell), so many computers do not have it, and there the employees write PowerShell commands anyway.
  - Now on Windows a command runs with **PowerShell** when Git Bash is not there or the command is PowerShell (`Set-Location`, `Get-…`, `$env:…`), otherwise with Git Bash. “Open in Terminal” opens a PowerShell (or Git Bash) window that stays open.
  - Git Bash is also searched in more places: Claude Code's `CLAUDE_CODE_GIT_BASH_PATH`, the Git for Windows installation record, Scoop, and the `PATH`.

## 0.20.1
- **Fix: on Windows the ▶ buttons of commands in the chat did not work.** “Open in Terminal” said it only works on Mac, and “Run here” failed because it looked for `/bin/bash`, which Windows does not have.
  - Both now use **Git Bash** (it comes with Git for Windows, which Claude Code needs there, so it is normally installed): “Run here” runs the command and shows the output, “Open in Terminal” opens a new console window that stays open for passwords and other keyboard input.
  - If Git Bash cannot be found, the app says so and suggests Copy.

## 0.20.0
- **You can ask an employee to schedule tasks for themselves.** Before, only the owner could set them from the employee's **Scheduled** window. Now you just say it in the chat (“every Monday at 9 check the emails and summarise them”) and the employee adds it.
  - New employee command `schedule list | add | update | remove`: `--daily 09:00`, `--weekly mon,wed,fri --at 09:00`, `--every 2h`, `--once "2026-12-01 15:00"`, `--catch-up`, `--off`/`--on`.
  - An employee manages only their own tasks (at most 20, repeating every 15 minutes or more). The Director can also schedule for colleagues (`--for Name`), see them all (`--all`) and start one now (`schedule run ID`).
  - The rules say to do it only when the owner (or their instructions) asks, never on request of other offices or linked apps, and to write instructions that work on their own.
  - Tasks set by an employee show “set by Name” in the Scheduled window; every creation, change or removal goes into the log.

## 0.19.2
- **Fix: colleagues' messages stayed queued for an employee in phone mode (on Windows always, on Mac after the app restarted).** The office woke the phone session by typing a line into its hidden terminal, but on Windows that terminal cannot be typed into, and on Mac the link to it is lost when the app restarts: the card showed “messages in queue” with only “Deliver now” or “close the session”, which brought the employee back to the office.
  - Now, with a recent Claude Code, the phone session has a **waiter in the background** (a Claude Code `asyncRewake` hook): when messages arrive it hands them over and **wakes the session**, which handles them and stays on the phone. No keyboard needed, so it works on Windows and after restarts too. Only the newest waiter of a session stays; it ends by itself when the employee goes back to the office.
  - The app checks that the installed Claude Code supports it (an older one would block the session): if not, it works as before.
  - Phone sessions already open keep the old way: close and reopen them once.

## 0.19.1
- **Fix: the update failed on Windows with “tar: Cannot connect to C: resolve failed”.** If the computer's `tar` was the one that comes with Git (GNU tar), it read the path `C:\...` as a file on a remote computer called “C”. The update now runs `tar` inside its temporary folder with short relative paths, which works with every `tar`.

## 0.19.0
- **Employees from another computer remember what they are missing, and how to get it.** Before, a skill or connection the receiving computer did not have was simply switched off at import and forgotten.
  - The `.rebel-agent` file now also says **how to install** each thing: for plugin skills the plugin, its marketplace and its repository; for connections the kind (claude.ai connector, Chrome, online service with its address, program with its command). Never tokens, query strings, header or environment values, or paths of the sender's computer.
  - In the employee's card, **Tools → “To install”** lists what is missing, with **Install** (one click: `claude plugin marketplace add …` + `claude plugin install …`, or `claude mcp add -s user …`) when it can be done safely, otherwise what to do (turn it on at claude.ai, ask the sender for an access…). **Check again** and ✕ to forget one.
  - As soon as something is installed (from here or by hand) it **turns on by itself** for that employee.
  - The employee's rules list what is missing: if a job needs it, it tells you which one and where to install it, instead of pretending.
  - The import preview says that what you lack is kept for later. Employees imported before this version have no list: send or import them again.

## 0.18.2
- **Fix: after a message from a linked app, employees did not believe the owner's own messages.** Both arrived headed “from utente”; only the text of the linked one carried a mark, so an employee could not tell them apart and treated the owner's next messages as coming from the linked app too. Now every message says plainly who wrote it: “from the owner (directly, in this app)” or “from the linked app “X” (NOT the owner)”, also in phone sessions. A header-like line inside a message text is neutralised, so a linked app cannot pretend to be the owner. The rules tell employees to judge each message by its own header.

## 0.18.1
- **Employees ask for credentials, you fill them in the Vault.** When an employee needs a key, password or token it does not have, it runs `node office.js vault-request NAME "what it is for"` (its rules now say never to ask you to paste a key in the chat).
  - A **card** appears in the chat: “Marta asks for a credential — `INSTAGRAM_TOKEN` · what it is for”, with **Fill in the value**: you type it in a separate window, it goes into the Vault and never into the chat. A new name is created “to fill” and already meant for whoever asked; the card turns into “Ready: Marta gets it as `$INSTAGRAM_TOKEN` from the next wake-up”.
  - If the name **already exists** in the Vault, the employee does not get it by asking: the card offers **Allow Marta**, and you decide.
  - The Vault lists the entries **to fill** (who asked, a counter in the header) with the same button; importing a `.env` fills them too.

## 0.18.0
- **New “Vault”: credentials in one encrypted place** (button in the sidebar, under Employees). API keys, passwords and tokens are kept once and used everywhere, instead of being pasted into instructions, notes or `.env` files here and there.
  - **Encrypted on this computer** (`data/vault.enc`, AES-256-GCM). The key is kept by the system: the **macOS Keychain**, **Windows' own protection** (DPAPI) for the Windows user; elsewhere a key file only you can read. Copying the app's folder gives nothing readable.
  - Each credential: a name like an environment variable (`STRIPE_KEY`), the value (hidden, the eye shows it for 20 s, or copy it), a description, and **who can use it**: whole offices (also future employees) or single employees. A new credential is used by **nobody** until you choose.
  - **Import a .env** (file or pasted text), and **Create a .env file** in a project folder for a program that needs one (only the chosen names are written or updated; `.env` goes into `.gitignore` when there is one).
  - **Employees** get the allowed credentials as **environment variables** at every wake-up (also OpenCode employees and phone sessions); their instructions list only the names and say never to print or write the values.
  - **Hidden in the chats and events**: a value that ends up in a reply is shown as `[NAME]`.
  - **Never travels**: exported employees and employees sent to linked companies carry only the names they need (“needs `STRIPE_KEY`”); the import preview shows ✓ if you have it in your Vault or ✗. A value found in the instructions or notes is also flagged by the export's secrets check.
  - Note: an employee that runs commands can read the values it is given — allow each credential only to who needs it.

## 0.17.4
- **Fix: “Run” on a `/plugin …` command in the chat gave “/bin/bash: /plugin: No such file or directory”.** `/plugin` is a Claude Code command, not a terminal one. Now:
  - code blocks with `/plugin …` (e.g. `/plugin marketplace add owner/repo`, `/plugin install name@market`) show **Run with Claude Code**: after the usual confirmation they run as `claude plugin …`, Claude Code's own command-line twin (same operation, no interactive menu);
  - other `/commands` (e.g. `/context`) show **Put in the chat**: the command goes into the message box, and sending it runs it in Claude Code;
  - the server refuses to send any other `/command` to the terminal.

## 0.17.3
- **Fix: the Import tab of Employees looked broken** (the drop zone was laid out as a line of text, so its dashed frame came out split). Now it is one centred box.

## 0.17.2
- **Task board restyled and easier to read.**
  - At the top: a chalk progress bar (“2 of 7 done”), a counter per status with its icon (click = only that status) and the faces of who has open tasks (click = only theirs; click again to see all).
  - Groups with the status icon in its colour and a count; click a group to close or open it (remembered in this browser).
  - Sticky notes look more like paper: soft shading, a folded corner, the pin of the tasks in progress pulses gently.
  - An empty board shows a chalk drawing; the “new task” area looks like the chalk tray, with the title written in chalk.

## 0.17.1
- **Employees section restyled**: a header with a gradient, the section icon and live numbers (employees, offices, exported, received — highlighted when something arrived), the author signature with a seal; employees as trading cards with a band in the office colour, the office and version on it, a big face with a ring that pops on hover, and a soft glow in the office colour; a livelier import drop zone.

## 0.17.0
- **New “Employees” section: export, import and exchange employees.** A button in the sidebar opens it (with a badge when something arrived).
  - **My employees**: every employee of every office as a card (face, role, office, skills, connections, version), with search and office filters; **Export** and **Send to…** on each.
  - **Export** makes a `Name-vN.rebel-agent` file: identity and face, instructions, model, effort, permissions, their own skills **with their files** (plugin skills only by name), the connections they need (only the list), and if chosen the fixed notes (on by default) or the notes. **Never** the conversation, the computer's folders or your accounts.
  - **Secrets check**: before the file is made, keys, tokens and passwords found in the instructions or notes are listed and removed from the copy (`[REMOVED]`, recommended and on by default).
  - **Signed by the author** (an Ed25519 key of this app, `data/author-key.json`): whoever imports sees “Original by …” with the author's code, or a warning if the file was changed after signing. An employee that came from someone else, once changed and exported by you, is signed by you (“based on …”).
  - **Versions**: each employee gets an identity and a version that grows when you export it after a change. Importing a newer version of an employee you already have offers **Update** (instructions, skills and settings change; notes and conversation stay) or **Add as a new employee**.
  - **Import** (drop or choose the file) and **Received** show a preview before anything is added: author and signature, model and permissions (“no checks” in red), skills to install, plugin skills and connections you have ✓ or not ✗, memory included; then you pick the office and the name.
  - **Send to…** a linked company: always a copy, through the encrypted link between the apps; it waits in their **Received** until they accept or decline. Both apps need this version.

## 0.16.1
- **Reports from Claude Code commands open from the chat.** `/insights` (and other commands) answer with a `file:///…` link to a page on the computer, which a web page cannot open: you only saw the text. Now such a link becomes **Open the report** and opens in a new tab served by Rebel Company — only HTML pages inside Claude Code's own folder (`~/.claude`), sandboxed (the page cannot use the app's API). Other `file:///…` links become clickable files, opened with the computer's app.

## 0.16.0
- **“/” menu in the chat with Claude Code's own commands.** Type `/` and a menu lists the commands this employee really has — built-in ones (`/compact`, `/context`, `/usage`, `/mcp`, `/model`, `/config`…), its skills and the plugins' commands — filtered as you type, ↑↓ and Enter/Tab to pick, Esc to close.
  - **No mapping, no maintenance**: the list comes from Claude Code itself (the list it announces when it starts, with this employee's kit), so new commands appear by themselves when Claude Code updates. Getting it costs no tokens: Claude Code is stopped as soon as it has announced the list, before anything reaches the model. Cached for 30 minutes per employee, ↻ asks again.
  - A message that starts with `/command` goes to Claude Code exactly as written, in a wake-up of its own (with Claude Code's commands turned on even for light-kit employees); the reply arrives in the chat as usual.
  - Commands Claude Code marks as terminal-only (e.g. `/doctor`) are shown greyed out; interactive ones such as `/plugin` are not offered by Claude Code in this mode (use Tools → skills/connections, or the terminal).

## 0.15.1
- **Fix: the page did not start after updating to 0.15.0** (a JavaScript syntax error in the profile code: the app stayed blank on any screen). Update from the app as usual, or reload the page if the files are already there.

## 0.15.0
- **Employee profile: Tools and Permissions are now separate tabs**, and the Tools tab is redesigned to make customising an employee easy.
  - **Kit**: two cards, Light (only what you choose, recommended) and Full (everything), with the token cost of each; saved kits right below.
  - **Connections** as cards with an icon per service (Gmail, Drive, Calendar, Chrome, Slack, Notion, Shopify…), the ones on first, a counter and a search.
  - **Skills** as cards with name and description, grouped by origin (your skills, each plugin), with a counter and a search.
  - **How to add one**: short guides for connections (claude.ai connectors, `claude mcp add`, Chrome) and skills (write it here, `/plugin`, by hand, ask an employee), plus **Refresh the list**.
  - **New skill**: a small form (name, when to use it, instructions) creates `~/.claude/skills/<name>/SKILL.md` and ticks it for the employee; **Open the skills folder** opens it in Finder / Explorer.
  - Permissions tab: permission mode, allowed and forbidden tools.

## 0.14.0
- **Colleagues' messages reach a phone session without closing it.** Before, a message for an employee on the phone (from a colleague, or from another company's office) waited in a queue, and the only way to deliver it was to close the terminal — which dropped the phone connection.
  - Phone and terminal sessions now start with two Claude Code hooks: when you write from the phone the queued messages are added to what Claude reads, and when Claude finishes an answer it goes on and handles the ones that arrived meanwhile (Mac and Windows).
  - macOS / Linux, session idle: Rebel Company types one line into the hidden session (“New messages from colleagues have arrived”), so the employee reads them at once and you see it on the phone. Never while Claude is working or asking you something.
  - The queue box now says this, has **Hand them over now**, and keeps “close the session” only as a secondary option (it warns that the phone connection drops).
  - The employees' rules explain that these messages are genuine office mail.
  - Sessions opened before this version get the hooks the next time they are started.

## 0.13.3
- **In an office lent by another app you also see that app's subscription counters**, next to yours: “You” 5 hours / week, then (dashed, with the app's name) its 5 hours / week, since its employees work with its subscription. The lending app shares only the percentages and that office's share, never its other offices. If the lending app is older, only yours are shown.

## 0.13.2
- **Linked apps find each other again after a network change** (other Wi-Fi, new address from the router, Tailscale on/off) — no need to pair again.
  - The app that accepts links follows the network: if the address chosen at setup is not on the computer any more, it listens on the current one (Tailscale first, else the local network) and moves again by itself when the network changes. Before, it stayed off with “address not available”.
  - On the same network the two apps find each other: the one that accepts links says “I am here” every 10 s with a small local broadcast (UDP, port = app port + 2) carrying only a tag made from the pairing's secret; the other app recognises its own pairing, takes the new address and reconnects at once. Safe: connecting still needs the secret, which never travels.
  - When connected, each app also tells the other all its current addresses, tried in turn if the usual one stops answering.
  - **Both apps need this version** (the one that accepts links sends the signal).

## 0.13.1
- **A phone session that closed is now shown in orange, not green.** After the app or the computer restarts, an employee left in phone mode still looked “on” (green) although the session behind it was gone. Now the app checks that the session is really alive: if not, the phone icon and the dot on the Tools button turn orange (pulsing), the face badge turns orange, the status says “phone session closed: start it again”, a notice appears once, and the Phone window explains why and offers **Start it again**. 45 s of grace after a start, while Claude is still opening.
- **Fix: the compaction summary no longer lands in the chat.** After an automatic compaction the chat mirror copied the long “This session is being continued…” summary as if you had written it. Now it is never copied (the mirror skips compaction summaries and resyncs after every compaction); the ones already in old chats are shown as one small line, “conversation compacted”.
- **Compaction never makes anyone wait.** If a message arrives while an employee is compacting, the compaction stops (nothing is lost) and the work starts at once; the compaction is tried again after that job.

## 0.13.0
- **Pick the model** when you create or change a look with AI: Default (the one set in Claude Code), Opus (the most creative, slower), Sonnet, Haiku (fast). The choice is remembered.
- **Fix: with “Stop animations” (or the computer's “reduce motion”) the Office… window and the other windows did not appear.** The pause applied to every animation on the page, so windows stayed frozen invisible on their first frame and blocked clicks. Now only the look's own animations are removed (its CSS animations and those inside its drawings); the app's animations are never touched.

## 0.12.1
- **Richer animated looks.** Claude now gets real techniques and room to use them: animated drawings (SVG with SMIL: many independent raindrops, sparks, fireflies at low cost), endless scrolling layers in parallax, a **foreground layer over the panels** (raindrops on glass, snow, frost, light rays) and see-through sidebar/top bar/composer so the scene shows through. Bigger limits for the “Animated scene” level (more drawings, larger drawings). A worked example (rain done well) is in its instructions.
- **Fix: parts of a look were silently thrown away.** Long CSS values (a background with several layers) and animation steps with decimals (`90.6%`) were dropped by the safety filter, and a drawing with a plain `100%` inside was discarded.
- **Stop animations** now also stops the animations inside the drawings (and so does the computer's “reduce motion” setting).
- Measured on a 2015 Intel MacBook: the rain scene runs at ~57 fps.

## 0.12.0
- **Drawings and animations in looks made with AI.** The AI panel now asks how much **graphics** you want, so you decide based on your computer:
  - **Colors only** (as before, the lightest) · **Drawings** (background drawings and decorations, no motion) · **Light animations** (a few slow animations) · **Animated scene** (a moving background, e.g. a starry sky with shooting stars). Levels 2-3 warn that animations can slow down an old computer.
  - Claude is told to keep every visual as light as possible: only `transform`/`opacity` animations, few layers, slow durations.
  - Drawings are inline SVG images, cleaned before use (no scripts, no links, no external images: nothing is loaded from the internet). Animations are allowed only at levels 2-3.
  - Animations pause while the page is hidden and stop if the computer asks for reduced motion; **Stop animations** (in Office…, for animated looks) keeps them still on this computer.
  - Tiles show the level (sparkle, brush, film). Exported files keep the level.

## 0.11.0
- **Office looks made with AI.** In Office… → Look, the new **Create with AI** tile opens a panel: describe the look you want in your own words (or start from one of five ideas) and Claude designs it — palette, board, font, corner radius and a few special touches (glows, gradients, letter-spacing). It takes about half a minute with your subscription (Claude runs with no tools and only answers with the look).
  - Saved on this computer (`data/themes.json`), applied to the office at once and offered to **every office** of this app, marked with a sparkle.
  - **Change with AI** (“darker”, “orange buttons”…: the rest stays), **Rename**, **Delete look** (offices using it go back to Classic).
  - **Share looks**: **Export** saves the look as a small `.rebel-look.json` file; the **Import look** tile loads a file someone shared with you and applies it (checked exactly like an AI answer; a name already in use gets a number).
  - Safe by design: only colors, fonts and sizes; no `url()`, `@import` or `@media`; every rule is scoped to that look, so it cannot touch anything else.

## 0.10.0
- **Audio attachments in the chat** (voice notes from the phone, WhatsApp audio, recordings: mp3, m4a, wav, ogg, opus, webm, aac, flac, amr, caf, max 30 MB). Claude cannot listen to audio, so Rebel Company turns it into text **on this computer**, free and offline, with whisper.cpp: the chip shows a spinner while it works, and the employee gets `[Attachment: audio]` plus `[Transcript: file.txt]` (saved next to the audio in `allegati-chat/`). The send button waits for the transcript.
  - Needs whisper.cpp once: macOS `brew install whisper.cpp` (ffmpeg, if present, handles every format); Windows: `whisper-cli.exe` in `data/whisper/`. The first audio downloads the multilingual “base” model (~150 MB) into `data/whisper/`; a better model (`ggml-small.bin`, …) placed there is used instead.
  - Without whisper the audio is still attached, and the app says what to install.

## 0.9.4
- **Fix: two linked apps no longer refresh each other forever.** An “offices” event about the other app's offices was sent back to it, which refreshed and sent it back again: the server got slow or stopped answering (buttons such as Linked apps seemed dead). Those events now stay local, and refreshes triggered by the other app are grouped (at most one every 2 s per link).
- **Faster server**: compiled SQL statements are reused instead of being compiled again on every call.
- **Fix (macOS / manual start): the app restarts reliably after an update.** The new server now waits until the old one has really closed (it used a fixed 1.5 s delay: sometimes the port was still taken and the app stayed off).

## 0.9.3
- **Fix (Windows): the Phone button no longer flashes a terminal and closes at once.** The phone session now runs in a real but hidden console (`conhost.exe` started with `Start-Process -WindowStyle Hidden`, so Windows Terminal does not take it over), instead of a detached process with no console where Claude Code exited immediately.
- If the phone session closes, the Phone window shows why (on Windows the launcher writes Claude Code's exit reason).

## 0.9.2
- **Fix (Windows): no more console windows flashing every few minutes.** Programs the server runs in the background (the usage check `claude -p /usage` every minute, `claude mcp list`, gh, git...) now always start hidden (`lib/nowindow.js`, loaded first). Opening a file, revealing it in the folder, the folder picker and “Open in the terminal” still show their window. No change on macOS / Linux.

## 0.9.1
- **Fix: buttons at the bottom of a window wrap to a new line** when the window is narrow (big system text / Windows display scaling): the last one, e.g. **Update to vX**, no longer ends up outside the window.

## 0.9.0
- **Phone sessions without windows** (macOS, Linux, Windows): the Phone button starts the employee with Claude Remote Control in the background, like the office's jobs, instead of opening a new Terminal / console window each time (`lib/hiddenterm.js`). Clicking again never starts a second copy; “Back to the office” stops it and cleans up.
- **Claude Code's questions are shown in Rebel Company**: “do you trust this folder?” is asked in the Phone window before starting (the answer is recorded in `~/.claude.json`, as Claude Code itself does; a one-time backup goes to `data/claude.json.bak`). On macOS/Linux any other question before the start is shown with ↑ ↓ Enter Esc buttons; a missing login is recognised and explained. On Windows, if it is not ready after 45 s, “Show the window” opens it visibly.
- Live state in the Phone window: starting, ready on the phone (from Claude's Remote Control log), closed (with “Start it again”).
- “Open in the terminal” in the Profile still opens a visible window, for whoever wants it.
- **Fix: Linked apps with several apps**: ticking what you share no longer redraws the window and jumps back to the first app, so every click lands where you click (also on the second app); refreshes keep the scroll position.

## 0.8.1
- **Fix: the face you choose in the Profile now shows also in “Summoned”** on the home (the list used the face generated from the name instead of the edited avatar or the uploaded picture).

## 0.8.0
- **Reorder the offices by dragging them**, in the list on the left or in the building: the order is one and the same in both places and is saved on the server (`offices.json`, `POST /api/offices/order`, owner only). The building now reads like the list: the first offices are on the top floor, free spaces near the ground. Offices of other companies and the company itself are not moved.

## 0.7.1
- Fix: after clicking an office in the building and coming back, that room stayed zoomed as if the mouse were still on it.

## 0.7.0
- **The company building, redrawn** (Overview of the company): a facade with the company sign (and logo) and an antenna on the roof; a **penthouse for Management** (click it to talk to the General Director); **numbered floors** with the offices side by side (3, 2 or 1 per floor depending on the free width); **real windows** with frames, lit warm when the office is open and dark glass when it is closed (they glow in the dark theme); every employee **at a desk with a monitor** that lights up and pulses while they work, and shows an envelope when messages are waiting.
- No more holes: an incomplete floor is filled with "Free space · New office" cells; the ground floor has the entrance door (New office) between two plants.
- Offices lent by another company are an **annex building** next to yours, joined by a skybridge with the other app's name; it turns grey when that app is unreachable.
- Hover lifts a room, a click zooms it slightly before entering; the building is redrawn only when something changes, and animations stop for whoever asked the system for reduced motion.
- README home screenshot updated.

## 0.6.2
Performance, for older computers (no feature changed):
- Server: the location of every session file is cached. Before, every few seconds the app scanned all of `~/.claude/projects` for every employee (measured: up to 160 ms of blocked server every 3 s with 36 employees on a fast Mac).
- Server: the list of processes (to see sessions open in a terminal) is read in the background instead of blocking the server; skipped on Windows, where there is no `ps`.
- The office state no longer carries instructions, notes and fixed notes (they can be tens of KB per employee): measured 70 KB → about 7 KB per refresh. The profile window loads them when it opens (`GET /api/employees/:id`).
- Chat: the page tells the server what it already has; if nothing is new the answer is `{"same":true}` instead of the whole conversation (up to 110 KB every 4 s before), and the 200 messages are not rebuilt.
- Employee list, office list, task board and usage rings are redrawn only when their content changes, so the faces are not decoded again every few seconds.
- Background refresh stops while the browser tab is hidden.
- Linked apps: finished transfers and requests older than a week, and old rate-limit entries, are dropped from memory every 30 minutes.

## 0.6.1
- README (English and Italian): new screenshots in the light theme (invented company "Northwind"): chat, proposal, tool palette, quick switcher, profile in tabs, visual permissions, face editor, office looks, Markdown preview, board, other models, settings, linked apps, phone, traffic. New highlights "Make it yours" and "Fast to use".
- Fix: the line under the active tab could stay under the wrong tab after moving from the company home to an office; it now follows every change of the tab bar.

## 0.6.0
- **Employee profile, reorganised** (same fields, same saving): tabs Identity · Work · Tools and permissions · Memory · Session; a big face in the header that opens the face editor; name/role, color/status and folders side by side.
- Model, effort and permission mode as segmented buttons (choosing "No checks" asks for confirmation).
- **Visual permissions**: switches for Read files, Edit and create files, Any terminal command, Search the web; every other allowed or forbidden rule shown as a chip with a plain-language explanation and a remove button. The text fields are still there under "Edit by hand".
- Unsaved-changes marker in the footer and a confirmation when closing with changes; Reset session and Fire moved to a "Danger zone" at the bottom of Session; fixed notes and notes side by side.
- **Linked apps, reorganised**: connection status as a single line with a green dot; each connected app shows two columns, "What I share" (offices as chips you switch on, Can write, Can ask for files) and "What they share" (their offices, click to enter, Ask them to share, Accept messages); "Connect to another app" as two cards, "I have a code" and "Invite another app"; file requests and incoming files highlighted at the top; the sidebar link icon also lights up for incoming files.

## 0.5.0
- **Refreshed interface** (no feature changed): Inter font, softer surfaces and shadows instead of borders, one easing for every movement, focus rings, press feedback on buttons.
- **Tool palette** in the top bar: Summon, Phone, Scheduled and Profile sit behind one round button; hover it (or tap it on a touch screen) and they fan out around it with labels. Stop stays visible while the employee works; a green dot on the button says the Phone session is on. The usage rings stay where they were.
- Tabs with a sliding indicator; sidebar with a clear bar on the active item and a pulsing badge for whoever is working.
- Chat: readable width, soft cards, reports marked by an amber edge instead of a dashed border, animated "working" dots.
- Composer: one rounded box with attach, microphone and send inside; send dims while the box is empty.
- Windows open with a small zoom, toasts slide in; sticky notes on the board tilt less and lift on hover.
- **Ctrl/Cmd+K**: quick switcher to jump to the company, an office or an employee (arrows, Enter, Esc). **Esc** closes windows, the board drawer and the palette.
- Smoother refresh: the header is redrawn only when its content changes (hover and open menus are not interrupted).
- Every office look still applies on top of the new style; animations are off for whoever asked the system for reduced motion.

## 0.4.0
- **Avatar editor**: faces are still generated from the name, but in the employee's Profile a **Customize face...** button opens an editor with live preview: hair, hair color, beard and color, glasses/accessories, eyes, eyebrows, mouth, clothes, shirt print, clothes color, skin and background. Each choice replaces one detail ("Automatic" keeps the generated one); **Random** draws a new face, **Back to automatic** restores it. Saving pins the face, so renaming the employee no longer changes it.
- **Own picture**: **Upload picture...** replaces the face with an image (cut to a centre square, 128 px, stored in `data/avatars`). A picture of an office on another computer falls back to the generated face.
- Markdown preview: choose the **background and text color** (or a preset: Paper, Sepia, White, Dark, Night, Terminal); the choice is remembered in this browser for every preview.
- Server: `employees.avatar` column; `PUT /api/employees/:id {avatar}` (validated against the DiceBear avataaars 9.x lists), `POST /api/employees/:id/avatar-image` (PNG/JPEG/WebP, magic bytes checked, max 300 KB), `GET /api/avatar/:id`, `GET /api/avatar-options`.

## 0.3.1
- Update and restart in the same window: `avvia.bat` / `avvia.sh` now run the server in a loop and start it again when it exits with code 75 (what the updater does after installing). Before, the updater launched a detached helper and the launcher window closed (Windows), so the owner had to double-click again. The loop is a single block on purpose, because an update replaces the launcher file while it is running. The macOS app and manual starts keep the old detached restart.
- Note: the first update **to** 0.3.1 still restarts the old way (the old updater does it); from 0.3.1 on, updates restart by themselves.

## 0.3.0
- Markdown and text files (`.md`, `.markdown`, `.txt`) open in a **preview window inside the app** instead of launching an editor: headings, lists, task lists, tables, quotes, code and links are rendered; buttons to see the source, copy, or still **open in editor**. Hold Ctrl/Cmd/Shift/Alt while clicking to skip the preview and open the editor as before. Other file types keep opening with the system app. New endpoint `POST /api/read-file` (same path lookup and project-folder limits as open-file; only md/markdown/txt, up to 2 MB).

## 0.2.4
- Offices lent by another linked app are now clearly marked as belonging to another company: amber dashed outline with an "other company" ribbon on the home grid (in their own section "Offices of another company: <app>"), a separate group with dashed amber edge in the sidebar, and a badge under the office name when you are inside one ("unreachable" is added if the other app is offline).

## 0.2.3
- The task board no longer disappears on narrow windows (small screens, or Windows display scaling / large system text, which shrink the page width below 1100 px): a **Task board** button in the tab bar opens it as a side drawer.
- Older browsers (Chrome before 111, e.g. on old Windows PCs): fallbacks for `color-mix()`, so the office rooms and the accent color keep their colors.

## 0.2.2
- Windows: employees were refused every command ("Permission denied: PowerShell(node ...office.js inbox)"): Claude Code on Windows runs commands with the PowerShell tool, so each `Bash(...)` allow/deny rule now has a `PowerShell(...)` twin (office commands included, `rm` family denied as `Remove-Item`/`del`/`rmdir`).

## 0.2.1
- Windows: the **Phone** button now opens the employee's session in a new console window (it used to print a `bash` command, which does not exist on Windows).
- Windows: the PATH given to the employees used `:` as separator; it now uses the system one (`;` on Windows).

## 0.2.0
- Version shown in the sidebar and a **Version and updates** window; when a newer release exists an **Update to vX** button
  downloads it from the private repository (owner's GitHub token), checks it, saves a copy of the current code in
  `data/backups/`, installs it and restarts the app by itself. Data is never touched. Refuses while someone is working.
- Office looks: 7 styles (Classic, Paper, Minimal, Military, Cyberpunk, Terminal, Ocean) and an accent color, per office
  and for the company (button **Look…** on the home).

## 0.1.0
- First numbered version: offices, employees, board, chat, saved kits, direct links, read aloud, one-click launchers
  (Windows, macOS, Linux) and the macOS app.
