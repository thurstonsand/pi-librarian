import { defineTool } from "@earendil-works/pi-coding-agent";
import { findingsSchema, REPLY_GUIDELINES } from "../core/findings.js";
export function createReplyTool(sourceNames, onFindings) {
    const parameters = findingsSchema(sourceNames);
    return defineTool({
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
