import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  UploadCloud,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";
import PageHeader from "../../components/layout/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";
import { aiService } from "../../services/aiService";
import { apiErrorMessage } from "../../services/api";
import { ChatMessage } from "../../components/ai/pdf/options";
import { PdfChat } from "../../components/ai/pdf/PdfChat";
import { PdfSummary } from "../../components/ai/pdf/PdfSummary";
import { SelectedDocument } from "../../components/ai/pdf/SelectedDocument";

export default function PdfAssistant() {
  const [searchParams] = useSearchParams();
  const initialDocId = searchParams.get("docId") ? Number(searchParams.get("docId")) : null;

  const [selectedDocId, setSelectedDocId] = useState<number | null>(initialDocId);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [summaryType, setSummaryType] = useState<string>("detailed");
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [keyPoints, setKeyPoints] = useState<string[]>([]);

  const [questionInput, setQuestionInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch documents list for selector
  const { data: documents, refetch: refetchDocs } = useQuery({
    queryKey: ["ai-documents"],
    queryFn: aiService.listDocuments,
  });

  // Fetch current selected document details
  const { data: currentDoc, isLoading: docLoading } = useQuery({
    queryKey: ["ai-document", selectedDocId],
    queryFn: () => (selectedDocId ? aiService.getDocument(selectedDocId) : null),
    enabled: Boolean(selectedDocId),
  });

  // Populate existing summary if already present on document
  useEffect(() => {
    if (currentDoc) {
      if (currentDoc.summary) {
        setSummaryText(currentDoc.summary);
      } else {
        setSummaryText(null);
      }
      if (currentDoc.keyPoints && Array.isArray(currentDoc.keyPoints)) {
        setKeyPoints(currentDoc.keyPoints);
      } else {
        setKeyPoints([]);
      }
    }
  }, [currentDoc]);

  // Scroll chat into view
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Load chat history from localStorage when document changes
  useEffect(() => {
    if (!selectedDocId) {
      setChatMessages([]);
      return;
    }
    try {
      const saved = localStorage.getItem(`acadiq_pdf_chat_${selectedDocId}`);
      if (saved) {
        setChatMessages(JSON.parse(saved));
      } else {
        setChatMessages([]);
      }
    } catch {
      setChatMessages([]);
    }
  }, [selectedDocId]);

  // Persist chat history to localStorage
  useEffect(() => {
    if (selectedDocId && chatMessages.length > 0) {
      try {
        localStorage.setItem(`acadiq_pdf_chat_${selectedDocId}`, JSON.stringify(chatMessages));
      } catch {
        // storage quota exceeded or unavailable
      }
    }
  }, [selectedDocId, chatMessages]);

  const handleClearChat = () => {
    if (selectedDocId) {
      localStorage.removeItem(`acadiq_pdf_chat_${selectedDocId}`);
    }
    setChatMessages([]);
  };

  // Handle PDF upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Please select a valid PDF document.");
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(10);

    try {
      const result = await aiService.uploadPdf(file, undefined, (pct) => {
        setUploadProgress(Math.max(10, pct));
      });
      setIsUploading(false);
      setUploadProgress(100);
      setSelectedDocId(result.documentId);
      refetchDocs();
    } catch (err) {
      setIsUploading(false);
      setUploadProgress(0);
      setUploadError(apiErrorMessage(err, "Failed to upload and parse PDF"));
    }
  };

  // Summarize Mutation
  const summarizeMutation = useMutation({
    mutationFn: () => {
      if (!selectedDocId) throw new Error("No document selected");
      return aiService.summarizePdf(selectedDocId, summaryType);
    },
    onSuccess: (data) => {
      setSummaryText(data.summary);
      setKeyPoints(data.keyPoints || []);
    },
  });

  // Ask Question Mutation
  const askMutation = useMutation({
    mutationFn: (question: string) => {
      if (!selectedDocId) throw new Error("No document selected");
      return aiService.askPdf(selectedDocId, question);
    },
    onSuccess: (data) => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          role: "assistant",
          content: data.answer,
          grounded: data.grounded,
          sources: data.sources,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    },
    onError: (err) => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          role: "assistant",
          content: `Error: ${apiErrorMessage(err, "Failed to generate answer")}`,
          grounded: false,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    },
  });

  const handleSendQuestion = (q?: string) => {
    const questionToSend = q || questionInput;
    if (!questionToSend.trim() || !selectedDocId || askMutation.isPending) return;

    setChatMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        role: "user",
        content: questionToSend.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);

    setQuestionInput("");
    askMutation.mutate(questionToSend.trim());
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="RAG-Powered Academic Research"
        title="PDF Assistant"
        description="Upload textbooks, research papers, or syllabus documents. Extract clean text, chunk into vector embeddings with nomic-embed-text, generate structured summaries, and ask grounded questions with source citations."
      />

      {/* Document Selector & Upload Bar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upload Card */}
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

        {/* Selected Document Overview */}
        <SelectedDocument
          currentDoc={currentDoc}
          docLoading={docLoading}
          documents={documents}
          selectedDocId={selectedDocId}
          setSelectedDocId={setSelectedDocId}
        />
      </div>

      {/* Two Columns: Summarizer (Left) and Ask PDF Chat (Right) */}
      {currentDoc && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Summary Column */}
          <PdfSummary
            keyPoints={keyPoints}
            setSummaryType={setSummaryType}
            summarizeMutation={summarizeMutation}
            summaryText={summaryText}
            summaryType={summaryType}
          />

          {/* Ask PDF (RAG Chat) Column */}
          <PdfChat
            askMutation={askMutation}
            chatEndRef={chatEndRef}
            chatMessages={chatMessages}
            handleClearChat={handleClearChat}
            handleSendQuestion={handleSendQuestion}
            questionInput={questionInput}
            setQuestionInput={setQuestionInput}
          />
        </div>
      )}
    </div>
  );
}
