import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import type { QuestionGenerationResult } from "../../../services/aiService";
import type { UseMutationResult } from "@tanstack/react-query";
import { AlertCircle, BookOpen, CheckCircle2, Loader2, Sparkles, UploadCloud } from "lucide-react";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { DIFFICULTIES, QUESTION_TYPES } from "./options";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";

interface GeneratorControlsProps {
  courseTextInput: string;
  difficulty: string;
  error: string | null;
  generateMutation: UseMutationResult<QuestionGenerationResult, Error, void, unknown>;
  handleFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  includeAnswers: boolean;
  includeExplanations: boolean;
  questionCount: number;
  questionType: string;
  selectedFile: File | null;
  setCourseTextInput: Dispatch<SetStateAction<string>>;
  setDifficulty: Dispatch<SetStateAction<string>>;
  setIncludeAnswers: Dispatch<SetStateAction<boolean>>;
  setIncludeExplanations: Dispatch<SetStateAction<boolean>>;
  setQuestionCount: Dispatch<SetStateAction<number>>;
  setQuestionType: Dispatch<SetStateAction<string>>;
  setTopic: Dispatch<SetStateAction<string>>;
  setUseTextInput: Dispatch<SetStateAction<boolean>>;
  topic: string;
  useTextInput: boolean;
}

/** The controls of the question generator. */
export function GeneratorControls({
  courseTextInput,
  difficulty,
  error,
  generateMutation,
  handleFileChange,
  includeAnswers,
  includeExplanations,
  questionCount,
  questionType,
  selectedFile,
  setCourseTextInput,
  setDifficulty,
  setIncludeAnswers,
  setIncludeExplanations,
  setQuestionCount,
  setQuestionType,
  setTopic,
  setUseTextInput,
  topic,
  useTextInput,
}: GeneratorControlsProps) {
  return (
    <Card className="lg:col-span-5 flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" /> Configuration & Outline
        </CardTitle>
        <CardDescription className="text-xs">
          Upload your syllabus and configure assessment parameters.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Input Mode Toggle */}
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <span className="text-xs font-semibold text-foreground">Input Method</span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={!useTextInput ? "secondary" : "ghost"}
              className="h-7 text-xs"
              onClick={() => setUseTextInput(false)}
            >
              Upload File
            </Button>
            <Button
              type="button"
              size="sm"
              variant={useTextInput ? "secondary" : "ghost"}
              className="h-7 text-xs"
              onClick={() => setUseTextInput(true)}
            >
              Paste Text
            </Button>
          </div>
        </div>

        {/* File Upload or Text Paste */}
        {!useTextInput ? (
          <div>
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-6 text-center cursor-pointer transition-colors hover:border-primary/60 hover:bg-muted/20">
              <UploadCloud className="h-8 w-8 text-muted-foreground/60 mb-2" />
              <span className="text-xs font-semibold text-foreground">
                {selectedFile ? selectedFile.name : "Click to select Course Outline"}
              </span>
              <span className="mt-1 text-[11px] text-muted-foreground">
                Accepts PDF, DOCX, or TXT (up to 25MB)
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            {selectedFile && (
              <p className="mt-2 text-[11px] text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Ready: {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            )}
          </div>
        ) : (
          <div>
            <Label className="text-xs">Paste Course Outline / Syllabus</Label>
            <textarea
              value={courseTextInput}
              onChange={(e) => setCourseTextInput(e.target.value)}
              placeholder="Paste modules, lecture topics, and learning objectives here..."
              rows={6}
              className="mt-1.5 w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        )}

        {/* Assessment Options Form */}
        <div className="space-y-3 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Question Type</Label>
              <Select value={questionType} onValueChange={setQuestionType}>
                <SelectTrigger className="mt-1.5 h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUESTION_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Difficulty</Label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger className="mt-1.5 h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTIES.map((d) => (
                    <SelectItem key={d} value={d} className="text-xs">
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Question Count</Label>
              <Input
                type="number"
                min={1}
                max={25}
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="mt-1.5 h-9 text-xs"
              />
            </div>

            <div>
              <Label className="text-xs">Topic / Chapter (Optional)</Label>
              <Input
                placeholder="e.g. Unit 3: Neural Networks"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1.5 h-9 text-xs"
              />
            </div>
          </div>

          {/* Checkbox Toggles */}
          <div className="space-y-2 pt-2 border-t border-border/60">
            <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={includeAnswers}
                onChange={(e) => setIncludeAnswers(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>Include Correct Answers</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={includeExplanations}
                onChange={(e) => setIncludeExplanations(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>Include Explanations</span>
            </label>
          </div>

          {error && (
            <div className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending || (!useTextInput && !selectedFile) || (useTextInput && !courseTextInput.trim())}
            className="w-full mt-3 h-10 font-semibold text-xs"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Questions with Gemma 3...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" /> Generate Questions
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
