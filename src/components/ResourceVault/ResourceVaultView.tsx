import React, { useState, useEffect, useMemo } from "react";
import { UserRole, DepartmentCode, SeriesNumber, SectionName, CourseCurriculum, QuestionBankItem, ResourceMaterial } from "../../types.js";
import { RUET_COURSES_CURRICULUM, RUET_QUESTION_BANK, RUET_COURSE_MATERIALS } from "../../data/ruetData.js";
import { 
  BookOpen, 
  Calculator, 
  FileText, 
  Download, 
  CheckCircle2, 
  Award, 
  HelpCircle, 
  Layers,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Search,
  Copy,
  Check,
  Eye,
  X,
  Filter,
  Clock,
  User,
  Bookmark,
  FileCode,
  SlidersHorizontal,
  ArrowUpRight,
  ExternalLink,
  GraduationCap
} from "lucide-react";

interface ResourceVaultViewProps {
  userRole: UserRole;
  department: DepartmentCode;
  series: SeriesNumber;
  section: SectionName;
}

interface SeriesAcademicMeta {
  year: 1 | 2 | 3 | 4;
  yearLabel: string;
  yearShort: string;
  badge: string;
  defaultSemesters: string[];
  oddSem: string;
  evenSem: string;
  desc: string;
}

const getSeriesAcademicMeta = (seriesStr: string): SeriesAcademicMeta => {
  switch (seriesStr) {
    case "25":
      return {
        year: 1,
        yearLabel: "1st Year (Freshers)",
        yearShort: "1st Year",
        badge: "1-1 & 1-2 Foundation",
        defaultSemesters: ["1-1", "1-2"],
        oddSem: "1-1",
        evenSem: "1-2",
        desc: "Verified 1st Year (1-1 & 1-2) syllabi, past RUET term final exam papers with faculty solution highlights, lecture slides, and official lab manuals for Series '25.",
      };
    case "24":
      return {
        year: 2,
        yearLabel: "2nd Year (Sophomores)",
        yearShort: "2nd Year",
        badge: "2-1 & 2-2 Core Engineering",
        defaultSemesters: ["2-1", "2-2"],
        oddSem: "2-1",
        evenSem: "2-2",
        desc: "Verified 2nd Year (2-1 & 2-2) core engineering syllabi, past RUET term final papers with faculty solutions, lecture slides, and lab manuals for Series '24.",
      };
    case "23":
      return {
        year: 3,
        yearLabel: "3rd Year (Juniors)",
        yearShort: "3rd Year",
        badge: "3-1 & 3-2 Specialized Engineering",
        defaultSemesters: ["3-1", "3-2"],
        oddSem: "3-1",
        evenSem: "3-2",
        desc: "Verified 3rd Year (3-1 & 3-2) specialized engineering syllabi, past exam papers with solutions, DSP & Microprocessor slides, and lab manuals for Series '23.",
      };
    case "22":
    case "21":
    case "20":
    default:
      return {
        year: 4,
        yearLabel: "4th Year (Seniors & Final Year)",
        yearShort: "4th Year",
        badge: "4-1 & 4-2 Capstone & Advanced",
        defaultSemesters: ["4-1", "4-2"],
        oddSem: "4-1",
        evenSem: "4-2",
        desc: `Verified 4th Year (4-1 & 4-2) advanced engineering syllabi, past exam papers, VLSI & Power System Protection slides, and lab manuals for Series '${seriesStr}.`,
      };
  }
};

export const ResourceVaultView: React.FC<ResourceVaultViewProps> = ({
  department,
  series,
}) => {
  const [activeTab, setActiveTab] = useState<"curriculum" | "simulator" | "questionbank" | "materials">("curriculum");
  const [selectedSemester, setSelectedSemester] = useState<"all-series" | "odd" | "even" | "all-degree">("all-series");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Curriculum specific filters
  const [courseTypeFilter, setCourseTypeFilter] = useState<"all" | "theory" | "sessional">("all");
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>({});
  
  // Question Bank specific filters & modals
  const [examTypeFilter, setExamTypeFilter] = useState<string>("all");
  const [selectedQuestionModal, setSelectedQuestionModal] = useState<QuestionBankItem | null>(null);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  // Materials specific filters & modals
  const [materialTypeFilter, setMaterialTypeFilter] = useState<string>("all");
  const [previewMaterialModal, setPreviewMaterialModal] = useState<ResourceMaterial | null>(null);

  // Series academic metadata
  const seriesMeta = getSeriesAcademicMeta(series);
  const isSeries25 = series === "25";

  // Grade & Mark Distribution Calculator State (RUET 3-Credit Theory standard)
  const [calcCourse, setCalcCourse] = useState("EEE 1101");
  const [ct1, setCt1] = useState<number>(18);
  const [ct2, setCt2] = useState<number>(16);
  const [ct3, setCt3] = useState<number>(19);
  const [ct4, setCt4] = useState<number>(14);
  const [attendancePercentage, setAttendancePercentage] = useState<number>(92);
  const [termFinalSecA, setTermFinalSecA] = useState<number>(28); // out of 35
  const [termFinalSecB, setTermFinalSecB] = useState<number>(29); // out of 35

  // Reset semester selection and active simulator course on series change
  useEffect(() => {
    setSelectedSemester("all-series");
    if (series === "25") setCalcCourse("EEE 1101");
    else if (series === "24") setCalcCourse("EEE 2101");
    else if (series === "23") setCalcCourse("EEE 3101");
    else setCalcCourse("EEE 4101");
  }, [series]);

  // RUET CT Calculation: Best 3 out of 4 (Total 20 marks)
  const allCTs = [ct1, ct2, ct3, ct4].sort((a, b) => b - a);
  const best3Sum = allCTs[0] + allCTs[1] + allCTs[2];
  const best3Average = Number((best3Sum / 3).toFixed(2)); // Out of 20

  // RUET Attendance Mark Scale (Out of 10)
  let attendanceMark = 0;
  if (attendancePercentage >= 95) attendanceMark = 10;
  else if (attendancePercentage >= 90) attendanceMark = 9;
  else if (attendancePercentage >= 85) attendanceMark = 8;
  else if (attendancePercentage >= 80) attendanceMark = 7;
  else if (attendancePercentage >= 75) attendanceMark = 6;
  else if (attendancePercentage >= 70) attendanceMark = 5;
  else if (attendancePercentage >= 65) attendanceMark = 4;
  else if (attendancePercentage >= 60) attendanceMark = 3;
  else attendanceMark = 0; // Dis-collegiate in RUET

  // Continuous Assessment = CT (20) + Attendance (10) = 30 Marks
  const continuousTotal = best3Average + attendanceMark;
  const termFinalTotal = termFinalSecA + termFinalSecB; // Out of 70
  const grandTotal = Number((continuousTotal + termFinalTotal).toFixed(1)); // Out of 100

  // RUET Official Grading System
  let gradeLetter = "F";
  let gradePoint = 0.0;
  if (grandTotal >= 80) { gradeLetter = "A+"; gradePoint = 4.0; }
  else if (grandTotal >= 75) { gradeLetter = "A"; gradePoint = 3.75; }
  else if (grandTotal >= 70) { gradeLetter = "A-"; gradePoint = 3.50; }
  else if (grandTotal >= 65) { gradeLetter = "B+"; gradePoint = 3.25; }
  else if (grandTotal >= 60) { gradeLetter = "B"; gradePoint = 3.00; }
  else if (grandTotal >= 55) { gradeLetter = "B-"; gradePoint = 2.75; }
  else if (grandTotal >= 50) { gradeLetter = "C+"; gradePoint = 2.50; }
  else if (grandTotal >= 45) { gradeLetter = "C"; gradePoint = 2.25; }
  else if (grandTotal >= 40) { gradeLetter = "D"; gradePoint = 2.00; }
  else { gradeLetter = "F"; gradePoint = 0.00; }

  // Courses matching the active series / semester range for the Simulator
  const simulatorCourses = useMemo(() => {
    const matching = RUET_COURSES_CURRICULUM.filter((c) => {
      if (isSeries25) return c.semester === "1-1" || c.semester === "1-2";
      return seriesMeta.defaultSemesters.includes(c.semester);
    });
    return matching.length > 0 ? matching : RUET_COURSES_CURRICULUM;
  }, [isSeries25, seriesMeta]);

  // Filter courses based on dynamic Series mapping, semester toggle, search, and type
  const filteredCourses = useMemo(() => {
    return RUET_COURSES_CURRICULUM.filter((c) => {
      // If Series '25, strictly forbid any 2nd, 3rd, or 4th year courses
      if (isSeries25 && c.semester !== "1-1" && c.semester !== "1-2") return false;

      // Semester selection
      if (selectedSemester === "all-series") {
        if (!seriesMeta.defaultSemesters.includes(c.semester)) return false;
      } else if (selectedSemester === "odd") {
        if (c.semester !== seriesMeta.oddSem) return false;
      } else if (selectedSemester === "even") {
        if (c.semester !== seriesMeta.evenSem) return false;
      } else if (selectedSemester === "all-degree") {
        if (isSeries25 && c.semester !== "1-1" && c.semester !== "1-2") return false;
      }
      
      // Course type
      if (courseTypeFilter !== "all" && c.type !== courseTypeFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = c.courseCode.toLowerCase().includes(q);
        const matchTitle = c.courseTitle.toLowerCase().includes(q);
        const matchDesc = c.description.toLowerCase().includes(q);
        const matchTopic = c.syllabusTopics.some((t) => t.toLowerCase().includes(q));
        if (!matchCode && !matchTitle && !matchDesc && !matchTopic) return false;
      }

      return true;
    });
  }, [seriesMeta, isSeries25, selectedSemester, courseTypeFilter, searchQuery]);

  // Filter Question Bank
  const filteredQuestions = useMemo(() => {
    return RUET_QUESTION_BANK.filter((q) => {
      // If Series '25, strictly only 1-1 and 1-2
      if (isSeries25 && q.semester !== "1-1" && q.semester !== "1-2") return false;

      // Semester selection
      if (selectedSemester === "all-series") {
        if (!seriesMeta.defaultSemesters.includes(q.semester)) return false;
      } else if (selectedSemester === "odd") {
        if (q.semester !== seriesMeta.oddSem) return false;
      } else if (selectedSemester === "even") {
        if (q.semester !== seriesMeta.evenSem) return false;
      } else if (selectedSemester === "all-degree") {
        if (isSeries25 && q.semester !== "1-1" && q.semester !== "1-2") return false;
      }

      // Exam type
      if (examTypeFilter !== "all" && q.examType !== examTypeFilter) return false;

      // Search
      if (searchQuery.trim()) {
        const s = searchQuery.toLowerCase();
        const matchCode = q.courseCode.toLowerCase().includes(s);
        const matchTitle = q.courseTitle.toLowerCase().includes(s);
        const matchQuestions = q.sampleQuestions.some((item) => item.toLowerCase().includes(s));
        if (!matchCode && !matchTitle && !matchQuestions) return false;
      }

      return true;
    });
  }, [seriesMeta, isSeries25, selectedSemester, examTypeFilter, searchQuery]);

  // Filter Course Materials & Slides
  const filteredMaterials = useMemo(() => {
    return RUET_COURSE_MATERIALS.filter((m) => {
      // If Series '25, strictly only 1-1 and 1-2
      if (isSeries25 && m.semester !== "1-1" && m.semester !== "1-2") return false;

      // Semester selection
      if (selectedSemester === "all-series") {
        if (!seriesMeta.defaultSemesters.includes(m.semester)) return false;
      } else if (selectedSemester === "odd") {
        if (m.semester !== seriesMeta.oddSem) return false;
      } else if (selectedSemester === "even") {
        if (m.semester !== seriesMeta.evenSem) return false;
      } else if (selectedSemester === "all-degree") {
        if (isSeries25 && m.semester !== "1-1" && m.semester !== "1-2") return false;
      }

      // Material type
      if (materialTypeFilter !== "all" && m.type !== materialTypeFilter) return false;

      // Search
      if (searchQuery.trim()) {
        const s = searchQuery.toLowerCase();
        const matchCode = m.courseCode.toLowerCase().includes(s);
        const matchTitle = m.title.toLowerCase().includes(s);
        const matchAuthor = m.authorTeacher.toLowerCase().includes(s);
        const matchTopics = m.topicsCovered?.some((t) => t.toLowerCase().includes(s));
        if (!matchCode && !matchTitle && !matchAuthor && !matchTopics) return false;
      }

      return true;
    });
  }, [seriesMeta, isSeries25, selectedSemester, materialTypeFilter, searchQuery]);

  const toggleTopicCompleted = (topicKey: string) => {
    setCompletedTopics((prev) => ({
      ...prev,
      [topicKey]: !prev[topicKey],
    }));
  };

  const handleCopyQuestionPaper = (qb: QuestionBankItem) => {
    const text = `RUET Question Bank: ${qb.courseCode} - ${qb.courseTitle}\nExam: ${qb.examType} (${qb.series}, Year: ${qb.year})\n\n` + 
      qb.sampleQuestions.join("\n\n");
    navigator.clipboard.writeText(text);
    setCopiedId(qb.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const triggerDownload = (fileName: string) => {
    setDownloadToast(`Downloading ${fileName}...`);
    setTimeout(() => {
      setDownloadToast(null);
    }, 3000);
  };

  return (
    <div id="resource-vault-container" className="space-y-6">
      {/* Toast Notification */}
      {downloadToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Download className="w-4 h-4 text-rose-400 animate-bounce" />
          <span className="text-xs font-semibold">{downloadToast}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-900/50 text-rose-300 border border-rose-700/60 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              RUET Resource Vault
            </span>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-950/70 text-emerald-300 border border-emerald-800/60">
              Series '{series} • {seriesMeta.yearLabel}
            </span>
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">• Official Undergraduate Ordinance</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1.5">
            Academic Vault, Curriculum & Mark Engine
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-0.5">
            {seriesMeta.desc}
          </p>
        </div>

        {/* Global Vault Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search course, topic (e.g., Thevenin), or slides..."
            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-rose-500 placeholder:text-slate-500"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Semester Selector & Global Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        {/* Main Tab Switcher */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveTab("curriculum")}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              activeTab === "curriculum"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Curriculum & Syllabi</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === "curriculum" ? "bg-rose-900/60 text-rose-200" : "bg-slate-200 text-slate-700"}`}>
              {filteredCourses.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("questionbank")}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              activeTab === "questionbank"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Verified Question Bank</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === "questionbank" ? "bg-rose-900/60 text-rose-200" : "bg-slate-200 text-slate-700"}`}>
              {filteredQuestions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("materials")}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              activeTab === "materials"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Lecture Slides & Lab Manuals</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === "materials" ? "bg-rose-900/60 text-rose-200" : "bg-slate-200 text-slate-700"}`}>
              {filteredMaterials.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("simulator")}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              activeTab === "simulator"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Mark & CGPA Simulator</span>
          </button>
        </div>

        {/* Dynamic Semester Filter based on Active Series */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg self-start sm:self-auto border border-slate-200 text-xs">
          <span className="text-[11px] font-bold text-slate-500 px-2 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Semester:
          </span>
          <button
            onClick={() => setSelectedSemester("all-series")}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              selectedSemester === "all-series"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All {seriesMeta.yearShort}
          </button>
          <button
            onClick={() => setSelectedSemester("odd")}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              selectedSemester === "odd"
                ? "bg-white text-rose-700 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {seriesMeta.oddSem} (Current)
          </button>
          <button
            onClick={() => setSelectedSemester("even")}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              selectedSemester === "even"
                ? "bg-white text-rose-700 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {seriesMeta.evenSem} (Upcoming)
          </button>
          {!isSeries25 && (
            <button
              onClick={() => setSelectedSemester("all-degree")}
              className={`px-2 py-1 rounded-md font-medium transition-all ${
                selectedSemester === "all-degree"
                  ? "bg-white text-rose-700 shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              All (1-1 to 4-2)
            </button>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: Curriculum & Syllabi */}
      {/* ========================================================================= */}
      {activeTab === "curriculum" && (
        <div className="space-y-5">
          {/* Sub Filter: Course Type */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">Course Category:</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCourseTypeFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    courseTypeFilter === "all"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  All ({filteredCourses.length})
                </button>
                <button
                  onClick={() => setCourseTypeFilter("theory")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    courseTypeFilter === "theory"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Theory Courses (3.0 cr / 2.0 cr)
                </button>
                <button
                  onClick={() => setCourseTypeFilter("sessional")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    courseTypeFilter === "sessional"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Sessional / Labs (1.5 cr / 0.75 cr)
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Showing official RUET syllabi for <strong>Series '{series} ({seriesMeta.yearLabel})</strong>
            </div>
          </div>

          {/* Course Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredCourses.map((course) => {
              const completedCount = course.syllabusTopics.filter(
                (t) => completedTopics[`${course.courseCode}-${t}`]
              ).length;
              const progressPct = Math.round((completedCount / course.syllabusTopics.length) * 100);

              return (
                <div
                  key={course.courseCode}
                  className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-mono">
                            {course.courseCode}
                          </span>
                          <span className="text-xs text-slate-500 font-semibold">
                            {course.credit} Credits • {course.type === "theory" ? "Theory (3 Hrs/Week)" : "Sessional Lab (3 Hrs/Week)"}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-1.5">{course.courseTitle}</h3>
                      </div>
                      
                      <div className="text-right shrink-0">
                        <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          Semester {course.semester}
                        </span>
                        <div className="text-[10px] text-slate-400 font-medium mt-1">
                          Dept: {course.department}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-600 leading-relaxed">{course.description}</p>

                    {/* RUET Evaluation Schema */}
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
                        <span>RUET Evaluation Matrix:</span>
                        <span className="text-rose-700 font-semibold">
                          {course.type === "theory" ? "30% Continuous + 70% Term Final" : "100% Sessional Continuous Assessment"}
                        </span>
                      </div>
                      {course.type === "theory" ? (
                        <div className="text-slate-600 space-y-0.5 text-[11px]">
                          <p>• <strong>Class Tests:</strong> {course.markDistribution.ctWeightage || "20 Marks (Best 3 of 4 CTs)"}</p>
                          <p>• <strong>Attendance:</strong> {course.markDistribution.attendanceWeightage || "10 Marks (>=95%: 10, 90%: 9, ...)"}</p>
                          <p>• <strong>Term Final Exam:</strong> 70 Marks (Section A: 35 + Section B: 35, 3 Hours)</p>
                        </div>
                      ) : (
                        <div className="text-slate-600 space-y-0.5 text-[11px]">
                          <p>• <strong>Lab Performance:</strong> {course.markDistribution.labPerformance || "25 Marks (Weekly active performance)"}</p>
                          <p>• <strong>Lab Reports & Quiz:</strong> {course.markDistribution.labQuizReport || "50 Marks (25 Marks Reports + 25 Marks Quiz)"}</p>
                          <p>• <strong>Viva-Voce:</strong> {course.markDistribution.ctWeightage || "25 Marks (Oral defense)"}</p>
                        </div>
                      )}
                    </div>

                    {/* Interactive Syllabus Checkpoints */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-rose-700" />
                          Core Syllabus Scope & Study Checkpoints:
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          {completedCount}/{course.syllabusTopics.length} Covered ({progressPct}%)
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-emerald-600 h-1.5 transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>

                      <div className="space-y-1.5 pl-0.5 pt-1">
                        {course.syllabusTopics.map((topic, idx) => {
                          const topicKey = `${course.courseCode}-${topic}`;
                          const isDone = completedTopics[topicKey];

                          return (
                            <button
                              key={idx}
                              onClick={() => toggleTopicCompleted(topicKey)}
                              className={`w-full flex items-start gap-2.5 p-2 rounded-lg text-left text-xs transition-all border ${
                                isDone 
                                  ? "bg-emerald-50/60 border-emerald-200 text-emerald-900" 
                                  : "bg-white hover:bg-slate-50 border-slate-100 text-slate-700"
                              }`}
                            >
                              <div className={`w-4 h-4 rounded mt-0.5 shrink-0 flex items-center justify-center border transition-all ${
                                isDone 
                                  ? "bg-emerald-600 border-emerald-600 text-white" 
                                  : "border-slate-300 bg-white"
                              }`}>
                                {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <span className={`leading-snug ${isDone ? "line-through text-slate-500" : ""}`}>
                                {topic}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400">AB-2 EEE Curriculum Syndicate</span>
                    <button
                      onClick={() => {
                        setActiveTab("questionbank");
                        setSearchQuery(course.courseCode);
                      }}
                      className="flex items-center space-x-1 text-rose-700 hover:text-rose-800 font-semibold"
                    >
                      <span>Find Past Exam Papers</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredCourses.length === 0 && (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-2">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-base font-bold text-slate-800">No courses match your query</h4>
              <p className="text-xs text-slate-500">Try searching for course codes like "EEE 1101", "MATH 1101", or "PHY 1101".</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: Verified Question Bank */}
      {/* ========================================================================= */}
      {activeTab === "questionbank" && (
        <div className="space-y-5">
          {/* Exam Type Sub-filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-rose-700" /> Filter by Exam:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setExamTypeFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    examTypeFilter === "all"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  All Exams ({filteredQuestions.length})
                </button>
                <button
                  onClick={() => setExamTypeFilter("Term Final (Section A)")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    examTypeFilter === "Term Final (Section A)"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Term Final (Sec A)
                </button>
                <button
                  onClick={() => setExamTypeFilter("Term Final (Section B)")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    examTypeFilter === "Term Final (Section B)"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Term Final (Sec B)
                </button>
                <button
                  onClick={() => setExamTypeFilter("Class Test (CT)")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    examTypeFilter === "Class Test (CT)"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Class Tests (CT-1 to CT-4)
                </button>
                <button
                  onClick={() => setExamTypeFilter("Sessional Viva-Voce")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    examTypeFilter === "Sessional Viva-Voce"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Sessional Lab Viva
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Verified RUET engineering exam papers archive
            </div>
          </div>

          {/* Question Bank Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredQuestions.map((qb) => {
              const isSolutionOpen = expandedSolutions[qb.id];

              return (
                <div
                  key={qb.id}
                  className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-mono">
                            {qb.courseCode}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {qb.examType}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-1.5">{qb.courseTitle}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {qb.series} • Exam Year {qb.year} • Semester {qb.semester}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified
                        </span>
                        {qb.downloadsCount && (
                          <span className="text-[10px] text-slate-400 font-mono">
                            {qb.downloadsCount} downloads
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Sample Exam Questions List */}
                    <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-700 uppercase tracking-wider">
                          Sample RUET Exam Questions:
                        </span>
                        <button
                          onClick={() => handleCopyQuestionPaper(qb)}
                          className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-medium transition-all"
                        >
                          {copiedId === qb.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-emerald-600 font-bold">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Questions</span>
                            </>
                          )}
                        </button>
                      </div>

                      <ul className="space-y-1.5 text-xs text-slate-800">
                        {qb.sampleQuestions.map((q, idx) => (
                          <li key={idx} className="font-mono text-[11.5px] bg-white p-2 rounded border border-slate-200/80 leading-relaxed">
                            {q}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Solution Highlights & Key Hints Accordion */}
                    {qb.solutionHighlights && qb.solutionHighlights.length > 0 && (
                      <div className="space-y-2">
                        <button
                          onClick={() => setExpandedSolutions((prev) => ({ ...prev, [qb.id]: !prev[qb.id] }))}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-rose-50/70 hover:bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold transition-all"
                        >
                          <span className="flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-rose-700" />
                            {isSolutionOpen ? "Hide Solution Highlights & Steps" : "Show Faculty Solution Highlights & Steps"}
                          </span>
                          {isSolutionOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        {isSolutionOpen && (
                          <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200 text-xs space-y-1.5 animate-in fade-in duration-200">
                            <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                              Key Derivation & Numerical Notes:
                            </span>
                            <ul className="space-y-1 text-amber-950 font-mono text-[11px]">
                              {qb.solutionHighlights.map((sol, sIdx) => (
                                <li key={sIdx} className="flex items-start gap-1.5">
                                  <span className="text-amber-700 font-bold shrink-0">✓</span>
                                  <span>{sol}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <span className="text-xs font-mono text-slate-400">{qb.fileSize}</span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedQuestionModal(qb)}
                        className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Full Paper</span>
                      </button>

                      <button
                        onClick={() => triggerDownload(`${qb.courseCode}_${qb.examType.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`)}
                        className="flex items-center space-x-1 px-3.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shadow-xs transition-all"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredQuestions.length === 0 && (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-base font-bold text-slate-800">No question papers found for this filter</h4>
              <p className="text-xs text-slate-500">Try selecting "All Exams" or search for another 1st year course.</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: Lecture Slides & Lab Manuals */}
      {/* ========================================================================= */}
      {activeTab === "materials" && (
        <div className="space-y-5">
          {/* Sub Filter: Material Type */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                <Bookmark className="w-3.5 h-3.5 text-rose-700" /> Material Category:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setMaterialTypeFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    materialTypeFilter === "all"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  All ({filteredMaterials.length})
                </button>
                <button
                  onClick={() => setMaterialTypeFilter("Slide")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    materialTypeFilter === "Slide"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Lecture Slides
                </button>
                <button
                  onClick={() => setMaterialTypeFilter("Lab Manual")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    materialTypeFilter === "Lab Manual"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Official Lab Manuals
                </button>
                <button
                  onClick={() => setMaterialTypeFilter("Formula Sheet")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    materialTypeFilter === "Formula Sheet"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Formula & Cheat Sheets
                </button>
                <button
                  onClick={() => setMaterialTypeFilter("Code / CAD Template")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    materialTypeFilter === "Code / CAD Template"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  C Code & AutoCAD Packs
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Verified RUET faculty course repositories
            </div>
          </div>

          {/* Materials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredMaterials.map((mat) => (
              <div
                key={mat.id}
                className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 font-mono">
                          {mat.courseCode}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                          {mat.type}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          Sem {mat.semester}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">{mat.title}</h3>
                    </div>

                    {mat.downloadsCount && (
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">
                        {mat.downloadsCount} downloads
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Author / Faculty: <strong>{mat.authorTeacher}</strong></span>
                  </div>

                  {/* Topics Covered Box */}
                  {mat.topicsCovered && mat.topicsCovered.length > 0 && (
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                        Included Key Modules & Experiments:
                      </span>
                      <ul className="space-y-1 text-slate-600 text-[11.5px]">
                        {mat.topicsCovered.map((t, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-rose-700 font-bold">•</span>
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                  <div className="text-[11px] text-slate-400 space-x-1">
                    <span>{mat.fileSize}</span>
                    <span>•</span>
                    <span>{mat.updatedAt}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPreviewMaterialModal(mat)}
                      className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      onClick={() => triggerDownload(mat.linkText)}
                      className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shadow-xs transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredMaterials.length === 0 && (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-2">
              <Download className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-base font-bold text-slate-800">No course materials match this query</h4>
              <p className="text-xs text-slate-500">Try searching for different keywords or select "All Materials".</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: Interactive RUET Mark & Grade Simulator */}
      {/* ========================================================================= */}
      {activeTab === "simulator" && (
        <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-7">
          <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-rose-700" />
                RUET 100-Mark Scale & CGPA Forecaster
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Simulate your 30% Continuous Assessment (Best 3 of 4 CTs + Attendance) against Term Final targets to pinpoint exactly what score is required for an A+ (4.00) or A (3.75).
              </p>
            </div>

            {/* Course Selector for Simulator */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-600 shrink-0">Simulating Course:</label>
              <select
                value={calcCourse}
                onChange={(e) => setCalcCourse(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-rose-700"
              >
                {simulatorCourses
                  .filter((c) => c.type === "theory")
                  .map((c) => (
                    <option key={c.courseCode} value={c.courseCode}>
                      {c.courseCode}: {c.courseTitle} (Sem {c.semester})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Inputs Column (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* CT Inputs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Class Test Scores (Out of 20 Each)
                  </label>
                  <span className="text-xs text-rose-700 font-semibold">
                    Best 3 Average: <strong>{best3Average} / 20</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <span className="text-[11px] text-slate-500 font-medium">CT 1</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={ct1}
                      onChange={(e) => setCt1(Math.min(20, Math.max(0, Number(e.target.value))))}
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-center font-bold text-slate-900 focus:outline-none focus:border-rose-700 text-sm"
                    />
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <span className="text-[11px] text-slate-500 font-medium">CT 2</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={ct2}
                      onChange={(e) => setCt2(Math.min(20, Math.max(0, Number(e.target.value))))}
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-center font-bold text-slate-900 focus:outline-none focus:border-rose-700 text-sm"
                    />
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <span className="text-[11px] text-slate-500 font-medium">CT 3</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={ct3}
                      onChange={(e) => setCt3(Math.min(20, Math.max(0, Number(e.target.value))))}
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-center font-bold text-slate-900 focus:outline-none focus:border-rose-700 text-sm"
                    />
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <span className="text-[11px] text-slate-500 font-medium">CT 4</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={ct4}
                      onChange={(e) => setCt4(Math.min(20, Math.max(0, Number(e.target.value))))}
                      className="w-full bg-white border border-slate-300 rounded p-1.5 text-center font-bold text-slate-900 focus:outline-none focus:border-rose-700 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Attendance Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-slate-700 uppercase tracking-wider">
                    Class Attendance Percentage
                  </label>
                  <span className="font-bold text-rose-700">
                    {attendancePercentage}% ➔ {attendanceMark} / 10 Marks
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={attendancePercentage}
                  onChange={(e) => setAttendancePercentage(Number(e.target.value))}
                  className="w-full accent-rose-700 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>60% (3 Marks / Non-coll)</span>
                  <span>75% (6 Marks)</span>
                  <span>90% (9 Marks)</span>
                  <span>≥95% (10 Marks)</span>
                </div>
              </div>

              {/* Term Final Projections */}
              <div className="space-y-3 pt-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Term Final Exam Targets (Total 70 Marks)
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Section A (35 Marks)</span>
                      <span className="font-bold text-slate-900">{termFinalSecA}/35</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={35}
                      value={termFinalSecA}
                      onChange={(e) => setTermFinalSecA(Number(e.target.value))}
                      className="w-full accent-rose-700 cursor-pointer"
                    />
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Section B (35 Marks)</span>
                      <span className="font-bold text-slate-900">{termFinalSecB}/35</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={35}
                      value={termFinalSecB}
                      onChange={(e) => setTermFinalSecB(Number(e.target.value))}
                      className="w-full accent-rose-700 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Live Result Scorecard (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between p-6 bg-slate-900 text-white rounded-xl border border-slate-800 shadow-md space-y-5">
              
              <div className="space-y-1 text-center">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-rose-400">
                  Projected Outcome ({calcCourse})
                </span>
                <div className="text-4xl sm:text-5xl font-black text-white tracking-tight mt-1">
                  {grandTotal} <span className="text-lg text-slate-400 font-normal">/ 100</span>
                </div>
              </div>

              {/* Big Grade Badge */}
              <div className="p-4 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-around text-center">
                <div>
                  <span className="text-xs text-slate-400">Letter Grade</span>
                  <div className="text-3xl font-black text-rose-300">{gradeLetter}</div>
                </div>
                <div className="h-8 w-px bg-slate-700" />
                <div>
                  <span className="text-xs text-slate-400">Grade Point</span>
                  <div className="text-3xl font-black text-emerald-400">{gradePoint.toFixed(2)}</div>
                </div>
              </div>

              {/* Sub-Marks Breakdown */}
              <div className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Continuous Assessment (30%):</span>
                  <strong className="text-white">{continuousTotal} / 30</strong>
                </div>
                <div className="flex justify-between">
                  <span>Term Final Exam (70%):</span>
                  <strong className="text-white">{termFinalTotal} / 70</strong>
                </div>
                <div className="flex justify-between text-rose-300 pt-1 border-t border-slate-800/80 font-semibold">
                  <span>Margin to next higher grade:</span>
                  <span>{grandTotal >= 80 ? "Top A+ grade achieved!" : `${(Math.ceil(grandTotal / 5) * 5 - grandTotal).toFixed(1)} marks needed`}</span>
                </div>
              </div>

              {/* Strategic Advice */}
              <div className="p-3 bg-slate-950 rounded-lg text-[11px] text-slate-300 italic border border-slate-800">
                💡 <strong>RUET Pro-Tip:</strong> Scoring 18+ in Best 3 CTs takes immense pressure off Term Final Section B numericals.
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: Full Question Paper Modal */}
      {/* ========================================================================= */}
      {selectedQuestionModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                    {selectedQuestionModal.courseCode}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {selectedQuestionModal.examType}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {selectedQuestionModal.courseTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedQuestionModal.series} • Exam Year {selectedQuestionModal.year} • Verified RUET Archive
                </p>
              </div>

              <button
                onClick={() => setSelectedQuestionModal(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* RUET Standard Question Paper Header Simulation */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-1 font-serif">
              <h4 className="text-sm font-bold text-slate-900 tracking-wide uppercase">
                Rajshahi University of Engineering & Technology
              </h4>
              <p className="text-xs text-slate-700">
                Department of {selectedQuestionModal.department} • 1st Year B.Sc. Engineering Examination
              </p>
              <div className="text-[11px] text-slate-500 pt-1 flex justify-between font-sans">
                <span>Course: <strong>{selectedQuestionModal.courseCode}</strong></span>
                <span>Time: <strong>3 Hours (Term Final)</strong></span>
                <span>Full Marks: <strong>70 (35 + 35)</strong></span>
              </div>
            </div>

            {/* Question List */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Exam Question Paper Content:
              </h5>
              <div className="space-y-2">
                {selectedQuestionModal.sampleQuestions.map((q, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-lg border border-slate-200 font-mono text-xs text-slate-900 leading-relaxed shadow-2xs">
                    {q}
                  </div>
                ))}
              </div>
            </div>

            {/* Solution highlights if present */}
            {selectedQuestionModal.solutionHighlights && selectedQuestionModal.solutionHighlights.length > 0 && (
              <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-2">
                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  Verified Solution Highlights & Working Steps:
                </span>
                <ul className="space-y-1.5 text-xs text-emerald-950 font-mono">
                  {selectedQuestionModal.solutionHighlights.map((sol, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-700 font-bold">•</span>
                      <span>{sol}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                onClick={() => handleCopyQuestionPaper(selectedQuestionModal)}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-all"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Paper Text</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSelectedQuestionModal(null)}
                  className="px-4 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-all"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    triggerDownload(`${selectedQuestionModal.courseCode}_Exam_Paper.pdf`);
                    setSelectedQuestionModal(null);
                  }}
                  className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shadow-xs transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Verified PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: Resource Material Preview Modal */}
      {/* ========================================================================= */}
      {previewMaterialModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                    {previewMaterialModal.courseCode}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {previewMaterialModal.type}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  {previewMaterialModal.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Instructor: <strong>{previewMaterialModal.authorTeacher}</strong> • Updated: {previewMaterialModal.updatedAt}
                </p>
              </div>

              <button
                onClick={() => setPreviewMaterialModal(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Document Overview Preview */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>File Format: <strong>PDF / Digital Deck</strong></span>
                <span>File Size: <strong>{previewMaterialModal.fileSize}</strong></span>
                <span>Archive: <strong>RUET AB-2 Verified</strong></span>
              </div>

              <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider pt-2 border-t border-slate-200">
                Curated Syllabus Topics & Table of Contents:
              </h5>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {previewMaterialModal.topicsCovered?.map((topic, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-mono font-bold text-rose-700 shrink-0">{String(idx + 1).padStart(2, "0")}.</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro-Study Tip */}
            <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-700" />
                RUET Exam High-Yield Recommendation:
              </div>
              <p className="leading-relaxed">
                Review this deck before starting Class Test (CT) preparations. Faculty slides contain direct hints regarding numerical constants and derivation boundaries preferred by the department exam committee.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                onClick={() => setPreviewMaterialModal(null)}
                className="px-4 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-all"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  triggerDownload(previewMaterialModal.linkText);
                  setPreviewMaterialModal(null);
                }}
                className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shadow-xs transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{previewMaterialModal.linkText}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
