# Expecting on your phones

You can use Expecting in a phone's browser as soon as it's installed. To put it on the home screen and have it work with no signal, the phone needs to reach it over HTTPS.

## What needs HTTPS

| | Plain `http://` at home | HTTPS |
|---|---|---|
| Read, tick and keep things while connected | Yes | Yes |
| Install it to the home screen as an app | No | Yes |
| Open it with no signal | No | Yes |
| Share a photo or PDF into it (Android only) | No | Yes |

Sort this out well before the birth. [It's time](../product/its-time.md), the page for the night labour starts, is meant to work in a car park with no signal, and only does so over HTTPS.

## Get HTTPS

If you already run a reverse proxy with a certificate, point it at port 9966.

Otherwise, [Tailscale](https://tailscale.com/kb/1153/enabling-https) is the simplest way. It's a private network between your own devices, so it also lets your phones in when you're away from home. Install it on the computer and both phones, turn on HTTPS in its settings, then run this on the computer:

```bash
tailscale serve --bg 9966
```

It prints the HTTPS address to use from then on.

Don't open Expecting to the internet just to reach it from outside. It holds health papers, and a private network does the job without exposing them. The one feature that needs a public address is [Claude](../guides/connect-claude.md).

## Install it

- **iPhone:** open the HTTPS address in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open it in Chrome and choose **Install app** or **Add to Home screen** from the menu.

Log in once from the new icon. Then leave the app open for a minute while connected, so the phone can fetch the Library.

## What works with no signal?

The whole Library opens, along with whatever each page last showed on this phone. A page you've never opened on this phone may have nothing to show.

You can still tick, write and take photos. The phone keeps them and sends them when it's back online. Until then the other parent can't see them, and the app doesn't mark them as waiting.

If a save is turned away when it's finally sent, the app says **That didn't save** and puts the screen back as it was.

Original photos and most papers need a connection. Papers marked **Keep handy** are stored on the phone, so mark the birth plan and hospital referral before you need them.

## Check it before you rely on it

Turn on flight mode, open Expecting from its icon, and open a Library entry. If it loads, offline is working.
