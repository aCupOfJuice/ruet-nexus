import React, { useState } from "react";
import { UserRole, DepartmentCode, SeriesNumber, SectionName, CTItem } from "./types.js";
import { Navbar } from "./components/Navbar.js";
import { AcademicHubView } from "./components/AcademicHub/AcademicHubView.js";
import { DemocracyHubView } from "./components/DemocracyHub/DemocracyHubView.js";
import { ResourceVaultView } from "./components/ResourceVault/ResourceVaultView.js";
import { AIAssistantView } from "./components/AIAssistant/AIAssistantView.js";
import { RoadmapView } from "./components/Roadmap/RoadmapView.js";
import { 
  Bell, 
  ShieldCheck, 
  Sparkles, 
  Compass, 
  GraduationCap, 
  Cpu, 
  Flame, 
  CheckCircle2 
} from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"academic" | "democracy" | "vault" | "ai-companion" | "roadmap">("academic");
  const [userRole, setUserRole] = useState<UserRole>("student");
  const [department, setDepartment] = useState<DepartmentCode>("EEE");
  const [series, setSeries] = useState<SeriesNumber>("23");
  const [section, setSection] = useState<SectionName>("A");

  // State for passing a specific CT to AI Study Helper directly from the CT tracker
  const [selectedCTForAI, setSelectedCTForAI] = useState<CTItem | null>(null);
  const [aiInitialMode, setAiInitialMode] = useState<"planner" | "questions" | "viva" | "syllabus">("planner");

  const handleLaunchAIStudyHelper = (ct: CTItem) => {
    setSelectedCTForAI(ct);
    setAiInitialMode("planner");
    setCurrentTab("ai-companion");
  };

  const handleLaunchAIViva = (courseCode: string) => {
    setAiInitialMode("viva");
    setCurrentTab("ai-companion");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-rose-700 selection:text-white flex flex-col">
      {/* Top Main Navigation Header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        userRole={userRole}
        setUserRole={setUserRole}
        department={department}
        setDepartment={setDepartment}
        series={series}
        setSeries={setSeries}
        section={section}
        setSection={setSection}
      />

      {/* Quick Context Sub-Header Info Banner (Professional Polish Header) */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-2.5 text-xs shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-slate-600">
          <div className="flex items-center space-x-3">
            <span className="flex items-center gap-2 font-semibold text-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs uppercase tracking-wide font-bold text-slate-700">Official Channel Active</span>
            </span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span className="hidden sm:inline text-slate-500">
              Viewing: <strong className="text-slate-800 font-bold">Dept of {department}</strong>, Series <strong className="text-slate-800 font-bold">'{series}</strong>, Section <strong className="text-slate-800 font-bold">{section}</strong>
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <span className="hidden md:inline text-slate-500 text-[11px]">
              Access: <strong className="text-rose-700 font-bold uppercase tracking-wider">{userRole} Mode</strong>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold border border-rose-200 text-[11px] flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              Gemini 3.7 AI Connected
            </span>
          </div>
        </div>
      </div>

      {/* Main Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={currentTab === "academic" ? "block" : "hidden"}>
          <AcademicHubView
            userRole={userRole}
            department={department}
            series={series}
            section={section}
            onNavigateToAIStudy={handleLaunchAIStudyHelper}
            onNavigateToAIQuestions={handleLaunchAIStudyHelper}
            onNavigateToAIViva={handleLaunchAIViva}
          />
        </div>

        <div className={currentTab === "democracy" ? "block" : "hidden"}>
          <DemocracyHubView
            userRole={userRole}
            department={department}
            series={series}
            section={section}
          />
        </div>

        <div className={currentTab === "vault" ? "block" : "hidden"}>
          <ResourceVaultView
            userRole={userRole}
            department={department}
            series={series}
            section={section}
          />
        </div>

        <div className={currentTab === "ai-companion" ? "block" : "hidden"}>
          <AIAssistantView
            userRole={userRole}
            department={department}
            series={series}
            section={section}
            preselectedCT={selectedCTForAI}
            initialMode={aiInitialMode}
          />
        </div>

        <div className={currentTab === "roadmap" ? "block" : "hidden"}>
          <RoadmapView
            userRole={userRole}
            department={department}
            series={series}
            section={section}
          />
        </div>
      </main>

      {/* App Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 px-4 sm:px-6 lg:px-8 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-rose-700 flex items-center justify-center font-black text-white text-sm shadow-xs">
              R
            </div>
            <div>
              <p className="font-bold text-slate-800">
                RUET Academic Hub & AI Study Companion
              </p>
              <p className="text-[11px] text-slate-400">
                Rajshahi University of Engineering & Technology • Official Undergraduate Platform
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-[11px] font-medium text-slate-600">
            <button 
              onClick={() => setCurrentTab("academic")} 
              className="hover:text-rose-700 transition-colors"
            >
              Academic Hub
            </button>
            <button 
              onClick={() => setCurrentTab("democracy")} 
              className="hover:text-rose-700 transition-colors"
            >
              Student Voice
            </button>
            <button 
              onClick={() => setCurrentTab("vault")} 
              className="hover:text-rose-700 transition-colors"
            >
              Resource Vault
            </button>
            <button 
              onClick={() => setCurrentTab("ai-companion")} 
              className="hover:text-rose-700 transition-colors"
            >
              Gemini AI
            </button>
            <button 
              onClick={() => setCurrentTab("roadmap")} 
              className="hover:text-rose-700 transition-colors"
            >
              Success Roadmap
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
