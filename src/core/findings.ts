import { type Static, Type } from "typebox";

function repositoryLocationSchema(sourceNames: string[]) {
  return Type.Object({
    source: Type.String({
      description: `Where the repository lives, as passed to checkout_repo or read_file: one of ${sourceNames.join(", ")}. For a repository cloned by full URL, its host, e.g. gitlab.com.`,
    }),
    repo: Type.String({ description: "Repository path within the source, e.g. owner/repo." }),
    file: Type.String({ description: "Validated file path within the repository." }),
    lines: Type.Optional(
      Type.String({ description: 'Line range like "80-140" or a single line like "42".' }),
    ),
    note: Type.String({ description: "Relevance of the file." }),
  });
}

const workingTreeLocationSchema = Type.Object(
  {
    path: Type.String({
      description: "Path relative to the parent session's working folder, for example src/app.ts.",
    }),
    line: Type.Optional(Type.Integer({ minimum: 1, description: "First relevant line." })),
    note: Type.String({ description: "Relevance of the file." }),
  },
  { additionalProperties: false },
);

export function findingsSchema(sourceNames: string[]) {
  return Type.Object({
    summary: Type.String({
      description: "1-3 sentence direct answer to the query. No preamble.",
    }),
    locations: Type.Array(
      Type.Union([repositoryLocationSchema(sourceNames), workingTreeLocationSchema]),
      { description: "Repository and working-tree files you validated by reading." },
    ),
    description: Type.Optional(
      Type.String({
        description:
          "Optional extended findings in markdown (e.g. step-by-step flow tracing, comparisons).",
      }),
    ),
  });
}

export type RepositoryLocation = Static<ReturnType<typeof repositoryLocationSchema>>;
export type Findings = Static<ReturnType<typeof findingsSchema>>;

export const REPLY_GUIDELINES = [
  "Finish by calling reply once, after your research is complete. Call it last and by itself. Put the answer in its arguments; do not repeat it as a message.",
  "Use the working-tree location fields `path` and `line` for local files. If you cannot call reply, put your findings in your final message, including citations.",
];
