import { Badge } from "../ui/badge";
import { RetrievalProvenance } from "../../types";

export function RetrievalProvenanceStrip({ retrieval }: { retrieval: RetrievalProvenance }) {
  if (retrieval.method === "LLM_ONLY") {
    return (
      <p className="mb-3 text-small text-muted-foreground">
        Retrieval: <span className="font-medium text-foreground">LLM only</span> — every question pair was sent to the model in one prompt
        {retrieval.fallbackReason ? ` (embedding index unavailable: ${retrieval.fallbackReason})` : ""}.
      </p>
    );
  }
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 text-small text-muted-foreground">
      <span>
        Retrieval: <span className="font-medium text-foreground">embedding shortlist → AI explanation</span>
      </span>
      <Badge variant="outline" className="font-normal">{retrieval.embeddingModel}</Badge>
      <Badge variant="outline" className="font-normal tabular-nums">
        floor {retrieval.similarityFloor?.toFixed(2)}
        {retrieval.backgroundP95 !== null && retrieval.similarityFloor !== null && retrieval.backgroundP95 > (retrieval.configuredFloor ?? 0)
          ? " (adaptive)"
          : ""}
      </Badge>
      <Badge variant="outline" className="font-normal tabular-nums">top-{retrieval.topK} per question</Badge>
      <Badge variant="outline" className="font-normal tabular-nums">
        {retrieval.candidatePairs} candidate{retrieval.candidatePairs === 1 ? "" : "s"} · {retrieval.rejectedPairs} rejected by AI
      </Badge>
      <Badge variant="outline" className="font-normal tabular-nums">{retrieval.llmCalls} LLM call{retrieval.llmCalls === 1 ? "" : "s"}</Badge>
      {retrieval.truncated && <Badge variant="warning" className="font-normal">shortlist capped</Badge>}
    </div>
  );
}
