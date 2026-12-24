import type { ChangeEvent } from "react";
import { AlertCircle, FileText, Loader2, UploadCloud } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Progress } from "../../ui/progress";

interface UploadCardProps {
  handleFileUpload: (e: ChangeEvent<HTMLInputElement>) => Promise<void>;
  isUploading: boolean;
  uploadError: string | null;
  uploadProgress: number;
}

/** The card to upload a document. */
export function UploadCard({ handleFileUpload, isUploading, uploadError, uploadProgress }: UploadCardProps) {
  return (
    <Card className="border-dashed lg:col-span-1">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <UploadCloud className="h-4 w-4 text-primary" /> Upload New PDF
        </CardTitle>
        <CardDescription className="text-xs">
          Supports searchable PDFs up to 25MB.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-6 text-center cursor-pointer transition-colors hover:border-primary/60 hover:bg-muted/30">
          <FileText className="h-8 w-8 text-muted-foreground/80 mb-2" />
          <span className="text-xs font-semibold text-foreground">Click to upload PDF</span>
          <span className="mt-1 text-[11px] text-muted-foreground">Automatic chunking & embeddings</span>
          <input
            type="file"
            accept=".pdf"
            className="hidden"
            disabled={isUploading}
            onChange={handleFileUpload}
          />
        </label>

        {isUploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" /> Parsing & embedding document...
              </span>
              <span className="font-semibold">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}

        {uploadError && (
          <div className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{uploadError}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
