import type { AiDocument } from "../../../services/aiService";
import type { Dispatch, SetStateAction } from "react";
import { Badge } from "../../ui/badge";
import { BookOpen, Clock, FileText, Layers, Sparkles, Trash2 } from "lucide-react";
import { Button } from "../../ui/button";
import { Link } from "react-router-dom";
import { TabsContent } from "../../ui/tabs";

interface DocumentsTabProps {
  documents: AiDocument[] | undefined;
  handleDeleteDocument: (id: number) => void;
  setSelectedSummaryDoc: Dispatch<SetStateAction<AiDocument | null>>;
}

/** The tab with the indexed documents. */
export function DocumentsTab({ documents, handleDeleteDocument, setSelectedSummaryDoc }: DocumentsTabProps) {
  return (
    <TabsContent value="documents" className="pt-4">
      {!documents || documents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-10 text-center">
          <FileText className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <p className="mt-2 text-sm font-medium text-foreground">No documents uploaded yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload a PDF textbook or paper to get started with local summarization and question answering.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link to="/ai/pdf">Upload First PDF</Link>
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {documents.map((doc) => (
            <div key={doc.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold text-sm text-foreground">{doc.title}</p>
                  <Badge variant="outline" className="text-[10px] uppercase">
                    {doc.fileType}
                  </Badge>
                  {doc.chunkCount > 0 && (
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Layers className="h-3 w-3" /> {doc.chunkCount} chunks
                    </span>
                  )}
                  {doc.summary && (
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/20 text-[10px] border-none">
                      Summary Ready
                    </Badge>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{doc.originalName}</span>
                  <span>•</span>
                  <span>{(doc.fileSize / (1024 * 1024)).toFixed(2)} MB</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {doc.summary && (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 text-xs gap-1.5"
                    onClick={() => setSelectedSummaryDoc(doc)}
                  >
                    <BookOpen className="h-3.5 w-3.5 text-primary" /> View Summary
                  </Button>
                )}
                <Button asChild size="sm" variant="outline" className="h-8 text-xs">
                  <Link to={`/ai/pdf?docId=${doc.id}`}>
                    <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary" /> Open in Assistant
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDeleteDocument(doc.id)}
                  title="Delete document"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </TabsContent>
  );
}
