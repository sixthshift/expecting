import { Message } from "@sixthshift/design-system/message";
import { LockOpen, type LucideIcon, RotateCcw } from "lucide-react";
import { Alone } from "../../../../components/Alone";

/**
 * Why a request can't go ahead, and what to do instead, in words; nothing is
 * sent back to the client. Keyed by `Refused` (src/server/oauth/consent.ts),
 * plus a request that doesn't parse.
 */
const REFUSED = {
  "login-off": {
    title: "Logins are off",
    body: "Expecting is running with EXPECTING_LOGIN=off, so there's no password to stand between it and anyone else.",
    next: "Turn logins on where Expecting runs, then start connecting again from Claude.",
    Icon: LockOpen,
  },
  "unknown-client": {
    title: "Expecting doesn't know this app",
    body: "This request came from something that hasn't introduced itself to Expecting.",
    next: "Start connecting again from Claude.",
    Icon: RotateCcw,
  },
  "bad-redirect": {
    title: "This would send you somewhere else",
    body: "This request asks to send you back to an address that isn't the one its app gave Expecting.",
    next: "Start connecting again from Claude.",
    Icon: RotateCcw,
  },
  "bad-resource": {
    title: "This is for somewhere else",
    body: "This request asks to connect to an address that isn't Expecting's.",
    next: "Start connecting again from Claude, with Expecting's address from Settings.",
    Icon: RotateCcw,
  },
  "bad-request": {
    title: "This link is incomplete",
    body: "It's missing something it needs to connect.",
    next: "Start connecting again from Claude.",
    Icon: RotateCcw,
  },
} satisfies Record<string, { title: string; body: string; next: string; Icon: LucideIcon }>;

/**
 * A request to connect that can't go ahead: why, as the page's title and in a
 * line, then what to do, as a note (it's the page, not news). Nothing to tap:
 * the way on is back in Claude, or where Expecting runs.
 */
export function Refused({ why }: { why: keyof typeof REFUSED }) {
  const { title, body, next, Icon } = REFUSED[why];
  return (
    <Alone title={title} subtitle="Nothing has been connected." className="flex flex-col gap-5">
      <p className="text-sm text-fg-normal">{body}</p>
      <Message intent="brand" role="note" className="rounded-xl" icon={<Icon aria-hidden size={16} className="text-(--intent-fg)" />} title="What to do">
        {next}
      </Message>
    </Alone>
  );
}
