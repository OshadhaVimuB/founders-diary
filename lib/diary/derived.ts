import { client } from "@/lib/amplify/data";
import { listAll } from "@/lib/meetings/api";

export async function loadCommitments(entryId: string) {
  return listAll((nextToken) =>
    client.models.Commitment.list({
      filter: { entryId: { eq: entryId } },
      nextToken,
    }),
  );
}

// Deletes what the board learned from an entry: commitments, rules and memory
export async function deleteDerived(entryId: string) {
  const [commitments, rules, chunks] = await Promise.all([
    loadCommitments(entryId),
    listAll((nextToken) =>
      client.models.LearnedRule.list({
        filter: { sourceType: { beginsWith: `entry:${entryId}` } },
        nextToken,
      }),
    ),
    listAll((nextToken) =>
      client.models.MemoryChunk.list({
        filter: { sourceId: { eq: entryId } },
        nextToken,
      }),
    ),
  ]);
  await Promise.all([
    ...commitments.map((c) => client.models.Commitment.delete({ id: c.id })),
    ...rules.map((r) => client.models.LearnedRule.delete({ id: r.id })),
    ...chunks.map((c) => client.models.MemoryChunk.delete({ id: c.id })),
  ]);
}
