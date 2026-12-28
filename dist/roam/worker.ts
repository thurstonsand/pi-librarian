import { randomUUID } from "node:crypto";
import { defineFacet, type JsonValue, obj, str } from "@earendil-works/pi-roam/v1";
import {
  answered,
  defineTool,
  switchedTools,
  switchesTools,
} from "@earendil-works/pi-roam/v1/worker/harness";
import type { Findings } from "../src/core/findings.ts";
import { kind, names } from "./contract.ts";

interface Brief {
  prompt: string;
  read: boolean;
  schema: Record<string, JsonValue>;
  model?: { provider?: string; modelId: string };
  thinking?: string;
}

type Provider = {
  provider: string;
  name: string;
  providerName: string;
  models: { model: string }[];
};

const ask = defineTool({
  name: "librarian__ask",
  scope: "main",
  description:
    "Ask a fresh Roam subagent to research external code. Give it the question, repositories and versions. Returns findings with source links.",
  parameters: obj({ question: str({ min: 1 }) }),
  structuredOutputSchema: str(),
  async execute({ question }, api, context) {
    const agent = await api.agent(context);
    if (!api.env || !agent.tools.some((tool) => tool.name === "bash")) {
      throw new Error("Choose a working folder and enable Bash for the librarian.");
    }
    let stdout = "";
    let stderr = "";
    const run = await api.env.exec(
      ["librarian", "--roam"],
      {
        onOutput(text, _context, info) {
          if (info.stream === "stdout") stdout += text;
          else stderr += text;
        },
      },
      context,
    );
    if (!run.ok)
      throw new Error(`Cannot run librarian on the session machine: ${run.error.message}`);
    if (run.value.exitCode !== 0)
      throw new Error(stderr || "Install librarian on the session machine.");
    const { prompt, read, schema, model, thinking }: Brief = JSON.parse(stdout);
    if (!schema)
      throw new Error(
        "Update the librarian command on the session machine to match the Roam plugin.",
      );
    let provider: Provider | undefined;
    if (model) {
      // The worker registry only knows models already in use. Ask for the session's full catalog.
      const catalog = await api.executeTool("pi__providers__model_provider__models", {}, context);
      if (!catalog.isError) {
        const matches = (catalog.structuredOutput as Provider[]).filter((row) =>
          row.models.some((item) => item.model === model.modelId),
        );
        const wanted = model.provider?.toLowerCase();
        provider = wanted
          ? matches.find((row) =>
              [row.provider, row.name, row.providerName].some((id) => id.toLowerCase() === wanted),
            )
          : (matches.find((row) => row.provider === agent.model?.provider) ?? matches[0]);
      }
    }
    const name = `librarian-${randomUUID().slice(0, 8)}`;
    const call = await api.executeTool(
      "pi__subagents__tools__spawn",
      {
        name,
        task: `${prompt}\n\n## Question\n\n${question}`,
        tools: read ? ["bash", "read"] : ["bash"],
        schema,
        ...(provider && model
          ? {
              model: {
                provider: provider.provider,
                model: model.modelId,
                thinking: thinking ?? agent.thinkingLevel,
              },
            }
          : {}),
        once: true,
      },
      context,
    );
    if (call.isError) throw new Error(call.diagnostics.map((d) => d.message).join("\n"));
    const outcome = call.structuredOutput as { result: Findings } | { error: string };
    if ("result" in outcome) {
      const { summary, locations, description } = outcome.result;
      const citations = locations.map((location) => {
        const reference =
          "path" in location
            ? `${location.path}${location.line === undefined ? "" : `:${location.line}`}`
            : `${location.source}:${location.repo}/${location.file}${location.lines ? `:${location.lines}` : ""}`;
        return `- \`${reference}\` — ${location.note}`;
      });
      return answered(
        [summary, citations.length && `## Locations\n\n${citations.join("\n")}`, description]
          .filter(Boolean)
          .join("\n\n"),
      );
    }

    // A structured spawn drops plain text from its result, even after Roam's built-in retry.
    if (outcome.error === "It answered without calling reply.") {
      const fallback = await api.executeTool("pi__subagents__tools__answer", { name }, context);
      if (!fallback.isError) {
        const answer = fallback.structuredOutput as { state: string; text?: string };
        if (answer.state === "idle" && answer.text?.trim()) {
          return answered(
            `*Librarian returned a final message without calling reply.*\n\n${answer.text}`,
          );
        }
      }
    }
    throw new Error(outcome.error);
  },
});

export default defineFacet((_host, self) => {
  switchedTools(self, kind, [ask], {
    name: "librarian",
    description:
      "Ask the librarian to research repositories and documentation with librarian__ask.",
  });
  switchesTools(self, kind, {
    scope: "main",
    description: "Manage Librarian tool switches.",
    names,
    seed: "Librarian",
  });
});
