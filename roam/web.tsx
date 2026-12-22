import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { CheckRow, DescriptionIcon } from "@earendil-works/pi-roam/v1/web";
import { switchesPage } from "@earendil-works/pi-roam/v1/web/harness";
import { kind, names } from "./contract.ts";
import { librarianPlugin } from "./plugin.ts";

const messages = librarianPlugin.messages({
  en: {
    title: "Librarian",
    note: "Requires Bash, Subagents and the librarian command on the session’s machine.",
    hidden: "Agents here and below have no Librarian tools.",
    ask: "Ask a research subagent",
  },
});

export default defineFacet((_host, self) => {
  self.contribute(Translations, messages.translations);
  switchesPage(self, kind, {
    makeRow: CheckRow,
    title: messages.message("title"),
    icon: DescriptionIcon,
    switches: names,
    note: messages.message("note"),
    hiddenLine: messages.message("hidden"),
    labels: { ask: { label: messages.message("ask") } },
  });
});
