import { createRoute, lazyRouteComponent, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { connectionsQuery } from "../../../../api/rpc/connections";
import { isSection } from "../model/sections";
import { settings } from "./settings";

/** Settings' search: a row to open at (`cover`, `work.partner`, `extra:babymoon`, `quiet`). */
export const askSearch = z.object({ ask: z.string().optional().catch(undefined) });

/** One of Settings' sections: `/settings/work`, `/settings/account`; any other name is the first. */
export const section = createRoute({
  getParentRoute: () => settings,
  path: "$section",
  validateSearch: askSearch,
  beforeLoad: ({ params }) => {
    if (!isSection(params.section)) throw redirect({ to: "/settings", replace: true });
  },
  // What Claude has connected.
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(connectionsQuery),
  component: lazyRouteComponent(() => import("../pages/SettingsPage"), "SettingsPage"),
});
