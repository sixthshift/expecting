# Back up and restore

Everything the two of you keep is in one folder on the computer that runs Expecting: `docker/data/`, unless you set `EXPECTING_DATA_DIR`. It holds the database and your photos and papers. Nothing else needs backing up.

**Stop Expecting before you copy it.** While it runs, recent changes can sit in a separate file beside the database, `expecting.db-wal`. A copy taken then can miss them, or fail to open. On a newly started install, the whole database can still be in that second file.

## Take a backup

From the `docker/` folder:

```bash
mkdir -p ~/expecting-backups
docker compose stop
cp -a data ~/expecting-backups/"$(date +%Y-%m-%d)"
docker compose start
```

Keep backups out of the cloned repository, as here, so they can't be committed by accident. Expecting is unavailable for a few seconds. Phones keep anything you save in the meantime and send it afterwards.

Then move the copy to another device. A backup on the same disk won't survive that disk failing. The copy contains health papers in readable form, so keep it somewhere private.

If your usual backup tool copies the computer while Expecting is running, have it copy these stopped backups rather than the live `data` folder.

## Restore a backup

Restoring takes you back to the moment of the backup. **Anything either of you kept since then won't be in it.** These steps leave the current folder alone, so you can change your mind.

1. Copy the backup to a new folder, and keep the backup itself untouched:

   ```bash
   cp -a ~/expecting-backups/2026-12-20 ~/expecting-restored
   ```

2. In `docker/.env`, point Expecting at the copy, giving its full path:

   ```bash
   EXPECTING_DATA_DIR=/home/you/expecting-restored
   ```

3. Start it with the new setting:

   ```bash
   docker compose up -d
   ```

4. Log in and check something you remember keeping shortly before the backup, including a photo.

You may have to log in again, with the password you had at the time of the backup.

Don't restore by renaming folders under the same path. When we tried it with Docker on a Mac, the container kept showing the old folder.

### Undo a restore

Set `EXPECTING_DATA_DIR` back to what it was, or remove the line, and run `docker compose up -d`. You're back to the data from before the restore. Anything kept while the restored copy was running stays in `expecting-restored`. The two can't be merged.

## Practise once

Try a restore now, while nothing is wrong, then undo it. It's the only way to know that your backup works.
