import React, { useState, useEffect } from "react";
import { UserRole, DepartmentCode, SeriesNumber, SectionName, RoadmapYearGuide } from "../../types.js";
import { RUET_ROADMAP_GUIDES } from "../../data/ruetData.js";
import { 
  Compass, 
  CheckCircle2, 
  Circle, 
  Award, 
  BookOpen, 
  Rocket, 
  Users, 
  Briefcase, 
  Zap,
  Sparkles,
  ExternalLink
} from "lucide-react";
import confetti from "canvas-confetti";

interface RoadmapViewProps {
  userRole: UserRole;
  department: DepartmentCode;
  series: SeriesNumber;
  section: SectionName;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  department,
  series,
}) => {
  const [selectedYear, setSelectedYear] = useState<number>(1);
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("ruet_roadmap_completed");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("ruet_roadmap_completed", JSON.stringify(completedItems));
    } catch {}
  }, [completedItems]);

  const toggleItem = (itemId: string) => {
    const nextState = !completedItems[itemId];
    setCompletedItems((prev) => ({ ...prev, [itemId]: nextState }));
    if (nextState) {
      confetti({ particleCount: 30, spread: 45, origin: { y: 0.8 } });
    }
  };

  const activeGuide = RUET_ROADMAP_GUIDES.find((g) => g.year === selectedYear) || RUET_ROADMAP_GUIDES[0];

  const totalChecklistItems = activeGuide.actionableChecklist.length;
  const completedInYear = activeGuide.actionableChecklist.filter(
    (item, idx) => completedItems[`y${selectedYear}-${idx}`]
  ).length;
  const progressPercent = totalChecklistItems > 0 ? Math.round((completedInYear / totalChecklistItems) * 100) : 0;

  return (
    <div id="roadmap-view-container" className="space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-900/50 text-rose-300 border border-rose-700/60 flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />
              RUET Undergraduate Success Roadmap
            </span>
            <span className="text-xs text-slate-400 font-medium">4-Year Engineering Journey</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            Freshman to Graduate Career Blueprint
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-0.5">
            Battle-tested guidance for surviving hall life, navigating 30% continuous assessments, conquering software & lab tools, and securing top-tier engineering careers or higher studies.
          </p>
        </div>

        {/* Year Selector Pills */}
        <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700 shrink-0">
          {[1, 2, 3, 4].map((yr) => (
            <button
              key={yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-all ${
                selectedYear === yr
                  ? "bg-rose-700 text-white shadow-xs"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Year {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Year Banner Details */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6 text-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
                Year {activeGuide.year} Stage:
              </span>
              <span className="text-xs text-slate-500 font-mono">Series '{series} Guide</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
              {activeGuide.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
              "{activeGuide.focusQuote}"
            </p>
          </div>

          {/* Progress Box */}
          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 shrink-0 sm:w-56 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 font-semibold">Milestone Progress</span>
              <span className="font-bold text-rose-700">{progressPercent}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-rose-700 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 block text-right">
              {completedInYear} of {totalChecklistItems} actions checked
            </span>
          </div>
        </div>

        {/* Academic & Hall Survival Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Academic Focus Column */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-rose-700" />
              Academic Strategies & CT Discipline:
            </h4>
            <div className="space-y-2">
              {activeGuide.academicTips.map((tip, idx) => (
                <div key={idx} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-700 mt-1.5 shrink-0" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hall & Lifestyle / Soft Skills */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              Campus, Hall & Soft-Skill Wisdom:
            </h4>
            <div className="space-y-2">
              {activeGuide.hallAndLifeTips.map((tip, idx) => (
                <div key={idx} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Essential Tools & Software */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-rose-700" />
            Core Software & Engineering Competencies for Year {activeGuide.year}:
          </h4>
          <div className="flex flex-wrap gap-2">
            {activeGuide.keyToolsToLearn.map((tool, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
              >
                🛠️ {tool}
              </span>
            ))}
          </div>
        </div>

        {/* Actionable Milestone Checklist */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-rose-700" />
              Year {activeGuide.year} Actionable Checkpoints
            </h4>
            <span className="text-xs text-slate-500">Click to track completion</span>
          </div>

          <div className="space-y-2">
            {activeGuide.actionableChecklist.map((item, idx) => {
              const itemId = `y${selectedYear}-${idx}`;
              const isChecked = !!completedItems[itemId];

              return (
                <div
                  key={idx}
                  onClick={() => toggleItem(itemId)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    isChecked
                      ? "bg-rose-50 border-rose-200 text-slate-900"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                        isChecked
                          ? "bg-rose-700 border-rose-700 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <span className={`text-xs sm:text-sm font-medium ${isChecked ? "line-through text-slate-500" : "text-slate-800"}`}>
                      {item}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-slate-500">
                    {isChecked ? "Completed" : "Pending"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* RUET Campus Technical Clubs Directory */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4 text-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Rocket className="w-5 h-5 text-rose-700" />
            <h3 className="text-base font-bold text-slate-800">Recommended RUET Clubs & Societies</h3>
          </div>
          <span className="text-xs text-slate-500">Join in 1st & 2nd Year for Project Exposure</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
              Robotics
            </span>
            <h4 className="text-sm font-bold text-slate-900">Robotic Society of RUET (RSR)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Line Follower Robots (LFR), autonomous rovers, PCB designing, and international competitions.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
              Professional
            </span>
            <h4 className="text-sm font-bold text-slate-900">IEEE RUET Student Branch</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Global technical papers, conferences, industrial workshops, and student networking.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              Programming
            </span>
            <h4 className="text-sm font-bold text-slate-900">RUET Competitive Programming (RCC)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              ICPC regional training, Codeforces contest bootcamps, and Data Structures mastery.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
              Astronomy
            </span>
            <h4 className="text-sm font-bold text-slate-900">Astronomy Science Club RUET</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Stargazing sessions, astrophysics seminars, and science fairs on campus.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
