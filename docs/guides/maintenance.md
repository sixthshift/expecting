# Updates and lockouts

Run these commands from the `docker/` folder.

## Update Expecting

[Take a backup](backup.md#take-a-backup) first. An update can change the database, and an older version can't open a database that a newer one has changed.

```bash
docker compose pull
docker compose up -d
```

Check the version at `http://<that computer>:9966/api/health`. Each phone shows what's new the next time it opens. The version is also at the foot of Settings.

## Expecting won't open after a version change

Look at the log:

```bash
docker compose logs --tail 30
```

**"Migration … is recorded but missing from the bundled migrations"** means you're running an older version than the one that last opened your data. Every page fails, and so does the health check, but your data hasn't been touched. Go back to the newer version: remove `EXPECTING_IMAGE` from `docker/.env` if you set it, then run `docker compose up -d`.

**You need the older version.** Restore the backup from before the update as well as changing the version. In `docker/.env`, set both:

```bash
EXPECTING_IMAGE=ghcr.io/sixthshift/expecting:0.29.0
EXPECTING_DATA_DIR=/home/you/expecting-restored
```

Versions are listed on the repository's [releases page](https://github.com/sixthshift/expecting/releases). Leave out the `v`. Anything kept since the backup won't be there, so only do this if the newer version is unusable.

**Any other error during a database change** leaves that change undone. Keep the log and the data folder, and go back to the earlier version. If its log then shows the "recorded but missing" message, some changes did go through, and you'll need the backup.

## Someone is locked out

**If the other parent can log in:** they open **Settings**, then **Account**, and choose **"… forgot their password"**. It makes a link to send you, which works once, for a day. Using it logs out all your other phones and computers.

**If nobody can log in:** run this on the computer, with your name as it appears on the login page:

```bash
docker compose exec expecting bun .output/reset-link.js Sam
```

It prints a code. Open `/reset` at Expecting's address and type it in. Anyone who can run commands on that computer can do this, so protect it accordingly.

**If the page says you've tried too many times:** ten wrong passwords lock that device out of that account for up to 15 minutes. Waiting is enough.

## A phone is lost

Log in as that person on another device, open **Settings**, then **Account**, and choose **Log out everywhere**. Changing the password also logs out their other devices.

The lost phone can't fetch anything new. If someone opens Expecting on it while it's online, it is sent to the login page and forgets the data and pictures it had stored. Kept offline, it still holds them, so use the phone's own remote erase too.

## Start again from nothing

This is for when a stranger on your network set it up first, or you were only trying it out. It leaves the old data where it is and starts with an empty folder. In `docker/.env`, set:

```bash
EXPECTING_DATA_DIR=/home/you/expecting-new
```

Run `docker compose up -d`, then [set up the first account](../getting-started/install.md#set-up-the-first-account-now) straight away. Delete the old folder once you're sure you don't want it. That can't be undone.
