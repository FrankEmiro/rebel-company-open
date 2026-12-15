# Tailscale for two Rebel Company apps

🇬🇧 English · [🇮🇹 Italiano](COLLEGARE-APP-CON-TAILSCALE.md)

Use this only when the two computers are **in different places** (another home or city) and cannot see each other. Tailscale gives each computer a private address that works from anywhere, with nothing opened on a router. The linking itself is described in [CONNECT-TWO-APPS.md](CONNECT-TWO-APPS.md).

> Tailscale details below come from its public documentation as known when this was written, not from a run on your account: if a screen looks different, trust Tailscale's own docs. **Its free plan is for non-commercial use**: check its current terms and pricing if you use this for business.

## 1. Install it on both computers
1. Download it from tailscale.com/download, install it and sign in (Google, Microsoft, GitHub or Apple).
2. Check it is connected (menu bar / system tray icon).
3. Note each computer's Tailscale address (`100.x.y.z`): in the Tailscale menu, or in a terminal `tailscale ip -4`.

## 2. Put the two computers in the same Tailscale network
Pick one:
- **Invite the other person to your network.** In the Tailscale admin console (login.tailscale.com) → *Users* → invite their email. They accept and sign in with it.
- **Share only one computer.** In the admin console → *Machines* → the computer → *Share…* and send the link. The other person accepts it and sees only that computer. Tidier when they are not part of your team.

The computer that **will be reached** (the one that creates the code) must be visible to the other. If both are in the same network, either works.

## 3. Check that they see each other
On the other computer, in a browser, open `http://<Tailscale address of the first>:4378/peer/hello` (4378 is the default link port; use the port shown in the app).
- `{"error":"token"}` means the first computer is reachable: good.
- Nothing / timeout: Tailscale is off on one side, the computer is not shared/invited yet, or its firewall blocks the app: allow the app.

## 4. Link the apps
On the computer that will be reached: open **Linked apps** and press **Use the Tailscale address** (or **Turn on linking**: it picks the Tailscale address by itself when Tailscale is running). The panel should say **“Works from anywhere (private network)”**. Then follow [CONNECT-TWO-APPS.md](CONNECT-TWO-APPS.md) from step 3: create the code, paste it on the other side.

If the app was listening on another address before, **create a new code**: the old one contains the old address.

## Keep in mind
- With Tailscale the link port is not exposed to the internet. Without it, do not forward a router port for this.
- Nothing here has been tried yet between two real computers.
