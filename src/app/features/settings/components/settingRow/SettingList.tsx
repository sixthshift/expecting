import { Card } from "@sixthshift/design-system/card";
import type { ReactNode } from "react";

/** Rows in one bordered list, divided. */
export function SettingList({ children }: { children: ReactNode }) {
  return <Card className="divide-y divide-border-subtle overflow-hidden p-0">{children}</Card>;
}
