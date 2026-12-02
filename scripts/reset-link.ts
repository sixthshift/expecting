// The way back in for one of you alone who forgot their password: run where
// Expecting runs, it makes the same reset code the other of you could make in
// Settings, alive a day, and prints it. Reaching the machine's shell is the
// proof it's you.
//
//   docker compose exec expecting bun .output/reset-link.js <name>
//   bun run reset-link <name>                 (in development)
//
// Built into the image beside the server (docker/Dockerfile). It opens the
// database the server already migrated, and migrates nothing.

import { databasePath, openDatabase } from "../src/db/connection/open";
import { InviteRepo } from "../src/db/models/auth/repo";
import { PeopleRepo } from "../src/db/models/people/repo";
import { dataDir } from "../src/server/core/boot";

const path = databasePath(dataDir());
if (!(await Bun.file(path).exists())) {
  console.error(`There's no Expecting here yet (${path}): the first visit sets it up.`);
  process.exit(1);
}

const db = openDatabase(path);
const people = new PeopleRepo(db).list();
const asked = process.argv[2]?.trim().toLowerCase();
const person = asked ? people.find((p) => p.name.toLowerCase() === asked) : people.length === 1 ? people[0] : undefined;

if (!person) {
  const names = people.map((p) => p.name).join(" or ");
  console.error(asked ? `Nobody here is called "${process.argv[2]}". It's ${names}.` : `Whose password? Give a name: ${names}.`);
  process.exit(1);
}

const { code, expiresAt } = new InviteRepo(db).create("reset", person.id, person.id);
db.close();

const origin = process.env.EXPECTING_URL?.trim().replace(/\/+$/, "");
const where = origin ? `${origin}/reset?code=${encodeURIComponent(code)}` : `/reset?code=${encodeURIComponent(code)} at Expecting's address`;
console.log(`A new password for ${person.name}: open ${where}`);
console.log(`Or type the code ${code} at /reset. It works once, until ${new Date(expiresAt).toLocaleString("en-AU")}.`);
