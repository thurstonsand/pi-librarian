import { describe, expect, it } from "vitest";
import { createReplyTool } from "../src/pi/reply.ts";

describe("reply", () => {
  it("terminates the turn after recording findings", async () => {
    const tool = createReplyTool(["github"], () => {});
    const result = await tool.execute(
      "call-1",
      { summary: "Done.", locations: [] },
      undefined,
      undefined,
      {} as never,
    );

    expect(result.terminate).toBe(true);
  });
});
