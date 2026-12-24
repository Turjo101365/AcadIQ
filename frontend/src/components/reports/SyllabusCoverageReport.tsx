import { BookOpenCheck } from "lucide-react";
import ScoreHero from "./ScoreHero";
import ReportSection from "./ReportSection";
import { DecisionContractCard } from "./DecisionContractCard";
import { SyllabusCoverageResult } from "../../types";

export function SyllabusCoverageReport({ result }: { result: SyllabusCoverageResult }) {
  return (
    <>
      <ScoreHero score={result.coveragePercentage} title="Syllabus Coverage Score" subtitle="AI-generated assessment" />
      <DecisionContractCard explanation={result.explanation} />
      <ReportSection
        icon={BookOpenCheck}
        title="Coverage breakdown"
        explanation="Which syllabus topics appear in the exam, which are missing, and which are overrepresented."
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="mb-2 text-small font-semibold text-success">Covered topics</p>
            <ul className="flex flex-col gap-1.5 text-small text-foreground">
              {result.coveredTopics.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-small font-semibold text-error">Missing topics</p>
            <ul className="flex flex-col gap-1.5 text-small text-foreground">
              {result.missingTopics.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-small font-semibold text-warning">Overused topics</p>
            <ul className="flex flex-col gap-1.5 text-small text-foreground">
              {result.overusedTopics.map((t) => (
                <li key={t.topic}>
                  • {t.topic} ({t.occurrences}×)
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ReportSection>
    </>
  );
}
