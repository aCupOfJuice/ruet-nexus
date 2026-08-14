import React, { useState, useEffect, useMemo } from "react";
import { UserRole, DepartmentCode, SeriesNumber, SectionName, CTItem, AnnouncementItem, LabItem } from "../../types.js";
import { 
  RUET_ROUTINE_DATA, 
  RUET_LAB_SESSIONS, 
  RUET_DEFAULT_CTS, 
  RUET_DEFAULT_ANNOUNCEMENTS,
  RUET_COURSES_CURRICULUM 
} from "../../data/ruetData.js";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  Clock3, 
  Plus, 
  ShieldCheck, 
  Send, 
  Megaphone, 
  FileText, 
  Sparkles,
  ChevronRight,
  Filter,
  Check,
  X,
  Volume2,
  FlaskConical,
  BookOpen,
  Layers,
  Award,
  CheckSquare,
  Cpu,
  HelpCircle,
  GraduationCap
} from "lucide-react";

interface AcademicHubViewProps {
  userRole: UserRole;
  department: DepartmentCode;
  series: SeriesNumber;
  section: SectionName;
  onNavigateToAIStudy?: (ct: CTItem) => void;
  onNavigateToAIQuestions?: (ct: CTItem) => void;
  onNavigateToAIViva?: (experimentTitle?: string, courseCode?: string) => void;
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
        desc: "Foundational engineering circuits, calculus, physics, chemistry, and C programming.",
      };
    case "24":
      return {
        year: 2,
        yearLabel: "2nd Year (Sophomores)",
        yearShort: "2nd Year",
        badge: "2-1 & 2-2 Core Electronics & Machines",
        defaultSemesters: ["2-1", "2-2"],
        oddSem: "2-1",
        evenSem: "2-2",
        desc: "Analog electronics, electrical machines, electromagnetics, complex analysis & simulation.",
      };
    case "23":
      return {
        year: 3,
        yearLabel: "3rd Year (Juniors)",
        yearShort: "3rd Year",
        badge: "3-1 & 3-2 Signal & Power Systems",
        defaultSemesters: ["3-1", "3-2"],
        oddSem: "3-1",
        evenSem: "3-2",
        desc: "Digital signal processing, power system analysis, microprocessors & communication.",
      };
    case "22":
    case "21":
    case "20":
    default:
      return {
        year: 4,
        yearLabel: "4th Year (Seniors / Graduating)",
        yearShort: "4th Year",
        badge: "4-1 & 4-2 VLSI & Capstone Thesis",
        defaultSemesters: ["4-1", "4-2"],
        oddSem: "4-1",
        evenSem: "4-2",
        desc: "VLSI system design, power protection, power plant engineering & capstone research thesis.",
      };
  }
};

export const AcademicHubView: React.FC<AcademicHubViewProps> = ({
  userRole,
  department,
  series,
  section,
  onNavigateToAIStudy,
  onNavigateToAIQuestions,
  onNavigateToAIViva,
}) => {
  const seriesMeta = useMemo(() => getSeriesAcademicMeta(series), [series]);

  const [selectedDay, setSelectedDay] = useState<"Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday">("Sunday");
  const [announcementFilter, setAnnouncementFilter] = useState<"all" | "high" | "normal">("all");
  const [academicScopeFilter, setAcademicScopeFilter] = useState<"all" | "theory" | "lab" | "ct">("all");

  // State for user-created custom CTs and custom Announcements
  const [customCTs, setCustomCTs] = useState<CTItem[]>([]);
  const [customAnnouncements, setCustomAnnouncements] = useState<AnnouncementItem[]>([]);

  // Lab day filter
  const [selectedLabDay, setSelectedLabDay] = useState<string>("all");

  // Filter available courses for the current series / semester for modal CT drafting
  const seriesCourses = useMemo(() => {
    return RUET_COURSES_CURRICULUM.filter(
      (c) => seriesMeta.defaultSemesters.includes(c.semester)
    );
  }, [seriesMeta]);

  // Modals for CR/Teacher
  const [isDraftCTOpen, setIsDraftCTOpen] = useState(false);
  const [newCTForm, setNewCTForm] = useState({
    courseCode: "EEE 1101",
    courseTitle: "Electrical Circuits I",
    ctNumber: 2,
    date: "2026-08-30",
    time: "10:00 AM - 10:45 AM",
    room: "AB-2 Room 304",
    syllabus: "",
    notes: "",
  });

  // When series changes, update default course in the new CT form
  useEffect(() => {
    if (seriesCourses.length > 0) {
      setNewCTForm((prev) => ({
        ...prev,
        courseCode: seriesCourses[0].courseCode,
        courseTitle: seriesCourses[0].courseTitle,
        room: series === "25" ? "AB-2 Room 304" : series === "24" ? "AB-2 Room 402" : series === "23" ? "AB-2 Room 501" : "AB-2 Room 601",
      }));
    }
  }, [series, seriesCourses]);

  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [newAnnForm, setNewAnnForm] = useState({
    title: "",
    content: "",
    priority: "normal" as "high" | "normal" | "urgent",
    tags: "Academic Notice",
  });

  const daysList: Array<"Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday"> = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
  ];

  // Dynamic CT list: merge default series-matching CTs with custom CTs
  const currentSeriesCTs = useMemo(() => {
    const defaultForSeries = RUET_DEFAULT_CTS.filter((ct) => {
      if (ct.series === series) return true;
      if (!ct.series && seriesMeta.defaultSemesters.some((s) => ct.courseCode.includes(s.split("-")[0]))) return true;
      return false;
    });

    const customForSeries = customCTs.filter((ct) => ct.series === series);
    return [...customForSeries, ...defaultForSeries];
  }, [series, seriesMeta, customCTs]);

  // Dynamic Announcements list: merge default series-matching announcements with custom announcements
  const currentSeriesAnnouncements = useMemo(() => {
    const defaultForSeries = RUET_DEFAULT_ANNOUNCEMENTS.filter((ann) => {
      if (ann.series === series) return true;
      return false;
    });

    const customForSeries = customAnnouncements.filter((ann) => ann.series === series);
    return [...customForSeries, ...defaultForSeries];
  }, [series, customAnnouncements]);

  // Filter Routine Periods by active series and day
  const filteredTheoryRoutine = useMemo(() => {
    return RUET_ROUTINE_DATA.filter((r) => {
      const matchDay = r.day === selectedDay;
      const matchType = r.type === "theory";
      const matchSeries = r.series === series || (!r.series && seriesMeta.defaultSemesters.includes(r.semester || ""));
      return matchDay && matchType && matchSeries;
    });
  }, [selectedDay, series, seriesMeta]);

  // Filter Lab Sessions by active series and lab day
  const filteredLabs = useMemo(() => {
    const seriesLabs = RUET_LAB_SESSIONS.filter((lab) => {
      return lab.series === series || (!lab.series && seriesMeta.defaultSemesters.includes(lab.semester || ""));
    });

    if (selectedLabDay === "all") {
      return seriesLabs;
    }
    return seriesLabs.filter((l) => l.day === selectedLabDay);
  }, [series, seriesMeta, selectedLabDay]);

  const handleDraftCT = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCTForm.syllabus) return;
    const drafted: CTItem = {
      id: `ct-${Date.now()}`,
      courseCode: newCTForm.courseCode,
      courseTitle: newCTForm.courseTitle,
      ctNumber: Number(newCTForm.ctNumber),
      date: newCTForm.date,
      time: newCTForm.time,
      room: newCTForm.room,
      syllabus: newCTForm.syllabus,
      draftedBy: userRole === "cr" ? "Abrar Shakil (CR)" : "Course Teacher",
      verifiedBy: userRole === "teacher" ? "Direct Teacher Entry" : null,
      status: userRole === "teacher" ? "verified" : "pending_teacher",
      department,
      series,
      section,
      marks: 20,
      notes: newCTForm.notes || "Drafted for departmental schedule lock.",
    };
    setCustomCTs((prev) => [drafted, ...prev]);
    setIsDraftCTOpen(false);
    setNewCTForm({
      courseCode: seriesCourses[0]?.courseCode || "EEE 1101",
      courseTitle: seriesCourses[0]?.courseTitle || "Electrical Circuits I",
      ctNumber: 3,
      date: "2026-08-30",
      time: "10:00 AM - 10:45 AM",
      room: series === "25" ? "AB-2 Room 304" : series === "24" ? "AB-2 Room 402" : series === "23" ? "AB-2 Room 501" : "AB-2 Room 601",
      syllabus: "",
      notes: "",
    });
  };

  const handleVerifyCT = (id: string, approve: boolean) => {
    setCustomCTs((prev) =>
      prev.map((ct) => {
        if (ct.id === id) {
          return {
            ...ct,
            status: approve ? "verified" : "rejected",
            verifiedBy: approve ? "Dr. M. Hasan (Course Teacher)" : null,
          };
        }
        return ct;
      })
    );
  };

  const handleBroadcastAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnForm.title || !newAnnForm.content) return;
    const newAnn: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title: newAnnForm.title,
      content: newAnnForm.content,
      author: userRole === "teacher" ? "Dr. M. Hasan (Course Teacher)" : "Abrar Shakil (CR)",
      authorRole: userRole === "teacher" ? "Teacher" : "CR",
      priority: newAnnForm.priority,
      department,
      series,
      section,
      timestamp: "Just now",
      readOnly: true,
      tags: newAnnForm.tags.split(",").map((t) => t.trim()),
    };
    setCustomAnnouncements((prev) => [newAnn, ...prev]);
    setIsAnnouncementModalOpen(false);
    setNewAnnForm({ title: "", content: "", priority: "normal", tags: "Academic Notice" });
  };

  const filteredAnnouncements = currentSeriesAnnouncements.filter((a) => {
    if (announcementFilter === "high") return a.priority === "high" || a.priority === "urgent";
    if (announcementFilter === "normal") return a.priority === "normal";
    return true;
  });

  return (
    <div id="academic-hub-container" className="space-y-8">
      {/* Noise-Free Philosophy Banner with Series & Year Badge */}
      <div className="bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-900/50 text-rose-300 border border-rose-700/60 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Noise-Free Official Channel
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              {seriesMeta.yearLabel}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Target: {department} • Series '{series} • Section {section}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Academic Schedule, Lab Hub & CT Pipeline
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Clean segregation between Theory Lectures, 3-Hour Sessional Labs, and 20-Mark Class Tests for <strong>Series '{series} ({seriesMeta.badge})</strong>.
          </p>
        </div>

        {/* Action buttons based on Role */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(userRole === "cr" || userRole === "teacher") && (
            <button
              id="draft-ct-btn"
              onClick={() => setIsDraftCTOpen(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-slate-800 text-rose-200 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-semibold transition-all shadow-xs"
            >
              <Plus className="w-4 h-4 text-rose-400" />
              <span>{userRole === "cr" ? "Draft CT Schedule" : "Add Direct CT"}</span>
            </button>
          )}

          {(userRole === "cr" || userRole === "teacher") && (
            <button
              id="broadcast-announcement-btn"
              onClick={() => setIsAnnouncementModalOpen(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-bold transition-all shadow-xs"
            >
              <Megaphone className="w-4 h-4" />
              <span>Broadcast Notice</span>
            </button>
          )}
        </div>
      </div>

      {/* Scope Segmented Filter Bar: All | Theory Classes | Lab & Sessional | Class Tests */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto">
          <button
            onClick={() => setAcademicScopeFilter("all")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              academicScopeFilter === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-rose-400" />
            <span>All Academic Pillars</span>
          </button>

          <button
            onClick={() => setAcademicScopeFilter("theory")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              academicScopeFilter === "theory"
                ? "bg-rose-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            <span>Theory Classes (50m)</span>
          </button>

          <button
            onClick={() => setAcademicScopeFilter("lab")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              academicScopeFilter === "lab"
                ? "bg-emerald-700 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 text-emerald-300" />
            <span>Laboratory & Sessionals</span>
          </button>

          <button
            onClick={() => setAcademicScopeFilter("ct")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              academicScopeFilter === "ct"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-200" />
            <span>Class Tests (20M CT)</span>
          </button>
        </div>

        <div className="text-xs text-slate-600 font-medium px-2 flex items-center gap-2 bg-slate-50 py-1 rounded-lg border border-slate-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Semester: <strong>{seriesMeta.oddSem}</strong> ({seriesMeta.yearShort} Current)</span>
        </div>
      </div>

      {/* Grid: Left Column (Academic Sections) - Right Column (Broadcast Feed) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Academic Pillars (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* ============================================================== */}
          {/* SECTION 1: STANDALONE LABORATORY & SESSIONAL HUB */}
          {/* ============================================================== */}
          {(academicScopeFilter === "all" || academicScopeFilter === "lab") && (
            <div id="standalone-lab-hub-section" className="bg-white rounded-xl p-6 border border-emerald-200/80 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 gap-2">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center">
                    <FlaskConical className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-800">Laboratory & Sessional Hub</h3>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Series '{series} ({seriesMeta.yearShort})
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">3-Hour Sessional Experiments, Apparatus, Report Deadlines & Viva Voce</p>
                  </div>
                </div>

                {/* Lab Day Filter */}
                <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                  <button
                    onClick={() => setSelectedLabDay("all")}
                    className={`px-2.5 py-0.5 rounded-md font-bold transition-all ${
                      selectedLabDay === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    All Labs
                  </button>
                  {daysList.map((day) => (
                    <button
                      key={day}
                      onClick={() => setSelectedLabDay(day)}
                      className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                        selectedLabDay === day ? "bg-emerald-700 text-white shadow-xs" : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lab Sessions Cards */}
              <div className="space-y-4">
                {filteredLabs.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                    No laboratory sessions scheduled on {selectedLabDay} for Series '{series}.
                  </div>
                ) : (
                  filteredLabs.map((lab) => {
                    const isDueSoon = lab.reportStatus === "due_soon";
                    const isSubmitted = lab.reportStatus === "submitted";

                    return (
                      <div
                        key={lab.id}
                        id={`lab-card-${lab.id}`}
                        className="rounded-xl p-5 border border-slate-200 bg-slate-50/40 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all space-y-3.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                                {lab.courseCode}
                              </span>
                              <span className="text-sm font-bold text-slate-900">
                                {lab.courseTitle}
                              </span>
                            </div>
                            <h4 className="text-xs font-semibold text-slate-800 mt-1 flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-bold text-[10px]">
                                Exp #{lab.experimentNo}
                              </span>
                              <span>{lab.experimentTitle}</span>
                            </h4>
                          </div>

                          {/* Report Status Badge */}
                          <div>
                            {isDueSoon && (
                              <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                                <Clock3 className="w-3.5 h-3.5" />
                                Report Due Soon
                              </span>
                            )}
                            {isSubmitted && (
                              <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <Check className="w-3.5 h-3.5" />
                                Report Submitted
                              </span>
                            )}
                            {lab.reportStatus === "assigned" && (
                              <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                                <AlertCircle className="w-3.5 h-3.5" />
                                In Progress
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Timing, Room & Instructors Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white p-3 rounded-lg border border-slate-200 text-slate-600">
                          <div className="space-y-1">
                            <p className="flex items-center gap-1.5 font-medium text-slate-700">
                              <Clock className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{lab.day} • {lab.timeSlot} (3 Hours)</span>
                            </p>
                            <p className="flex items-center gap-1.5 text-slate-600">
                              <MapPin className="w-3.5 h-3.5 text-amber-600" />
                              <span>{lab.labRoom}</span>
                            </p>
                          </div>
                          <div className="space-y-1">
                            <p className="flex items-center gap-1.5 text-slate-600">
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              <span>Faculty: <strong className="text-slate-800 font-semibold">{lab.instructors}</strong></span>
                            </p>
                            <p className="flex items-center gap-1.5 text-slate-600">
                              <Calendar className="w-3.5 h-3.5 text-rose-600" />
                              <span>Deadline: <strong className="text-slate-800 font-semibold">{lab.reportDeadline}</strong></span>
                            </p>
                          </div>
                        </div>

                        {/* Apparatus & Viva Scope */}
                        <div className="space-y-2 text-xs">
                          <div>
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                              Apparatus & Hardware Checklist:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {lab.keyApparatus.map((item, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium flex items-center gap-1"
                                >
                                  <Cpu className="w-3 h-3 text-slate-400" />
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                              High-Frequency Lab Viva Questions:
                            </span>
                            <ul className="list-disc list-inside text-slate-600 text-xs space-y-0.5">
                              {lab.vivaTopics.map((top, idx) => (
                                <li key={idx} className="text-slate-700">{top}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Quick AI Lab Viva Launcher */}
                        <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500">
                            Pre-lab viva carries 20% sessional weightage.
                          </span>
                          <button
                            onClick={() => onNavigateToAIViva && onNavigateToAIViva(lab.experimentTitle, lab.courseCode)}
                            className="flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-all cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            <span>Practice AI Viva Voce for this Lab</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 2: THEORY CLASSES (DAILY 50-MIN LECTURE ROUTINE) */}
          {/* ============================================================== */}
          {(academicScopeFilter === "all" || academicScopeFilter === "theory") && (
            <div id="theory-classes-section" className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 border border-rose-100 flex items-center justify-center font-bold">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-800 text-sm">Theory Classes Routine</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                        50-Min Lectures
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{department} • Series '{series} ({seriesMeta.oddSem}) • Section {section}</p>
                  </div>
                </div>

                {/* Day Selector Pills */}
                <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
                  {daysList.map((day) => (
                    <button
                      key={day}
                      onClick={() => setSelectedDay(day)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                        selectedDay === day
                          ? "bg-rose-700 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theory Timetable List */}
              <div className="divide-y divide-slate-100">
                {filteredTheoryRoutine.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-sm">
                    No theory classes scheduled on {selectedDay} for Series '{series}.
                  </div>
                ) : (
                  filteredTheoryRoutine.map((period, idx) => {
                    const isFirst = idx === 0;
                    return (
                      <div
                        key={period.id}
                        className={`flex flex-col sm:flex-row transition-all ${
                          isFirst
                            ? "bg-white border-l-4 border-rose-600"
                            : "bg-white"
                        }`}
                      >
                        <div className="w-full sm:w-28 p-4 sm:border-r border-slate-100 text-xs font-bold text-slate-500 flex sm:flex-col sm:items-center sm:justify-center justify-between bg-slate-50/30">
                          <span>{period.timeSlot.split(" - ")[0]}</span>
                          <span className="text-[10px] text-slate-400 font-normal">{period.timeSlot.split(" - ")[1]}</span>
                        </div>
                        <div className="flex-1 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-bold text-slate-800">
                                {period.courseCode}: {period.courseTitle}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                Lecture
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                              <span className="flex items-center gap-1 text-slate-600 font-medium">
                                <MapPin className="w-3.5 h-3.5 text-rose-600" /> {period.room}
                              </span>
                              <span className="flex items-center gap-1 text-slate-500">
                                <User className="w-3.5 h-3.5 text-slate-400" /> {period.teacher}
                              </span>
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[11px] bg-slate-100 text-slate-600 font-semibold px-2 py-1 rounded">
                              {period.durationMinutes} mins
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 3: DUAL-VERIFIED CT SCHEDULE TRACKER */}
          {/* ============================================================== */}
          {(academicScopeFilter === "all" || academicScopeFilter === "ct") && (
            <div id="ct-tracker-section" className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-800">Upcoming Class Tests (20 Marks)</h3>
                    <p className="text-xs text-slate-500">Series '{series} Dual-Verification Pipeline (CR Draft ➔ Faculty Approval)</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  {currentSeriesCTs.length} Scheduled
                </span>
              </div>

              {/* CT List Cards */}
              <div className="space-y-3.5">
                {currentSeriesCTs.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                    No CTs currently scheduled for Series '{series}. CR or Teachers can draft new CT schedules.
                  </div>
                ) : (
                  currentSeriesCTs.map((ct) => {
                    const isVerified = ct.status === "verified";
                    const isPending = ct.status === "pending_teacher";
                    const isRejected = ct.status === "rejected";

                    return (
                      <div
                        key={ct.id}
                        id={`ct-card-${ct.id}`}
                        className={`rounded-xl p-4 border transition-all ${
                          isVerified
                            ? "bg-slate-50/60 border-slate-200 hover:border-slate-300"
                            : isPending
                            ? "bg-amber-50/50 border-amber-200 hover:border-amber-300"
                            : "bg-rose-50/40 border-rose-200"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                                {ct.courseCode}
                              </span>
                              <span className="text-sm font-bold text-slate-900">
                                CT #{ct.ctNumber} - {ct.courseTitle}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                              <span className="flex items-center gap-1 font-medium text-slate-700">
                                <Calendar className="w-3.5 h-3.5 text-rose-700" /> {ct.date} ({ct.time})
                              </span>
                              <span className="flex items-center gap-1 font-medium text-slate-700">
                                <MapPin className="w-3.5 h-3.5 text-amber-600" /> {ct.room}
                              </span>
                            </p>
                          </div>

                          {/* Status Badge */}
                          <div>
                            {isVerified && (
                              <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Verified by Teacher
                              </span>
                            )}
                            {isPending && (
                              <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                                <Clock3 className="w-3.5 h-3.5" />
                                Awaiting Faculty Lock
                              </span>
                            )}
                            {isRejected && (
                              <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Reschedule Needed
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Syllabus preview */}
                        <div className="mt-3 bg-white rounded-lg p-3 border border-slate-200 text-xs space-y-1">
                          <div className="text-slate-500 font-semibold flex items-center justify-between">
                            <span>Syllabus Scope:</span>
                            <span className="text-[11px] text-slate-400 font-normal">
                              Drafted by: {ct.draftedBy}
                            </span>
                          </div>
                          <p className="text-slate-800 font-medium">{ct.syllabus}</p>
                          {ct.notes && <p className="text-[11px] text-amber-700 italic">{ct.notes}</p>}
                        </div>

                        {/* Teacher Action Controls */}
                        {userRole === "teacher" && isPending && (
                          <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between">
                            <span className="text-xs text-amber-800 font-medium flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5" /> CR submitted this draft. Please review and confirm:
                            </span>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleVerifyCT(ct.id, false)}
                                className="flex items-center space-x-1 px-2.5 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold border border-rose-200 transition-all cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                              <button
                                onClick={() => handleVerifyCT(ct.id, true)}
                                className="flex items-center space-x-1 px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve & Lock</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Quick AI Launchers for this CT */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                          <button
                            onClick={() => onNavigateToAIStudy && onNavigateToAIStudy(ct)}
                            className="flex items-center space-x-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 bg-rose-50 px-2.5 py-1 rounded-md transition-all border border-rose-100 cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>Generate 3-Day Study Plan</span>
                          </button>
                          <button
                            onClick={() => onNavigateToAIQuestions && onNavigateToAIQuestions(ct)}
                            className="flex items-center space-x-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 bg-slate-50 px-2.5 py-1 rounded-md transition-all border border-slate-200 cursor-pointer"
                          >
                            <FileText className="w-3 h-3 text-slate-500" />
                            <span>Simulate 20-Mark CT Paper</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Zero-Comment Priority Broadcast Feed (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5 sticky top-24">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 border border-rose-100 flex items-center justify-center font-bold">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Broadcast Channel</h3>
                  <p className="text-xs text-slate-500">Series '{series} • Strictly Read-Only</p>
                </div>
              </div>

              {/* Priority Filter */}
              <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-md border border-slate-200 text-xs">
                <button
                  onClick={() => setAnnouncementFilter("all")}
                  className={`px-2 py-0.5 rounded font-bold transition-all ${
                    announcementFilter === "all" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setAnnouncementFilter("high")}
                  className={`px-2 py-0.5 rounded font-bold transition-all ${
                    announcementFilter === "high" ? "bg-rose-700 text-white shadow-xs" : "text-slate-500"
                  }`}
                >
                  Urgent
                </button>
              </div>
            </div>

            {/* Broadcast Notices Stream */}
            <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-1">
              {filteredAnnouncements.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                  No broadcast notices found for this filter.
                </div>
              ) : (
                filteredAnnouncements.map((ann) => {
                  const isHigh = ann.priority === "high" || ann.priority === "urgent";

                  return (
                    <div
                      key={ann.id}
                      id={`announcement-${ann.id}`}
                      className={`rounded-xl p-4 border transition-all ${
                        isHigh
                          ? "bg-rose-50/70 border-rose-200 shadow-xs"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            {isHigh ? (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-700 text-white flex items-center gap-1">
                                <Volume2 className="w-3 h-3" /> URGENT
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                                Official Notice
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400 font-medium">
                              {ann.timestamp}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">{ann.title}</h4>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 mt-2 leading-relaxed whitespace-pre-line">
                        {ann.content}
                      </p>

                      <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <User className="w-3.5 h-3.5 text-rose-700" /> {ann.author}
                        </span>
                        <div className="flex items-center space-x-1">
                          {ann.tags.map((t, idx) => (
                            <span key={idx} className="bg-white px-1.5 py-0.5 rounded text-[10px] text-slate-600 border border-slate-200">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Read-Only Guarantee Note */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-500 text-center flex items-center justify-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Comments disabled to keep notices noise-free and reliable.</span>
            </div>
          </div>
        </div>

      </div>

      {/* Modal: Draft CT Schedule (CR / Teacher Mode) */}
      {isDraftCTOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-rose-700" />
                <h3 className="text-lg font-bold text-slate-800">
                  {userRole === "cr" ? "Draft Class Test (CR Pipeline)" : "Create Class Test (Direct)"}
                </h3>
              </div>
              <button
                onClick={() => setIsDraftCTOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDraftCT} className="space-y-3.5 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Select Course</label>
                  <select
                    value={newCTForm.courseCode}
                    onChange={(e) => {
                      const selectedCourse = seriesCourses.find((c) => c.courseCode === e.target.value);
                      setNewCTForm({
                        ...newCTForm,
                        courseCode: e.target.value,
                        courseTitle: selectedCourse ? selectedCourse.courseTitle : newCTForm.courseTitle,
                      });
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  >
                    {seriesCourses.map((c) => (
                      <option key={c.courseCode} value={c.courseCode}>
                        {c.courseCode} - {c.courseTitle.slice(0, 24)}...
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">CT Number</label>
                  <select
                    value={newCTForm.ctNumber}
                    onChange={(e) => setNewCTForm({ ...newCTForm, ctNumber: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  >
                    <option value={1}>CT 1 (20 Marks)</option>
                    <option value={2}>CT 2 (20 Marks)</option>
                    <option value={3}>CT 3 (20 Marks)</option>
                    <option value={4}>CT 4 (20 Marks)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={newCTForm.courseTitle}
                  onChange={(e) => setNewCTForm({ ...newCTForm, courseTitle: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="e.g. Electrical Circuits I"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newCTForm.date}
                    onChange={(e) => setNewCTForm({ ...newCTForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Time Slot</label>
                  <input
                    type="text"
                    required
                    value={newCTForm.time}
                    onChange={(e) => setNewCTForm({ ...newCTForm, time: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                    placeholder="10:30 AM - 11:15 AM"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-semibold block mb-1">Room</label>
                  <input
                    type="text"
                    required
                    value={newCTForm.room}
                    onChange={(e) => setNewCTForm({ ...newCTForm, room: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-slate-900 focus:outline-none focus:border-rose-700 text-xs"
                    placeholder="AB-2 Room 304"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Syllabus Scope</label>
                <textarea
                  rows={3}
                  required
                  value={newCTForm.syllabus}
                  onChange={(e) => setNewCTForm({ ...newCTForm, syllabus: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="Specify topics, theorems, and derivation chapters agreed with teacher..."
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Special Instructions / Notes</label>
                <input
                  type="text"
                  value={newCTForm.notes}
                  onChange={(e) => setNewCTForm({ ...newCTForm, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="e.g. Non-programmable calculator allowed, 4 questions 5 marks each."
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDraftCTOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold shadow-xs transition-all cursor-pointer"
                >
                  {userRole === "cr" ? "Submit to Faculty for Approval" : "Publish Verified CT"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Broadcast Official Announcement */}
      {isAnnouncementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Megaphone className="w-5 h-5 text-rose-700" />
                <h3 className="text-lg font-bold text-slate-800">Broadcast Official Announcement</h3>
              </div>
              <button
                onClick={() => setIsAnnouncementModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBroadcastAnnouncement} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="text-slate-700 font-semibold block mb-1">Priority Level</label>
                <select
                  value={newAnnForm.priority}
                  onChange={(e) => setNewAnnForm({ ...newAnnForm, priority: e.target.value as any })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                >
                  <option value="normal">Normal (Routine notice, assignment deadline)</option>
                  <option value="high">High Priority (Class cancelled today, emergency room shift)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  value={newAnnForm.title}
                  onChange={(e) => setNewAnnForm({ ...newAnnForm, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder={`e.g. Series '${series} Class Rescheduled / Notice`}
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Notice Content</label>
                <textarea
                  rows={4}
                  required
                  value={newAnnForm.content}
                  onChange={(e) => setNewAnnForm({ ...newAnnForm, content: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="Type clear, unambiguous notice details..."
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={newAnnForm.tags}
                  onChange={(e) => setNewAnnForm({ ...newAnnForm, tags: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="Class Rescheduled, Room Change, Lab Notice"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAnnouncementModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Broadcast</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
