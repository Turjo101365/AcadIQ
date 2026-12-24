import { BookOpen, Layers, Brain, Award, ShieldCheck, BarChart3 } from "lucide-react";

export const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#outcomes", label: "Outcomes" },
];

export const features = [
  {
    icon: Brain,
    title: "Bloom's Taxonomy Audit",
    body: "Every question is classified across Remember through Create, so you can see at a glance whether a paper leans on recall or genuinely tests higher-order thinking.",
  },
  {
    icon: BookOpen,
    title: "Syllabus Alignment",
    body: "Papers are cross-examined against the course outline to surface uncovered modules and over-weighted topics before the exam goes out.",
  },
  {
    icon: Layers,
    title: "Academic Memory",
    body: "Semantic similarity checks against every past paper you have uploaded, so repeated questions are caught while there is still time to change them.",
  },
  {
    icon: Award,
    title: "CO-PO Outcome Mapping",
    body: "Accreditation-ready outcome attainment reports generated from the same analysis, with no separate spreadsheet exercise at audit time.",
  },
  {
    icon: BarChart3,
    title: "Difficulty & Marks Balance",
    body: "Marks distribution, difficulty spread and section weighting charted together, with concrete suggestions where the balance drifts.",
  },
  {
    icon: ShieldCheck,
    title: "Explainable by Default",
    body: "Every score shows the evidence behind it and cites the source text. The AI recommends; the faculty member decides.",
  },
];

export const steps = [
  { n: "01", title: "Upload", body: "Drop in the question paper and the course syllabus as PDFs." },
  { n: "02", title: "Extract", body: "Questions, marks, sections and topic tags are parsed automatically." },
  { n: "03", title: "Audit", body: "Cognitive depth, curriculum coverage and uniqueness are scored together." },
  { n: "04", title: "Export", body: "Share faculty analytics and OBE compliance reports with your department." },
];

export const outcomes = [
  "Catch repeated questions before the paper is printed",
  "Show outcome attainment without a manual spreadsheet",
  "Give every reviewer the same objective quality baseline",
  "Keep a searchable record of every paper across semesters",
];

export const stats = [
  { value: "6", label: "Quality axes scored per paper" },
  { value: "< 2 min", label: "From upload to full report" },
  { value: "100%", label: "Findings traced to source text" },
];

export const coRows = [
  { co: "CO1", label: "Explain core concepts", pct: 94 },
  { co: "CO2", label: "Apply design techniques", pct: 78 },
  { co: "CO3", label: "Analyse trade-offs", pct: 61 },
  { co: "CO4", label: "Design a full solution", pct: 42 },
];
