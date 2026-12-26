import { defineTool } from "@earendil-works/pi-coding-agent";
import { type Findings, findingsSchema, REPLY_GUIDELINES } from "../core/findings.ts";

export interface ReplyDetails {
  kind: "reply" | "provide_results";
  locationCount: number;
}

export function createReplyTool(sourceNames: string[], onFindings: (findings: Findings) => void) {
  const parameters = findingsSchema(sourceNames);
  return defineTool<typeof parameters, ReplyDetails>({
    name: "reply",
    label: "Reply",
    description: "Return structured findings to the caller and end your turn.",
    promptGuidelines: REPLY_GUIDELINES,
    parameters,
    annotations: { readOnlyHint: true, openWorldHint: false },
    async execute(_toolCallId, params) {
      onFindings(params);
      return {
        content: [{ type: "text", text: "Findings recorded." }],
        details: { kind: "reply", locationCount: params.locations.length },
        terminate: true,
      };
    },
  });
}
