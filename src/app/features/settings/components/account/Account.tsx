import { Body } from "@sixthshift/design-system/body";
import { Card } from "@sixthshift/design-system/card";
import { usePeopleQuery } from "../../../../../api/rpc/people";
import { otherOf, ROLE_NAMES } from "../../../../../lib/people";
import { ChangePassword } from "./ChangePassword";
import { Invite } from "./Invite";
import { LogOut } from "./LogOut";
import { Reset } from "./Reset";

/**
 * Who this phone is logged in as, and the account's upkeep: an invite for the
 * other while there's a place, a link for the other to choose a new password,
 * your own password, and the ways out (this phone, or every one of yours).
 */
export function Account() {
  const { data: people } = usePeopleQuery();
  const other = otherOf(people.people, people.me);

  return (
    <Card className="flex flex-col gap-4">
      <Body>
        {people.me ? (
          <>
            Logged in as <span className="font-semibold">{people.me.name}</span>.
          </>
        ) : null}{" "}
        {other ? `Expecting is shared with ${other.name}.` : null}
      </Body>
      {people.openRole ? <Invite who={ROLE_NAMES[people.openRole]} /> : null}
      {other ? <Reset name={other.name} /> : null}
      <ChangePassword />
      <LogOut />
    </Card>
  );
}
