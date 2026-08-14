import React, { useState, useEffect, useMemo } from "react";
import { UserRole, DepartmentCode, SeriesNumber, SectionName, PollItem, PollSectionScope, ForumAISummaryResponse } from "../../types.js";
import { RUET_POLLS_DATA } from "../../data/ruetData.js";
import { 
  Vote, 
  Plus, 
  Sparkles, 
  Clock, 
  MessageSquare, 
  CheckCircle, 
  AlertTriangle, 
  Send, 
  ThumbsUp, 
  X, 
  BarChart3,
  Bot,
  Globe,
  Users,
  Layers,
  Filter,
  CheckCircle2,
  Calendar
} from "lucide-react";

interface DemocracyHubViewProps {
  userRole: UserRole;
  department: DepartmentCode;
  series: SeriesNumber;
  section: SectionName;
}

export const DemocracyHubView: React.FC<DemocracyHubViewProps> = ({
  userRole,
  department,
  series,
  section,
}) => {
  const [polls, setPolls] = useState<PollItem[]>(RUET_POLLS_DATA);
  const [activePollId, setActivePollId] = useState<string>("");
  const [selectedScope, setSelectedScope] = useState<PollSectionScope>("All");
  const [userVotedOptions, setUserVotedOptions] = useState<Record<string, string>>({});
  const [commentInput, setCommentInput] = useState("");

  // AI Summarizer State
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<ForumAISummaryResponse | null>(null);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  // New Poll Modal
  const [isCreatePollOpen, setIsCreatePollOpen] = useState(false);
  const [newPollTitle, setNewPollTitle] = useState("");
  const [newPollDesc, setNewPollDesc] = useState("");
  const [newPollCourse, setNewPollCourse] = useState(`${department} 1101`);
  const [newPollSection, setNewPollSection] = useState<"General" | SectionName>(section);
  const [newPollOptions, setNewPollOptions] = useState(["Sunday 10:30 AM", "Monday 02:30 PM"]);

  // Filter polls strictly matching the active Series
  const seriesPolls = useMemo(() => {
    return polls.filter((p) => p.series === series);
  }, [polls, series]);

  // Filter series polls by selected Section / General scope
  const filteredPolls = useMemo(() => {
    if (selectedScope === "All") return seriesPolls;
    return seriesPolls.filter((p) => p.section === selectedScope);
  }, [seriesPolls, selectedScope]);

  // Section-specific counts for tab badges
  const scopeCounts = useMemo(() => {
    return {
      All: seriesPolls.length,
      General: seriesPolls.filter((p) => p.section === "General").length,
      A: seriesPolls.filter((p) => p.section === "A").length,
      B: seriesPolls.filter((p) => p.section === "B").length,
      C: seriesPolls.filter((p) => p.section === "C").length,
    };
  }, [seriesPolls]);

  // Display polls with fallback if entirely empty
  const displayPolls: PollItem[] = filteredPolls.length > 0 ? filteredPolls : (seriesPolls.length > 0 ? seriesPolls : [
    {
      id: `poll-${series}-default`,
      title: `Series '${series} Academic Scheduling & Slot Preference`,
      description: `Section consensus voting for Series '${series} academic schedule and class test timing in ${department}.`,
      courseCode: `${department} Core`,
      department,
      series,
      section: "General",
      createdBy: `CR Council Series '${series}`,
      deadline: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
      status: "open",
      options: [
        { id: `opt-${series}-1`, label: "Sunday 10:30 AM (Lecture Slot in AB-2)", votes: 25, voters: [] },
        { id: `opt-${series}-2`, label: "Monday 02:30 PM (Afternoon Slot)", votes: 12, voters: [] },
        { id: `opt-${series}-3`, label: "Tuesday 08:30 AM (Early Slot)", votes: 7, voters: [] },
      ],
      comments: [
        { id: `c-${series}-1`, studentName: `Student (Roll ${series}01024)`, comment: `Sunday allows full preparation over the weekend without class test rush.`, timestamp: "1 hour ago" },
      ],
    }
  ]);

  // Active poll syncing
  const activePoll = filteredPolls.find((p) => p.id === activePollId) || filteredPolls[0] || displayPolls[0];

  useEffect(() => {
    if (filteredPolls.length > 0 && !filteredPolls.some((p) => p.id === activePollId)) {
      setActivePollId(filteredPolls[0].id);
    }
  }, [selectedScope, filteredPolls, activePollId]);

  const handleVote = (pollId: string, optionId: string) => {
    setUserVotedOptions((prev) => ({ ...prev, [pollId]: optionId }));
    setPolls(
      polls.map((p) => {
        if (p.id === pollId) {
          const updatedOptions = p.options.map((opt) => {
            const wasVoted = userVotedOptions[pollId] === opt.id;
            const isNowVoted = opt.id === optionId;
            let count = opt.votes;
            if (wasVoted && !isNowVoted) count = Math.max(0, count - 1);
            if (!wasVoted && isNowVoted) count = count + 1;
            return { ...opt, votes: count };
          });
          return { ...p, options: updatedOptions };
        }
        return p;
      })
    );
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !activePoll) return;
    const authorName = userRole === "student" 
      ? `Student (Roll ${series}01055 - Sec ${section})` 
      : userRole === "cr" 
      ? `CR Series '${series} (Sec ${section})` 
      : "Dr. M. Hasan (Faculty)";

    const newComment = {
      id: `c-${Date.now()}`,
      studentName: authorName,
      comment: commentInput.trim(),
      timestamp: "Just now",
    };
    setPolls(
      polls.map((p) => {
        if (p.id === activePoll.id) {
          return { ...p, comments: [...p.comments, newComment] };
        }
        return p;
      })
    );
    setCommentInput("");
  };

  const handleGenerateAISummary = async () => {
    if (!activePoll) return;
    setIsSummarizing(true);
    setIsSummaryModalOpen(true);
    try {
      const res = await fetch("/api/ai/summarize-forum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pollTitle: activePoll.title,
          pollDescription: activePoll.description,
          options: activePoll.options,
          comments: activePoll.comments,
        }),
      });
      const data = await res.json();
      if (data.success && data.summary) {
        setAiSummary(data.summary);
      } else {
        throw new Error(data.error || "Failed to parse summary");
      }
    } catch (err: any) {
      console.error("AI Summary error:", err);
      // Fallback structured data for the active poll
      const topOption = [...activePoll.options].sort((a, b) => b.votes - a.votes)[0]?.label || "Primary Slot Choice";
      const scopeLabel = activePoll.section === "General" ? "Department-wide (All Sections)" : `Section ${activePoll.section}`;
      setAiSummary({
        executiveSummary: `Student consensus within ${scopeLabel} favors '${topOption}' for ${activePoll.title} to resolve scheduling constraints.`,
        majorityChoice: `${topOption} (Leading consensus)`,
        keyStudentReasons: [
          `Accommodates Series '${series} ${scopeLabel} lab routine and lecture timelines without fatigue.`,
          "Allows dedicated preparation window over weekend / non-exam days.",
          `Avoids room allocation clashes in departmental halls (AB-2 Rooms 304/402) and hall token rush.`,
        ],
        minorityConcerns: [
          `Dormitory students in Shahid Abdul Hamid Hall & Fazlul Huq Hall noted early morning token distribution windows.`,
        ],
        recommendedDecision: `Lock scheduling decision for '${topOption}' and transmit formal memo to Course Teacher.`,
        conflictRating: "Low",
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPollTitle || newPollOptions.filter((o) => o.trim()).length < 2) return;
    const created: PollItem = {
      id: `poll-${series}-${newPollSection.toLowerCase()}-${Date.now()}`,
      title: newPollTitle,
      description: newPollDesc,
      courseCode: newPollCourse || `${department} Core`,
      department,
      series,
      section: newPollSection,
      createdBy: userRole === "cr" 
        ? `CR ${newPollSection === "General" ? "Council" : `Sec ${newPollSection}`} Series '${series}` 
        : `Student Rep (Roll ${series}01001)`,
      deadline: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
      status: "open",
      options: newPollOptions.filter((o) => o.trim()).map((label, idx) => ({
        id: `opt-${Date.now()}-${idx}`,
        label,
        votes: 0,
        voters: [],
      })),
      comments: [],
    };
    setPolls([created, ...polls]);
    setActivePollId(created.id);
    if (selectedScope !== "All" && selectedScope !== newPollSection) {
      setSelectedScope(newPollSection);
    }
    setIsCreatePollOpen(false);
    setNewPollTitle("");
    setNewPollDesc("");
    setNewPollOptions(["Sunday 10:30 AM", "Monday 02:30 PM"]);
  };

  const totalVotesInActive = activePoll ? activePoll.options.reduce((acc, curr) => acc + curr.votes, 0) : 0;

  const getSectionBadge = (sec: "General" | SectionName) => {
    switch (sec) {
      case "General":
        return {
          label: "General (All Sections)",
          classes: "bg-purple-50 text-purple-700 border-purple-200",
          icon: <Globe className="w-3 h-3" />
        };
      case "A":
        return {
          label: "Section A",
          classes: "bg-blue-50 text-blue-700 border-blue-200",
          icon: <Users className="w-3 h-3" />
        };
      case "B":
        return {
          label: "Section B",
          classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: <Users className="w-3 h-3" />
        };
      case "C":
        return {
          label: "Section C",
          classes: "bg-amber-50 text-amber-700 border-amber-200",
          icon: <Users className="w-3 h-3" />
        };
      default:
        return {
          label: sec,
          classes: "bg-slate-50 text-slate-700 border-slate-200",
          icon: <Users className="w-3 h-3" />
        };
    }
  };

  return (
    <div id="democracy-hub-container" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-900/50 text-rose-300 border border-rose-700/60 flex items-center gap-1">
              <Vote className="w-3.5 h-3.5" />
              Democratic Polling Hub • Series '{series}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Dept {department} • User Active Section: <strong className="text-rose-300">{section}</strong>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            Student Voice & Section Polling
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-0.5">
            Participate in structured consensus voting across <strong>General (Department-wide)</strong>, <strong>Section A</strong>, <strong>Section B</strong>, and <strong>Section C</strong> with AI anti-spam debate summarization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="ai-summarize-forum-btn"
            onClick={handleGenerateAISummary}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs sm:text-sm transition-all shadow-xs"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>AI Anti-Spam Summarizer</span>
          </button>

          {(userRole === "cr" || userRole === "teacher") && (
            <button
              id="create-new-poll-btn"
              onClick={() => {
                setNewPollSection(selectedScope === "All" ? section : selectedScope);
                setIsCreatePollOpen(true);
              }}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-200 border border-slate-700 text-xs sm:text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4 text-rose-400" />
              <span>Create Poll</span>
            </button>
          )}
        </div>
      </div>

      {/* Section & General Scope Division Tabs */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-rose-700" />
            <span>Filter By Section Scope:</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {/* All Polls Tab */}
            <button
              id="tab-scope-all"
              onClick={() => setSelectedScope("All")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedScope === "All"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Series '{series}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                selectedScope === "All" ? "bg-slate-800 text-slate-200" : "bg-slate-200 text-slate-700"
              }`}>
                {scopeCounts.All}
              </span>
            </button>

            {/* General (Dept / All Sections) Tab */}
            <button
              id="tab-scope-general"
              onClick={() => setSelectedScope("General")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedScope === "General"
                  ? "bg-purple-700 text-white shadow-xs"
                  : "bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200/60"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>General (All Sections)</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                selectedScope === "General" ? "bg-purple-900 text-purple-200" : "bg-purple-200 text-purple-800"
              }`}>
                {scopeCounts.General}
              </span>
            </button>

            {/* Section A Tab */}
            <button
              id="tab-scope-sec-a"
              onClick={() => setSelectedScope("A")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedScope === "A"
                  ? "bg-blue-700 text-white shadow-xs"
                  : "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Section A</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                selectedScope === "A" ? "bg-blue-900 text-blue-200" : "bg-blue-200 text-blue-800"
              }`}>
                {scopeCounts.A}
              </span>
            </button>

            {/* Section B Tab */}
            <button
              id="tab-scope-sec-b"
              onClick={() => setSelectedScope("B")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedScope === "B"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Section B</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                selectedScope === "B" ? "bg-emerald-900 text-emerald-200" : "bg-emerald-200 text-emerald-800"
              }`}>
                {scopeCounts.B}
              </span>
            </button>

            {/* Section C Tab */}
            <button
              id="tab-scope-sec-c"
              onClick={() => setSelectedScope("C")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedScope === "C"
                  ? "bg-amber-700 text-white shadow-xs"
                  : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/60"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Section C</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                selectedScope === "C" ? "bg-amber-900 text-amber-200" : "bg-amber-200 text-amber-800"
              }`}>
                {scopeCounts.C}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Poll Selector / Active Poll Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Polls List (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-rose-700" />
              {selectedScope === "All" ? `All Series '${series} Polls` : selectedScope === "General" ? `General (All Sections) Polls` : `Section ${selectedScope} Polls`} ({filteredPolls.length})
            </h3>
            <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              Series {series}
            </span>
          </div>

          {filteredPolls.length === 0 ? (
            <div className="bg-white rounded-xl p-6 border border-slate-200 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Vote className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-700">
                No active polls currently found for {selectedScope === "General" ? "General (All Sections)" : `Section ${selectedScope}`}.
              </p>
              <button
                onClick={() => setSelectedScope("All")}
                className="text-xs text-rose-700 font-bold hover:underline"
              >
                View all Series '{series} polls
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPolls.map((poll) => {
                const isActive = poll.id === activePollId;
                const pollTotal = poll.options.reduce((acc, o) => acc + o.votes, 0);
                const badge = getSectionBadge(poll.section);

                return (
                  <div
                    key={poll.id}
                    onClick={() => setActivePollId(poll.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isActive
                        ? "bg-white border-rose-600 shadow-sm ring-1 ring-rose-600/30"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${badge.classes}`}>
                        {badge.icon}
                        <span>{badge.label}</span>
                      </span>
                      <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Open
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 mt-2 leading-snug">{poll.title}</h4>
                    
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2">
                      <span className="font-semibold text-slate-700">{poll.courseCode}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-slate-600">{pollTotal} votes</span>
                        <span className="flex items-center gap-1 text-slate-400">
                          <MessageSquare className="w-3 h-3" /> {poll.comments.length}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Poll & Discussion (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {activePoll ? (
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6">
              
              {/* Poll Meta */}
              <div className="border-b border-slate-100 pb-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {(() => {
                      const badge = getSectionBadge(activePoll.section);
                      return (
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${badge.classes}`}>
                          {badge.icon}
                          <span>{badge.label}</span>
                        </span>
                      );
                    })()}
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {activePoll.courseCode}
                    </span>
                  </div>

                  <span className="text-xs text-slate-500 font-medium">
                    Created by: <strong className="text-slate-800">{activePoll.createdBy}</strong>
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900">{activePoll.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{activePoll.description}</p>
              </div>

              {/* Voting Options */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Cast Your Vote ({activePoll.section === "General" ? "All Sections" : `Section ${activePoll.section}`} Cohort)
                  </h4>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Single choice, revocable
                  </span>
                </div>

                {activePoll.options.map((option) => {
                  const isSelected = userVotedOptions[activePoll.id] === option.id;
                  const percentage = totalVotesInActive > 0 ? Math.round((option.votes / totalVotesInActive) * 100) : 0;

                  return (
                    <div
                      key={option.id}
                      onClick={() => handleVote(activePoll.id, option.id)}
                      className={`relative overflow-hidden rounded-xl p-4 border cursor-pointer transition-all ${
                        isSelected
                          ? "bg-rose-50/40 border-rose-600 shadow-xs"
                          : "bg-slate-50 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {/* Animated Progress Background */}
                      <div
                        className={`absolute top-0 bottom-0 left-0 transition-all duration-500 ${
                          isSelected ? "bg-rose-100/60" : "bg-slate-200/50"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                              isSelected
                                ? "border-rose-700 bg-rose-700 text-white"
                                : "border-slate-400 bg-white"
                            }`}
                          >
                            {isSelected && <CheckCircle className="w-3.5 h-3.5" />}
                          </div>
                          <span className={`text-xs sm:text-sm font-semibold ${isSelected ? "text-slate-900" : "text-slate-700"}`}>
                            {option.label}
                          </span>
                        </div>

                        <div className="flex items-center space-x-3 shrink-0">
                          <span className="text-xs font-bold text-rose-700">{percentage}%</span>
                          <span className="text-xs text-slate-500 font-mono">({option.votes} votes)</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Structured Student Rationale / Feedback */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-rose-700" />
                    Student Discussion & Logistics Log ({activePoll.comments.length})
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Targeted for {activePoll.section === "General" ? "General Batch" : `Section ${activePoll.section}`}
                  </span>
                </div>

                {/* Comments Stream */}
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {activePoll.comments.map((c) => (
                    <div key={c.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span className="font-bold text-slate-800">{c.studentName}</span>
                        <span>{c.timestamp}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{c.comment}</p>
                    </div>
                  ))}
                </div>

                {/* Add Comment Input Form */}
                <form onSubmit={handleAddComment} className="flex items-center space-x-2 pt-2">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={`State your scheduling feedback for ${activePoll.section === "General" ? "General Batch" : `Section ${activePoll.section}`}...`}
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-rose-700"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs sm:text-sm font-bold flex items-center space-x-1 shadow-xs transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post</span>
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>

      </div>

      {/* AI Anti-Spam Summary Modal */}
      {isSummaryModalOpen && activePoll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto text-slate-900">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 border border-rose-100 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-800">
                    AI Anti-Spam Consensus Briefing ({activePoll.section === "General" ? "General Cohort" : `Section ${activePoll.section}`})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Distilled from {totalVotesInActive} votes and {activePoll.comments.length} student comments
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSummaryModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isSummarizing ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-10 h-10 border-4 border-rose-700 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm font-semibold text-slate-800">
                  Gemini AI is parsing student comments and resolving scheduling trade-offs for {activePoll.section === "General" ? "General Batch" : `Section ${activePoll.section}`}...
                </p>
                <p className="text-xs text-slate-500">Filtering noise, extracting core faculty takeaways</p>
              </div>
            ) : aiSummary ? (
              <div className="space-y-4 text-xs sm:text-sm">
                
                {/* Executive Summary */}
                <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider">
                    Executive Consensus Takeaway
                  </span>
                  <p className="text-slate-800 leading-relaxed font-medium">
                    {aiSummary.executiveSummary}
                  </p>
                </div>

                {/* Majority vs Conflict */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[11px] text-slate-500 font-semibold">Winning Choice:</span>
                    <p className="text-rose-700 font-bold text-xs sm:text-sm">
                      {aiSummary.majorityChoice}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[11px] text-slate-500 font-semibold">Conflict Level:</span>
                    <p className={`font-bold text-xs sm:text-sm ${
                      aiSummary.conflictRating === "Low" ? "text-emerald-700" : "text-amber-700"
                    }`}>
                      {aiSummary.conflictRating} Dispute
                    </p>
                  </div>
                </div>

                {/* Top Logical Reasons */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ThumbsUp className="w-3.5 h-3.5 text-rose-700" />
                    Key Student Arguments:
                  </h4>
                  <ul className="space-y-1.5 pl-2">
                    {aiSummary.keyStudentReasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-700 text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-700 mt-1.5 shrink-0" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Minority Concerns */}
                {aiSummary.minorityConcerns && aiSummary.minorityConcerns.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-amber-800 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      Minority / Residential Logistics:
                    </h4>
                    <ul className="space-y-1.5 pl-2">
                      {aiSummary.minorityConcerns.map((concern, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-slate-700 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                          <span>{concern}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Final Recommended Decision */}
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-300 space-y-1">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Recommended Action
                  </span>
                  <p className="text-slate-900 font-semibold">{aiSummary.recommendedDecision}</p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setIsSummaryModalOpen(false)}
                    className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-xs"
                  >
                    Done Reading
                  </button>
                </div>
              </div>
            ) : null}

          </div>
        </div>
      )}

      {/* Create New Poll Modal (CR / Teacher Mode) */}
      {isCreatePollOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Vote className="w-5 h-5 text-rose-700" />
                <h3 className="text-lg font-bold text-slate-800">Create Democratic Poll</h3>
              </div>
              <button
                onClick={() => setIsCreatePollOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-3.5 text-xs sm:text-sm">
              {/* Target Section Scope Selection */}
              <div>
                <label className="text-slate-700 font-semibold block mb-1">Target Section Scope</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: "General", label: "General", desc: "Batch-wide" },
                    { id: "A", label: "Section A", desc: "Sec A" },
                    { id: "B", label: "Section B", desc: "Sec B" },
                    { id: "C", label: "Section C", desc: "Sec C" },
                  ].map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setNewPollSection(sc.id as any)}
                      className={`p-2 rounded-lg border text-center text-xs font-bold transition-all ${
                        newPollSection === sc.id
                          ? "bg-rose-50 border-rose-700 text-rose-800 ring-1 ring-rose-700"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <div>{sc.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Poll Title</label>
                <input
                  type="text"
                  required
                  value={newPollTitle}
                  onChange={(e) => setNewPollTitle(e.target.value)}
                  placeholder={newPollSection === "General" ? "e.g. Series '25 Fresher Reception & T-Shirt Design" : `e.g. Section ${newPollSection}: EEE 1101 CT-1 Reschedule Slot`}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Course Code / Focus Area</label>
                <input
                  type="text"
                  value={newPollCourse}
                  onChange={(e) => setNewPollCourse(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder={newPollSection === "General" ? "e.g. General Dept" : "e.g. EEE 1101"}
                />
              </div>

              <div>
                <label className="text-slate-700 font-semibold block mb-1">Description / Context</label>
                <textarea
                  rows={2}
                  value={newPollDesc}
                  onChange={(e) => setNewPollDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700"
                  placeholder="Explain the scheduling rationale and constraints..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-slate-700 font-semibold block">Voting Options</label>
                {newPollOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    required
                    value={opt}
                    onChange={(e) => {
                      const updated = [...newPollOptions];
                      updated[idx] = e.target.value;
                      setNewPollOptions(updated);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-rose-700 mb-1"
                  />
                ))}
                {newPollOptions.length < 4 && (
                  <button
                    type="button"
                    onClick={() => setNewPollOptions([...newPollOptions, ""])}
                    className="text-xs text-rose-700 hover:text-rose-800 font-semibold"
                  >
                    + Add another option
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreatePollOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:text-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold shadow-xs transition-all"
                >
                  Launch Poll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

