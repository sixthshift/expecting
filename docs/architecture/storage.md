# Storage

There's one folder. Inside it is a database file, `expecting.db`, and a folder of uploads. If you have a copy of that folder, you have everything the two of you ever kept.

Keeping it that simple was the aim. There's no database server to run, and no cloud storage to pay for. Backing up means copying a folder. The one catch is that it has to be [stopped first](../guides/backup.md), because the newest changes can be in a second file beside the database.

## Where does a photo go?

Sam adds a photo of the bump. Before it leaves her phone, the phone makes two smaller copies: one to show on a page, and one for the grid of thumbnails. All three go up together.

It's natural to expect the server to do the resizing. But the phone has already opened the picture and turned it the right way up. The server would need extra image software to do the same job again. It also means the copies carry no hidden details, such as where the photo was taken. The original still has them, because the original is never touched.

The server doesn't trust what the phone says about the file. A file called `scan.jpg` might be anything. It looks at the first few bytes, which show what a file really is, and accepts only photos and PDFs. A web page dressed up as a photo is turned away, since a browser might run it.

Then it writes everything to a temporary folder and renames that folder into place. A rename either happens or doesn't. If the power goes halfway through, you're left with a stray temporary folder and not half a photo.

The database keeps only a note that the photo exists, whose it is and what day it belongs to. Delete the photo in the app and both go.

## Data

The database holds only what the two of you made: your accounts, answers and due date, everything you've ticked, written or booked, and any connections to Claude. The Library isn't in it. Neither is the current week, which is worked out from the due date each time.

Tables are declared next to the code that uses them, in `src/db/models/<domain>/`. Each folder has a `schema.ts` for the tables and a `repo.ts` with the only code that reads and writes them.

Some rows point at things that aren't in the database. A tick stores the id of a task, and that task is in a Markdown file. There's no foreign key to protect it, because there's nothing for one to point at. That's the whole reason for the rule that an entry's id is never renamed. The database wouldn't complain. The tick would just quietly stop belonging to anything.

Migrations run in order each time the server starts, each in its own transaction. There's no way back down, so an older version refuses a newer database instead of guessing at it. [Development](../development.md#database) has the steps for adding one.

## Uploads

Photos, scans and papers are in `uploads/`, a folder for each, named by an id the phone chose. Because the phone chooses it, sending the same photo twice keeps one.

They can be up to 30 MB: JPEG, PNG, WebP, HEIC, HEIF or PDF. The display copy is 2048 pixels on its long side and the thumbnail 480. If a phone's browser can't open a HEIC, the app says so in words.

An upload always belongs to something, such as a photo or a page of a paper, and is deleted with it. Occasionally one is left with no owner, when a phone sends the file and then loses its connection before saying what it was for. A day later it's swept up. The sweep asks the database which tables point at uploads, so if you add a new kind of record with a file, you don't have to register it anywhere.

They're sent back through an ordinary address, `/api/files/<id>/<variant>`, because an image tag needs one. It's behind the login like everything else. The type sent is the one worked out from the bytes, with an instruction to the browser not to second-guess it.

The store is `src/server/files/store.ts`.
