# Connect Claude

Once connected, Claude can read your Expecting and keep things in it as you. You could forward it the clinic's email and ask it to add the scan.

## Decide whether you want to

- **What Claude reads leaves your house.** It's sent to Anthropic as part of the conversation. That can include the Journal, Emergency info and the pages of your papers.
- **The Claude app needs Expecting on the public internet.** It connects from Anthropic's servers, not your phone. Your passwords are then what stands between strangers and your health papers, so choose strong ones.
- **It acts as you.** Whatever it keeps carries your name, and it can read the private words on your own feelings. It can't read the other parent's.

[Claude](../product/mcp.md) shows what it's good for, and what it can't do.

## Give it a public address

Use a reverse proxy with a certificate, or Tailscale Funnel:

```bash
tailscale funnel --bg 9966
```

`tailscale serve` isn't enough for the Claude app, because only your own devices can reach that address. Claude Code on a computer that can already reach Expecting doesn't need a public address.

## Connect

1. In Expecting, open **Settings**, then **Claude**, and copy the address. It ends in `/api/mcp`, and should start with your public `https://` address. If it doesn't, open Expecting at the public address first.
2. In Claude, add a custom connector with that address. In Claude Code, run:

   ```bash
   claude mcp add --transport http expecting https://expecting.example.com/api/mcp
   ```

   Then type `/mcp` to log in.
3. Your browser opens Expecting. Log in if it asks.
4. **Read where it says allowing will send you.** An app can call itself Claude, but it can't fake that address. If it isn't where you started, choose **Not now**.
5. Choose **Allow**.

Ask Claude "what's on this week in Expecting?" to check. Each parent connects their own Claude.

## Disconnect

Open **Settings**, then **Claude**, and choose **Disconnect**. Its access ends at once. What it already read stays in your Claude conversations.

If you no longer need the public address, turn that off as well. Disconnecting Claude doesn't.

## If it won't connect

| What you see | What to do |
|---|---|
| Claude can't reach the server | Turn off Wi-Fi on your phone and any VPN, then open `<your address>/api/health`. If that fails, the address isn't public. |
| Settings shows an `http://` or home address | Your proxy isn't forwarding the host. Set `EXPECTING_URL` to your public address in `docker/.env` and run `docker compose up -d`. |
| "Expecting doesn't know this app" or "This link is incomplete" | Start again from Claude. The request was old or partial, and nothing was connected. |
| Claude puts things on the wrong day | Set [`EXPECTING_TZ`](../getting-started/install.md#options) to your timezone |
