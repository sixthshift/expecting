import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Caption } from "@sixthshift/design-system/caption";
import { Card } from "@sixthshift/design-system/card";
import { connectionsSaves, useConnectionsQuery, useMcpAddressQuery } from "../../../../api/rpc/connections";
import { CopyLine } from "../../../../components/CopyLine";
import { formatDate, type ISODate } from "../../../../lib/dates";
import { useSave } from "../../../hooks/useSave";

/** Settings' Claude: the address to add it at, what's connected, and disconnecting one. */
export function Connections() {
  const { data: connections } = useConnectionsQuery();
  const disconnect = useSave(connectionsSaves.disconnect);
  const { data: address } = useMcpAddressQuery();

  return (
    <Card className="flex flex-col gap-4">
      <Body>
        Claude can work in Expecting as one of you: read the weeks, the Library and the Journal, and keep what the + keeps. In Claude, add a custom connector at
        this address, then allow it here.
      </Body>
      <CopyLine text={address} className="bg-bg-subtle" />
      <Caption as="p">The Claude app and claude.ai reach Expecting from the internet, so it needs a public HTTPS address.</Caption>
      {connections.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border-subtle">
          {connections.map((c) => (
            <li key={c.id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium text-fg-strong">
                  {c.clientName}, as {c.personName}
                </span>
                <Caption>Last used {formatDate(c.lastUsedAt.slice(0, 10) as ISODate)}</Caption>
              </div>
              <Button size="sm" variant="outline" onClick={() => disconnect({ id: c.id })}>
                Disconnect
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
