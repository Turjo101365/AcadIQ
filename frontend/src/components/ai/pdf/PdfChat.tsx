import type { ChatMessage } from "./options";
import type { Dispatch, RefObject, SetStateAction } from "react";
import type { PdfQAResult } from "../../../services/aiService";
import type { UseMutationResult } from "@tanstack/react-query";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { HelpCircle, Layers, Loader2, MessageSquare, Send, Trash2 } from "lucide-react";
import { Input } from "../../ui/input";

interface PdfChatProps {
  askMutation: UseMutationResult<PdfQAResult, Error, string, unknown>;
  chatEndRef: RefObject<HTMLDivElement>;
  chatMessages: ChatMessage[];
  handleClearChat: () => void;
  handleSendQuestion: (q?: string) => void;
  questionInput: string;
  setQuestionInput: Dispatch<SetStateAction<string>>;
}

/** The column to ask questions about a document. */
export function PdfChat({
  askMutation,
  chatEndRef,
  chatMessages,
  handleClearChat,
  handleSendQuestion,
  questionInput,
  setQuestionInput,
}: PdfChatProps) {
  return (
    <Card className="flex flex-col h-[650px]">
      <CardHeader className="pb-3 border-b border-border/60">
        <CardTitle className="text-base flex items-center justify-between">
          <span className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" /> Ask Document (RAG)
          </span>
          <div className="flex items-center gap-2">
            {chatMessages.length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-[11px] text-muted-foreground hover:text-destructive"
                onClick={handleClearChat}
                title="Clear chat history for this document"
              >
                <Trash2 className="h-3 w-3 mr-1" /> Clear
              </Button>
            )}
            <Badge variant="outline" className="text-[10px]">
              Gemma 3 + nomic-embed
            </Badge>
          </div>
        </CardTitle>
        <CardDescription className="text-xs">
          Answers are grounded strictly in the document context. Sources & page numbers will be cited.
        </CardDescription>
      </CardHeader>

      {/* Chat Messages Log */}
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {chatMessages.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground space-y-3">
            <HelpCircle className="mx-auto h-8 w-8 opacity-40" />
            <p>Ask any question about this document. The system will retrieve relevant chunks and generate a grounded answer.</p>
            <div className="pt-2 flex flex-wrap justify-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-[11px]"
                onClick={() => handleSendQuestion("What is the core objective of this document?")}
              >
                "What is the core objective?"
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-[11px]"
                onClick={() => handleSendQuestion("Explain the primary methodologies used.")}
              >
                "Explain the methodologies"
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-[11px]"
                onClick={() => handleSendQuestion("What are the key conclusions?")}
              >
                "What are the conclusions?"
              </Button>
            </div>
          </div>
        ) : (
          chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/40 border border-border/70 text-foreground"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>

                {/* Source Citations */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-border/50">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
                      <Layers className="h-3 w-3" /> Cited Document Sources
                    </p>
                    <div className="space-y-1">
                      {msg.sources.map((src, i) => (
                        <div
                          key={i}
                          className="rounded bg-background/80 p-1.5 text-[11px] border border-border/40 flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-primary truncate">
                            {src.pageNumber ? `Page ${src.pageNumber}` : `Chunk #${src.chunkIndex}`}
                            {src.section ? ` (${src.section})` : ""}
                          </span>
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {Math.round(src.similarity * 100)}% match
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <span className="mt-1 text-[10px] text-muted-foreground px-1">{msg.timestamp}</span>
            </div>
          ))
        )}

        {askMutation.isPending && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/20 p-3 rounded-lg border border-border/40 w-fit">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            <span>Searching document chunks & generating grounded answer...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </CardContent>

      {/* Question Input */}
      <div className="p-3 border-t border-border/60 bg-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQuestion();
          }}
          className="flex items-center gap-2"
        >
          <Input
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="Ask a question about this document..."
            disabled={askMutation.isPending}
            className="text-xs h-10"
          />
          <Button
            type="submit"
            disabled={!questionInput.trim() || askMutation.isPending}
            className="h-10 px-4"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </Card>
  );
}
