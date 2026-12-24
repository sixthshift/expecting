# Access

Expecting has two accounts at most, and no administrator. That sounds simple until you ask what happens when things go wrong. What if Alex forgets his password? What if Sam is doing this alone and forgets hers? What if a stranger finds the address?

## Getting in, and getting back in

The first person to open a new Expecting sets it up. Nothing stops that being someone else on the network, which is why the install guide says to do it straight away. Expecting has no email to verify and no company to vouch for anyone, so being first is the only proof there is.

After that, nobody can sign up. Sam makes an invite, and Alex uses it once.

When Alex forgets his password, Sam can make him a link to choose a new one. She never sees his password and can't set it for him. This is the reason there's no "main" account: either of them can rescue the other.

If Sam is on her own, there's no one to rescue her. So the way back is the computer Expecting runs on. Anyone who can run a command there could read the database directly anyway, so letting them reset a password gives away nothing they didn't have.

## What happens to each request

Every request passes one gate, in `src/server/auth/gate.ts`, before anything else sees it.

Say an attacker writes a request by hand to read the Journal. They don't know the address a server function lives at, but suppose they find it. The gate doesn't go by the address. It looks at which *file* the function was written in, and only one file, `src/api/rpc/session.ts`, is allowed to answer without a login. Everything else gets a 401.

That's a useful property when you add something. Forget to think about access, and your new function is closed. To open it by mistake you'd have to put it in the one file whose name is in the rule. So don't put anything there that isn't about logging in.

Who you are comes only from the session cookie. Once you're logged in, no function asks the phone which person it is, because a phone could then claim to be the other one. Without that, the promise that Alex can't read Sam's words about her feelings would be worth nothing.

## Accounts, invites and resets

A person is a row with a name, a password and one of two roles, `carrying` or `partner`. A database trigger holds the limit of two, one in each role, so a third is refused whatever the code above it does.

There are no usernames. The login page shows the names and you tap yours. That does tell any visitor who lives here, so bear it in mind before putting Expecting on the internet.

Invites and resets are the same thing underneath: a short code in a link, such as `K7Q-MP3-XD9-VA2`. An invite lasts a week and a reset a day, and each works once. You can type a code in any case, with or without the dashes, because someone will be reading it out over the phone. Using a reset logs that person out everywhere, in case the reason for it was a lost phone.

Alone and locked out, you run `scripts/reset-link.ts` on the computer, which makes the same kind of link. [Updates and lockouts](../guides/maintenance.md#someone-is-locked-out) has the command.

## What a stolen copy would give away

Suppose someone gets hold of a backup. They can read the Journal and the papers, which aren't encrypted. But they can't log in with it. Passwords are stored as argon2id hashes, which are slow to guess on purpose. Sessions and codes are stored only as SHA-256 hashes, so the copy doesn't contain a working one.

A session lasts 400 days from its last use. In practice a phone that's used at all stays logged in, so nobody is asked for a password in a hospital car park at 3 am.

## Guessing

Ten wrong passwords in fifteen minutes lock *that device* out of *that person*. The pairing matters. If ten wrong guesses locked the account, anyone could keep Sam out of her own app. A wrong code counts against the device alone, since it isn't clear whose it was meant to be.

The count is kept in memory, so a restart clears it. That's fine: the slow hash does most of the work.

## What's open without a login

The login, join and reset pages, the health check, and the addresses an assistant uses to introduce itself. Everything else needs a session. A page sends you to log in, and an API call gets a 401. `/api/mcp` is the special case, judged by [Claude's own key](claude.md) and never by a cookie.

One detail catches people running a proxy. The redirect to the login page has to use the *public* address. Behind a proxy that handles HTTPS, the request reaches Expecting as plain `http://`, and redirecting there would drop someone off the secure site. `publicOrigin` works out the right one.

Finally, every response forbids being shown inside another site's frame. Otherwise a hostile page could lay Expecting invisibly over a button of its own, and your tap on "Play" would really be a tap on **Allow**.

The tests are `test/server/gate.test.ts` and `test/server/auth.test.ts`.
