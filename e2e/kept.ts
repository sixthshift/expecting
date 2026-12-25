// Some of everything in the Journal, for the specs about what's already kept
// (quiet.spec.ts, story.spec.ts), written straight in with the app's own
// repositories: how each is kept through the app is its own spec's to show.
// Run by ./server.ts, as `bun e2e/kept.ts <folder>`, before the server starts.
import { join } from "node:path";
import { databasePath, openDatabase } from "../src/db/connection/open";
import { AppetiteRepo } from "../src/db/models/appetite/repo";
import { FeelingsRepo } from "../src/db/models/feelings/repo";
import { JournalRepo } from "../src/db/models/journal/repo";
import { PapersRepo } from "../src/db/models/papers/repo";
import { PeopleRepo } from "../src/db/models/people/repo";
import { PhotosRepo } from "../src/db/models/photos/repo";
import { todayISO } from "../src/lib/dates";
import { FileStore, keepUpload } from "../src/server/files/store";

const dir = process.argv[2];
if (!dir) throw new Error("bun e2e/kept.ts <folder>");

const db = openDatabase(databasePath(dir));
const jason = new PeopleRepo(db).list().find((p) => p.name === "Jason")!.id;
const store = new FileStore(join(dir, "uploads"));
const day = todayISO();
const id = () => crypto.randomUUID();

/** A small picture of the stork. */
const JPEG = Buffer.from(
  "/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEqADAAQAAAABAAAAGAAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAGAASAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMACQkJCQkJEAkJEBYQEBAWHhYWFhYeJh4eHh4eJi4mJiYmJiYuLi4uLi4uLjc3Nzc3N0BAQEBASEhISEhISEhISP/bAEMBCwwMEhESHxERH0szKjNLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS//dAAQAAv/aAAwDAQACEQMRAD8A7O8a7vC16ysYskA9gKoo7xsHQkEdCK1rY3SWAC7ijPkAYHTrnPUGpYPs8xNkVG0KW5IO0+x4HfmulytoFOHUuR6+gjUOpLYGT70//hIIv7prk6Kysjr9ij//0OuvbWS0mMTg4BO0nuKrojyMEQEk9AK6DxD/AK2P6GszS/8Aj+i+tat6HZRWlzZj0BSil2IYgZHvT/8AhH4v75roqKzuZe3kf//Z",
  "base64"
);

const journal = new JournalRepo(db);
journal.add({ id: id(), kind: "note", day, time: null, body: "Bought the cot", fromBoth: false }, jason);
journal.addMovement({ id: id(), day, time: "00:05", body: "Hiccups after dinner", different: false }, jason);
const appetite = new AppetiteRepo(db);
appetite.add({ id: id(), kind: "sick", day, time: "00:05", how: "vomited", what: null, note: null }, jason);
appetite.add({ id: id(), kind: "craving", day, time: "00:05", how: null, what: "Pickles", note: null }, jason);
new FeelingsRepo(db).add({ id: id(), day, time: null, step: "good", words: [], note: null }, jason);

const bump = id();
const picture = new Blob([JPEG]);
const parts = { original: picture, display: picture, thumb: picture };
await keepUpload(db, { id: bump, name: "bump.jpg", type: "image/jpeg", size: JPEG.length, width: 18, height: 24, parts }, jason, new Date(), store);
new PhotosRepo(db).add({ id: id(), fileId: bump, kind: "bump", day, time: null, caption: null }, jason);

const letter = id();
const pdf = new Blob(["%PDF-1.4\n%%EOF\n"]);
const about = { name: "Referral.pdf", type: "application/pdf", size: pdf.size } as const;
await keepUpload(db, { id: letter, ...about, width: null, height: null, parts: { original: pdf } }, jason, new Date(), store);
new PapersRepo(db).add(
  { id: id(), kind: "letter", title: "Referral letter", itemId: null, day, note: null, handy: false, pages: [{ fileId: letter, ...about }] },
  jason
);
db.close();
