import { Priority } from "@prisma/client";
import { prisma } from "./prismaClient";
import { ensurePaper } from "./demo/papers";
import { seedExamQuality } from "./demo/examQuality";
import { seedCoMapping } from "./demo/coMapping";
import { saveOutcomes } from "./demo/outcomes";
import { recordHistory } from "./demo/history";
import { seedOperatingSystems } from "./demo/operatingSystems";

export async function seedDatasets() {
  console.log("Starting dataset seeding for BeSTRaP and OS Datasets (including CO Mappings and Recommendations)...");

  const users = await prisma.user.findMany();
  if (users.length === 0) {
    console.error("No faculty users found in database. Please register a user first.");
    return;
  }

  for (const user of users) {
    console.log(`\n======================================================`);
    console.log(`Seeding datasets for faculty: ${user.name} (ID: ${user.id})...`);
    console.log(`======================================================`);

    // ------------------------------------------------------------------------
    // 1. BeSTRaP Dataset Course (DBMS / Database Transactions)
    // ------------------------------------------------------------------------
    const dbmsCourse = await prisma.course.upsert({
      where: {
        facultyId_courseCode: {
          facultyId: user.id,
          courseCode: "CSE301",
        },
      },
      update: {
        courseName: "Database Systems & Transactions (BeSTRaP Dataset)",
        description:
          "Course based on Beni-Suef University BeSTRaP Dataset (doi:10.3390/data11030057) covering Database Transaction Processing, Concurrency Control, Serializability, SQL, Normalization, and Crash Recovery.",
      },
      create: {
        facultyId: user.id,
        courseCode: "CSE301",
        courseName: "Database Systems & Transactions (BeSTRaP Dataset)",
        description:
          "Course based on Beni-Suef University BeSTRaP Dataset (doi:10.3390/data11030057) covering Database Transaction Processing, Concurrency Control, Serializability, SQL, Normalization, and Crash Recovery.",
      },
    });

    // DBMS Course Outcomes
    const dbmsCODefs = [
      { code: "CO1", description: "Understand transaction processing fundamentals, ACID properties, and execution schedules." },
      { code: "CO2", description: "Analyze serializability and concurrency control protocols including 2PL and Timestamp Ordering." },
      { code: "CO3", description: "Evaluate crash recovery mechanisms (ARIES, WAL) and index structures for database performance." },
      { code: "CO4", description: "Apply normalization theory to decompose relational schemas up to 3NF and BCNF." },
    ];

    const dbmsCOMap = await saveOutcomes(dbmsCourse.id, dbmsCODefs);

    // DBMS Midterm Paper
    const dbmsMidterm = await ensurePaper(dbmsCourse.id, {
      year: 2024,
      semester: "Spring 2024",
      originalName: "BeSTRaP_DBMS_Midterm_Exam_2024.pdf",
      filePath: "uploads/bestrap_dbms_midterm_2024.pdf",
      mimeType: "application/pdf",
      fileSize: 204800,
      questions: [
        {
          sequenceNumber: 1,
          questionText:
            "Explain the ACID properties of a Database Transaction Management System. Provide concrete transaction scenarios illustrating how Atomicity and Isolation are maintained during system failures and concurrent execution.",
          marks: 10,
          topic: "Transaction Processing & ACID",
          bloomLevel: "Comprehension",
        },
        {
          sequenceNumber: 2,
          questionText:
            "Given the concurrent execution schedule S: r1(X), w1(X), r2(X), r2(Y), w2(Y), w1(Y). Draw the precedence graph for schedule S, determine whether S is conflict serializable, and find an equivalent serial schedule if one exists.",
          marks: 15,
          topic: "Serializability & Concurrency",
          bloomLevel: "Analysis",
        },
        {
          sequenceNumber: 3,
          questionText:
            "Differentiate between Strict Two-Phase Locking (Strict 2PL) and Rigorous Two-Phase Locking (Rigorous 2PL). Explain how each protocol guarantees freedom from cascading aborts/rollbacks.",
          marks: 10,
          topic: "Concurrency Control & 2PL",
          bloomLevel: "Analysis",
        },
        {
          sequenceNumber: 4,
          questionText:
            "Describe the Wait-For Graph (WFG) method for deadlock detection in database transactions. Discuss deadlock prevention strategies including Wait-Die and Wound-Wait schemes.",
          marks: 10,
          topic: "Deadlock Management",
          bloomLevel: "Application",
        },
        {
          sequenceNumber: 5,
          questionText:
            "Explain B+ Tree indexing structure. Compare clustered indexing versus non-clustered indexing in relational database optimization and query execution.",
          marks: 15,
          topic: "Indexing & Storage",
          bloomLevel: "Evaluation",
        },
      ],
    });

    await recordHistory(dbmsCourse.id, dbmsMidterm);

    // DBMS Final Paper
    const dbmsFinal = await ensurePaper(dbmsCourse.id, {
      year: 2024,
      semester: "Spring 2024",
      originalName: "BeSTRaP_DBMS_Final_Exam_2024.pdf",
      filePath: "uploads/bestrap_dbms_final_2024.pdf",
      mimeType: "application/pdf",
      fileSize: 312000,
      questions: [
        {
          sequenceNumber: 1,
          questionText:
            "Analyze 3rd Normal Form (3NF) vs Boyce-Codd Normal Form (BCNF) schema decomposition. Prove why functional dependency preservation is always guaranteed in 3NF but not always achievable in BCNF.",
          marks: 15,
          topic: "Schema Normalization",
          bloomLevel: "Synthesis",
        },
        {
          sequenceNumber: 2,
          questionText:
            "Explain the ARIES crash recovery algorithm in DBMS. Detail the three main passes: Analysis, Redo, and Undo, and describe how Write-Ahead Logging (WAL) ensures durability.",
          marks: 15,
          topic: "Crash Recovery & Logging",
          bloomLevel: "Comprehension",
        },
        {
          sequenceNumber: 3,
          questionText:
            "Compare SQL Transaction Isolation levels (Read Uncommitted, Read Committed, Repeatable Read, Serializable). Explain Dirty Reads, Non-Repeatable Reads, and Phantom Reads with examples.",
          marks: 20,
          topic: "SQL Isolation Levels",
          bloomLevel: "Application",
        },
      ],
    });

    await recordHistory(dbmsCourse.id, dbmsFinal);

    // Rubric & Sample Student Answers for DBMS
    let dbmsRubric = await prisma.rubric.findFirst({
      where: { courseId: dbmsCourse.id, createdById: user.id },
    });
    if (!dbmsRubric) {
      dbmsRubric = await prisma.rubric.create({
        data: {
          courseId: dbmsCourse.id,
          createdById: user.id,
          name: "DBMS Transaction & Concurrency Grading Rubric",
          description: "Evaluation rubric for ACID properties, serializability graphs, and locking mechanisms.",
          maxScore: 10,
          criteria: [
            { name: "Concept Accuracy", weight: 0.4, description: "Correct definition of ACID properties and 2PL locking protocols." },
            { name: "Technical Rigor", weight: 0.4, description: "Accurate precedence graph construction and conflict analysis." },
            { name: "Clarity & Examples", weight: 0.2, description: "Clear concrete examples illustrating isolation levels and abort handling." },
          ],
        },
      });
    }

    const q1 = dbmsMidterm.questions.find((q) => q.sequenceNumber === 1);
    if (q1) {
      const existingAnswers = await prisma.studentAnswer.findMany({ where: { questionId: q1.id } });
      if (existingAnswers.length === 0) {
        await prisma.studentAnswer.createMany({
          data: [
            {
              questionId: q1.id,
              rubricId: dbmsRubric.id,
              studentIdentifier: "STUDENT_DBMS_001",
              answerText:
                "ACID stands for Atomicity, Consistency, Isolation, and Durability. Atomicity ensures all operations in a transaction succeed or all fail (all-or-nothing). Isolation ensures concurrent transactions do not interfere with each other, using locking mechanisms like 2PL.",
              score: 9.5,
              feedback: { summary: "Excellent explanation of Atomicity and Isolation with accurate transaction context." },
            },
            {
              questionId: q1.id,
              rubricId: dbmsRubric.id,
              studentIdentifier: "STUDENT_DBMS_002",
              answerText:
                "Atomicity means the transaction is atomic and cannot be divided. Isolation means transactions run isolated. For example if T1 writes X and T2 reads X, isolation prevents dirty read.",
              score: 7.0,
              feedback: { summary: "Good response but missing details on failure recovery mechanisms for atomicity." },
            },
          ],
        });
      }
    }

    // ------------------------------------------------------------------------
    // Seed Question CO Mappings & Recommendations: DBMS Midterm
    // ------------------------------------------------------------------------
    console.log(`Seeding Question CO Mappings & Recommendations for DBMS Midterm...`);
    const dbmsMidtermMappings = [
      {
        sequenceNumber: 1,
        outcomeCode: "CO1",
        strength: "STRONG",
        decision: "MAPPED",
        reason: "Directly assesses transaction processing fundamentals and ACID recovery and isolation mechanics under failures.",
        confidence: 95.0,
      },
      {
        sequenceNumber: 2,
        outcomeCode: "CO2",
        strength: "STRONG",
        decision: "MAPPED",
        reason: "Requires precedence graph construction and conflict serializability equivalence proofs.",
        confidence: 96.0,
      },
      {
        sequenceNumber: 3,
        outcomeCode: "CO2",
        strength: "STRONG",
        decision: "MAPPED",
        reason: "Directly evaluates 2PL locking protocols and concurrency control guarantees against cascading rollbacks.",
        confidence: 94.0,
      },
      {
        sequenceNumber: 4,
        outcomeCode: "CO2",
        strength: "MODERATE",
        decision: "MAPPED",
        reason: "Evaluates transaction deadlock handling and timestamp-based deadlock prevention protocols.",
        confidence: 91.0,
      },
      {
        sequenceNumber: 5,
        outcomeCode: "CO3",
        strength: "STRONG",
        decision: "MAPPED",
        reason: "Directly examines index structures (B+ tree, clustered vs non-clustered) for storage and query performance.",
        confidence: 95.0,
      },
    ];

    const dbmsMidtermRecommendations = [
      {
        message: "Increase assessment coverage for CO4 (Relational Normalization) in midterm assignments to identify schema design weaknesses before the final exam.",
        priority: Priority.HIGH,
      },
      {
        message: "Include a practical SQL execution problem involving concurrency anomalies alongside theoretical serializability proofs.",
        priority: Priority.MEDIUM,
      },
      {
        message: "Incorporate multi-version concurrency control (MVCC) questions to bridge classical 2PL locking with modern industrial database engines.",
        priority: Priority.MEDIUM,
      },
      {
        message: "Provide benchmark performance datasets for B+ tree vs Hash index comparisons to strengthen storage evaluation.",
        priority: Priority.LOW,
      },
    ];

    await seedCoMapping({
      facultyId: user.id,
      courseId: dbmsCourse.id,
      paperId: dbmsMidterm.id,
      outcomes: dbmsCODefs,
      outcomeIds: dbmsCOMap,
      mappings: dbmsMidtermMappings,
      recommendations: dbmsMidtermRecommendations,
      result: {
        qualityScore: 86,
        coverage: { CO1: 100, CO2: 100, CO3: 100, CO4: 0 },
        coveragePercentage: 75,
        missingOutcomes: ["CO4"],
        issues: [
          {
            severity: "HIGH",
            message: "CO4 (Relational Normalization) has 0% coverage in the Midterm examination.",
          },
        ],
        explanation: {
          decision: "Exam adequately covers transactions (CO1), concurrency control (CO2), and storage indexing (CO3), but omits normalization theory (CO4).",
          reason: "All 5 questions mapped with high AI confidence (>0.90). CO4 requires formative evaluation prior to final exams.",
          confidence: 94.0,
        },
      },
    });

    // ------------------------------------------------------------------------
    // Seed Exam Quality Report: DBMS Midterm
    // ------------------------------------------------------------------------
    const dbmsExamQualityRecommendations = [
      { message: "Include at least one design question on schema normalization to ensure holistic topic coverage.", priority: Priority.HIGH },
      { message: "Cognitive distribution is healthy with 50% analytical rigor (Analysis/Evaluation).", priority: Priority.LOW },
      { message: "Consider adding scenario-based locking questions for transaction isolation testing.", priority: Priority.MEDIUM },
    ];

    const dbmsExamQualityResultJson = {
      overallScore: 88,
      qualityScore: 88,
      topicCoverage: [
        { topic: "Transaction Processing & ACID", coveredInExam: true, questionCount: 1, marksAllocated: 10, reason: "ACID properties and isolation" },
        { topic: "Serializability & Concurrency", coveredInExam: true, questionCount: 1, marksAllocated: 15, reason: "Precedence graph conflict analysis" },
        { topic: "Concurrency Control & 2PL", coveredInExam: true, questionCount: 1, marksAllocated: 10, reason: "Strict vs Rigorous 2PL" },
        { topic: "Deadlock Management", coveredInExam: true, questionCount: 1, marksAllocated: 10, reason: "Wait-For Graph & Wait-Die schemes" },
        { topic: "Indexing & Storage", coveredInExam: true, questionCount: 1, marksAllocated: 15, reason: "B+ Tree index structures" },
      ],
      difficulty: [
        { level: "EASY", questionCount: 1, marksAllocated: 10, percentage: 17, reason: "Conceptual recall on ACID" },
        { level: "MODERATE", questionCount: 2, marksAllocated: 20, percentage: 33, reason: "Algorithm application on deadlocks & 2PL" },
        { level: "HARD", questionCount: 2, marksAllocated: 30, percentage: 50, reason: "Complex schedule serializability & index evaluation" },
      ],
      bloomDistribution: [
        { level: "COMPREHENSION", questionCount: 1, marksAllocated: 10, percentage: 17, reason: "ACID explanation" },
        { level: "ANALYSIS", questionCount: 2, marksAllocated: 25, percentage: 42, reason: "Precedence graph & 2PL comparison" },
        { level: "APPLICATION", questionCount: 1, marksAllocated: 10, percentage: 17, reason: "Deadlock prevention schemes" },
        { level: "EVALUATION", questionCount: 1, marksAllocated: 15, percentage: 24, reason: "Index performance evaluation" },
      ],
      marksDistribution: [
        { topic: "Serializability & Concurrency", marks: 15, percentage: 25 },
        { topic: "Indexing & Storage", marks: 15, percentage: 25 },
        { topic: "Transaction Processing & ACID", marks: 10, percentage: 16.7 },
        { topic: "Concurrency Control & 2PL", marks: 10, percentage: 16.7 },
        { topic: "Deadlock Management", marks: 10, percentage: 16.7 },
      ],
      scoreFactors: [
        { factor: "Topic Coverage", score: 85, weight: 30, reason: "5 major syllabus topics assessed effectively" },
        { factor: "Cognitive Balance", score: 90, weight: 35, reason: "Balanced Bloom taxonomy without excessive recall" },
        { factor: "Course Outcome Alignment", score: 88, weight: 35, reason: "Strong alignment across CO1, CO2, and CO3" },
      ],
      positivePoints: [
        "Rigorous technical questions on conflict serializability.",
        "Excellent mark allocation reflecting depth of topics.",
        "Clear rubric criteria established for grading.",
      ],
      issues: [
        { severity: "MEDIUM", message: "Relational normalization not assessed in midterm.", reason: "Saved for final paper." },
      ],
      learningOutcomeAlignment: [
        { outcome: "CO1", addressed: true },
        { outcome: "CO2", addressed: true },
        { outcome: "CO3", addressed: true },
        { outcome: "CO4", addressed: false },
      ],
      recommendations: dbmsExamQualityRecommendations.map((r) => ({ message: r.message, priority: r.priority })),
      explanation: {
        decision: "High quality midterm examination with strong analytical rigor in transaction processing.",
        reason: "Balanced distribution across Bloom levels (Comprehension to Evaluation) with clear mark allocations.",
        confidence: 93.0,
      },
    };

    await seedExamQuality({
      facultyId: user.id,
      courseId: dbmsCourse.id,
      paperId: dbmsMidterm.id,
      recommendations: dbmsExamQualityRecommendations,
      result: dbmsExamQualityResultJson,
    });

    // ------------------------------------------------------------------------
    // Seed Question CO Mappings & Recommendations: DBMS Final
    // ------------------------------------------------------------------------
    console.log(`Seeding Question CO Mappings & Recommendations for DBMS Final...`);
    const dbmsFinalMappings = [
      {
        sequenceNumber: 1,
        outcomeCode: "CO4",
        strength: "STRONG",
        decision: "MAPPED",
        reason: "Directly evaluates relational normalization theory, 3NF synthesis, and BCNF dependency preservation limits.",
        confidence: 97.0,
      },
      {
        sequenceNumber: 2,
        outcomeCode: "CO3",
        strength: "STRONG",
        decision: "MAPPED",
        reason: "In-depth evaluation of database crash recovery mechanisms including ARIES passes and WAL durability.",
        confidence: 96.0,
      },
      {
        sequenceNumber: 3,
        outcomeCode: "CO1",
        strength: "STRONG",
        decision: "MAPPED",
        reason: "Evaluates transaction isolation levels and concurrency phenomena according to ACID standards.",
        confidence: 93.0,
      },
    ];

    const dbmsFinalRecommendations = [
      {
        message: "Incorporate distributed transaction recovery (2PC) to extend ARIES recovery concepts to distributed architectures.",
        priority: Priority.MEDIUM,
      },
      {
        message: "Add decomposition synthesis problems requiring lossless join and dependency preservation verification.",
        priority: Priority.MEDIUM,
      },
      {
        message: "Ensure CO2 (Concurrency Control & 2PL) maintains coverage in the final examination.",
        priority: Priority.HIGH,
      },
    ];

    await seedCoMapping({
      facultyId: user.id,
      courseId: dbmsCourse.id,
      paperId: dbmsFinal.id,
      outcomes: dbmsCODefs,
      outcomeIds: dbmsCOMap,
      mappings: dbmsFinalMappings,
      recommendations: dbmsFinalRecommendations,
      result: {
        qualityScore: 90,
        coverage: { CO1: 100, CO2: 0, CO3: 100, CO4: 100 },
        coveragePercentage: 75,
        missingOutcomes: ["CO2"],
        issues: [
          {
            severity: "MEDIUM",
            message: "CO2 (Concurrency Control) was thoroughly tested in Midterm but is omitted from Final.",
          },
        ],
        explanation: {
          decision: "Final exam heavily targets high-level synthesis: schema normalization (CO4), crash recovery (CO3), and isolation (CO1).",
          reason: "All 3 comprehensive questions mapped to their respective outcomes with >93% AI confidence.",
          confidence: 95.0,
        },
      },
    });

    await seedOperatingSystems(user.id);
  }

  console.log("\nSuccessfully seeded BeSTRaP and OS Datasets with Question CO Mappings and Recommendations into database!");
}

if (require.main === module) {
  seedDatasets()
    .catch((e) => {
      console.error("Error seeding datasets:", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
