import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import PageHeader from "../../components/layout/PageHeader";
import { aiService, GeneratedQuestionItem, SavedGeneratedQuestion } from "../../services/aiService";
import { apiErrorMessage } from "../../services/api";
import { GeneratorControls } from "../../components/ai/generator/GeneratorControls";
import { GeneratedQuestions } from "../../components/ai/generator/GeneratedQuestions";

export default function QuestionGenerator() {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [courseTextInput, setCourseTextInput] = useState("");
  const [useTextInput, setUseTextInput] = useState(false);

  const [questionCount, setQuestionCount] = useState<number>(5);
  const [questionType, setQuestionType] = useState<string>("MCQ");
  const [difficulty, setDifficulty] = useState<string>("Medium");
  const [topic, setTopic] = useState("");
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [includeExplanations, setIncludeExplanations] = useState(true);

  const [viewMode, setViewMode] = useState<"current" | "saved">("current");
  const [questions, setQuestions] = useState<GeneratedQuestionItem[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  // Fetch saved questions from database
  const { data: savedQuestions, refetch: refetchSaved } = useQuery({
    queryKey: ["ai-saved-questions"],
    queryFn: () => aiService.listQuestionHistory({ limit: 100 }),
  });

  const deleteSavedMutation = useMutation({
    mutationFn: (id: number) => aiService.deleteQuestion(id),
    onSuccess: () => {
      refetchSaved();
      queryClient.invalidateQueries({ queryKey: ["ai-history-overview"] });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx") && !lower.endsWith(".txt")) {
      setError("Please select a PDF, DOCX, or TXT file.");
      return;
    }

    setSelectedFile(file);
    setError(null);
  };

  const generateMutation = useMutation({
    mutationFn: () => {
      if (!useTextInput && !selectedFile) {
        throw new Error("Please upload a course outline file or switch to text paste.");
      }
      if (useTextInput && !courseTextInput.trim()) {
        throw new Error("Please enter course outline text.");
      }

      return aiService.generateQuestions({
        file: useTextInput ? undefined : (selectedFile || undefined),
        courseText: useTextInput ? courseTextInput : undefined,
        questionCount,
        questionType,
        difficulty,
        topic: topic.trim() || undefined,
        includeAnswers,
        includeExplanations,
      });
    },
    onSuccess: (data) => {
      setQuestions(data.questions || []);
      setViewMode("current");
      refetchSaved();
      queryClient.invalidateQueries({ queryKey: ["ai-saved-questions"] });
      queryClient.invalidateQueries({ queryKey: ["ai-history-overview"] });
      setError(null);
      // Reveal all answers initially if requested
      const initialReveal: Record<number, boolean> = {};
      (data.questions || []).forEach((_, idx) => {
        initialReveal[idx] = true;
      });
      setRevealedAnswers(initialReveal);
    },
    onError: (err) => {
      setError(apiErrorMessage(err, "Failed to generate questions"));
    },
  });

  const toggleRevealAnswer = (idx: number | string) => {
    setRevealedAnswers((prev: any) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleCopyQuestion = (q: GeneratedQuestionItem | SavedGeneratedQuestion, idx: number) => {
    let text = `Q: ${q.question}\nType: ${q.type} | Difficulty: ${q.difficulty}\n`;
    if (q.options && Array.isArray(q.options) && q.options.length > 0) {
      text += q.options.map((opt, i) => `  ${String.fromCharCode(65 + i)}. ${opt}`).join("\n") + "\n";
    }
    if (q.correctAnswer) {
      text += `Correct Answer: ${q.correctAnswer}\n`;
    }
    if (q.explanation) {
      text += `Explanation: ${q.explanation}\n`;
    }

    navigator.clipboard.writeText(text);
    setCopiedId(idx);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportJson = () => {
    const listToExport = viewMode === "saved" ? (savedQuestions || []) : questions;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ questions: listToExport }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `questions_${viewMode}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Pedagogical Assessment Engine"
        title="Course Outline Question Generator"
        description="Upload a syllabus or course outline in PDF, DOCX, or TXT. Gemma 3 automatically synthesizes curriculum-grounded assessment questions with verified answers and explanations."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls Column (5 cols) */}
        <GeneratorControls
          courseTextInput={courseTextInput}
          difficulty={difficulty}
          error={error}
          generateMutation={generateMutation}
          handleFileChange={handleFileChange}
          includeAnswers={includeAnswers}
          includeExplanations={includeExplanations}
          questionCount={questionCount}
          questionType={questionType}
          selectedFile={selectedFile}
          setCourseTextInput={setCourseTextInput}
          setDifficulty={setDifficulty}
          setIncludeAnswers={setIncludeAnswers}
          setIncludeExplanations={setIncludeExplanations}
          setQuestionCount={setQuestionCount}
          setQuestionType={setQuestionType}
          setTopic={setTopic}
          setUseTextInput={setUseTextInput}
          topic={topic}
          useTextInput={useTextInput}
        />

        {/* Generated Questions List (7 cols) */}
        <GeneratedQuestions
          copiedId={copiedId}
          deleteSavedMutation={deleteSavedMutation}
          generateMutation={generateMutation}
          handleCopyQuestion={handleCopyQuestion}
          handleExportJson={handleExportJson}
          questions={questions}
          revealedAnswers={revealedAnswers}
          savedQuestions={savedQuestions}
          setViewMode={setViewMode}
          toggleRevealAnswer={toggleRevealAnswer}
          viewMode={viewMode}
        />
      </div>
    </div>
  );
}
