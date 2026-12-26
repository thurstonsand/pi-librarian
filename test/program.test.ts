import type { Command } from "commander";
import { describe, expect, it } from "vitest";
import { createProgram } from "../src/cli/program.ts";
import { resolveLibrarianSettings } from "../src/core/settings.ts";
import { createRepoClients, createRepoTools } from "../src/core/tools/index.ts";
import { createWebTools } from "../src/core/web/index.ts";

function programFor(disabled: string[], write: (text: string) => void) {
  const settings = resolveLibrarianSettings(
    { tools: { disabled }, pi: { model: "example/research" } },
    {},
  );
  const clients = createRepoClients(settings, async () => undefined);
  return createProgram({
    settings,
    clients,
    repoTools: createRepoTools(settings, clients).tools,
    web: createWebTools(settings, clients.github, () => settings.web.fetch),
    setupCodex: async () => "",
    uninstallCodex: async () => "",
    write,
  });
}

function commandTree(disabled: string[]): Record<string, string[]> {
  const program = programFor(disabled, () => {});
  return Object.fromEntries(
    program.commands.map((command: Command) => [
      command.name(),
      command.commands.map((child) => child.name()),
    ]),
  );
}

describe("createProgram", () => {
  it("briefs Roam with the session machine's settings and only active commands", async () => {
    let output = "";
    const program = programFor(["read", "web_fetch", "search_code_github"], (text) => {
      output += text;
    });
    await program.parseAsync(["--roam"], { from: "user" });
    const brief = JSON.parse(output);
    expect(brief).toMatchObject({
      model: { provider: "example", modelId: "research" },
      read: false,
      schema: { type: "object", required: ["summary", "locations"] },
    });
    expect(brief.prompt).toContain("## Citations");
    expect(brief.prompt).toContain("checkout_repo: librarian github clone (Checkout repo)");
    expect(brief.prompt).not.toContain("librarian github code");
    expect(brief.prompt).not.toContain("librarian web fetch");
  });

  it("does not grant Roam a disabled shell", async () => {
    const program = programFor(["bash"], () => {});
    await expect(program.parseAsync(["--roam"], { from: "user" })).rejects.toThrow("needs bash");
  });

  it("leaves out the commands of disabled tools", () => {
    expect(commandTree([])).toEqual({
      github: ["code", "repos", "read", "clone"],
      grepapp: [],
      clone: [],
      web: ["fetch"],
      codex: ["setup", "uninstall"],
    });
    expect(commandTree(["checkout_repo", "search_code_grepapp", "web_fetch", "bash"])).toEqual({
      github: ["code", "repos", "read"],
      codex: ["setup", "uninstall"],
    });
  });
});
