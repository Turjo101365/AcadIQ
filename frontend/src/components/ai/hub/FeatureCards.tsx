import { ArrowRight, CheckCircle2, Eye, FileText, ListOrdered } from "lucide-react";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Link } from "react-router-dom";

/** The cards that lead to each AI tool. */
export function FeatureCards() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {/* PDF Assistant */}
      <Card className="flex flex-col border-border/70 shadow-sm transition-all hover:border-primary/50 hover:shadow-md">
        <CardHeader className="pb-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 mb-2">
            <FileText className="h-5 w-5" />
          </span>
          <CardTitle className="text-lg">PDF Assistant</CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            Upload scholarly papers and textbooks. Chunk, embed with nomic-embed-text, summarize, and ask grounded questions with page citations.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 space-y-2.5 pt-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Full text extraction & sentence-aware chunking</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>RAG vector retrieval with page citations</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Short, detailed, and concept summaries</span>
          </div>
        </CardContent>
        <div className="p-6 pt-2">
          <Button asChild className="w-full justify-between" variant="outline">
            <Link to="/ai/pdf">
              Open PDF Assistant <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>

      {/* Vision AI */}
      <Card className="flex flex-col border-border/70 shadow-sm transition-all hover:border-primary/50 hover:shadow-md">
        <CardHeader className="pb-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400 mb-2">
            <Eye className="h-5 w-5" />
          </span>
          <CardTitle className="text-lg">Image Assistant</CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            Upload diagrams, charts, screenshots, and equations. Qwen2.5-VL provides pedagogical breakdowns and OCR text reading.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 space-y-2.5 pt-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Diagram, chart & trend explanation</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>OCR handwritten notes & code screenshots</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Math equation & scientific formula analysis</span>
          </div>
        </CardContent>
        <div className="p-6 pt-2">
          <Button asChild className="w-full justify-between" variant="outline">
            <Link to="/ai/image">
              Open Image Assistant <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>

      {/* Question Generator */}
      <Card className="flex flex-col border-border/70 shadow-sm transition-all hover:border-primary/50 hover:shadow-md">
        <CardHeader className="pb-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 mb-2">
            <ListOrdered className="h-5 w-5" />
          </span>
          <CardTitle className="text-lg">Question Generator</CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            Upload course outlines or syllabi in PDF, DOCX, or TXT. Automatically generate MCQs, descriptive, viva, and conceptual questions.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 space-y-2.5 pt-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Grounded strictly in course materials</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>MCQ, Short Answer, Viva, True/False, Descriptive</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            <span>Structured JSON with answers & explanations</span>
          </div>
        </CardContent>
        <div className="p-6 pt-2">
          <Button asChild className="w-full justify-between" variant="outline">
            <Link to="/ai/questions">
              Open Question Generator <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
