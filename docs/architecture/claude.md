# Claude

Sam wants Claude to add her scan. Claude runs on Anthropic's computers, and Expecting runs in her hall cupboard. How does one get into the other, without Sam handing over her password?

## Being let in

It works like "Sign in with…" on other sites, with the roles reversed. The standard is called OAuth.

Sam gives Claude the address. Claude introduces itself to Expecting and then sends Sam's browser to Expecting's own `/connect` page. She logs in there, as she always does, and sees a question: let this in? When she says yes, Expecting gives Claude a one-time code, which it swaps for a *token*. A token is a long random string that works as a key. Claude never sees her password, and she can cancel the key in Settings without changing anything else.

There's one trap. Introducing yourself is open to anyone, and you can call yourself whatever you like. Someone could register an app named "Claude" and send Sam a link to that same page. The name proves nothing. What can't be faked is where Expecting will send the code afterwards. So the page shows that address, and tells her not to allow it unless she recognises it.

## What it can do once inside

Claude sees a list of tools, such as `tick_task`. Each is a function on the server.

The important thing about them is what they *don't* do, which is write to the database. A tool that changes something calls the same operation the app calls, in `src/server/ops/`. Suppose someone adds a rule that a question can't be put on a past appointment. They add it once, and neither the app nor Claude can break it. If Claude had its own way in, the two would slowly drift apart, and the difference would show up as strange data months later.

Private entries are the other thing to know about. They're left out before Claude sees any list, and a save that names one is refused, exactly as it is for a phone.

## Where the tools are

There's one address, `/api/mcp`. Each request is handled on its own and nothing is remembered between them, so a restart doesn't break anyone's connection.

The tools are in `src/api/mcp/tools/`, with a file for each pillar. `instructions.ts` is what Claude is told about how to behave: be plain about paperwork, never advise about her body, find the entry for a symptom and say who it says to call. If Claude's *manner* is wrong, look there. If it did the *wrong thing*, look at the tool.

A tool is registered as either a `read` or a `keep`. A `keep` first has its input checked for private entries, then goes through the shared operation. If the operation refuses, Claude is told why in words, so it can explain or try something else.

Claude has no phone to tell it what day it is, so it uses the server's clock. That's why `EXPECTING_TZ` matters. Get it wrong, and a note kept at breakfast in Perth can land on the wrong day.

## Keys, and what happens when one leaks

A leaked key would let someone read a couple's health records, so most of the rules here are about noticing one.

The first code Claude receives lasts five minutes and works once. It's remembered after it's used. If it ever turns up a second time, somebody copied it, and the connection it made is ended.

The key itself lasts a day. A second key, good only for getting a new one, lasts 400 days from its last use and is replaced every time. If an *old* one appears, two parties have it, and the connection ends. There's a grace of two minutes, because a dropped reply looks exactly like a theft for a moment.

As with passwords, only hashes are stored. Disconnecting in Settings ends everything at once.

Nothing is recorded as connected until the code has been swapped, so an attempt abandoned halfway leaves nothing behind. Connecting the same client again replaces the old connection.

## Two attacks worth knowing about

**A web page that reaches into your network.** A hostile page can sometimes trick a browser into treating a home server as its own, which is called DNS rebinding. A request that comes from a web page is therefore accepted only from `EXPECTING_URL` or this machine. It can't be checked against the request's own headers, because the attacker controls those.

**Flooding the front door.** Anyone may introduce a client, since that comes before logging in. So introductions are limited to twenty an hour from one address and a hundred waiting in all, and one that never connects is forgotten after a day.

## Working out its own address

Expecting has to tell Claude where to come back to, and nobody has told Expecting its address. It takes it from the proxy's `X-Forwarded-Proto` and `X-Forwarded-Host`, or failing that from the request. Someone could forge those, but they'd only change the answer sent to themselves. `EXPECTING_URL` settles it for a proxy that doesn't pass the host along.

The protocol follows OAuth 2.1 with PKCE, and there are no scopes: a connection can do what the person who allowed it could do through these tools. The specifications each part implements are named in `src/server/oauth/`. The tests are `test/server/oauth.test.ts` and `mcp.test.ts`.
