export const SAMPLE_PRESETS = [
  {
    title: 'BeSTRaP DBMS (ACID Properties)',
    question: 'Explain the ACID properties of a Database Transaction Management System. Provide concrete transaction scenarios illustrating how Atomicity and Isolation are maintained during system failures and concurrent execution.',
    maxMarks: 10,
    modelAnswer: 'ACID properties ensure reliable transaction processing: Atomicity requires all operations to commit or all roll back (all-or-nothing), handled by undo logging; Consistency ensures database invariants remain valid; Isolation guarantees concurrent transactions execute without interfering, prevented using locking protocols like 2PL; Durability ensures committed updates persist in non-volatile storage via WAL.',
    studentAnswer: 'ACID stands for Atomicity, Consistency, Isolation, and Durability. Atomicity ensures all operations in a transaction succeed or all fail (all-or-nothing), using write-ahead undo logs during aborts. Isolation ensures concurrent transactions do not interfere with each other, using locking mechanisms like 2PL and multi-version concurrency control.'
  },
  {
    title: 'BeSTRaP DBMS (Conflict Serializability)',
    question: 'Given the concurrent execution schedule S: r1(X), w1(X), r2(X), r2(Y), w2(Y), w1(Y). Draw the precedence graph for schedule S, determine whether S is conflict serializable, and find an equivalent serial schedule if one exists.',
    maxMarks: 15,
    modelAnswer: 'Conflicting operations on the same data item by different transactions: w1(X) before r2(X) implies edge T1 -> T2. w2(Y) before w1(Y) implies edge T2 -> T1. The precedence graph contains the cycle T1 -> T2 -> T1. Therefore, schedule S is NOT conflict serializable, and no equivalent serial schedule exists.',
    studentAnswer: 'Examining schedule S: on item X, w1(X) happens before r2(X), creating directed edge T1 -> T2. On item Y, w2(Y) happens before w1(Y), creating directed edge T2 -> T1. The precedence graph has a cycle between T1 and T2. By the conflict serializability theorem, schedule S is not conflict serializable, so no serial equivalent exists.'
  },
  {
    title: 'CityU HK OS (CPU Scheduling: SJF vs RR)',
    question: 'Consider three processes P1, P2, and P3 arriving at time t=0 with CPU burst times of 8ms, 4ms, and 2ms respectively. Calculate average waiting time and turnaround time for Shortest Job First (SJF) non-preemptive vs Round Robin (time quantum = 3ms).',
    maxMarks: 15,
    modelAnswer: 'SJF non-preemptive execution order: P3 (2ms), P2 (4ms), P1 (8ms). Completion times: P3=2ms, P2=6ms, P1=14ms. Waiting times: P3=0, P2=2, P1=6. Avg waiting time = 2.67ms. Avg turnaround time = 7.33ms. Round Robin (q=3ms): Sequence P1(3), P2(3), P3(2, done at 8), P1(3), P2(1, done at 12), P1(2, done at 14). Avg waiting time = 6.67ms. Avg turnaround time = 11.33ms.',
    studentAnswer: 'For SJF Non-preemptive: Schedule is P3 (0 to 2), P2 (2 to 6), P1 (6 to 14). Waiting times: P3=0, P2=2, P1=6. Average waiting time = 8/3 = 2.67ms. Turnaround time: P3=2, P2=6, P1=14. Average TAT = 22/3 = 7.33ms. For Round Robin (q=3): P1 (0-3), P2 (3-6), P3 (6-8), P1 (8-11), P2 (11-12), P1 (12-14). Waiting times: P1=6, P2=8, P3=6. Average waiting time = 6.67ms.'
  },
  {
    title: 'CityU HK OS (POSIX Semaphores & Bounded Buffer)',
    question: 'Implement a thread-safe solution to the Producer-Consumer Bounded Buffer Problem using POSIX counting semaphores (empty, full) and a mutex lock in C/C++ pseudo-code.',
    maxMarks: 15,
    modelAnswer: 'Thread-safe bounded buffer requires: sem_t empty (initialized to N), sem_t full (initialized to 0), and pthread_mutex_t mutex. Producer waits on empty then locks mutex, inserts item, unlocks mutex, posts full. Consumer waits on full then locks mutex, extracts item, unlocks mutex, posts empty. Sem_wait must precede mutex_lock to avoid deadlock.',
    studentAnswer: '#define N 10\nsem_t empty, full;\npthread_mutex_t mtx;\n\nvoid* producer(void* arg) {\n    int item = produce();\n    sem_wait(&empty);\n    pthread_mutex_lock(&mtx);\n    buffer[in] = item;\n    in = (in + 1) % N;\n    pthread_mutex_unlock(&mtx);\n    sem_post(&full);\n}\n\nvoid* consumer(void* arg) {\n    sem_wait(&full);\n    pthread_mutex_lock(&mtx);\n    int item = buffer[out];\n    out = (out + 1) % N;\n    pthread_mutex_unlock(&mtx);\n    sem_post(&empty);\n    consume(item);\n}'
  },
  {
    title: 'CityU HK OS (Virtual Memory Page Faults)',
    question: 'Given reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with 3 physical memory frames, calculate total page faults for FIFO, Least Recently Used (LRU), and Optimal Page Replacement.',
    maxMarks: 20,
    modelAnswer: 'For 3 physical frames across the 20-reference sequence: FIFO results in 15 page faults (replaces oldest resident page). LRU results in 12 page faults (replaces page unreferenced longest in the past). Optimal results in 9 page faults (replaces page that will not be referenced for the longest time in future references).',
    studentAnswer: 'Tracing 3 frames across 20 references:\n- FIFO: 15 page faults. Replaces oldest frame regardless of recency.\n- LRU: 12 page faults. Tracks timestamps/stack of recent accesses; frames adapt better to temporal locality.\n- Optimal (Belady\'s): 9 page faults. Looks forward in the reference stream to replace the frame needed furthest in the future.'
  }
];
