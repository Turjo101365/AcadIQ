export interface Course {
  id: number;
  facultyId: number;
  courseCode: string;
  courseName: string;
  description?: string | null;
  createdAt: string;
  updatedAt?: string;
  syllabusDocuments?: SyllabusDocument[];
  questionPapers?: QuestionPaper[];
  courseOutcomes?: Array<{ id: number; code: string; description: string }>;
}

export interface SyllabusDocument {
  id: number;
  courseId: number;
  originalName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface TeachingMaterial {
  id: number;
  title: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  kind: "SLIDES" | "NOTES" | "HANDOUT" | "OTHER";
  chunkCount: number;
  uploadedAt: string;
  textChars?: number;
}

export interface UploadDuplicateWarning {
  questionId: number;
  sequenceNumber: number;
  matches: Array<{ questionId: number; paperId: number; sequenceNumber: number; semester: string; year: number; cosine: number }>;
}

export interface QuestionPaper {
  id: number;
  courseId: number;
  year: number;
  semester: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  questions?: Question[];
  /** Present on upload responses: new questions that near-duplicate the existing course bank. */
  duplicateWarnings?: UploadDuplicateWarning[];
}

export interface Question {
  id: number;
  paperId: number;
  sequenceNumber: number;
  questionText: string;
  marks: number;
  topic?: string | null;
  bloomLevel?: string | null;
}
