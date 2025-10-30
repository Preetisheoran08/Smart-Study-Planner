API Reference
Table of Contents

FuzzyLogic Class
CSPSolver Class
SearchEngine Class
KnowledgeBase Class
PatternRecognition Class
Utility Functions
Data Types


FuzzyLogic Class
Constructor
javascriptconst fuzzy = new FuzzyLogic();
Description: Creates a new Fuzzy Logic engine instance.
Parameters: None
Returns: FuzzyLogic instance

calculatePriority()
javascriptcalculatePriority(difficulty, understanding, daysUntilDeadline)
Description: Calculates task priority using fuzzy inference.
Parameters:

difficulty (number): Task difficulty on 0-10 scale

0-4: Easy
4-7: Medium
7-10: Hard


understanding (number): Student's understanding percentage (0-100)

0-50: Poor
50-70: Fair
70-90: Good
90-100: Excellent


daysUntilDeadline (number): Days remaining until deadline (1-30)

0-2: Immediate
2-7: Near
7-15: Moderate
15+: Far



Returns: number - Priority score (0-100)

0-40: Low priority
40-60: Medium priority
60-80: High priority
80-100: Critical priority

Example:
javascriptconst fuzzy = new FuzzyLogic();
const priority = fuzzy.calculatePriority(8, 60, 3);
console.log(priority); // Output: 75 (High priority)
Fuzzy Rules Applied:
IF deadline=Near AND difficulty=Hard → priority=High (80)
IF deadline=Immediate AND understanding=Poor → priority=Critical (95)
IF deadline=Far AND difficulty=Easy → priority=Low (25)

calculateDuration()
javascriptcalculateDuration(difficulty, understanding)
Description: Calculates recommended study duration in minutes.
Parameters:

difficulty (number): Task difficulty (0-10)
understanding (number): Understanding percentage (0-100)

Returns: number - Duration in minutes (30-240)
Example:
javascriptconst duration = fuzzy.calculateDuration(8, 40);
console.log(duration); // Output: 150 (2.5 hours)
Duration Ranges:

Easy + Good understanding: 30-60 minutes
Medium + Fair understanding: 60-120 minutes
Hard + Poor understanding: 120-240 minutes


calculateSuitability()
javascriptcalculateSuitability(difficulty, energyLevel)
Description: Calculates how suitable a time slot is for a task.
Parameters:

difficulty (number): Task difficulty (0-10)
energyLevel (string): Slot energy level

"low": Evening/night (7pm-11pm)
"medium": Afternoon (12pm-5pm)
"high": Morning (6am-12pm)



Returns: number - Suitability score (0-100)
Example:
javascriptconst suitability = fuzzy.calculateSuitability(9, 'high');
console.log(suitability); // Output: 88 (Excellent match)
Matching Rules:

Hard task + High energy = 80-95 (Excellent)
Easy task + Low energy = 70-85 (Good)
Hard task + Low energy = 20-40 (Poor)


fuzzifyDifficulty()
javascriptfuzzifyDifficulty(value)
Description: Converts crisp difficulty value to fuzzy membership degrees.
Parameters:

value (number): Difficulty value (0-10)

Returns: object - Membership degrees
javascript{
  easy: number,    // [0, 1]
  medium: number,  // [0, 1]
  hard: number     // [0, 1]
}
Example:
javascriptconst fuzzyDiff = fuzzy.fuzzifyDifficulty(5.5);
console.log(fuzzyDiff);
// Output: { easy: 0, medium: 0.75, hard: 0.25 }

fuzzifyUnderstanding()
javascriptfuzzifyUnderstanding(value)
Description: Converts understanding percentage to fuzzy sets.
Parameters:

value (number): Understanding percentage (0-100)

Returns: object - Membership degrees
javascript{
  poor: number,      // [0, 1]
  fair: number,      // [0, 1]
  good: number,      // [0, 1]
  excellent: number  // [0, 1]
}
Example:
javascriptconst fuzzyUnder = fuzzy.fuzzifyUnderstanding(65);
console.log(fuzzyUnder);
// Output: { poor: 0, fair: 0.25, good: 0.75, excellent: 0 }

fuzzifyDeadline()
javascriptfuzzifyDeadline(value)
Description: Converts days until deadline to fuzzy time categories.
Parameters:

value (number): Days until deadline (0-30)

Returns: object - Membership degrees
javascript{
  immediate: number,  // [0, 1]
  near: number,       // [0, 1]
  moderate: number,   // [0, 1]
  far: number         // [0, 1]
}
Example:
javascriptconst fuzzyDeadline = fuzzy.fuzzifyDeadline(3);
console.log(fuzzyDeadline);
// Output: { immediate: 0, near: 1.0, moderate: 0, far: 0 }

CSPSolver Class
Constructor
javascriptconst solver = new CSPSolver(tasks, availableSlots);
Description: Creates CSP solver instance for scheduling.
Parameters:

tasks (Array<Task>): Array of task objects
availableSlots (Array<Slot>): Array of time slot objects

Returns: CSPSolver instance
Example:
javascriptconst tasks = [
  {
    id: 1,
    name: 'AI Assignment',
    difficulty: 8,
    priority: 85,
    duration: 120,
    deadline: new Date('2025-11-15')
  }
];

const slots = [
  {
    day: 'Monday',
    start: '09:00',
    end: '11:00',
    duration: 120,
    energy: 'high'
  }
];

const solver = new CSPSolver(tasks, slots);

solve()
javascriptsolve()
Description: Generates schedule using CSP solving with greedy approach.
Parameters: None
Returns: Array<ScheduleItem>
javascript[
  {
    task: Task,           // Original task object
    slot: Slot,          // Assigned time slot
    suitability: number  // Suitability score (0-100)
  }
]
Example:
javascriptconst schedule = solver.solve();
console.log(schedule);
// Output: [
//   {
//     task: { id: 1, name: 'AI Assignment', ... },
//     slot: { day: 'Monday', start: '09:00', ... },
//     suitability: 85
//   }
// ]
Algorithm:

Sort tasks by priority (descending)
For each task:

Find valid slots (satisfy hard constraints)
Score each slot (soft constraints)
Assign to best slot
Mark slot as used


Return schedule


findBestSlot()
javascriptfindBestSlot(task, usedSlots)
Description: Finds the best available slot for a given task.
Parameters:

task (Task): Task object
usedSlots (Set<string>): Set of already used slot keys

Returns: Slot | null - Best slot or null if none found
Example:
javascriptconst usedSlots = new Set();
const bestSlot = solver.findBestSlot(tasks[0], usedSlots);

calculateSlotScore()
javascriptcalculateSlotScore(task, slot)
Description: Calculates score for task-slot pairing.
Parameters:

task (Task): Task object
slot (Slot): Time slot object

Returns: number - Score value (0-100)
Scoring Factors:

Base score: 25 points
Energy matching: 0-40 points
Priority bonus: 0-20 points
Duration fit: 0-15 points

Example:
javascriptconst score = solver.calculateSlotScore(task, slot);
console.log(score); // Output: 85

satisfiesDeadline()
javascriptsatisfiesDeadline(task, slot)
Description: Checks if slot time is before task deadline.
Parameters:

task (Task): Task with deadline
slot (Slot): Time slot with day

Returns: boolean - True if constraint satisfied
Example:
javascriptconst satisfies = solver.satisfiesDeadline(task, slot);
console.log(satisfies); // Output: true

calculateSuitability()
javascriptcalculateSuitability(task, slot)
Description: Calculates overall suitability of task-slot assignment.
Parameters:

task (Task): Task object
slot (Slot): Time slot object

Returns: number - Suitability score (0-100)
Example:
javascriptconst suitability = solver.calculateSuitability(task, slot);
console.log(suitability); // Output: 88

SearchEngine Class
Constructor
javascriptconst search = new SearchEngine(tasks, availableSlots);
Description: Creates A* search engine for schedule optimization.
Parameters:

tasks (Array<Task>): Tasks to schedule
availableSlots (Array<Slot>): Available time slots

Returns: SearchEngine instance

aStarSearch()
javascriptaStarSearch()
Description: Finds optimal schedule using A* algorithm.
Parameters: None
Returns: object - Search result
javascript{
  schedule: Array<ScheduleItem>,  // Optimal schedule
  cost: number,                    // Total cost
  iterations: number               // States explored
}
Example:
javascriptconst search = new SearchEngine(tasks, slots);
const result = search.aStarSearch();

console.log(result);
// Output: {
//   schedule: [...],
//   cost: 15,
//   iterations: 487
// }
Algorithm:

Uses evaluation function: f(n) = g(n) + h(n)
Explores states in priority order
Maximum 1000 iterations
Returns best schedule found


f(), g(), h()
javascriptf(state)  // Total cost estimate
g(state)  // Path cost from start
h(state)  // Heuristic estimate to goal
Description: Evaluation functions for A* algorithm.
Parameters:

state (State): Current state object

Returns: number - Cost value
Example:
javascriptconst state = { schedule: [], unscheduled: tasks, cost: 0 };
const fValue = search.f(state);
const gValue = search.g(state);
const hValue = search.h(state);

console.log(`f(n) = ${gValue} + ${hValue} = ${fValue}`);
// Output: f(n) = 0 + 35 = 35

calculateAssignmentCost()
javascriptcalculateAssignmentCost(task, slot, currentSchedule)
Description: Calculates cost of assigning task to slot.
Parameters:

task (Task): Task to assign
slot (Slot): Target time slot
currentSchedule (Array): Current schedule state

Returns: number - Assignment cost (negative = bonus)
Cost Factors:

Poor energy match: +10
Deadline pressure: +15
Duration mismatch: +1 per 30 minutes difference
Good match bonus: -5

Example:
javascriptconst cost = search.calculateAssignmentCost(task, slot, []);
console.log(cost); // Output: -5 (good match bonus)

isValidAssignment()
javascriptisValidAssignment(task, slot, currentSchedule)
Description: Checks if assignment satisfies hard constraints.
Parameters:

task (Task): Task to assign
slot (Slot): Target slot
currentSchedule (Array): Current schedule

Returns: boolean - True if valid
Constraints Checked:

No overlap with existing assignments
Slot duration ≥ task duration
Slot date ≤ task deadline
Slot is available

Example:
javascriptconst isValid = search.isValidAssignment(task, slot, schedule);
console.log(isValid); // Output: true

KnowledgeBase Class
Constructor
javascriptconst kb = new KnowledgeBase();
Description: Creates knowledge base with pre-loaded domain knowledge.
Parameters: None
Returns: KnowledgeBase instance
Pre-loaded Data:

Sample courses (AI, Database)
Study techniques (spaced-repetition, practice-problems, active-recall)
Default relationships


recommendTechnique()
javascriptrecommendTechnique(taskType)
Description: Recommends study techniques for task type.
Parameters:

taskType (string): Type of task

"exam" | "quiz" | "assignment" | "project" | "study"



Returns: Array<Technique> - Recommended techniques
Example:
javascriptconst kb = new KnowledgeBase();
const techniques = kb.recommendTechnique('exam');

console.log(techniques);
// Output: [
//   {
//     id: 'spaced-repetition',
//     name: 'Spaced Repetition',
//     bestFor: ['memorization', 'theory'],
//     effectiveness: 0.9
//   },
//   { ... }
// ]

applyRules()
javascriptapplyRules(task, context)
Description: Applies production rules and returns recommendations.
Parameters:

task (Task): Task object
context (object): Current context

javascript  {
    hasHighEnergySlots: boolean
  }
Returns: Array<Recommendation>
javascript[
  {
    rule: string,         // Rule description
    action: string,       // Recommended action
    confidence: number    // [0, 1]
  }
]
Example:
javascriptconst task = { difficulty: 8, type: 'exam', understanding: 40, daysUntilDeadline: 3 };
const context = { hasHighEnergySlots: true };

const recommendations = kb.applyRules(task, context);
console.log(recommendations);
// Output: [
//   {
//     rule: 'Hard task + High energy slot',
//     action: 'Schedule in morning (9-11am)',
//     confidence: 0.9
//   }
// ]

hasPrerequisites()
javascripthasPrerequisites(courseId, completedCourses)
Description: Checks if prerequisites are satisfied for a course.
Parameters:

courseId (string): Course identifier
completedCourses (Array<string>): List of completed course IDs

Returns: boolean - True if prerequisites met
Example:
javascriptconst hasPre = kb.hasPrerequisites('AI', ['DataStructures', 'Probability']);
console.log(hasPre); // Output: true

getCourseDifficulty()
javascriptgetCourseDifficulty(courseId)
Description: Gets difficulty rating for a course.
Parameters:

courseId (string): Course identifier

Returns: number - Difficulty rating (1-10), default 5
Example:
javascriptconst difficulty = kb.getCourseDifficulty('AI');
console.log(difficulty); // Output: 8

addCourse()
javascriptaddCourse(course)
Description: Adds new course to knowledge base.
Parameters:

course (Course): Course object

javascript  {
    id: string,
    name: string,
    difficulty: number,
    credits: number,
    topics: Array<string>,
    prerequisites: Array<string>
  }
Returns: void
Example:
javascriptkb.addCourse({
  id: 'ML',
  name: 'Machine Learning',
  difficulty: 9,
  credits: 4,
  topics: ['Neural Networks', 'Deep Learning'],
  prerequisites: ['AI', 'LinearAlgebra']
});

PatternRecognition Class
Constructor
javascriptconst pr = new PatternRecognition();
Description: Creates pattern recognition module for learning.
Parameters: None
Returns: PatternRecognition instance

addToHistory()
javascriptaddToHistory(task, actualDuration, quality)
Description: Adds completed task to history for learning.
Parameters:

task (Task): Completed task
actualDuration (number): Actual time spent (minutes)
quality (number): Quality score (0-1)

Returns: void
Example:
javascriptconst pr = new PatternRecognition();
const task = { id: 1, course: 'AI', deadline: new Date(), duration: 60 };

pr.addToHistory(task, 75, 0.85);
// Task took 75 minutes, quality was 85%

analyzePatterns()
javascriptanalyzePatterns()
Description: Analyzes history and detects patterns.
Parameters: None
Returns: void (updates internal patterns object)
Minimum History: 5 tasks required
Patterns Detected:

Procrastination tendency (0-1)
Optimal study times
Subject affinities
Burnout risk (0-1)

Example:
javascriptpr.analyzePatterns();
console.log(pr.patterns);
// Output: {
//   procrastination: 0.3,
//   optimalTimes: { morning: 0.85, evening: 0.6 },
//   subjectAffinities: { AI: { quality: 0.8, accuracy: 0.9 } },
//   burnoutRisk: 0.2
// }

getRecommendations()
javascriptgetRecommendations()
Description: Generates recommendations based on detected patterns.
Parameters: None
Returns: Array<Recommendation>
javascript[
  {
    type: string,         // 'warning' | 'alert' | 'info'
    message: string,      // Recommendation text
    confidence: number    // [0, 1]
  }
]
Example:
javascriptconst recommendations = pr.getRecommendations();
console.log(recommendations);
// Output: [
//   {
//     type: 'info',
//     message: 'You perform best during morning. Schedule difficult tasks then.',
//     confidence: 0.8
//   }
// ]

predictDuration()
javascriptpredictDuration(task)
Description: Predicts actual duration based on historical data.
Parameters:

task (Task): Task with estimated duration

Returns: number - Predicted duration (minutes)
Example:
javascriptconst task = { course: 'Math', duration: 60 };
const predicted = pr.predictDuration(task);

console.log(predicted); // Output: 78
// Math tasks historically take 30% longer

Utility Functions
timeUtils
Located in: src/utils/timeUtils.js
formatDuration()
javascripttimeUtils.formatDuration(minutes)
Parameters:

minutes (number): Duration in minutes

Returns: string - Formatted duration
Example:
javascripttimeUtils.formatDuration(90);  // "1h 30min"
timeUtils.formatDuration(60);  // "1h"
timeUtils.formatDuration(45);  // "45min"

addDays()
javascripttimeUtils.addDays(date, days)
Parameters:

date (Date): Starting date
days (number): Days to add

Returns: Date - New date
Example:
javascriptconst start = new Date('2025-01-01');
const future = timeUtils.addDays(start, 7);
// Returns: 2025-01-08

daysBetween()
javascripttimeUtils.daysBetween(date1, date2)
Parameters:

date1 (Date): First date
date2 (Date): Second date

Returns: number - Days between dates
Example:
javascriptconst days = timeUtils.daysBetween(
  new Date('2025-01-01'),
  new Date('2025-01-10')
);
console.log(days); // Output: 9

validators
Located in: src/utils/validators.js
validateTaskForm()
javascriptvalidators.validateTaskForm(formData)
Parameters:

formData (object): Form data to validate

Returns: object - Validation result
javascript{
  valid: boolean,
  errors: {
    [field]: string  // Error message
  }
}
Example:
javascriptconst result = validators.validateTaskForm({
  name: 'AI Assignment',
  course: 'AI',
  difficulty: 7,
  understanding: 60,
  daysUntilDeadline: 7
});

console.log(result);
// Output: { valid: true, errors: {} }

Data Types
Task
typescriptinterface Task {
  id: number;
  name: string;
  course: string;
  difficulty: number;         // 0-10
  understanding: number;      // 0-100
  daysUntilDeadline: number;  // 1-365
  type: 'study' | 'assignment' | 'project' | 'exam' | 'quiz';
  priority: number;           // 0-100 (calculated)
  duration: number;           // minutes (calculated)
  deadline: Date;
  status: 'pending' | 'in-progress' | 'completed';
  recommendations?: Technique[];
}
Slot
typescriptinterface Slot {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  start: string;              // Format: 'HH:MM'
  end: string;                // Format: 'HH:MM'
  duration: number;           // minutes
  energy: 'low' | 'medium' | 'high';
}
ScheduleItem
typescriptinterface ScheduleItem {
  task: Task;
  slot: Slot;
  suitability: number;        // 0-100
}
Technique
typescriptinterface Technique {
  id: string;
  name: string;
  bestFor: string[];
  effectiveness: number;      // 0-1
}
Course
typescriptinterface Course {
  id: string;
  name: string;
  difficulty: number;         // 1-10
  credits: number;
  topics: string[];
  prerequisites: string[];
}

Error Handling
All AI functions handle errors gracefully:
javascripttry {
  const priority = fuzzy.calculatePriority(8, 60, 3);
} catch (error) {
  console.error('Fuzzy logic error:', error);
  // Falls back to default value
}

Performance Notes

All calculations are synchronous
Average response time: < 100ms per operation
Maximum schedule generation time: < 3 seconds
Memory usage: < 2MB for typical workload


Last Updated: October 2025
Version: 1.0.0