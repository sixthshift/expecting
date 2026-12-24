# Install Expecting

Expecting runs on a computer in your own home, and your phones talk to that. This page gets it running and gets both of you logged in. If you've used Docker before, allow ten minutes. If you haven't, allow longer for installing Docker itself.

You need a computer that stays on, with [Docker](https://docs.docker.com/get-docker/) and Compose. The published image runs on ordinary x86 computers and on 64-bit ARM ones.

## Start it

Clone the repository and start the container:

```bash
git clone https://github.com/sixthshift/expecting.git
cd expecting/docker
docker compose up -d
```

Check it's running:

```bash
curl http://localhost:9966/api/health
```

A working install answers with `"ok":true` and its version.

## Set up the first account now

Until someone creates the first account, anyone on your network who opens the page can create it. Do this straight away.

<img src="../screenshots/set-up.png" width="300" alt="The first visit: which of you is this, your name, and a password twice.">

1. Open `http://<that computer>:9966` in a browser.
2. Say which of you is setting it up: the one who's pregnant, or the partner. Either can go first.
3. Enter your name and a password of at least 8 characters, then choose **Set up Expecting**.

Expecting then asks a few questions, starting with the due date. The due date decides which week you're in, so give your best guess and correct it after the dating scan. You can skip what you don't know, and change any answer later in Settings.

## Invite the other parent

1. Open **Settings**, then **Account**.
2. Make the invite and send them the link.
3. They open it and choose their own name and password.

The link works once, for a week. Making a new one cancels the old one. If you're doing this alone, skip this step. Nothing in the app requires a second person.

## Options

Put these in a file called `.env` beside `docker-compose.yml`, then run `docker compose up -d` again.

| Variable | Default | What it does |
|---|---|---|
| `EXPECTING_DATA_DIR` | `./data` | The folder that holds everything you keep |
| `EXPECTING_IMAGE` | `ghcr.io/sixthshift/expecting:latest` | The version to run |
| `EXPECTING_TZ` | `Australia/Sydney` | Where you are. The server uses it to know what day it is, for instance when deciding whether an appointment has passed. Set it if you aren't on Sydney time. |
| `EXPECTING_URL` | not set | Your public HTTPS address. Set it only if your reverse proxy doesn't forward the host name. |

## Next

[Put it on your phones](phone.md), then [set up a backup](../guides/backup.md).
