import { Button } from "@sixthshift/design-system/button";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { allowConnection, consentQuery } from "../../../../api/rpc/connections";
import { usePeopleQuery } from "../../../../api/rpc/people";
import { Alone } from "../../../../components/Alone";
import { authorisation, sendBack } from "../../../../lib/connect";
import { useAction } from "../../../hooks/useAction";

const route = getRouteApi("/connect");

/** Why a request can't go ahead, in words; nothing is sent back to the client. */
const REFUSED = {
  "login-off": "Logins are off (EXPECTING_LOGIN=off), so there's no password to stand between Expecting and anyone else. Turn them on to connect.",
  "no-address":
    "Expecting doesn't know its own public address, so it can't be sure who it would be letting in. Set EXPECTING_URL to it (https://…) where Expecting runs, restart it, then connect again from Claude.",
  "unknown-client": "This didn't come from anything Expecting knows. Start connecting again from Claude.",
  "bad-redirect": "This didn't come from anything Expecting knows. Start connecting again from Claude.",
  "bad-resource": "This asks to connect to somewhere other than Expecting. Start connecting again from Claude, with Expecting's address from Settings.",
  "bad-request": "This link is missing something it needs. Start connecting again from Claude.",
} as const;

/** Letting Claude (or another MCP client) into Expecting, as whoever is logged in, or not. */
export function ConnectPage() {
  const search = route.useSearch();
  const { data: consent } = useSuspenseQuery(consentQuery(search.client_id ?? "", search.redirect_uri ?? "", search.resource));
  const { data: me } = usePeopleQuery({ select: (people) => people.me });
  const request = authorisation.safeParse(search);
  const [allow, allowing] = useAction(async () => window.location.assign((await allowConnection({ data: { request: request.data! } })).to));

  if (!consent.ok || !request.success) {
    return (
      <Alone title="Connect" className="flex flex-col gap-5">
        <p className="text-sm text-fg-normal">{REFUSED[consent.ok ? "bad-request" : consent.why]}</p>
      </Alone>
    );
  }

  return (
    <Alone title={`Connect ${consent.clientName}`} subtitle={`Let ${consent.clientName} into Expecting?`} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 text-sm text-fg-normal">
        <p>
          It can read everything here: the weeks, the Library, your to do and appointments, the Journal, your people, Emergency info, and your papers' pages
          (photos only by their captions). It can keep notes, appointments, questions and the rest of what the + keeps, apart from photos and papers; tick,
          track and mark things off; and take back what it kept.
        </p>
        <p>
          Allowing sends you back to <span className="font-medium text-fg-strong">{consent.sendsTo}</span>. If that isn't where you started connecting, don't
          allow it.
        </p>
        <p className="text-fg-subtle">What it keeps is kept as {me ? me.name : "you"}. Disconnect it in Settings any time.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button loading={allowing} onClick={() => allow()}>
          Allow
        </Button>
        <Button
          variant="outline"
          onClick={() => window.location.assign(sendBack(request.data.redirect_uri, { error: "access_denied" }, request.data.state, consent.issuer))}
        >
          Not now
        </Button>
      </div>
    </Alone>
  );
}
