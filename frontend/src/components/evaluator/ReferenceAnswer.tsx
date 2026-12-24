import type { Dispatch, SetStateAction } from "react";
import type { DropzoneInputProps, DropzoneRootProps } from "react-dropzone";
import { CheckCircle2, FileText, FileUp, UploadCloud, X } from "lucide-react";
import { Label } from "../ui/label";
import { VoiceInput, appendTranscript } from "../ui/voice-input";
import { cn } from "../../lib/utils";

interface ReferenceAnswerProps {
  formatBytes: (bytes: number) => string;
  getRefInputProps: <T extends DropzoneInputProps>(props?: T) => T;
  getRefRootProps: <T extends DropzoneRootProps>(props?: T) => T;
  isRefDragActive: boolean;
  modelAnswer: string;
  onDropReference: (acceptedFiles: File[]) => Promise<void>;
  referenceFile: File | null;
  referenceMode: "text" | "file";
  setModelAnswer: Dispatch<SetStateAction<string>>;
  setReferenceFile: Dispatch<SetStateAction<File | null>>;
  setReferenceMode: Dispatch<SetStateAction<"text" | "file">>;
}

/** The field for the reference answer. */
export function ReferenceAnswer({
  formatBytes,
  getRefInputProps,
  getRefRootProps,
  isRefDragActive,
  modelAnswer,
  onDropReference,
  referenceFile,
  referenceMode,
  setModelAnswer,
  setReferenceFile,
  setReferenceMode,
}: ReferenceAnswerProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold uppercase text-muted-foreground tracking-wider flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-success" /> Reference Answer / Marking Scheme
        </Label>
        <div className="flex items-center gap-1 bg-muted p-0.5 rounded-lg border border-border">
          <button
            type="button"
            onClick={() => setReferenceMode('text')}
            className={cn(
              "px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer",
              referenceMode === 'text'
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Paste Text
          </button>
          <button
            type="button"
            onClick={() => setReferenceMode('file')}
            className={cn(
              "px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer flex items-center gap-1",
              referenceMode === 'file'
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <FileUp className="w-3 h-3" />
            Upload File
          </button>
        </div>
      </div>

      {referenceMode === 'text' ? (
        <div>
          <textarea
            required={referenceMode === 'text'}
            rows={6}
            value={modelAnswer}
            onChange={(e) => setModelAnswer(e.target.value)}
            className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors resize-none leading-relaxed"
            placeholder="Paste reference model answer or key rubric concepts..."
          />
          <div className="flex items-center justify-between mt-1.5 text-xs text-muted-foreground px-1">
            <div className="flex items-center gap-3">
              <span>{modelAnswer.trim() ? `${modelAnswer.trim().split(/\s+/).length} words` : "No text entered"}</span>
              <button
                type="button"
                onClick={() => setReferenceMode('file')}
                className="text-primary hover:underline flex items-center gap-1 font-medium cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5" /> Upload file instead (PDF / Word / Text)
              </button>
            </div>
            <VoiceInput label="the reference answer" onTranscript={(t) => setModelAnswer((v) => appendTranscript(v, t))} />
          </div>
        </div>
      ) : (
        <div>
          {referenceFile ? (
            <div className="w-full min-h-[156px] bg-background border border-success-border rounded-xl p-4 flex flex-col justify-between shadow-xs transition">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-success-bg border border-success-border flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-success" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate" title={referenceFile.name}>
                      {referenceFile.name}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                      <span>{formatBytes(referenceFile.size)}</span>
                      <span className="inline-block w-1 h-1 rounded-full bg-border" />
                      <span className="text-success font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-success" /> Attached
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setReferenceFile(null)}
                  className="p-1.5 rounded-lg border border-border hover:border-destructive/50 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition cursor-pointer shrink-0"
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                <span className="text-muted-foreground">Rubric scheme ready</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setReferenceMode('text')}
                    className="text-muted-foreground hover:text-foreground font-medium transition cursor-pointer"
                  >
                    Edit as text
                  </button>
                  <label className="text-primary hover:text-primary-600 font-medium cursor-pointer flex items-center gap-1 transition">
                    <FileUp className="w-3.5 h-3.5" />
                    Change File
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          onDropReference([e.target.files[0]]);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <div
              {...getRefRootProps()}
              className={cn(
                "w-full min-h-[156px] rounded-xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-5 cursor-pointer text-center group",
                isRefDragActive
                  ? "border-success bg-success/5"
                  : "border-border hover:border-success/50 bg-muted/30 hover:bg-muted/50"
              )}
            >
              <input {...getRefInputProps()} />
              <div className="w-10 h-10 rounded-xl bg-success-bg border border-success-border flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <UploadCloud className="w-5 h-5 text-success" />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-foreground">
                Upload Reference Scheme (PDF / Word / Text)
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Drag & drop PDF rubric, Word doc, or text scheme, or click to browse
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
