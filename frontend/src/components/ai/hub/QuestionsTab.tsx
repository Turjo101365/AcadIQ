import type { Dispatch, SetStateAction } from "react";
import type { SavedGeneratedQuestion } from "../../../services/aiService";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Check, Copy, ListOrdered, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { TabsContent } from "../../ui/tabs";

interface QuestionsTabProps {
  copiedQuestionId: number | null;
  filteredQuestions: SavedGeneratedQuestion[];
  handleCopyQuestion: (q: SavedGeneratedQuestion) => void;
  handleDeleteQuestion: (id: number) => void;
  questionSearch: string;
  questionsLoading: boolean;
  revealedAnswers: Record<number, boolean>;
  setRevealedAnswers: Dispatch<SetStateAction<Record<number, boolean>>>;
}

/** The tab with the questions generated before. */
export function QuestionsTab({
  copiedQuestionId,
  filteredQuestions,
  handleCopyQuestion,
  handleDeleteQuestion,
  questionSearch,
  questionsLoading,
  revealedAnswers,
  setRevealedAnswers,
}: QuestionsTabProps) {
  return (
    <TabsContent value="questions" className="pt-4">
      {questionsLoading ? (
        <div className="py-12 text-center text-xs text-muted-foreground">Loading saved questions...</div>
      ) : filteredQuestions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center">
          <ListOrdered className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-2 text-sm font-semibold text-foreground">No questions found</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
            {questionSearch
              ? "No questions match your current search query."
              : "Generate examination questions from any course outline or syllabus to build your saved question bank."}
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link to="/ai/questions">Generate Questions Now</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredQuestions.map((q, idx) => {
            const isAnswerRevealed = Boolean(revealedAnswers[q.id]);
            return (
              <div
                key={q.id}
                className="rounded-xl border border-border/80 bg-card p-4 transition-all hover:border-primary/40 hover:shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs text-primary">#{idx + 1}</span>
                    <Badge variant="brand" className="text-[10px] px-2 py-0">
                      {q.type}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-2 py-0 ${
                        q.difficulty === "Easy"
                          ? "border-emerald-300 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400"
                          : q.difficulty === "Hard"
                          ? "border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-400"
                          : "border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-400"
                      }`}
                    >
                      {q.difficulty}
                    </Badge>
                    {q.topic && (
                      <span className="text-[11px] text-muted-foreground font-medium">
                        Topic: {q.topic}
                      </span>
                    )}
                    {q.document?.title && (
                      <span className="text-[11px] text-muted-foreground/80 italic">
                        Source: {q.document.title}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs"
                      onClick={() => handleCopyQuestion(q)}
                      title="Copy question text"
                    >
                      {copiedQuestionId === q.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteQuestion(q.id)}
                      title="Delete question"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Question Text */}
                <p className="mt-3 text-sm font-semibold text-foreground leading-relaxed whitespace-pre-wrap">
                  {q.question}
                </p>

                {/* MCQ Options if available */}
                {q.options && Array.isArray(q.options) && q.options.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs text-foreground flex items-center gap-2"
                      >
                        <span className="font-bold text-muted-foreground text-[11px]">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Expandable Answer & Explanation */}
                {(q.correctAnswer || q.explanation) && (
                  <div className="mt-3.5 pt-2 border-t border-border/40">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-[11px] text-primary hover:text-primary/80 font-medium p-0"
                      onClick={() =>
                        setRevealedAnswers((prev) => ({
                          ...prev,
                          [q.id]: !prev[q.id],
                        }))
                      }
                    >
                      {isAnswerRevealed ? "Hide Answer & Explanation" : "Reveal Answer & Explanation"}
                    </Button>

                    {isAnswerRevealed && (
                      <div className="mt-2.5 rounded-lg bg-muted/40 p-3 text-xs space-y-1.5 border border-border/50">
                        {q.correctAnswer && (
                          <div>
                            <span className="font-semibold text-foreground">Answer: </span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                              {q.correctAnswer}
                            </span>
                          </div>
                        )}
                        {q.explanation && (
                          <div>
                            <span className="font-semibold text-foreground">Explanation: </span>
                            <span className="text-muted-foreground leading-relaxed">
                              {q.explanation}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-2 text-[10px] text-muted-foreground/60 flex items-center justify-end">
                  Saved on {new Date(q.createdAt).toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </TabsContent>
  );
}
