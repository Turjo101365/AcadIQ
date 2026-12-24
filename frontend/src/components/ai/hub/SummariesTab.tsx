import type { AiDocument } from "../../../services/aiService";
import type { Dispatch, SetStateAction } from "react";
import { BookOpen } from "lucide-react";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Link } from "react-router-dom";
import { TabsContent } from "../../ui/tabs";

interface SummariesTabProps {
  documentsWithSummary: AiDocument[];
  setSelectedSummaryDoc: Dispatch<SetStateAction<AiDocument | null>>;
}

/** The tab with the document summaries. */
export function SummariesTab({ documentsWithSummary, setSelectedSummaryDoc }: SummariesTabProps) {
  return (
    <TabsContent value="summaries" className="pt-4">
      {documentsWithSummary.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-2 text-sm font-semibold text-foreground">No summaries generated yet</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
            Generate an executive or structured summary for any uploaded PDF document in the PDF Assistant.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link to="/ai/pdf">Open PDF Assistant</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documentsWithSummary.map((doc) => (
            <Card key={doc.id} className="border-border/70 hover:border-primary/50 transition-all">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-sm font-bold truncate">{doc.title}</CardTitle>
                    <CardDescription className="text-xs text-muted-foreground mt-0.5">
                      {doc.originalName} • {new Date(doc.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => setSelectedSummaryDoc(doc)}
                  >
                    Read Full
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                  {doc.summary}
                </p>
                {doc.keyPoints && Array.isArray(doc.keyPoints) && doc.keyPoints.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {doc.keyPoints.slice(0, 3).map((kp, i) => (
                      <span
                        key={i}
                        className="inline-block rounded-md bg-muted px-2 py-0.5 text-[10px] text-foreground truncate max-w-[200px]"
                      >
                        • {kp}
                      </span>
                    ))}
                    {doc.keyPoints.length > 3 && (
                      <span className="text-[10px] text-muted-foreground self-center">
                        +{doc.keyPoints.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </TabsContent>
  );
}
