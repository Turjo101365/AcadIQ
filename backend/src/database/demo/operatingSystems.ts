import { Priority } from "@prisma/client";
import { prisma } from "../prismaClient";
import { ensurePaper } from "./papers";
import { seedExamQuality } from "./examQuality";
import { seedCoMapping } from "./coMapping";
import { saveOutcomes } from "./outcomes";
import { recordHistory } from "./history";

/** The Operating Systems demo course of one teacher: outcomes, papers, rubric, answers and reports. */
export async function seedOperatingSystems(facultyId: number) {
  const osCourse = await prisma.course.upsert({
    where: {
      facultyId_courseCode: {
        facultyId,
        courseCode: "CSE302",
      },
    },
    update: {
      courseName: "Operating Systems (CityU HK Dataset)",
      description:
        "Course based on City University of Hong Kong OS Open Dataset (arXiv:2405.19694) covering Process Management, CPU Scheduling, Semaphores, Memory Management, Page Replacement, and File Systems.",
    },
    create: {
      facultyId,
      courseCode: "CSE302",
      courseName: "Operating Systems (CityU HK Dataset)",
      description:
        "Course based on City University of Hong Kong OS Open Dataset (arXiv:2405.19694) covering Process Management, CPU Scheduling, Semaphores, Memory Management, Page Replacement, and File Systems.",
    },
  });

  // OS Course Outcomes
  const osCODefs = [
    { code: "CO1", description: "Analyze process scheduling algorithms, turn-around times, and context switching." },
    { code: "CO2", description: "Evaluate virtual memory architectures, paging, and page replacement algorithms." },
    { code: "CO3", description: "Apply POSIX semaphores, mutexes, and locks to prevent race conditions and deadlocks." },
    { code: "CO4", description: "Understand file system allocation schemes (Inodes), disk scheduling, and I/O management." },
  ];

  const osCOMap = await saveOutcomes(osCourse.id, osCODefs);

  // OS Midterm Paper
  const osMidterm = await ensurePaper(osCourse.id, {
    year: 2024,
    semester: "Spring 2024",
    originalName: "CityU_OS_Midterm_Exam_2024.pdf",
    filePath: "uploads/cityu_os_midterm_2024.pdf",
    mimeType: "application/pdf",
    fileSize: 198000,
    questions: [
      {
        sequenceNumber: 1,
        questionText:
          "Consider three processes P1, P2, and P3 arriving at time t=0 with CPU burst times of 8ms, 4ms, and 2ms respectively. Calculate average waiting time and turnaround time for Shortest Job First (SJF) non-preemptive vs Round Robin (time quantum = 3ms).",
        marks: 15,
        topic: "CPU Scheduling",
        bloomLevel: "Application",
      },
      {
        sequenceNumber: 2,
        questionText:
          "Implement a thread-safe solution to the Producer-Consumer Bounded Buffer Problem using POSIX counting semaphores (empty, full) and a mutex lock in C/C++ pseudo-code.",
        marks: 15,
        topic: "Process Synchronization & Semaphores",
        bloomLevel: "Synthesis",
      },
      {
        sequenceNumber: 3,
        questionText:
          "Explain the fundamental architectural differences between User-Level Threads (ULT) and Kernel-Level Threads (KLT). Discuss context switching overhead and blocking behavior in both models.",
        marks: 10,
        topic: "Threads & Concurrency",
        bloomLevel: "Comprehension",
      },
      {
        sequenceNumber: 4,
        questionText:
          "Illustrate the First Readers-Writers Problem using semaphores. Explain how writer starvation can occur and how it can be mitigated using a fair queueing semaphore approach.",
        marks: 10,
        topic: "Synchronization Anomalies",
        bloomLevel: "Analysis",
      },
    ],
  });

  await recordHistory(osCourse.id, osMidterm);

  // OS Final Paper
  const osFinal = await ensurePaper(osCourse.id, {
    year: 2024,
    semester: "Spring 2024",
    originalName: "CityU_OS_Final_Exam_2024.pdf",
    filePath: "uploads/cityu_os_final_2024.pdf",
    mimeType: "application/pdf",
    fileSize: 285000,
    questions: [
      {
        sequenceNumber: 1,
        questionText:
          "Given reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with 3 physical memory frames, calculate total page faults for FIFO, Least Recently Used (LRU), and Optimal Page Replacement.",
        marks: 20,
        topic: "Virtual Memory & Page Replacement",
        bloomLevel: "Evaluation",
      },
      {
        sequenceNumber: 2,
        questionText:
          "Describe logical to physical address translation in a 2-level paging system. Explain the role and hit ratio impact of Translation Lookaside Buffer (TLB) on Effective Access Time (EAT).",
        marks: 15,
        topic: "Memory Paging & TLB",
        bloomLevel: "Analysis",
      },
      {
        sequenceNumber: 3,
        questionText:
          "Compare Indexed File Allocation (Inodes in UNIX/Linux) with Contiguous Allocation. Evaluate disk space utilization, file growth flexibility, and random access performance.",
        marks: 15,
        topic: "File Systems & Disks",
        bloomLevel: "Analysis",
      },
    ],
  });

  await recordHistory(osCourse.id, osFinal);

  // OS Rubric & Student Answers
  let osRubric = await prisma.rubric.findFirst({
    where: { courseId: osCourse.id, createdById: facultyId },
  });
  if (!osRubric) {
    osRubric = await prisma.rubric.create({
      data: {
        courseId: osCourse.id,
        createdById: facultyId,
        name: "OS Synchronization & Scheduling Rubric",
        description: "Evaluation rubric for CPU Gantt charts, semaphore code correctness, and page fault calculations.",
        maxScore: 15,
        criteria: [
          { name: "Algorithm Calculation", weight: 0.5, description: "Correct computation of waiting times, turnaround times, and page fault counts." },
          { name: "Code & Semaphore Correctness", weight: 0.3, description: "Proper wait() and signal() semaphore calls preventing race conditions." },
          { name: "Analysis & Clarity", weight: 0.2, description: "Clear explanation of thread models and memory translation." },
        ],
      },
    });
  }

  const osQ1 = osMidterm.questions.find((q) => q.sequenceNumber === 1);
  if (osQ1) {
    const existingAnswers = await prisma.studentAnswer.findMany({ where: { questionId: osQ1.id } });
    if (existingAnswers.length === 0) {
      await prisma.studentAnswer.createMany({
        data: [
          {
            questionId: osQ1.id,
            rubricId: osRubric.id,
            studentIdentifier: "STUDENT_OS_001",
            answerText:
              "SJF Non-preemptive execution order: P3 (2ms), P2 (4ms), P1 (8ms). P3 finish t=2, P2 finish t=6, P1 finish t=14. Waiting time: P3=0, P2=2, P1=6. Avg waiting time = (0+2+6)/3 = 2.67ms. For Round Robin (q=3): P1(3)->P2(3)->P3(2)->P1(3)->P2(1)->P1(2). Avg waiting time calculation attached.",
            score: 14.0,
            feedback: { summary: "Accurate Gantt chart and waiting time calculations for both SJF and Round Robin." },
          },
        ],
      });
    }
  }

  // ------------------------------------------------------------------------
  // Seed Question CO Mappings & Recommendations: OS Midterm
  // ------------------------------------------------------------------------
  console.log(`Seeding Question CO Mappings & Recommendations for OS Midterm...`);
  const osMidtermMappings = [
    {
      sequenceNumber: 1,
      outcomeCode: "CO1",
      strength: "STRONG",
      decision: "MAPPED",
      reason: "Directly calculates process turnaround and waiting times under preemptive (RR) and non-preemptive (SJF) scheduling.",
      confidence: 96.0,
    },
    {
      sequenceNumber: 2,
      outcomeCode: "CO3",
      strength: "STRONG",
      decision: "MAPPED",
      reason: "Requires implementation of POSIX semaphores and mutexes to achieve race-condition-free process synchronization.",
      confidence: 95.0,
    },
    {
      sequenceNumber: 3,
      outcomeCode: "CO1",
      strength: "MODERATE",
      decision: "MAPPED",
      reason: "Examines thread models and context switching cost differences in processor execution.",
      confidence: 89.0,
    },
    {
      sequenceNumber: 4,
      outcomeCode: "CO3",
      strength: "STRONG",
      decision: "MAPPED",
      reason: "Analyzes classical concurrency synchronization anomalies and starvation prevention using semaphores.",
      confidence: 94.0,
    },
  ];

  const osMidtermRecommendations = [
    {
      message: "Include multi-threaded synchronization trace scenarios with deadlocks to enhance CO3 practical problem-solving.",
      priority: Priority.HIGH,
    },
    {
      message: "Balance recall-based thread architecture questions with quantitative context-switching overhead calculations.",
      priority: Priority.MEDIUM,
    },
    {
      message: "Add introductory virtual memory concepts (paging, address translation) to ensure early CO2 feedback before finals.",
      priority: Priority.HIGH,
    },
    {
      message: "Introduce POSIX condition variables alongside semaphores to demonstrate monitor semantics.",
      priority: Priority.LOW,
    },
  ];

  await seedCoMapping({
    facultyId,
    courseId: osCourse.id,
    paperId: osMidterm.id,
    outcomes: osCODefs,
    outcomeIds: osCOMap,
    mappings: osMidtermMappings,
    recommendations: osMidtermRecommendations,
    result: {
      qualityScore: 85,
      coverage: { CO1: 100, CO2: 0, CO3: 100, CO4: 0 },
      coveragePercentage: 50,
      missingOutcomes: ["CO2", "CO4"],
      issues: [
        {
          severity: "HIGH",
          message: "Virtual Memory (CO2) and File Systems (CO4) have 0% coverage in the Midterm examination.",
        },
      ],
      explanation: {
        decision: "Midterm thoroughly tests CPU scheduling (CO1) and semaphore synchronization (CO3). Virtual memory & file systems deferred to final.",
        reason: "Strong code synthesis and application questions mapped with high confidence (>0.90).",
        confidence: 93.0,
      },
    },
  });

  // ------------------------------------------------------------------------
  // Seed Exam Quality Report: OS Midterm
  // ------------------------------------------------------------------------
  const osExamQualityRecommendations = [
    { message: "Add sample code snippets with subtle race condition bugs for students to identify and fix.", priority: Priority.MEDIUM },
    { message: "Good distribution of Application (50%) and Synthesis (30%) Bloom levels.", priority: Priority.LOW },
    { message: "Ensure virtual memory questions are tested in upcoming quizzes or labs.", priority: Priority.HIGH },
  ];

  const osExamQualityResultJson = {
    overallScore: 84,
    qualityScore: 84,
    topicCoverage: [
      { topic: "CPU Scheduling", coveredInExam: true, questionCount: 1, marksAllocated: 15, reason: "SJF vs Round Robin calculations" },
      { topic: "Process Synchronization & Semaphores", coveredInExam: true, questionCount: 1, marksAllocated: 15, reason: "Bounded buffer POSIX code" },
      { topic: "Threads & Concurrency", coveredInExam: true, questionCount: 1, marksAllocated: 10, reason: "ULT vs KLT architecture" },
      { topic: "Synchronization Anomalies", coveredInExam: true, questionCount: 1, marksAllocated: 10, reason: "Readers-Writers starvation" },
    ],
    difficulty: [
      { level: "MODERATE", questionCount: 2, marksAllocated: 20, percentage: 40, reason: "Scheduling math & thread concepts" },
      { level: "HARD", questionCount: 2, marksAllocated: 30, percentage: 60, reason: "Concurrent semaphore code synthesis & starvation analysis" },
    ],
    bloomDistribution: [
      { level: "COMPREHENSION", questionCount: 1, marksAllocated: 10, percentage: 20, reason: "Thread model explanation" },
      { level: "ANALYSIS", questionCount: 1, marksAllocated: 10, percentage: 20, reason: "Starvation analysis in Readers-Writers" },
      { level: "APPLICATION", questionCount: 1, marksAllocated: 15, percentage: 30, reason: "CPU turnaround & waiting time computation" },
      { level: "SYNTHESIS", questionCount: 1, marksAllocated: 15, percentage: 30, reason: "Thread-safe bounded buffer code implementation" },
    ],
    marksDistribution: [
      { topic: "CPU Scheduling", marks: 15, percentage: 30 },
      { topic: "Process Synchronization & Semaphores", marks: 15, percentage: 30 },
      { topic: "Threads & Concurrency", marks: 10, percentage: 20 },
      { topic: "Synchronization Anomalies", marks: 10, percentage: 20 },
    ],
    scoreFactors: [
      { factor: "Topic Coverage", score: 80, weight: 30, reason: "Focused deeply on process management and synchronization" },
      { factor: "Cognitive Balance", score: 88, weight: 35, reason: "Strong synthesis and algorithmic evaluation" },
      { factor: "Course Outcome Alignment", score: 84, weight: 35, reason: "100% coverage of CO1 and CO3" },
    ],
    positivePoints: [
      "Hands-on POSIX pseudo-code implementation tests practical coding proficiency.",
      "Clear mathematical criteria for CPU scheduling comparison.",
      "Excellent examination of starvation anomalies.",
    ],
    issues: [
      { severity: "MEDIUM", message: "Memory and storage topics deferred to final exam.", reason: "Syllabus timing." },
    ],
    learningOutcomeAlignment: [
      { outcome: "CO1", addressed: true },
      { outcome: "CO2", addressed: false },
      { outcome: "CO3", addressed: true },
      { outcome: "CO4", addressed: false },
    ],
    recommendations: osExamQualityRecommendations.map((r) => ({ message: r.message, priority: r.priority })),
    explanation: {
      decision: "Solid exam paper emphasizing concurrent programming and algorithmic evaluation.",
      reason: "60% of marks allocated to higher-order cognitive skills (Analysis and Synthesis).",
      confidence: 91.0,
    },
  };

  await seedExamQuality({
    facultyId,
    courseId: osCourse.id,
    paperId: osMidterm.id,
    recommendations: osExamQualityRecommendations,
    result: osExamQualityResultJson,
  });

  // ------------------------------------------------------------------------
  // Seed Question CO Mappings & Recommendations: OS Final
  // ------------------------------------------------------------------------
  console.log(`Seeding Question CO Mappings & Recommendations for OS Final...`);
  const osFinalMappings = [
    {
      sequenceNumber: 1,
      outcomeCode: "CO2",
      strength: "STRONG",
      decision: "MAPPED",
      reason: "Directly evaluates virtual memory page replacement algorithms (FIFO, LRU, Optimal) and fault counts.",
      confidence: 97.0,
    },
    {
      sequenceNumber: 2,
      outcomeCode: "CO2",
      strength: "STRONG",
      decision: "MAPPED",
      reason: "Tests mathematical modeling of multi-level paging memory architectures and TLB performance.",
      confidence: 95.0,
    },
    {
      sequenceNumber: 3,
      outcomeCode: "CO4",
      strength: "STRONG",
      decision: "MAPPED",
      reason: "Evaluates file system allocation schemes (UNIX Inodes vs contiguous) regarding disk utilization and random access.",
      confidence: 94.0,
    },
  ];

  const osFinalRecommendations = [
    {
      message: "Add disk scheduling algorithms (SSTF, SCAN, C-LOOK) to the final exam paper to ensure comprehensive coverage of CO4.",
      priority: Priority.HIGH,
    },
    {
      message: "Incorporate virtual memory thrashing and working set model scenarios to deepen CO2 evaluation beyond standard page replacement trace problems.",
      priority: Priority.MEDIUM,
    },
    {
      message: "Include RAID architecture comparison questions to broaden storage reliability evaluation in CO4.",
      priority: Priority.LOW,
    },
  ];

  await seedCoMapping({
    facultyId,
    courseId: osCourse.id,
    paperId: osFinal.id,
    outcomes: osCODefs,
    outcomeIds: osCOMap,
    mappings: osFinalMappings,
    recommendations: osFinalRecommendations,
    result: {
      qualityScore: 88,
      coverage: { CO1: 0, CO2: 100, CO3: 0, CO4: 100 },
      coveragePercentage: 50,
      missingOutcomes: ["CO1", "CO3"],
      issues: [
        {
          severity: "LOW",
          message: "CO1 and CO3 were comprehensively tested in Midterm; Final focuses on Memory & Storage.",
        },
      ],
      explanation: {
        decision: "Final examination effectively evaluates Virtual Memory (CO2) and File Systems (CO4).",
        reason: "Page replacement and TLB address translation questions provide deep analytical rigor.",
        confidence: 95.0,
      },
    },
  });
}
