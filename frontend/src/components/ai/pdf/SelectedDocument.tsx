import type { AiDocument } from "../../../services/aiService";
import type { Dispatch, SetStateAction } from "react";
import { Badge } from "../../ui/badge";
import { BookOpen, CheckCircle2, FileText, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";

interface SelectedDocumentProps {
  currentDoc: AiDocument | null | undefined;
  docLoading: boolean;
  documents: AiDocument[] | undefined;
  selectedDocId: number | null;
  setSelectedDocId: Dispatch<SetStateAction<number | null>>;
}

/** The overview of the selected document. */
export function SelectedDocument({ currentDoc, docLoading, documents, selectedDocId, setSelectedDocId }: SelectedDocumentProps) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" /> Active Document
          </CardTitle>

          {documents && documents.length > 0 && (
            <div className="w-64">
              <Select
                value={selectedDocId ? String(selectedDocId) : ""}
                onValueChange={(val) => setSelectedDocId(Number(val))}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select an uploaded PDF" />
                </SelectTrigger>
                <SelectContent>
                  {documents
                    .filter((d) => d.fileType === "PDF")
                    .map((d) => (
                      <SelectItem key={d.id} value={String(d.id)} className="text-xs">
                        {d.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <CardDescription className="text-xs">
          Context ground for summarization and vector retrieval.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {docLoading ? (
          <div className="py-8 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-primary" /> Loading document details...
          </div>
        ) : currentDoc ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-base text-foreground truncate">{currentDoc.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{currentDoc.originalName}</p>
                </div>
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Vector Indexed
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded bg-card p-2.5 border border-border/50">
                  <span className="text-[10px] uppercase text-muted-foreground">Pages</span>
                  <p className="font-semibold text-foreground text-sm">
                    {currentDoc.metadata?.pageCount || 1}
                  </p>
                </div>
                <div className="rounded bg-card p-2.5 border border-border/50">
                  <span className="text-[10px] uppercase text-muted-foreground">Indexed Chunks</span>
                  <p className="font-semibold text-foreground text-sm">{currentDoc.chunkCount}</p>
                </div>
                <div className="rounded bg-card p-2.5 border border-border/50">
                  <span className="text-[10px] uppercase text-muted-foreground">Size</span>
                  <p className="font-semibold text-foreground text-sm">
                    {(currentDoc.fileSize / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
                <div className="rounded bg-card p-2.5 border border-border/50">
                  <span className="text-[10px] uppercase text-muted-foreground">Embedding</span>
                  <p className="font-semibold text-foreground text-sm">nomic-embed</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-muted-foreground">
            <FileText className="mx-auto h-8 w-8 opacity-40 mb-2" />
            <p>No document selected. Please upload a PDF or select an existing document from the dropdown above.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
