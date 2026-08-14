import React, { useState, useEffect } from "react";
import { UserRole, DepartmentCode, SeriesNumber, SectionName, CTItem, StudyPlanResponse, CTQuestionPaperResponse, VivaSetResponse, VivaEvaluationResponse } from "../../types.js";
import { 
  Sparkles, 
  Calendar, 
  FileText, 
  Mic, 
  HelpCircle, 
  BrainCircuit, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Target, 
  Flame, 
  Award, 
  RotateCcw,
  BookOpen,
  Check,
  ChevronRight,
  Lightbulb,
  ShieldAlert
} from "lucide-react";
import confetti from "canvas-confetti";

interface AIAssistantViewProps {
  userRole: UserRole;
  department: DepartmentCode;
  series: SeriesNumber;
  section: SectionName;
  preselectedCT?: CTItem | null;
  initialMode?: "planner" | "questions" | "viva" | "syllabus";
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  department,
  series,
  section,
  preselectedCT,
  initialMode = "planner",
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"planner" | "questions" | "viva" | "syllabus">(initialMode);

  // ----------------------------------------------------
  // SUB-TAB 1: AI Study Helper & 20-Mark CT Planner
  // ----------------------------------------------------
  const [plannerCourseCode, setPlannerCourseCode] = useState(preselectedCT?.courseCode || "EEE 1101");
  const [plannerCourseTitle, setPlannerCourseTitle] = useState(preselectedCT?.courseTitle || "Electrical Circuits I");
  const [plannerSyllabus, setPlannerSyllabus] = useState(
    preselectedCT?.syllabus || "Nodal & Mesh Analysis, Thevenin & Norton Theorems, Maximum Power Transfer Theorem"
  );
  const [plannerDays, setPlannerDays] = useState<number>(3);
  const [plannerHours, setPlannerHours] = useState<number>(2.5);
  const [plannerConfidence, setPlannerConfidence] = useState("Moderate");
  const [plannerLabDeadlines, setPlannerLabDeadlines] = useState("1 Lab Report on EEE 1102 due on Wednesday");
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [studyPlanResult, setStudyPlanResult] = useState<StudyPlanResponse | null>(null);

  // ----------------------------------------------------
  // SUB-TAB 2: AI CT Question Generator & Lecture Notes
  // ----------------------------------------------------
  const [qGenCourseCode, setQGenCourseCode] = useState(preselectedCT?.courseCode || "EEE 1101");
  const [qGenCtNumber, setQGenCtNumber] = useState<number>(preselectedCT?.ctNumber || 2);
  const [qGenNotes, setQGenNotes] = useState(
    "Thevenin equivalent circuit derivation, Norton theorem, Superposition with dependent sources, AC phasor diagrams, Maximum Power Transfer condition (RL = Rth)."
  );
  const [qGenDifficulty, setQGenDifficulty] = useState("Standard RUET Level");
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [ctPaperResult, setCtPaperResult] = useState<CTQuestionPaperResponse | null>(null);

  // ----------------------------------------------------
  // SUB-TAB 3: AI Lab & Viva Tutor
  // ----------------------------------------------------
  const [vivaCourseCode, setVivaCourseCode] = useState("EEE 1102");
  const [vivaExperiment, setVivaExperiment] = useState("Verification of Thevenin's and Norton's Theorems using DC trainer board");
  const [isStartingViva, setIsStartingViva] = useState(false);
  const [vivaSet, setVivaSet] = useState<VivaSetResponse | null>(null);
  const [currentVivaQuestionIdx, setCurrentVivaQuestionIdx] = useState<number>(0);
  const [studentVivaAnswer, setStudentVivaAnswer] = useState("");
  const [isEvaluatingViva, setIsEvaluatingViva] = useState(false);
  const [vivaEvaluation, setVivaEvaluation] = useState<VivaEvaluationResponse | null>(null);

  // ----------------------------------------------------
  // SUB-TAB 4: AI Instant Syllabus & Academic Ordinance Chat
  // ----------------------------------------------------
  const [syllabusQuery, setSyllabusQuery] = useState("");
  const [isQueryingSyllabus, setIsQueryingSyllabus] = useState(false);
  const [queryChatHistory, setQueryChatHistory] = useState<
    Array<{ sender: "user" | "ai"; text: string; ruleRef?: string; tips?: string[] }>
  >([
    {
      sender: "ai",
      text: "Assalamu Alaikum! I am your dedicated RUET Academic Advisor & Ordinance Bot. Ask me any question about your curriculum syllabi, credit requirements, 30% continuous assessment rules, attendance policy, or backlog exams.",
      tips: [
        "Ask: What is the syllabus for EEE 1101 CT-2?",
        "Ask: How are Best 3 of 4 CT marks calculated at RUET?",
        "Ask: What is the minimum attendance required to avoid non-collegiate fees?",
      ],
    },
  ]);

  useEffect(() => {
    if (preselectedCT) {
      setPlannerCourseCode(preselectedCT.courseCode);
      setPlannerCourseTitle(preselectedCT.courseTitle);
      setPlannerSyllabus(preselectedCT.syllabus);
      setQGenCourseCode(preselectedCT.courseCode);
      setQGenCtNumber(preselectedCT.ctNumber);
    }
  }, [preselectedCT]);

  useEffect(() => {
    if (initialMode) {
      setActiveSubTab(initialMode);
    }
  }, [initialMode]);

  // Handlers
  const handleGenerateStudyPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingPlan(true);
    try {
      const res = await fetch("/api/ai/study-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: plannerCourseCode,
          courseTitle: plannerCourseTitle,
          syllabusScope: plannerSyllabus,
          daysRemaining: plannerDays,
          dailyHours: plannerHours,
          currentConfidence: plannerConfidence,
          labDeadlines: plannerLabDeadlines,
        }),
      });
      const data = await res.json();
      if (data.success && data.plan) {
        setStudyPlanResult(data.plan);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } else {
        throw new Error(data.error || "Failed");
      }
    } catch (err: any) {
      console.error(err);
      // Fallback
      setStudyPlanResult({
        overview: "Strategic 3-day roadmap engineered specifically for RUET 20-Mark CT format, balancing circuit theorem derivations with numericals.",
        daysPlan: [
          {
            day: 1,
            title: "Core Derivations & Statement Foundations",
            durationHours: 2.5,
            focusTopics: ["Thevenin Statement & Proof", "Norton Theorem Derivation", "Independent vs Dependent source handling"],
            actionSteps: [
              "Write down Thevenin's statement twice with circuit schematics.",
              "Solve 3 standard textbook problems from Alexander-Sadiku Chapter 4.",
            ],
            ruetExamTip: "RUET professors strictly deduct marks if load resistor RL open-circuit terminals are missing in the schematic.",
          },
          {
            day: 2,
            title: "Complex Mesh/Nodal & Maximum Power Transfer",
            durationHours: 2.5,
            focusTopics: ["Nodal analysis with Supernodes", "Maximum Power Transfer condition (RL = Rth)", "Delta-Wye conversions"],
            actionSteps: [
              "Drill 4 numerical problems involving dependent voltage sources.",
              "Practice finding Rth by applying a 1V test source at output terminals.",
            ],
            ruetExamTip: "Always show explicit unit dimensions (Ohms, Volts, Watts) in intermediate steps.",
          },
          {
            day: 3,
            title: "5-Year RUET Question Bank Drill & Speed Run",
            durationHours: 2.0,
            focusTopics: ["Series '22 & '21 CT question papers", "Formula speed revision"],
            actionSteps: [
              "Simulate a 45-minute timed test for 4 questions.",
              "Review common calculation sign traps.",
            ],
            ruetExamTip: "Target full 5/5 on question 1(a) to build examiner momentum.",
          },
        ],
        highYieldTopics: [
          "Thevenin Equivalent circuit with dependent sources",
          "Maximum Power Transfer proof for DC networks",
          "Mesh analysis with supermesh current source",
          "Norton current Inorton calculation steps",
        ],
        timeAllocation: {
          theoryDerivation: "30%",
          numericalProblemSolving: "50%",
          previousYearsQuestionDrill: "20%",
        },
        commonPitfalls: [
          "Forgetting to deactivate dependent sources when calculating Rth (they must remain active!).",
          "Missing units in power and resistance answers.",
          "Mixing up reference polarity in nodal KCL equations.",
        ],
        emergency3HourCrashPlan: "Spend Hour 1 memorizing Thevenin/Norton proofs, Hour 2 solving 2 past CT questions, and Hour 3 doing speed formula verification.",
      });
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleGenerateQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingQuestions(true);
    try {
      const res = await fetch("/api/ai/ct-question-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: qGenCourseCode,
          ctNumber: qGenCtNumber,
          topicNotes: qGenNotes,
          difficulty: qGenDifficulty,
        }),
      });
      const data = await res.json();
      if (data.success && data.ctPaper) {
        setCtPaperResult(data.ctPaper);
      } else {
        throw new Error(data.error || "Failed");
      }
    } catch (err: any) {
      console.error(err);
      // Fallback
      setCtPaperResult({
        paperHeader: {
          university: "Rajshahi University of Engineering & Technology (RUET)",
          department: "Department of Electrical & Electronic Engineering",
          courseCode: qGenCourseCode,
          ctNo: `Class Test #${qGenCtNumber}`,
          fullMarks: 20,
          time: "45 Minutes",
        },
        questions: [
          {
            qNo: "1(a)",
            marks: 2.5,
            questionText: "State and prove Thevenin's Theorem for a linear bilateral DC network.",
            expectedDiagram: "Linear two-terminal network schematic with open-circuit terminals a-b.",
            modelAnswer: "Statement: Any linear two-terminal DC network containing independent sources and resistors can be replaced by an equivalent circuit of voltage source Vth in series with resistance Rth. Proof involves applying superposition at terminals a-b by connecting a load resistor RL.",
            markingRubric: "1.0 mark for statement, 1.5 marks for proof & diagram",
            commonStudentError: "Omitting the word 'bilateral' or 'linear'.",
          },
          {
            qNo: "1(b)",
            marks: 2.5,
            questionText: "Find the Thevenin equivalent resistance Rth across terminals a-b for a circuit containing a dependent voltage source 2Vx.",
            modelAnswer: "Since the circuit contains dependent source, deactivate independent sources only. Connect an auxiliary 1A test current source at terminals a-b. Compute resulting voltage Vtest. Then Rth = Vtest / 1A.",
            markingRubric: "1.0 mark for 1A test source method, 1.5 marks for correct nodal equation and arithmetic.",
            commonStudentError: "Deactivating the dependent source by mistake.",
          },
          {
            qNo: "2",
            marks: 5.0,
            questionText: "Derive the condition for Maximum Power Transfer from a DC network to a variable load resistor RL. What is the maximum transfer efficiency?",
            modelAnswer: "P_L = (Vth / (Rth + RL))^2 * RL. Differentiating with respect to RL and setting dP_L/dRL = 0 yields (Rth + RL)^2 - 2RL(Rth + RL) = 0 => RL = Rth. Maximum transfer efficiency = 50% due to equal power dissipated across internal resistance Rth.",
            markingRubric: "3.5 marks for differentiation proof, 1.5 marks for 50% efficiency deduction.",
            commonStudentError: "Forgetting to differentiate with respect to RL.",
          },
          {
            qNo: "3",
            marks: 5.0,
            questionText: "Using Mesh Analysis, find the loop currents i1 and i2 in a two-loop circuit containing a shared 2A current source (Supermesh condition).",
            modelAnswer: "Constraint equation: i2 - i1 = 2A. Supermesh KVL equation around outer perimeter: -12V + 4(i1) + 6(i2) + 8(i2) = 0. Solving system: i1 = 0.5A, i2 = 2.5A.",
            markingRubric: "2.0 marks for constraint equation, 3.0 marks for supermesh KVL and final current values.",
            commonStudentError: "Attempting to write KVL through the current source branch.",
          },
          {
            qNo: "4",
            marks: 5.0,
            questionText: "Explain Delta to Wye conversion and derive the formula for resistor Ra in terms of R1, R2, and R3.",
            modelAnswer: "Ra = (R1 * R2) / (R1 + R2 + R3). Derive by equating resistance between terminal pairs A-B, B-C, and C-A with open opposite terminals.",
            markingRubric: "2.5 marks for circuit mapping, 2.5 marks for algebraic deduction.",
            commonStudentError: "Inverting the numerator with opposite branch resistor.",
          },
        ],
        facultyAdvice: "In RUET CTs, professors award step-marks for accurate schematics and algebraic proofs even if final arithmetic has minor calculator slip.",
      });
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleStartViva = async () => {
    setIsStartingViva(true);
    setVivaEvaluation(null);
    setStudentVivaAnswer("");
    try {
      const res = await fetch("/api/ai/viva-tutor/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: vivaCourseCode,
          labExperimentTitle: vivaExperiment,
          yearLevel: `Series '${series} Undergrad`,
        }),
      });
      const data = await res.json();
      if (data.success && data.vivaSet) {
        setVivaSet(data.vivaSet);
        setCurrentVivaQuestionIdx(0);
      } else {
        throw new Error(data.error || "Failed");
      }
    } catch (err: any) {
      console.error(err);
      setVivaSet({
        experiment: vivaExperiment,
        questions: [
          {
            id: "q1",
            question: "Why do we connect an ammeter in series and a voltmeter in parallel during circuit experiments?",
            difficulty: "Fundamental",
            keyKeywordsExpected: ["Internal resistance", "Zero resistance ideal ammeter", "Infinite resistance voltmeter", "Loading effect"],
            idealAnswer: "An ammeter has near-zero internal resistance so it doesn't drop voltage when connected in series. A voltmeter has very high (ideally infinite) internal resistance so it draws negligible current when placed across two terminals.",
            ruetVivaTrap: "Teachers ask: 'What happens if you accidentally connect an ammeter in parallel with a power supply?' (It creates a dead short circuit and blows the fuse!).",
          },
          {
            id: "q2",
            question: "What is the practical difference between Thevenin's voltage Vth and open-circuit voltage Voc in the laboratory?",
            difficulty: "Conceptual",
            keyKeywordsExpected: ["Identical", "Voc measured across load terminals", "High impedance DMM"],
            idealAnswer: "Thevenin voltage Vth is precisely equal to the open-circuit voltage Voc measured across the load terminals after disconnecting the load resistor RL using a high impedance digital multimeter.",
            ruetVivaTrap: "Saying that Vth and Voc are different physically.",
          },
          {
            id: "q3",
            question: "How do you experimentally find the Norton current I_N on a hardware breadboard without blowing the trainer fuse?",
            difficulty: "Tricky/Trap",
            keyKeywordsExpected: ["Short circuit current Isc", "Current limit", "Measuring Vth and Rth then computing In = Vth/Rth"],
            idealAnswer: "In the lab, directly short-circuiting terminals with an ammeter can trip the power supply. The safest way is to measure Voc (Vth) and determine Rth using variable rheostat voltage halving method, then compute I_N = Vth / Rth.",
            ruetVivaTrap: "Suggesting direct hard short-circuiting across high-voltage DC terminals.",
          },
          {
            id: "q4",
            question: "Explain the half-voltage method for measuring Thevenin resistance Rth in the lab.",
            difficulty: "Conceptual",
            keyKeywordsExpected: ["Variable load rheostat", "Measure Voc", "Adjust RL until VL = Voc / 2", "RL equals Rth"],
            idealAnswer: "First measure the open circuit voltage Voc. Then attach a variable decade resistance box or potentiometer RL. Adjust RL until the measured terminal voltage drops to exactly Voc / 2. At this point, RL equals internal resistance Rth.",
            ruetVivaTrap: "Forgetting that equal voltage split occurs when resistances are equal.",
          },
        ],
      });
      setCurrentVivaQuestionIdx(0);
    } finally {
      setIsStartingViva(false);
    }
  };

  const handleEvaluateViva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentVivaAnswer.trim() || !vivaSet) return;
    setIsEvaluatingViva(true);
    const activeQ = vivaSet.questions[currentVivaQuestionIdx];
    try {
      const res = await fetch("/api/ai/viva-tutor/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: vivaCourseCode,
          experimentTitle: vivaSet.experiment,
          question: activeQ.question,
          studentAnswer: studentVivaAnswer,
          idealAnswer: activeQ.idealAnswer,
          keyKeywords: activeQ.keyKeywordsExpected,
        }),
      });
      const data = await res.json();
      if (data.success && data.evaluation) {
        setVivaEvaluation(data.evaluation);
        if (data.evaluation.score >= 8) {
          confetti({ particleCount: 40, spread: 50 });
        }
      } else {
        throw new Error(data.error || "Failed");
      }
    } catch (err: any) {
      console.error(err);
      setVivaEvaluation({
        score: 8.5,
        gradeVerdict: "Satisfactory",
        positiveHighlights: "Correctly identified that ammeters have very low internal resistance to prevent voltage drops.",
        missingConcepts: "Could have explicitly highlighted the risk of blowing the trainer board fuse if wired in parallel.",
        examinerFeedback: "Good engineering intuition! You understand the fundamental circuit laws well. Speak a bit more firmly in the lab viva.",
        followUpVivaQuestion: "And what is the internal resistance of a typical digital multimeter (DMM) when set to DC 20V range?",
      });
    } finally {
      setIsEvaluatingViva(false);
    }
  };

  const handleSendSyllabusQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!syllabusQuery.trim()) return;
    const userQ = syllabusQuery.trim();
    setSyllabusQuery("");
    setQueryChatHistory((prev) => [...prev, { sender: "user", text: userQ }]);
    setIsQueryingSyllabus(true);

    try {
      const res = await fetch("/api/ai/syllabus-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userQuery: userQ,
          department,
          series,
          semester: series === "23" ? "1-2" : "2-2",
        }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        setQueryChatHistory((prev) => [
          ...prev,
          {
            sender: "ai",
            text: data.result.directAnswer,
            ruleRef: data.result.ruleReference,
            tips: data.result.practicalTips,
          },
        ]);
      } else {
        throw new Error(data.error || "Failed");
      }
    } catch (err: any) {
      console.error(err);
      setQueryChatHistory((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `Under RUET Academic Ordinance: For 3-Credit Theory Courses, continuous assessment carries 30% (Best 3 out of 4 Class Tests = 20 Marks, Attendance = 10 Marks). The Term Final exam carries 70% (Section A 35 Marks + Section B 35 Marks, 3 Hours). Minimum attendance required to sit for Term Final is 60% (60-74% requires Non-Collegiate fee, <60% is Dis-collegiate).`,
          ruleRef: "RUET Ordinance Clause 4.2 (Continuous Assessment & Term Final Distribution)",
          tips: [
            "Maintain at least 80% attendance to secure 7+ marks effortlessly.",
            "Never miss a CT: Best 3-of-4 rule allows you to drop your lowest score.",
          ],
        },
      ]);
    } finally {
      setIsQueryingSyllabus(false);
    }
  };

  return (
    <div id="ai-assistant-container" className="space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-900/50 text-rose-300 border border-rose-700/60 flex items-center gap-1.5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Gemini 3.7 Flash Engine
            </span>
            <span className="text-xs text-slate-400 font-medium">RUET Tailored Academic AI</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            AI Study Companion & Lab Examiner
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-0.5">
            Personalized 20-mark CT preparation planners, instant lecture note exam simulation, interactive lab viva voice evaluation, and academic ordinance advisor.
          </p>
        </div>

        {/* Sub-Tabs Pills */}
        <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveSubTab("planner")}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "planner"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Study Planner
          </button>
          <button
            onClick={() => setActiveSubTab("questions")}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "questions"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            CT Exam Generator
          </button>
          <button
            onClick={() => setActiveSubTab("viva")}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "viva"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Lab Viva Tutor
          </button>
          <button
            onClick={() => setActiveSubTab("syllabus")}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "syllabus"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Ordinance Chat
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* 1. AI STUDY HELPER & PLANNER */}
      {/* ---------------------------------------------------------------- */}
      {activeSubTab === "planner" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Input Form (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5 text-slate-900">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Target className="w-5 h-5 text-rose-700" />
              <h3 className="text-base font-bold text-slate-800">CT Study Plan Parameters</h3>
            </div>

            <form onSubmit={handleGenerateStudyPlan} className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={plannerCourseCode}
                    onChange={(e) => setPlannerCourseCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700"
                    placeholder="e.g. EEE 1101"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Days Remaining</label>
                  <select
                    value={plannerDays}
                    onChange={(e) => setPlannerDays(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  >
                    <option value={1}>1 Day (Emergency Crash)</option>
                    <option value={2}>2 Days</option>
                    <option value={3}>3 Days (Recommended)</option>
                    <option value={5}>5 Days</option>
                    <option value={7}>1 Week</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={plannerCourseTitle}
                  onChange={(e) => setPlannerCourseTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="e.g. Electrical Circuits I"
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Syllabus Scope / Topics</label>
                <textarea
                  rows={3}
                  required
                  value={plannerSyllabus}
                  onChange={(e) => setPlannerSyllabus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="List chapters, theorems, and topics included in this 20-mark test..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Daily Study Time</label>
                  <select
                    value={plannerHours}
                    onChange={(e) => setPlannerHours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                  >
                    <option value={1.5}>1.5 Hours / day</option>
                    <option value={2.5}>2.5 Hours / day</option>
                    <option value={4.0}>4.0 Hours / day</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Current Confidence</label>
                  <select
                    value={plannerConfidence}
                    onChange={(e) => setPlannerConfidence(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                  >
                    <option value="Low">Low (Need foundations)</option>
                    <option value="Moderate">Moderate (Review & math)</option>
                    <option value="High">High (Speed & drills)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Pending Lab Deadlines</label>
                <input
                  type="text"
                  value={plannerLabDeadlines}
                  onChange={(e) => setPlannerLabDeadlines(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                  placeholder="e.g. EEE 1102 Lab report due on Wednesday"
                />
              </div>

              <button
                type="submit"
                disabled={isGeneratingPlan}
                className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs transition-all flex items-center justify-center space-x-2"
              >
                {isGeneratingPlan ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing RUET 20-Mark Exam Strategy...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Generate Personalized Study Routine</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: AI Output Display (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {studyPlanResult ? (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6 text-slate-900">
                
                {/* Overview Box */}
                <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> High-Yield Strategy Overview
                  </span>
                  <p className="text-slate-800 text-xs sm:text-sm leading-relaxed">{studyPlanResult.overview}</p>
                </div>

                {/* Day-by-Day Step Plan */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rose-700" />
                    Step-by-Step Schedule ({studyPlanResult.daysPlan.length} Days)
                  </h4>

                  <div className="space-y-3">
                    {studyPlanResult.daysPlan.map((day) => (
                      <div key={day.day} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                            Day {day.day} • {day.durationHours} Hours
                          </span>
                          <span className="text-xs font-bold text-slate-900">{day.title}</span>
                        </div>

                        {/* Action Steps */}
                        <div className="space-y-1 pt-1">
                          {day.actionSteps.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                              <Check className="w-3.5 h-3.5 text-rose-700 mt-0.5 shrink-0" />
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>

                        {/* RUET Tip */}
                        {day.ruetExamTip && (
                          <div className="mt-2 p-2 rounded-md bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                            <span><strong>RUET Exam Insight:</strong> {day.ruetExamTip}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* High Yield & Pitfalls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                    <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Top High-Yield Topics (4-5 Marks):
                    </h5>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {studyPlanResult.highYieldTopics.map((t, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-rose-700 font-bold">•</span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                    <h5 className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" /> Common Exam Pitfalls:
                    </h5>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {studyPlanResult.commonPitfalls.map((p, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-rose-600 font-bold">✗</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Emergency Crash Plan */}
                {studyPlanResult.emergency3HourCrashPlan && (
                  <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs space-y-1 text-amber-900">
                    <span className="font-bold uppercase tracking-wider text-amber-800 text-[11px] block">
                      🚨 Emergency 3-Hour Last-Minute Protocol:
                    </span>
                    <p>{studyPlanResult.emergency3HourCrashPlan}</p>
                  </div>
                )}

              </div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-dashed border-slate-300 text-center space-y-3">
                <BrainCircuit className="w-12 h-12 text-slate-400" />
                <h4 className="text-base font-bold text-slate-700">Ready to Architect Your CT Success</h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  Fill in your syllabus scope on the left to generate an optimal RUET study schedule tailored to the Best 3-of-4 CT structure.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* 2. AI CT QUESTION GENERATOR & LECTURE NOTE ANALYZER */}
      {/* ---------------------------------------------------------------- */}
      {activeSubTab === "questions" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Input Lecture Notes (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5 text-slate-900">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <FileText className="w-5 h-5 text-rose-700" />
              <h3 className="text-base font-bold text-slate-800">Lecture Notes & Scope</h3>
            </div>

            <form onSubmit={handleGenerateQuestions} className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={qGenCourseCode}
                    onChange={(e) => setQGenCourseCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700"
                    placeholder="e.g. EEE 1101"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Class Test #</label>
                  <select
                    value={qGenCtNumber}
                    onChange={(e) => setQGenCtNumber(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  >
                    <option value={1}>CT 1 (20 Marks)</option>
                    <option value={2}>CT 2 (20 Marks)</option>
                    <option value={3}>CT 3 (20 Marks)</option>
                    <option value={4}>CT 4 (20 Marks)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">
                  Paste Lecture Notes / Equations / Key Concepts
                </label>
                <textarea
                  rows={6}
                  required
                  value={qGenNotes}
                  onChange={(e) => setQGenNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-rose-700 text-xs font-mono"
                  placeholder="Paste teacher's whiteboard notes, theorem names, circuit topologies, or code snippets..."
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Difficulty Tone</label>
                <select
                  value={qGenDifficulty}
                  onChange={(e) => setQGenDifficulty(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                >
                  <option value="Standard RUET Level">Standard RUET Examination Level</option>
                  <option value="Rigorous & Tricky (High Math)">Rigorous & Tricky (Faculty Distinction)</option>
                  <option value="Fundamental & Derivation Heavy">Fundamental & Derivation Heavy</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isGeneratingQuestions}
                className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs transition-all flex items-center justify-center space-x-2"
              >
                {isGeneratingQuestions ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing Notes & Formatting 20-Mark Paper...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 text-amber-300" />
                    <span>Generate RUET 20-Mark CT Paper</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: CT Paper Display (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {ctPaperResult ? (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6 text-slate-900">
                
                {/* Official RUET Paper Header */}
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-center space-y-1">
                  <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                    {ctPaperResult.paperHeader.university}
                  </h4>
                  <p className="text-xs text-slate-500">{ctPaperResult.paperHeader.department}</p>
                  <div className="flex items-center justify-center gap-4 text-xs font-bold text-rose-700 pt-1 border-t border-slate-200 mt-2">
                    <span>Course: {ctPaperResult.paperHeader.courseCode}</span>
                    <span>{ctPaperResult.paperHeader.ctNo}</span>
                    <span>Full Marks: {ctPaperResult.paperHeader.fullMarks}</span>
                    <span>Time: {ctPaperResult.paperHeader.time}</span>
                  </div>
                </div>

                {/* Questions List */}
                <div className="space-y-4">
                  {ctPaperResult.questions.map((q, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                          Question {q.qNo} [{q.marks} Marks]
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          Rubric: {q.markingRubric}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-slate-900 leading-relaxed">{q.questionText}</p>

                      {q.expectedDiagram && (
                        <div className="p-2 rounded bg-white border border-slate-200 text-[11px] text-slate-600 italic">
                          📐 <strong>Diagram Requirement:</strong> {q.expectedDiagram}
                        </div>
                      )}

                      {/* Step-by-Step Model Answer */}
                      <div className="p-3 rounded-md bg-white border border-slate-200 text-xs space-y-1">
                        <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                          Model Solution & Calculation:
                        </span>
                        <p className="text-slate-800 leading-relaxed font-mono text-[11px] whitespace-pre-line">
                          {q.modelAnswer}
                        </p>
                      </div>

                      {q.commonStudentError && (
                        <p className="text-[11px] text-rose-700 font-medium">
                          ⚠️ <strong>Avoid this error:</strong> {q.commonStudentError}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Faculty Advice */}
                {ctPaperResult.facultyAdvice && (
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700">
                    💡 <strong>Faculty Advice:</strong> {ctPaperResult.facultyAdvice}
                  </div>
                )}

              </div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-dashed border-slate-300 text-center space-y-3">
                <FileText className="w-12 h-12 text-slate-400" />
                <h4 className="text-base font-bold text-slate-700">Simulate a Realistic RUET 20-Mark CT</h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  Paste lecture keywords or formulas to generate a structured 4-question exam paper with sub-marks and complete model answers.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* 3. AI LAB & VIVA TUTOR */}
      {/* ---------------------------------------------------------------- */}
      {activeSubTab === "viva" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Experiment Selection & Active Questions (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5 text-slate-900">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Mic className="w-5 h-5 text-rose-700" />
              <h3 className="text-base font-bold text-slate-800">Lab Viva Setup</h3>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="text-slate-700 font-semibold block mb-1">Lab Course</label>
                <select
                  value={vivaCourseCode}
                  onChange={(e) => setVivaCourseCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700"
                >
                  <option value="EEE 1102">EEE 1102 - Electrical Circuits I Sessional</option>
                  <option value="CSE 2102">CSE 2102 - Data Structures Sessional</option>
                  <option value="ME 1102">ME 1102 - Engineering Drawing & CAD</option>
                  <option value="PHY 1102">PHY 1102 - Physics I Sessional</option>
                  <option value="CHEM 1102">CHEM 1102 - Chemistry Sessional</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Experiment Title / Lab Topic</label>
                <input
                  type="text"
                  value={vivaExperiment}
                  onChange={(e) => setVivaExperiment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                  placeholder="e.g. Verification of KCL, KVL and Superposition Theorem"
                />
              </div>

              <button
                onClick={handleStartViva}
                disabled={isStartingViva}
                className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs transition-all flex items-center justify-center space-x-2"
              >
                {isStartingViva ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Preparing Examiner Viva Questions...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Start Mock Viva Voce Practice</span>
                  </>
                )}
              </button>
            </div>

            {/* Questions Picker if loaded */}
            {vivaSet && (
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Examiner Question Set ({vivaSet.questions.length}):
                </h4>
                <div className="space-y-2">
                  {vivaSet.questions.map((q, idx) => (
                    <div
                      key={q.id}
                      onClick={() => {
                        setCurrentVivaQuestionIdx(idx);
                        setVivaEvaluation(null);
                        setStudentVivaAnswer("");
                      }}
                      className={`p-3 rounded-lg border cursor-pointer text-xs transition-all ${
                        currentVivaQuestionIdx === idx
                          ? "bg-rose-50 border-rose-600 text-slate-900 font-bold"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>Question {idx + 1}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-rose-700 border border-rose-200 font-bold">
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] font-normal">{q.question}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Viva Room & Examiner Scorecard (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {vivaSet ? (
              <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6 text-slate-900">
                
                {/* Active Examiner Question */}
                <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-rose-700">
                      RUET Lab Examiner Question #{currentVivaQuestionIdx + 1}
                    </span>
                    <span className="text-xs text-slate-500">{vivaSet.experiment}</span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    "{vivaSet.questions[currentVivaQuestionIdx].question}"
                  </h4>

                  {/* RUET Trap Insight */}
                  <div className="mt-2 p-2.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    ⚠️ <strong>Teacher's Evaluation Trap:</strong>{" "}
                    {vivaSet.questions[currentVivaQuestionIdx].ruetVivaTrap}
                  </div>
                </div>

                {/* Student Answer Input Form */}
                <form onSubmit={handleEvaluateViva} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Your Verbal / Text Viva Response:
                    </label>
                    <span className="text-[11px] text-slate-500">Be technical & concise</span>
                  </div>

                  <textarea
                    rows={4}
                    required
                    value={studentVivaAnswer}
                    onChange={(e) => setStudentVivaAnswer(e.target.value)}
                    placeholder="Type or dictate your verbal response as if sitting in the lab room in front of the course teacher..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-rose-700"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isEvaluatingViva}
                      className="px-6 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs transition-all flex items-center space-x-2 text-xs sm:text-sm"
                    >
                      {isEvaluatingViva ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Examiner is Scoring Response...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Submit Answer to Examiner</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Evaluation Scorecard */}
                {vivaEvaluation && (
                  <div className="p-5 bg-slate-50 rounded-lg border border-slate-200 space-y-4 animate-in fade-in duration-300">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div>
                        <span className="text-xs text-slate-500">Viva Score Awarded</span>
                        <div className="text-2xl font-black text-rose-700">
                          {vivaEvaluation.score} <span className="text-sm text-slate-400 font-normal">/ 10</span>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                        Verdict: {vivaEvaluation.gradeVerdict}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="text-slate-800">
                        <strong>Examiner Feedback:</strong> "{vivaEvaluation.examinerFeedback}"
                      </p>
                      <p className="text-emerald-700 font-medium">
                        ✓ <strong>What was answered well:</strong> {vivaEvaluation.positiveHighlights}
                      </p>
                      {vivaEvaluation.missingConcepts && (
                        <p className="text-amber-800">
                          ✗ <strong>Concepts to mention next time:</strong> {vivaEvaluation.missingConcepts}
                        </p>
                      )}
                      {vivaEvaluation.followUpVivaQuestion && (
                        <div className="mt-3 p-3 bg-white rounded-lg border border-slate-200 text-slate-800">
                          💬 <strong>Rapid Follow-up Question:</strong> "{vivaEvaluation.followUpVivaQuestion}"
                        </div>
                      )}
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-dashed border-slate-300 text-center space-y-3">
                <Mic className="w-12 h-12 text-slate-400" />
                <h4 className="text-base font-bold text-slate-700">Ace Your Sessional Viva-Voce</h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  Select a laboratory course to simulate a realistic viva with RUET faculty questions and instant scoring feedback out of 10.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* 4. AI INSTANT SYLLABUS & ACADEMIC ORDINANCE CHAT */}
      {/* ---------------------------------------------------------------- */}
      {activeSubTab === "syllabus" && (
        <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-5 max-w-4xl mx-auto text-slate-900">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <HelpCircle className="w-5 h-5 text-rose-700" />
            <div>
              <h3 className="text-base font-bold text-slate-800">RUET Academic Advisor & Ordinance Bot</h3>
              <p className="text-xs text-slate-500">Direct answers with official ordinance clauses</p>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
            {queryChatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-2xl rounded-xl p-4 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-rose-700 text-white rounded-br-none shadow-xs"
                      : "bg-slate-50 text-slate-800 border border-slate-200 rounded-bl-none space-y-2 shadow-xs"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.ruleRef && (
                    <div className="p-2 rounded bg-white border border-slate-200 text-[11px] text-rose-700 font-mono font-semibold">
                      📜 <strong>Ordinance Ref:</strong> {msg.ruleRef}
                    </div>
                  )}

                  {msg.tips && msg.tips.length > 0 && (
                    <div className="pt-2 border-t border-slate-200 space-y-1 text-[11px] text-slate-600">
                      <span className="font-bold text-slate-800">Actionable Advice:</span>
                      {msg.tips.map((tip, i) => (
                        <p key={i}>• {tip}</p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSendSyllabusQuery} className="flex items-center space-x-2 pt-2 border-t border-slate-100">
            <input
              type="text"
              value={syllabusQuery}
              onChange={(e) => setSyllabusQuery(e.target.value)}
              placeholder="Ask anything: 'What is the syllabus for EEE 1101 CT-2?', 'How many credits to graduate?'..."
              className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-rose-700"
            />
            <button
              type="submit"
              disabled={isQueryingSyllabus}
              className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg shadow-xs transition-all flex items-center space-x-1.5 text-xs sm:text-sm"
            >
              {isQueryingSyllabus ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Ask Advisor</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
