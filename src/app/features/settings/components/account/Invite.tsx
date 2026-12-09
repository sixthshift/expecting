import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { useState } from "react";
import { makeInvite } from "../../../../../api/rpc/people";
import { usePending } from "../../../../hooks/usePending";
import { CodeLink } from "./CodeLink";

/** An invite for the other of you, while there's a place: made on a tap, a new one ending the last. */
export function Invite({ who }: { who: string }) {
  const [invite, setInvite] = useState<{ code: string; expiresAt: string } | null>(null);
  const [pending, run] = usePending();
  return (
    <div className="flex flex-col gap-2">
      <Body>There's a place for {who}. Send them an invite: they choose their own name and password.</Body>
      {invite ? (
        <CodeLink path="/join" code={invite.code} expiresAt={invite.expiresAt}>
          Send them this link. A new invite ends this one.
        </CodeLink>
      ) : null}
      <Button
        variant="outline"
        className="self-start"
        loading={pending}
        onClick={async () => {
          await run(async () => {
            setInvite(await makeInvite());
          });
        }}
      >
        {invite ? "A new invite" : `Invite ${who}`}
      </Button>
    </div>
  );
}
