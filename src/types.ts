export type UserRole = "student" | "cr" | "teacher";

export type DepartmentCode = "EEE" | "CSE" | "ME" | "CE" | "ETE" | "IPE" | "MTE" | "ECE" | "ChE" | "URP" | "Arch" | "GCE" | "MSE";

export type SeriesNumber = "20" | "21" | "22" | "23" | "24" | "25";

export type SectionName = "A" | "B" | "C";

export interface RoutinePeriod {
  id: string;
  day: "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday";
  timeSlot: string;
  courseCode: string;
  courseTitle: string;
  teacher: string;
  room: string;
  type: "theory" | "lab";
  durationMinutes: number;
  semester?: "1-1" | "1-2" | "2-1" | "2-2" | "3-1" | "3-2" | "4-1" | "4-2";
  series?: SeriesNumber;
  department?: DepartmentCode;
}

export interface LabItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  experimentNo: number;
  experimentTitle: string;
  day: "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday";
  timeSlot: string;
  labRoom: string;
  instructors: string;
  reportDeadline: string;
  reportStatus: "assigned" | "submitted" | "graded" | "due_soon";
  keyApparatus: string[];
  vivaTopics: string[];
  semester?: "1-1" | "1-2" | "2-1" | "2-2" | "3-1" | "3-2" | "4-1" | "4-2";
  series?: SeriesNumber;
  department?: DepartmentCode;
}

export interface CTItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  ctNumber: number;
  date: string;
  time: string;
  room: string;
  syllabus: string;
  draftedBy: string;
  verifiedBy: string | null;
  status: "draft" | "pending_teacher" | "verified" | "rejected";
  department: DepartmentCode;
  series: SeriesNumber;
  section: SectionName;
  marks: number;
  notes?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  author: string;
  authorRole: "Teacher" | "CR" | "Dean/Head";
  priority: "high" | "normal" | "urgent";
  department: DepartmentCode;
  series: SeriesNumber;
  section?: SectionName;
  timestamp: string;
  readOnly: boolean;
  tags: string[];
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  voters: string[];
}

export interface PollComment {
  id: string;
  studentName: string;
  comment: string;
  timestamp: string;
}

export type PollSectionScope = SectionName | "General" | "All";

export interface PollItem {
  id: string;
  title: string;
  description: string;
  courseCode: string;
  department: DepartmentCode;
  series: SeriesNumber;
  section: SectionName | "General";
  createdBy: string;
  deadline: string;
  status: "open" | "closed";
  options: PollOption[];
  comments: PollComment[];
}

export interface CourseCurriculum {
  courseCode: string;
  courseTitle: string;
  credit: number;
  type: "theory" | "sessional";
  contactHours: number;
  semester: "1-1" | "1-2" | "2-1" | "2-2" | "3-1" | "3-2" | "4-1" | "4-2";
  department: DepartmentCode;
  prerequisites?: string;
  description: string;
  markDistribution: {
    continuousAssessment: number;
    termFinalOrViva: number;
    ctWeightage?: string;
    attendanceWeightage?: string;
    labPerformance?: string;
    labQuizReport?: string;
  };
  syllabusTopics: string[];
}

export interface QuestionBankItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  examType: "Term Final (Section A)" | "Term Final (Section B)" | "Class Test (CT)" | "Sessional Viva-Voce" | "Mid-Term Assessment";
  year: string;
  series: string; // The archived exam paper's batch/series e.g. "Series '24", "Series '23", "Series '22"
  semester: "1-1" | "1-2" | "2-1" | "2-2" | "3-1" | "3-2" | "4-1" | "4-2";
  department: DepartmentCode;
  fileSize: string;
  downloadUrl?: string;
  verifiedByFaculty: boolean;
  solutionAvailable?: boolean;
  downloadsCount?: number;
  sampleQuestions: string[];
  solutionHighlights?: string[];
}

export interface ResourceMaterial {
  id: string;
  courseCode: string;
  courseTitle?: string;
  title: string;
  type: "Slide" | "Lab Manual" | "Reference Book" | "Formula Sheet" | "Handwritten Notes" | "Code / CAD Template";
  semester: "1-1" | "1-2" | "2-1" | "2-2" | "3-1" | "3-2" | "4-1" | "4-2";
  department: DepartmentCode;
  authorTeacher: string;
  updatedAt: string;
  fileSize: string;
  linkText: string;
  topicsCovered?: string[];
  downloadsCount?: number;
}

export interface StudyPlanDay {
  day: number;
  title: string;
  durationHours: number;
  focusTopics: string[];
  actionSteps: string[];
  ruetExamTip: string;
}

export interface StudyPlanResponse {
  overview: string;
  daysPlan: StudyPlanDay[];
  highYieldTopics: string[];
  timeAllocation: {
    theoryDerivation: string;
    numericalProblemSolving: string;
    previousYearsQuestionDrill: string;
  };
  commonPitfalls: string[];
  emergency3HourCrashPlan: string;
}

export interface CTQuestionItem {
  qNo: string;
  marks: number;
  questionText: string;
  expectedDiagram?: string;
  modelAnswer: string;
  markingRubric: string;
  commonStudentError: string;
}

export interface CTQuestionPaperResponse {
  paperHeader: {
    university: string;
    department: string;
    courseCode: string;
    ctNo: string;
    fullMarks: number;
    time: string;
  };
  questions: CTQuestionItem[];
  facultyAdvice: string;
}

export interface VivaQuestionItem {
  id: string;
  question: string;
  difficulty: "Fundamental" | "Conceptual" | "Tricky/Trap";
  keyKeywordsExpected: string[];
  idealAnswer: string;
  ruetVivaTrap: string;
}

export interface VivaSetResponse {
  experiment: string;
  questions: VivaQuestionItem[];
}

export interface VivaEvaluationResponse {
  score: number;
  gradeVerdict: string;
  positiveHighlights: string;
  missingConcepts: string;
  examinerFeedback: string;
  followUpVivaQuestion: string;
}

export interface ForumAISummaryResponse {
  executiveSummary: string;
  majorityChoice: string;
  keyStudentReasons: string[];
  minorityConcerns: string[];
  recommendedDecision: string;
  conflictRating: "Low" | "Medium" | "High";
}

export interface RoadmapYearGuide {
  year: number;
  title: string;
  focusQuote: string;
  academicTips: string[];
  hallAndLifeTips: string[];
  keyToolsToLearn: string[];
  actionableChecklist: string[];
}
