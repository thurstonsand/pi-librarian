import { toolSwitches } from "@earendil-works/pi-roam/v1/harness";
import { librarianPlugin } from "./plugin.ts";

export const names = ["ask"] as const;
export const kind = librarianPlugin.thing("tools", toolSwitches(names, "Librarian"));
