import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ListOrdered,
  Database,
  Download,
  Search,
  BookOpen,
  BookmarkCheck,
} from "lucide-react";
import PageHeader from "../../components/layout/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { aiService, SavedGeneratedQuestion, AiDocument } from "../../services/aiService";
import { SummaryDialog } from "../../components/ai/hub/SummaryDialog";
import { SummariesTab } from "../../components/ai/hub/SummariesTab";
import { DocumentsTab } from "../../components/ai/hub/DocumentsTab";
import { QuestionsTab } from "../../components/ai/hub/QuestionsTab";
import { FeatureCards } from "../../components/ai/hub/FeatureCards";
import { OllamaStatus } from "../../components/ai/hub/OllamaStatus";

export default function AiHub() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("questions");
  const [questionSearch, setQuestionSearch] = useState("");
  const [copiedQuestionId, setCopiedQuestionId] = useState<number | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [selectedSummaryDoc, setSelectedSummaryDoc] = useState<AiDocument | null>(null);

  // Runtime status
  const { data: status, isLoading: statusLoading } = useQuery({
    queryKey: ["ai-status"],
    queryFn: aiService.getStatus,
    refetchInterval: 15000,
  });

  // Uploaded Documents
  const { data: documents, refetch: refetchDocs } = useQuery({
    queryKey: ["ai-documents"],
    queryFn: aiService.listDocuments,
  });

  // Saved Questions History
  const { data: savedQuestions, isLoading: questionsLoading, refetch: refetchQuestions } = useQuery({
    queryKey: ["ai-saved-questions"],
    queryFn: () => aiService.listQuestionHistory({ limit: 100 }),
  });

  // History Overview
  const { data: overview } = useQuery({
    queryKey: ["ai-history-overview"],
    queryFn: aiService.getHistoryOverview,
  });

  // Delete Document
  const deleteDocMutation = useMutation({
    mutationFn: (id: number) => aiService.deleteDocument(id),
    onSuccess: () => {
      refetchDocs();
      queryClient.invalidateQueries({ queryKey: ["ai-history-overview"] });
    },
  });

  // Delete Question
  const deleteQuestionMutation = useMutation({
    mutationFn: (id: number) => aiService.deleteQuestion(id),
    onSuccess: () => {
      refetchQuestions();
      queryClient.invalidateQueries({ queryKey: ["ai-history-overview"] });
    },
  });

  const handleDeleteDocument = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this document and its indexed chunks?")) return;
    deleteDocMutation.mutate(id);
  };

  const handleDeleteQuestion = (id: number) => {
    if (!window.confirm("Delete this saved question?")) return;
    deleteQuestionMutation.mutate(id);
  };

  const handleCopyQuestion = (q: SavedGeneratedQuestion) => {
    let text = `Question: ${q.question}\nType: ${q.type} | Difficulty: ${q.difficulty}\n`;
    if (q.options && Array.isArray(q.options)) {
      text += `Options:\n${q.options.map((opt, i) => `  ${String.fromCharCode(65 + i)}) ${opt}`).join("\n")}\n`;
    }
    if (q.correctAnswer) {
      text += `Answer: ${q.correctAnswer}\n`;
    }
    if (q.explanation) {
      text += `Explanation: ${q.explanation}\n`;
    }

    navigator.clipboard.writeText(text);
    setCopiedQuestionId(q.id);
    setTimeout(() => setCopiedQuestionId(null), 2000);
  };

  const handleExportQuestions = (format: "json" | "txt") => {
    if (!savedQuestions || savedQuestions.length === 0) return;

    let content = "";
    let mimeType = "text/plain";
    let filename = `acadiq-generated-questions-${new Date().toISOString().slice(0, 10)}`;

    if (format === "json") {
      content = JSON.stringify(savedQuestions, null, 2);
      mimeType = "application/json";
      filename += ".json";
    } else {
      content = savedQuestions
        .map((q, idx) => {
          let str = `Q${idx + 1}. [${q.type}] [${q.difficulty}] ${q.question}\n`;
          if (q.topic) str += `Topic: ${q.topic}\n`;
          if (q.options && Array.isArray(q.options)) {
            str += q.options.map((opt, i) => `   ${String.fromCharCode(65 + i)}) ${opt}`).join("\n") + "\n";
          }
          if (q.correctAnswer) str += `Correct Answer: ${q.correctAnswer}\n`;
          if (q.explanation) str += `Explanation: ${q.explanation}\n`;
          return str;
        })
        .join("\n----------------------------------------\n\n");
      filename += ".txt";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredQuestions = (savedQuestions || []).filter((q) => {
    if (!questionSearch.trim()) return true;
    const s = questionSearch.toLowerCase();
    return (
      q.question.toLowerCase().includes(s) ||
      (q.topic && q.topic.toLowerCase().includes(s)) ||
      q.type.toLowerCase().includes(s) ||
      q.difficulty.toLowerCase().includes(s)
    );
  });

  const documentsWithSummary = (documents || []).filter((d) => Boolean(d.summary));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Local Intelligence Engine"
        title="AI Assistant Hub"
        description="Interact with local academic AI powered by Ollama. Process PDFs with RAG retrieval, analyze visual diagrams, and generate curriculum-grounded examination questions offline."
      />

      {/* Ollama Runtime Status Banner */}
      <OllamaStatus status={status} statusLoading={statusLoading} />

      {/* Feature Cards Grid */}
      <FeatureCards />

      {/* Saved Work & History Section */}
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <BookmarkCheck className="h-5 w-5 text-primary" /> Saved Work & History
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Review, export, and manage your previously generated questions, document summaries, and indexed knowledge.
              </CardDescription>
            </div>

            {/* Overview Counters */}
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1">
                <strong>{overview?.totalQuestions ?? savedQuestions?.length ?? 0}</strong> Questions Saved
              </span>
              <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1">
                <strong>{documents?.length ?? 0}</strong> Documents Indexed
              </span>
              <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1">
                <strong>{documentsWithSummary.length}</strong> Summaries Ready
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <TabsList className="bg-muted/60">
                <TabsTrigger value="questions" className="text-xs">
                  <ListOrdered className="h-3.5 w-3.5" /> Generated Questions ({savedQuestions?.length ?? 0})
                </TabsTrigger>
                <TabsTrigger value="documents" className="text-xs">
                  <Database className="h-3.5 w-3.5" /> Indexed Documents ({documents?.length ?? 0})
                </TabsTrigger>
                <TabsTrigger value="summaries" className="text-xs">
                  <BookOpen className="h-3.5 w-3.5" /> Document Summaries ({documentsWithSummary.length})
                </TabsTrigger>
              </TabsList>

              {activeTab === "questions" && savedQuestions && savedQuestions.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Search questions or topics..."
                      value={questionSearch}
                      onChange={(e) => setQuestionSearch(e.target.value)}
                      className="h-8 w-48 pl-8 text-xs"
                    />
                  </div>
                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={() => handleExportQuestions("json")}>
                    <Download className="h-3 w-3" /> JSON
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5" onClick={() => handleExportQuestions("txt")}>
                    <Download className="h-3 w-3" /> TXT
                  </Button>
                </div>
              )}
            </div>

            {/* TAB 1: Generated Questions History */}
            <QuestionsTab
              copiedQuestionId={copiedQuestionId}
              filteredQuestions={filteredQuestions}
              handleCopyQuestion={handleCopyQuestion}
              handleDeleteQuestion={handleDeleteQuestion}
              questionSearch={questionSearch}
              questionsLoading={questionsLoading}
              revealedAnswers={revealedAnswers}
              setRevealedAnswers={setRevealedAnswers}
            />

            {/* TAB 2: Indexed Documents */}
            <DocumentsTab
              documents={documents}
              handleDeleteDocument={handleDeleteDocument}
              setSelectedSummaryDoc={setSelectedSummaryDoc}
            />

            {/* TAB 3: Document Summaries */}
            <SummariesTab
              documentsWithSummary={documentsWithSummary}
              setSelectedSummaryDoc={setSelectedSummaryDoc}
            />
          </Tabs>
        </CardContent>
      </Card>

      {/* Summary Viewer Dialog */}
      <SummaryDialog
        selectedSummaryDoc={selectedSummaryDoc}
        setSelectedSummaryDoc={setSelectedSummaryDoc}
      />
    </div>
  );
}
