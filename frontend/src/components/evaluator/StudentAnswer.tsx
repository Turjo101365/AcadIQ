import type { Dispatch, SetStateAction } from "react";
import type { DropzoneInputProps, DropzoneRootProps } from "react-dropzone";
import { BrainCircuit, CheckCircle2, FileText, FileUp, UploadCloud, X } from "lucide-react";
import { Label } from "../ui/label";
import { VoiceInput, appendTranscript } from "../ui/voice-input";
import { cn } from "../../lib/utils";

interface StudentAnswerProps {
  formatBytes: (bytes: number) => string;
  getStudentInputProps: <T extends DropzoneInputProps>(props?: T) => T;
  getStudentRootProps: <T extends DropzoneRootProps>(props?: T) => T;
  isStudentDragActive: boolean;
  onDropStudent: (acceptedFiles: File[]) => Promise<void>;
  setStudentAnswer: Dispatch<SetStateAction<string>>;
  setStudentFile: Dispatch<SetStateAction<File | null>>;
  setStudentMode: Dispatch<SetStateAction<"text" | "file">>;
  studentAnswer: string;
  studentFile: File | null;
  studentMode: "text" | "file";
}

/** The field for the student's answer. */
export function StudentAnswer({
  formatBytes,
  getStudentInputProps,
  getStudentRootProps,
  isStudentDragActive,
  onDropStudent,
  setStudentAnswer,
  setStudentFile,
  setStudentMode,
  studentAnswer,
  studentFile,
  studentMode,
}: StudentAnswerProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="student-answer" className="text-xs font-semibold uppercase text-muted-foreground tracking-wider flex items-center gap-1.5">
          <BrainCircuit className="w-3.5 h-3.5 text-primary" /> Student's Written Answer
        </Label>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-muted p-0.5 rounded-lg border border-border">
            <button
              type="button"
              onClick={() => setStudentMode('text')}
              className={cn(
                "px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer",
                studentMode === 'text'
                  ? "bg-background text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Paste Text
            </button>
            <button
              type="button"
              onClick={() => setStudentMode('file')}
              className={cn(
                "px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer flex items-center gap-1",
                studentMode === 'file'
                  ? "bg-background text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <FileUp className="w-3 h-3" />
              Upload File
            </button>
          </div>
          <VoiceInput label="the student answer" onTranscript={(t) => setStudentAnswer((v) => appendTranscript(v, t))} />
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
            {studentMode === 'file' ? (studentFile ? 'File Attached' : 'Upload') : 'Submission'}
          </span>
        </div>
      </div>

      {studentMode === 'text' ? (
        <div>
          <textarea
            id="student-answer"
            required={studentMode === 'text'}
            rows={6}
            value={studentAnswer}
            onChange={(e) => setStudentAnswer(e.target.value)}
            className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors resize-none leading-relaxed"
            placeholder="Paste student answer text to evaluate..."
          />
          <div className="flex items-center justify-between mt-1.5 text-xs text-muted-foreground px-1">
            <span>{studentAnswer.trim() ? `${studentAnswer.trim().split(/\s+/).length} words` : "No text entered"}</span>
            <button
              type="button"
              onClick={() => setStudentMode('file')}
              className="text-primary hover:underline flex items-center gap-1 font-medium cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" /> Upload file instead (PDF / Word / Text)
            </button>
          </div>
        </div>
      ) : (
        <div>
          {studentFile ? (
            <div className="w-full min-h-[156px] bg-background border border-primary/30 rounded-xl p-4 flex flex-col justify-between shadow-xs transition">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate" title={studentFile.name}>
                      {studentFile.name}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                      <span>{formatBytes(studentFile.size)}</span>
                      <span className="inline-block w-1 h-1 rounded-full bg-border" />
                      <span className="text-primary font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Attached
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStudentFile(null)}
                  className="p-1.5 rounded-lg border border-border hover:border-destructive/50 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition cursor-pointer shrink-0"
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                <span className="text-muted-foreground">Student script ready</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStudentMode('text')}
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
                          onDropStudent([e.target.files[0]]);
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
              {...getStudentRootProps()}
              className={cn(
                "w-full min-h-[156px] rounded-xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-5 cursor-pointer text-center group",
                isStudentDragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 bg-muted/30 hover:bg-muted/50"
              )}
            >
              <input {...getStudentInputProps()} />
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                <UploadCloud className="w-5 h-5 text-primary" />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-foreground">
                Upload Student's Written Answer (PDF / Word / Text)
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Drag & drop student's PDF script, Word document, or text answer, or click to browse
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
