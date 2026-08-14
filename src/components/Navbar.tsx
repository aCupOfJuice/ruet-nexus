import React from "react";
import { UserRole, DepartmentCode, SeriesNumber, SectionName } from "../types.js";
import { RUET_DEPARTMENTS, RUET_SERIES, getDepartmentSections } from "../data/ruetData.js";
import { 
  GraduationCap, 
  Calendar, 
  Vote, 
  BookOpen, 
  Sparkles, 
  Compass, 
  UserCheck, 
  ShieldCheck, 
  Bell,
  Layers
} from "lucide-react";

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  department: DepartmentCode;
  setDepartment: (dept: DepartmentCode) => void;
  series: SeriesNumber;
  setSeries: (series: SeriesNumber) => void;
  section: SectionName;
  setSection: (sec: SectionName) => void;
  unreadCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  userRole,
  setUserRole,
  department,
  setDepartment,
  series,
  setSeries,
  section,
  setSection,
  unreadCount = 2,
}) => {
  const tabs = [
    { id: "academic", label: "Academic Hub", icon: Calendar, badge: "Verified" },
    { id: "democracy", label: "Student Voice & Polls", icon: Vote, count: "4" },
    { id: "vault", label: "Resource Vault", icon: BookOpen },
    { id: "ai-companion", label: "Gemini AI Companion", icon: Sparkles, highlight: true },
    { id: "roadmap", label: "Success Roadmap", icon: Compass },
  ];

  const availableSections = getDepartmentSections(department);

  const handleDepartmentChange = (newDept: DepartmentCode) => {
    setDepartment(newDept);
    const validSections = getDepartmentSections(newDept);
    if (!validSections.includes(section)) {
      setSection(validSections[0]);
    }
  };

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      {/* Top Banner / Academic Context Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="w-9 h-9 bg-rose-700 rounded-lg flex items-center justify-center font-black text-lg text-white shadow-sm">
            R
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tight text-white">
                RUET Nexus
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-900/40 text-rose-300 border border-rose-800/60">
                Academic Hub
              </span>
            </div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Engineering Excellence</p>
          </div>
        </div>

        {/* Academic Hierarchy Selectors & Role Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Department Selector */}
          <div className="flex items-center space-x-1.5 bg-slate-800 rounded-md px-2.5 py-1.5 border border-slate-700 text-xs">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <select
              id="department-selector"
              value={department}
              onChange={(e) => handleDepartmentChange(e.target.value as DepartmentCode)}
              className="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer"
            >
              {RUET_DEPARTMENTS.map((d) => (
                <option key={d.code} value={d.code} className="bg-slate-900 text-slate-200">
                  {d.code}
                </option>
              ))}
            </select>
          </div>

          {/* Series Selector */}
          <div className="bg-slate-800 rounded-md px-2.5 py-1.5 border border-slate-700 text-xs flex items-center space-x-1">
            <span className="text-slate-400">Series:</span>
            <select
              id="series-selector"
              value={series}
              onChange={(e) => setSeries(e.target.value as SeriesNumber)}
              className="bg-transparent text-rose-400 font-bold focus:outline-none cursor-pointer"
            >
              {RUET_SERIES.map((s) => (
                <option key={s} value={s} className="bg-slate-900 text-slate-200">
                  '{s}
                </option>
              ))}
            </select>
          </div>

          {/* Section Selector */}
          <div className="bg-slate-800 rounded-md px-2.5 py-1.5 border border-slate-700 text-xs flex items-center space-x-1">
            <span className="text-slate-400">Sec:</span>
            <select
              id="section-selector"
              value={section}
              onChange={(e) => setSection(e.target.value as SectionName)}
              className="bg-transparent text-rose-400 font-bold focus:outline-none cursor-pointer"
            >
              {availableSections.map((sec) => (
                <option key={sec} value={sec} className="bg-slate-900 text-slate-200">
                  {sec}
                </option>
              ))}
            </select>
          </div>

          {/* Active User Role Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              id="role-student-btn"
              onClick={() => setUserRole("student")}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                userRole === "student"
                  ? "bg-slate-800 text-rose-300 shadow-sm border border-slate-700"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Student</span>
            </button>
            <button
              id="role-cr-btn"
              onClick={() => setUserRole("cr")}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                userRole === "cr"
                  ? "bg-rose-900/50 text-rose-200 border border-rose-700/60 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Course Representative: Draft CT schedules & launch section polls"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>CR Mode</span>
            </button>
            <button
              id="role-teacher-btn"
              onClick={() => setUserRole("teacher")}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                userRole === "teacher"
                  ? "bg-emerald-900/40 text-emerald-300 border border-emerald-700/60 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Course Teacher: Verify & approve CT schedules, post urgent announcements"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Teacher Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <nav id="main-navbar-tabs" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-rose-900/30 border border-rose-600/60 text-rose-100 font-bold shadow-xs"
                    : tab.highlight
                    ? "text-amber-400 hover:bg-slate-800/80 hover:text-amber-300"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-rose-300" : tab.highlight ? "text-amber-400" : "text-slate-400"}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {tab.badge}
                  </span>
                )}
                {tab.count && (
                  <span className="bg-rose-600 text-[10px] px-1.5 py-0.5 rounded-full text-white font-bold leading-none">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
