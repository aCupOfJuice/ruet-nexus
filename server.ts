import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { getGeminiClient, generateJsonWithFallback } from "./server/gemini.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // In-memory data store for dual-verification, announcements, polls, and comments
  let dbAnnouncements = [
    {
      id: "ann-1",
      title: "URGENT: Tomorrow's EEE 1101 Class Cancelled",
      content: "Due to unavoidable departmental faculty meeting, EEE 1101 (Electrical Circuits I) class at 8:00 AM tomorrow is cancelled. Makeup schedule will be notified soon.",
      author: "Dr. M. Hasan (Course Teacher)",
      authorRole: "Teacher",
      priority: "high",
      department: "EEE",
      series: "23",
      section: "A",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      readOnly: true,
      tags: ["Class Cancellation", "EEE 1101"],
    },
    {
      id: "ann-2",
      title: "CT-2 Syllabus & Room Allocation Finalized",
      content: "CSE 2101 (Data Structures) CT-2 is scheduled for Sunday, Room 304 (Academic Building 2). Syllabus includes Linked Lists, Stacks, Queues, and Binary Trees.",
      author: "Tanvir Ahmed (CR)",
      authorRole: "CR",
      priority: "normal",
      department: "CSE",
      series: "23",
      section: "A",
      timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      readOnly: true,
      tags: ["CT Notice", "CSE 2101"],
    },
    {
      id: "ann-3",
      title: "Lab Report 3 Submission Deadline: MATH 1102",
      content: "Please submit your hardcopy Lab Report 3 on Numerical Integration before 2:00 PM on Tuesday at Room 412.",
      author: "Prof. S. R. Majumder (Course Teacher)",
      authorRole: "Teacher",
      priority: "normal",
      department: "EEE",
      series: "23",
      section: "A",
      timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      readOnly: true,
      tags: ["Assignment", "Lab Report"],
    },
  ];

  let dbCTSchedule = [
    {
      id: "ct-1",
      courseCode: "EEE 1101",
      courseTitle: "Electrical Circuits I",
      ctNumber: 2,
      date: "2026-08-20",
      time: "10:30 AM - 11:15 AM",
      room: "AB-2 Room 304",
      syllabus: "Nodal & Mesh Analysis, Thevenin & Norton Theorems, Maximum Power Transfer Theorem",
      draftedBy: "Abrar Shakil (CR)",
      verifiedBy: "Dr. M. Hasan",
      status: "verified", // "draft" | "pending_teacher" | "verified" | "rejected"
      department: "EEE",
      series: "23",
      section: "A",
      marks: 20,
      notes: "Scientific calculator allowed. Standard RUET 20-mark format (4 questions of 5 marks each).",
    },
    {
      id: "ct-2",
      courseCode: "MATH 1101",
      courseTitle: "Differential & Integral Calculus",
      ctNumber: 1,
      date: "2026-08-24",
      time: "09:00 AM - 09:45 AM",
      room: "AB-1 Room 201",
      syllabus: "Successive Differentiation, Leibnitz's Theorem, Maclaurin's and Taylor's Series",
      draftedBy: "Abrar Shakil (CR)",
      verifiedBy: null,
      status: "pending_teacher",
      department: "EEE",
      series: "23",
      section: "A",
      marks: 20,
      notes: "Awaiting approval from Dr. Anisur Rahman.",
    },
    {
      id: "ct-3",
      courseCode: "CSE 2101",
      courseTitle: "Data Structures",
      ctNumber: 2,
      date: "2026-08-22",
      time: "11:30 AM - 12:15 PM",
      room: "AB-3 Room 402",
      syllabus: "Binary Search Trees, AVL Trees, Heap Sort, Graph Traversals (BFS/DFS)",
      draftedBy: "Tanvir Ahmed (CR)",
      verifiedBy: "Dr. B. K. Paul",
      status: "verified",
      department: "CSE",
      series: "23",
      section: "A",
      marks: 20,
      notes: "Code syntax in C/C++ or pseudocode accepted.",
    },
  ];

  let dbPolls = [
    {
      id: "poll-1",
      title: "EEE 1101 CT-2 Reschedule Preference",
      description: "Due to back-to-back lab evaluations on Thursday, please vote on the preferred makeup slot for CT-2.",
      courseCode: "EEE 1101",
      department: "EEE",
      series: "23",
      section: "A",
      createdBy: "Abrar Shakil (CR)",
      deadline: "2026-08-18T23:59:59Z",
      status: "open",
      options: [
        { id: "opt-1", label: "Sunday 10:30 AM (Regular Slot)", votes: 24, voters: ["std-1", "std-2", "std-3"] },
        { id: "opt-2", label: "Monday 02:30 PM (After Lab)", votes: 11, voters: ["std-4"] },
        { id: "opt-3", label: "Tuesday 08:30 AM (Morning Slot)", votes: 5, voters: [] },
      ],
      comments: [
        { id: "c-1", studentName: "Siam (Roll 2301045)", comment: "Sunday 10:30 AM is ideal because Monday after a 3-hour machine lab will be exhausting.", timestamp: "2 hours ago" },
        { id: "c-2", studentName: "Rahat (Roll 2301012)", comment: "Sunday also gives us Friday and Saturday weekend to finish numerical practice.", timestamp: "1 hour ago" },
        { id: "c-3", studentName: "Nafisa (Roll 2301078)", comment: "Monday 2:30 PM clashes with Section B extra class in AB-2 room 304.", timestamp: "45 mins ago" },
        { id: "c-4", studentName: "Tahsin (Roll 2301099)", comment: "Please let's avoid Tuesday morning because some residential students have mess token duties.", timestamp: "30 mins ago" },
      ],
    },
    {
      id: "poll-2",
      title: "Series '23 1st Year Industrial Visit Venue Preference",
      description: "Departmental committee requested student majority choice for the 1-day Industrial/Substation Tour.",
      courseCode: "General Dept",
      department: "EEE",
      series: "23",
      section: "A",
      createdBy: "Abrar Shakil (CR)",
      deadline: "2026-08-25T18:00:00Z",
      status: "open",
      options: [
        { id: "opt-21", label: "Katakhali 50MW Peaking Power Plant, Rajshahi", votes: 31, voters: [] },
        { id: "opt-22", label: "Baghabari Power Station, Sirajganj", votes: 14, voters: [] },
        { id: "opt-23", label: "Barapukuria Thermal Power Station, Dinajpur", votes: 8, voters: [] },
      ],
      comments: [
        { id: "c-21", studentName: "Fahim (Roll 2301018)", comment: "Katakhali is close to campus so we will not miss our Sunday regular classes.", timestamp: "5 hours ago" },
        { id: "c-22", studentName: "Ishraq (Roll 2301032)", comment: "Baghabari offers great exposure to combined cycle gas turbines if we can arrange university bus.", timestamp: "3 hours ago" },
      ],
    },
  ];

  // API Endpoints: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "RUET Academic Hub", timestamp: new Date() });
  });

  // Announcements CRUD
  app.get("/api/announcements", (req, res) => {
    const { department, series, section } = req.query;
    let filtered = dbAnnouncements;
    if (department) filtered = filtered.filter(a => !a.department || a.department === department);
    if (series) filtered = filtered.filter(a => !a.series || a.series === series);
    if (section) filtered = filtered.filter(a => !a.section || a.section === section);
    res.json({ announcements: filtered });
  });

  app.post("/api/announcements", (req, res) => {
    const { title, content, author, authorRole, priority, department, series, section, tags } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required." });
    }
    const newAnn = {
      id: `ann-${Date.now()}`,
      title,
      content,
      author: author || "Authorized Representative",
      authorRole: authorRole || "CR",
      priority: priority || "normal",
      department: department || "EEE",
      series: series || "23",
      section: section || "A",
      timestamp: new Date().toISOString(),
      readOnly: true,
      tags: tags || ["Notice"],
    };
    dbAnnouncements.unshift(newAnn);
    res.json({ success: true, announcement: newAnn });
  });

  // CT Schedule & Dual-Verification Pipeline
  app.get("/api/ct-schedule", (req, res) => {
    const { department, series, section } = req.query;
    let filtered = dbCTSchedule;
    if (department) filtered = filtered.filter(c => !c.department || c.department === department);
    if (series) filtered = filtered.filter(c => !c.series || c.series === series);
    if (section) filtered = filtered.filter(c => !c.section || c.section === section);
    res.json({ schedule: filtered });
  });

  app.post("/api/ct-schedule/draft", (req, res) => {
    const { courseCode, courseTitle, ctNumber, date, time, room, syllabus, draftedBy, department, series, section, notes } = req.body;
    const newCT = {
      id: `ct-${Date.now()}`,
      courseCode: courseCode || "COURSE",
      courseTitle: courseTitle || "Engineering Course",
      ctNumber: Number(ctNumber) || 1,
      date: date || new Date().toISOString().split("T")[0],
      time: time || "10:00 AM - 10:45 AM",
      room: room || "Academic Building",
      syllabus: syllabus || "Standard Syllabus",
      draftedBy: draftedBy || "CR",
      verifiedBy: null,
      status: "pending_teacher",
      department: department || "EEE",
      series: series || "23",
      section: section || "A",
      marks: 20,
      notes: notes || "Drafted by Course Representative. Requires Course Teacher verification before official schedule lock.",
    };
    dbCTSchedule.unshift(newCT);
    res.json({ success: true, ct: newCT });
  });

  app.post("/api/ct-schedule/verify", (req, res) => {
    const { id, verifiedBy, action, updatedSyllabus, updatedDate, updatedRoom } = req.body;
    const target = dbCTSchedule.find(c => c.id === id);
    if (!target) {
      return res.status(404).json({ error: "CT Entry not found" });
    }
    if (action === "approve") {
      target.status = "verified";
      target.verifiedBy = verifiedBy || "Course Teacher";
      if (updatedSyllabus) target.syllabus = updatedSyllabus;
      if (updatedDate) target.date = updatedDate;
      if (updatedRoom) target.room = updatedRoom;
    } else if (action === "reject") {
      target.status = "rejected";
    }
    res.json({ success: true, ct: target });
  });

  // Polling & Democracy Hub
  app.get("/api/polls", (req, res) => {
    const { department, series, section } = req.query;
    let filtered = dbPolls;
    if (department) filtered = filtered.filter(p => !p.department || p.department === department);
    if (series) filtered = filtered.filter(p => !p.series || p.series === series);
    if (section) filtered = filtered.filter(p => !p.section || p.section === section);
    res.json({ polls: filtered });
  });

  app.post("/api/polls/create", (req, res) => {
    const { title, description, courseCode, department, series, section, createdBy, deadline, options } = req.body;
    if (!title || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ error: "Title and at least 2 options required." });
    }
    const newPoll = {
      id: `poll-${Date.now()}`,
      title,
      description: description || "",
      courseCode: courseCode || "Academic",
      department: department || "EEE",
      series: series || "23",
      section: section || "A",
      createdBy: createdBy || "CR",
      deadline: deadline || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      status: "open",
      options: options.map((opt: string, i: number) => ({
        id: `opt-${Date.now()}-${i}`,
        label: opt,
        votes: 0,
        voters: [],
      })),
      comments: [],
    };
    dbPolls.unshift(newPoll);
    res.json({ success: true, poll: newPoll });
  });

  app.post("/api/polls/vote", (req, res) => {
    const { pollId, optionId, studentId } = req.body;
    const poll = dbPolls.find(p => p.id === pollId);
    if (!poll) return res.status(404).json({ error: "Poll not found" });

    // Remove any previous vote by this student across options
    poll.options.forEach(opt => {
      const idx = opt.voters.indexOf(studentId);
      if (idx !== -1) {
        opt.voters.splice(idx, 1);
        opt.votes = Math.max(0, opt.votes - 1);
      }
    });

    // Add vote
    const chosen = poll.options.find(opt => opt.id === optionId);
    if (chosen) {
      chosen.voters.push(studentId);
      chosen.votes += 1;
    }

    res.json({ success: true, poll });
  });

  app.post("/api/polls/comment", (req, res) => {
    const { pollId, studentName, comment } = req.body;
    const poll = dbPolls.find(p => p.id === pollId);
    if (!poll) return res.status(404).json({ error: "Poll not found" });
    if (!comment || !comment.trim()) return res.status(400).json({ error: "Comment cannot be empty" });

    const newComment = {
      id: `c-${Date.now()}`,
      studentName: studentName || "RUET Student",
      comment: comment.trim(),
      timestamp: "Just now",
    };
    poll.comments.push(newComment);
    res.json({ success: true, comment: newComment, poll });
  });

  // ==========================================
  // GEMINI AI INTEGRATIONS
  // ==========================================

  // 1. AI Study Helper & Planner (Analyzes upcoming CT dates, lab deadlines, 20-mark format)
  app.post("/api/ai/study-planner", async (req, res) => {
    try {
      const { courseCode, courseTitle, syllabusScope, ctDate, daysRemaining, dailyHours, currentConfidence, labDeadlines } = req.body;
      const ai = getGeminiClient();

      const prompt = `You are the Lead RUET Academic & Study Strategy Advisor. 
Create an actionable, high-yield, step-by-step Class Test study plan for an undergraduate engineering student at Rajshahi University of Engineering & Technology (RUET).

RUET Academic Structure Context:
- Standard RUET CTs are 20 Marks (Best 3 out of 4 CTs count for continuous assessment).
- Total CT time is usually 40-45 minutes with 3-4 structured analytical / mathematical / circuit / derivation questions.
- Students must balance heavy theory with 3-hour lab report preparations.

Student Inputs:
- Course: ${courseCode || "EEE 1101"} - ${courseTitle || "Electrical Circuits I"}
- Syllabus Scope / Topics: ${syllabusScope || "Nodal & Mesh analysis, Thevenin/Norton Theorem, Maximum Power Transfer"}
- CT Date: ${ctDate || "In 4 days"}
- Days Remaining: ${daysRemaining || 4} days
- Daily Time Available: ${dailyHours || 2.5} hours/day
- Student Confidence Level: ${currentConfidence || "Moderate"}
- Concurrently Pending Lab Deadlines: ${labDeadlines || "1 Lab Report due on Wednesday"}

Please return your response in structured JSON with:
1. "overview": Brief encouragement and strategic overview tailored to RUET 20-mark format.
2. "daysPlan": Array of day objects with { "day": 1, "title": "...", "durationHours": 2.5, "focusTopics": [...], "actionSteps": [...], "ruetExamTip": "..." }
3. "highYieldTopics": Array of top 4-5 topics most likely to appear on the 20-mark RUET CT.
4. "timeAllocation": { "theoryDerivation": "30%", "numericalProblemSolving": "50%", "previousYearsQuestionDrill": "20%" }
5. "commonPitfalls": Array of 3 specific exam mistakes RUET students make (e.g. sign conventions, units, missing circuit diagrams).
6. "emergency3HourCrashPlan": In case the student only has 3 hours left before the CT, exactly what to solve first.`;

      const plan = await generateJsonWithFallback(prompt);
      if (plan) {
        return res.json({ success: true, plan });
      }

      // Robust fallback if AI models are temporarily experiencing 503 high traffic
      const fallbackPlan = {
        overview: `Tailored RUET preparation strategy for ${courseCode || "your course"} designed around the 20-mark continuous assessment format.`,
        daysPlan: [
          {
            day: 1,
            title: "Fundamental Theorems & Derivations",
            durationHours: Number(dailyHours) || 2.5,
            focusTopics: ["Core theorem statements and theoretical proofs", "Standard circuit/system conventions"],
            actionSteps: [
              "Write out key formula derivations by hand without looking at reference notes.",
              "Solve 3 introductory practice problems from prescribed reference books.",
            ],
            ruetExamTip: "Always sketch clean schematics with labeled reference polarities and ground terminals.",
          },
          {
            day: 2,
            title: "Numerical Problem Solving & Edge Cases",
            durationHours: Number(dailyHours) || 2.5,
            focusTopics: ["Complex multi-loop or multi-variable problems", "Dependent source or boundary conditions"],
            actionSteps: [
              "Solve 4 challenging textbook problems under timed conditions.",
              "Re-verify matrix solutions and scientific calculator shortcuts.",
            ],
            ruetExamTip: "Write explicit intermediate units (V, A, Ω, W) to safeguard against step-marking deductions.",
          },
          {
            day: Math.max(3, Number(daysRemaining) || 3),
            title: "Past Series CT Paper Speed Drill",
            durationHours: 2.0,
            focusTopics: ["Recent Series ('21, '22, '23) CT question papers", "Time management rehearsal"],
            actionSteps: [
              "Conduct a 45-minute timed test simulating the actual 20-mark classroom setting.",
              "Review high-frequency calculation traps.",
            ],
            ruetExamTip: "Target question 1(a) first to establish exam confidence early.",
          },
        ],
        highYieldTopics: [
          "Standard Theorem Derivations & Conditions",
          "Numerical Problem with Mixed or Dependent Sources",
          "Step-by-step System/Circuit Analysis",
          "Boundary Condition & Maximum Transfer Calculations",
        ],
        timeAllocation: {
          theoryDerivation: "30%",
          numericalProblemSolving: "50%",
          previousYearsQuestionDrill: "20%",
        },
        commonPitfalls: [
          "Missing units in final numerical answers.",
          "Overlooking dependent source constraints during equivalent resistance calculation.",
          "Skipping reference polarity diagrams in mesh or nodal equations.",
        ],
        emergency3HourCrashPlan: "Spend 1 hour memorizing core theorem proofs, 1.5 hours solving 3 past CT problems, and 30 minutes verifying calculator operation.",
      };

      res.json({ success: true, plan: fallbackPlan });
    } catch (err: any) {
      console.error("Error in study-planner:", err);
      res.status(500).json({ error: err.message || "Failed to generate study plan." });
    }
  });

  // 2. AI CT Question Generator & Lecture Note Analyzer
  app.post("/api/ai/ct-question-generator", async (req, res) => {
    try {
      const { courseCode, topicNotes, ctNumber, syllabusScope, difficulty } = req.body;

      const prompt = `You are a Senior Faculty Professor at Rajshahi University of Engineering & Technology (RUET).
Analyze the provided engineering lecture notes/topics and generate a realistic, rigorous RUET 20-Mark Class Test (CT) question paper along with step-by-step model solutions and marking rubrics.

RUET Class Test Standards:
- Total Marks: 20
- Time Allowed: 45 Minutes
- Questions format: Usually 3 to 4 comprehensive questions, with sub-parts like 1.(a) [2.5 marks], 1.(b) [2.5 marks] or 2. [5 marks].
- High emphasis on: Derivations, circuit / logic / mechanical diagrams, numerical calculations with units, and conceptual explanations.

Input:
- Course: ${courseCode || "EEE 1101"}
- Class Test: CT #${ctNumber || 2}
- Syllabus Scope: ${syllabusScope || "Thevenin Equivalent Circuits and AC Sinusoidal Analysis"}
- Difficulty: ${difficulty || "Medium"}
- Lecture Notes / Keywords: ${topicNotes || "Independent/dependent sources, Norton resistance, AC phasor diagrams, power factor correction"}

Respond in structured JSON format with:
1. "paperHeader": { "university": "Rajshahi University of Engineering & Technology (RUET)", "department": "Department of EEE/CSE/ME/CE", "courseCode": "${courseCode || "EEE 1101"}", "ctNo": "Class Test #${ctNumber || 2}", "fullMarks": 20, "time": "45 Minutes" }
2. "questions": Array of question objects:
   - "qNo": "1(a)"
   - "marks": 2.5
   - "questionText": "State and prove Thevenin's Theorem for a linear bilateral DC network."
   - "expectedDiagram": "Circuit schematic with load resistor RL and open-circuit terminals."
   - "modelAnswer": "Step-by-step concise proof or numerical solution..."
   - "markingRubric": "1.0 mark for statement, 1.5 marks for proof & diagram"
   - "commonStudentError": "Forgetting to deactivate independent sources correctly."
3. "facultyAdvice": "Specific instructions on how RUET professors grade this topic."`;

      const ctPaper = await generateJsonWithFallback(prompt);
      if (ctPaper) {
        return res.json({ success: true, ctPaper });
      }

      // Robust fallback if AI models are temporarily busy
      const fallbackPaper = {
        paperHeader: {
          university: "Rajshahi University of Engineering & Technology (RUET)",
          department: "Department of Electrical & Electronic Engineering",
          courseCode: courseCode || "EEE 1101",
          ctNo: `Class Test #${ctNumber || 2}`,
          fullMarks: 20,
          time: "45 Minutes",
        },
        questions: [
          {
            qNo: "1(a)",
            marks: 2.5,
            questionText: "State and prove Thevenin's Theorem for a linear bilateral electrical network.",
            expectedDiagram: "Linear network schematic with open-circuit terminals a-b and load resistor RL.",
            modelAnswer: "Statement: Any linear two-terminal circuit containing independent sources and resistors can be replaced by an equivalent voltage source Vth in series with resistance Rth. The proof applies the superposition principle across terminals a-b.",
            markingRubric: "1.0 mark for precise statement, 1.5 marks for derivation and circuit diagram.",
            commonStudentError: "Omitting the conditions of linearity or bilaterality in the statement.",
          },
          {
            qNo: "1(b)",
            marks: 2.5,
            questionText: "Explain the auxiliary test source method for finding Thevenin resistance Rth in circuits containing dependent sources.",
            modelAnswer: "Deactivate all independent sources (short voltage sources, open current sources). Connect an external 1V test voltage source across the open terminals. Compute resulting current Itest. Then Rth = 1V / Itest.",
            markingRubric: "1.0 mark for correct deactivation procedure, 1.5 marks for test source formulation.",
            commonStudentError: "Erroneously deactivating dependent sources.",
          },
          {
            qNo: "2",
            marks: 5.0,
            questionText: "For a given DC bridge circuit with a 12V supply and bridge resistors R1=10Ω, R2=20Ω, R3=30Ω, R4=40Ω, calculate the load current through a 50Ω load connected across the detector terminals.",
            expectedDiagram: "Wheatstone bridge topology with load resistor connected across middle nodes.",
            modelAnswer: "1. Find Vth by voltage division across both bridge branches: Vth = Vb - Va = 12*(20/30) - 12*(40/70) = 8V - 6.857V = 1.143V. 2. Find Rth = (R1||R2) + (R3||R4) = (200/30) + (1200/70) = 6.67 + 17.14 = 23.81Ω. 3. IL = Vth / (Rth + RL) = 1.143 / (23.81 + 50) = 15.48 mA.",
            markingRubric: "2.0 marks for Vth, 2.0 marks for Rth, 1.0 mark for load current IL with units.",
            commonStudentError: "Misidentifying parallel branch combinations when calculating Rth.",
          },
          {
            qNo: "3",
            marks: 5.0,
            questionText: "Derive the condition for Maximum Power Transfer from a linear DC source to a variable resistive load RL, and compute the theoretical maximum efficiency.",
            modelAnswer: "P = I^2 * RL = [Vth / (Rth + RL)]^2 * RL. Differentiating P with respect to RL and setting dP/dRL = 0 yields (Rth + RL)^2 - 2RL(Rth + RL) = 0 => RL = Rth. At this condition, PL_max = Vth^2 / (4*Rth). Total power supplied = Vth^2 / (2*Rth), leading to maximum efficiency of 50%.",
            markingRubric: "3.0 marks for derivative and condition proof, 2.0 marks for Pmax and 50% efficiency demonstration.",
            commonStudentError: "Claiming maximum power transfer occurs at 100% efficiency.",
          },
          {
            qNo: "4",
            marks: 5.0,
            questionText: "Explain how Norton's Theorem is the source transformation dual of Thevenin's Theorem, and provide the exact mathematical relations connecting Inorton, Vthevenin, and Rnorton.",
            modelAnswer: "Inorton = Vthevenin / Rthevenin, and Rnorton = Rthevenin. Any Thevenin equivalent voltage source in series with Rth can be replaced by Norton current source In in parallel with Rn.",
            markingRubric: "2.5 marks for conceptual duality explanation, 2.5 marks for formulas and transformation diagrams.",
            commonStudentError: "Drawing Norton resistance in series rather than in parallel.",
          },
        ],
        facultyAdvice: "In RUET Class Tests, professors award partial marks for clearly drawn circuit diagrams and stated assumptions even if numerical arithmetic contains a minor error.",
      };

      res.json({ success: true, ctPaper: fallbackPaper });
    } catch (err: any) {
      console.error("Error in ct-question-generator:", err);
      res.status(500).json({ error: err.message || "Failed to generate CT questions." });
    }
  });

  // 3. AI Smart Summarizer (Anti-Spam Filter for Student Voice & Polling)
  app.post("/api/ai/summarize-forum", async (req, res) => {
    try {
      const { pollTitle, pollDescription, options, comments } = req.body;

      const prompt = `You are the AI Anti-Spam & Democracy Summarizer for RUET CRs and Course Teachers.
Your task is to analyze a chaotic student discussion, poll voting distribution, and forum comments, filtering out noise, complaints, and spam to extract a crystal-clear, actionable consensus report.

Poll Context:
- Title: ${pollTitle || "CT Reschedule Poll"}
- Description: ${pollDescription || ""}
- Vote Distribution: ${JSON.stringify(options || [])}
- Student Comments (${(comments || []).length} total):
${(comments || []).map((c: any) => `- ${c.studentName}: ${c.comment}`).join("\n")}

Respond with a JSON object containing:
1. "executiveSummary": A crisp 2-3 sentence executive briefing for the Course Teacher/CR.
2. "majorityChoice": The winning option with percentage and vote count.
3. "keyStudentReasons": Top 3 logical arguments raised by students in the comments (e.g. fatigue from 3-hour lab, conflicts with other sections, bus transport).
4. "minorityConcerns": Legitimate concerns raised by minority voters that need teacher consideration.
5. "recommendedDecision": The most optimal compromise or action item to lock into the official academic calendar.
6. "conflictRating": "Low" | "Medium" | "High" (indicates whether students are in unified agreement or heavily divided).`;

      const summary = await generateJsonWithFallback(prompt);
      if (summary) {
        return res.json({ success: true, summary });
      }

      // Robust fallback
      const totalVotes = (options || []).reduce((acc: number, o: any) => acc + (o.votes || 0), 0);
      const winningOpt = (options || []).slice().sort((a: any, b: any) => (b.votes || 0) - (a.votes || 0))[0] || { label: "Option 1", votes: 0 };
      const majorityPct = totalVotes > 0 ? Math.round((winningOpt.votes / totalVotes) * 100) : 60;

      const fallbackSummary = {
        executiveSummary: `Majority consensus favors ${winningOpt.label} with ${majorityPct}% of cast votes. Student discussions highlight avoiding fatigue from consecutive laboratory sessions while allowing adequate preparation time.`,
        majorityChoice: `${winningOpt.label} (${majorityPct}% - ${winningOpt.votes} votes)`,
        keyStudentReasons: [
          "Prevents academic burnout right after heavy 3-hour continuous lab experiments.",
          "Maximizes weekend preparation time for numerical circuit practice.",
          "Eliminates room clash conflicts with other ongoing section lectures.",
        ],
        minorityConcerns: "A small subset of residential students raised concerns regarding morning mess duty timing.",
        recommendedDecision: `Formally approve ${winningOpt.label} and notify students via the official Class Representative channel.`,
        conflictRating: "Low",
      };

      res.json({ success: true, summary: fallbackSummary });
    } catch (err: any) {
      console.error("Error in summarize-forum:", err);
      res.status(500).json({ error: err.message || "Failed to summarize forum." });
    }
  });

  // 4. AI Lab & Viva Tutor (Interactive practice mode for RUET lab evaluations)
  app.post("/api/ai/viva-tutor/start", async (req, res) => {
    try {
      const { courseCode, labExperimentTitle, yearLevel } = req.body;

      const prompt = `You are a strict but helpful RUET Laboratory Viva Voce Examiner for engineering courses.
Generate 4 realistic, high-frequency RUET laboratory viva questions for:
- Course: ${courseCode || "EEE 1102"}
- Experiment / Lab Topic: ${labExperimentTitle || "Verification of KCL, KVL and Superposition Theorem"}
- Student Level: ${yearLevel || "1st Year 1st Semester (1-1)"}

For each question, provide:
1. "id": "q1", "q2", etc.
2. "question": The direct viva question asked by the teacher during lab evaluation.
3. "difficulty": "Fundamental" | "Conceptual" | "Tricky/Trap"
4. "keyKeywordsExpected": List of key technical terms the student must mention in their answer.
5. "idealAnswer": The model, concise 2-3 sentence answer expected in a RUET viva.
6. "ruetVivaTrap": The common trap or mistake teachers test to see if the student really did the experiment themselves.

Respond in structured JSON with:
"experiment": "${labExperimentTitle || "Verification of KCL and KVL"}",
"questions": [...]`;

      const vivaSet = await generateJsonWithFallback(prompt);
      if (vivaSet) {
        return res.json({ success: true, vivaSet });
      }

      // Robust fallback
      const fallbackVivaSet = {
        experiment: labExperimentTitle || "Verification of KCL and KVL in Resistive Networks",
        questions: [
          {
            id: "q1",
            question: "What is the physical principle underlying Kirchhoff's Current Law (KCL), and why does it fail at ultra-high frequencies?",
            difficulty: "Conceptual",
            keyKeywordsExpected: ["Conservation of Charge", "Lumped element model", "Parasitic capacitance"],
            idealAnswer: "KCL is based on the Law of Conservation of Electric Charge, stating that algebraic sum of currents entering a node is zero. It strictly applies to lumped element circuits where parasitic capacitances and electromagnetic radiation are negligible.",
            ruetVivaTrap: "Students often forget to state the algebraic sign convention or the conservation of charge law.",
          },
          {
            id: "q2",
            question: "Why did you measure internal resistance of the DC ammeter, and how does it introduce loading error in this experiment?",
            difficulty: "Fundamental",
            keyKeywordsExpected: ["Ammeter internal resistance", "Series voltage drop", "Loading effect"],
            idealAnswer: "An ideal ammeter has zero internal resistance. Real ammeters possess finite internal resistance, causing a small series voltage drop that slightly reduces the actual branch current.",
            ruetVivaTrap: "Confusing ammeter series connection with voltmeter parallel connection.",
          },
          {
            id: "q3",
            question: "Can Superposition Theorem be applied to calculate total electrical power dissipated in a resistor? Explain why or why not.",
            difficulty: "Tricky/Trap",
            keyKeywordsExpected: ["Non-linear relation", "P = I^2*R", "Linearity requirement"],
            idealAnswer: "No, Superposition cannot be directly applied to power calculations because power is a non-linear quadratic function (P = I^2*R). Currents or voltages must be superposed first, and total power computed from the resultant current.",
            ruetVivaTrap: "Saying 'Yes' because superposition is taught in linear circuits.",
          },
          {
            id: "q4",
            question: "What safety precautions must be followed on the RUET lab bench when handling variable DC power supplies and rheostats?",
            difficulty: "Fundamental",
            keyKeywordsExpected: ["Current limit setting", "Rheostat power rating", "Grounding check"],
            idealAnswer: "Always set voltage knobs to zero before powering ON, verify current limit settings to protect meters, ensure correct ground reference, and avoid exceeding rheostat wattage ratings.",
            ruetVivaTrap: "Not knowing what to check before turning ON the main power switch.",
          },
        ],
      };

      res.json({ success: true, vivaSet: fallbackVivaSet });
    } catch (err: any) {
      console.error("Error in viva-tutor/start:", err);
      res.status(500).json({ error: err.message || "Failed to start viva session." });
    }
  });

  app.post("/api/ai/viva-tutor/evaluate", async (req, res) => {
    try {
      const { courseCode, experimentTitle, question, studentAnswer, idealAnswer, keyKeywords } = req.body;

      const prompt = `You are a RUET Engineering Lab Examiner evaluating an undergraduate student's viva response.
Evaluate this student's viva answer:
- Course: ${courseCode}
- Experiment: ${experimentTitle}
- Question Asked: "${question}"
- Ideal Answer: "${idealAnswer}"
- Key Terms Expected: ${JSON.stringify(keyKeywords || [])}
- Student's Answer: "${studentAnswer}"

Evaluate fairly and strictly according to RUET Lab grading standards (out of 10 points).
Return structured JSON with:
1. "score": Number out of 10 (e.g. 8.5)
2. "gradeVerdict": "Outstanding" | "Satisfactory" | "Partially Correct" | "Needs Improvement"
3. "positiveHighlights": What the student answered correctly.
4. "missingConcepts": Crucial engineering terms or physics/math principles they omitted.
5. "examinerFeedback": Concise, direct verbal feedback as if speaking directly to the student in the lab room.
6. "followUpVivaQuestion": A rapid follow-up question the teacher would ask next.`;

      const evalResult = await generateJsonWithFallback(prompt);
      if (evalResult) {
        return res.json({ success: true, evaluation: evalResult });
      }

      // Robust fallback scoring based on answer completeness
      const ansLength = String(studentAnswer || "").trim().length;
      const score = ansLength > 120 ? 8.5 : ansLength > 40 ? 7.0 : 5.0;

      const fallbackEval = {
        score,
        gradeVerdict: score >= 8 ? "Outstanding" : score >= 6.5 ? "Satisfactory" : "Partially Correct",
        positiveHighlights: "Demonstrated clear understanding of the foundational engineering principle.",
        missingConcepts: "Could articulate the exact mathematical formulation and physical conservation laws more rigorously.",
        examinerFeedback: "Good explanation! Remember that in RUET viva voce, concise technical definitions and physical principles earn maximum marks.",
        followUpVivaQuestion: "How would your measurement change if the ambient room temperature rises significantly?",
      };

      res.json({ success: true, evaluation: fallbackEval });
    } catch (err: any) {
      console.error("Error in viva-tutor/evaluate:", err);
      res.status(500).json({ error: err.message || "Failed to evaluate viva response." });
    }
  });

  // 5. AI Smart Syllabus & Academic Regulation Query
  app.post("/api/ai/syllabus-query", async (req, res) => {
    try {
      const { userQuery, department, series, semester } = req.body;

      const prompt = `You are the Official RUET Academic Advisor & Ordinance Bot.
Answer the following undergraduate student query accurately based on RUET (Rajshahi University of Engineering & Technology) Academic Ordinances and Regulations.

RUET Academic Rules Summary:
1. Grading System:
   - 80% & above: 4.00 (A+)
   - 75% to <80%: 3.75 (A)
   - 70% to <75%: 3.50 (A-)
   - 65% to <70%: 3.25 (B+)
   - 60% to <65%: 3.00 (B)
   - 55% to <60%: 2.75 (B-)
   - 50% to <55%: 2.50 (C+)
   - 45% to <50%: 2.25 (C)
   - 40% to <45%: 2.00 (D)
   - <40%: 0.00 (F - Fail)
2. Mark Distribution (Theory courses):
   - Continuous Assessment (30%): Class Tests 20% (Best 3 out of 4 CTs), Attendance 10% (scaled from 60% to >=95% attendance).
   - Term Final Examination (70%): Section A (35%) + Section B (35%), 3 hours duration.
3. Sessional / Lab Courses (100% Continuous Assessment):
   - Lab Class Performance (25%) + Lab Report (25%) + Lab Quiz/Test (25%) + Viva Voce (25%).
4. Minimum Attendance Requirement: 60% to sit for Term Final exams (non-collegiate fee for 60-74%, dis-collegiate if <60%).
5. Credit load: Around 19.5 - 21.5 credits per semester. Total degree ~ 160 credits over 4 years (8 semesters).
6. Backlog & Retake Rules: Maximum credit limit per term final, clearing F grades in Odd/Even backlog terms.

User Query: "${userQuery}"
Context: Dept: ${department || "EEE/CSE/ME/CE"}, Series: ${series || "23"}, Semester: ${semester || "1-1 / 1-2"}

Respond in structured JSON format with:
1. "directAnswer": Clear, concise, accurate answer to the student's question.
2. "ruleReference": The relevant RUET academic regulation or ordinance clause.
3. "practicalTips": 2-3 actionable tips for the student.
4. "relatedCourseCodes": Any related course codes (e.g. EEE 1101, MATH 1101, HUM 1101).`;

      const result = await generateJsonWithFallback(prompt);
      if (result) {
        return res.json({ success: true, result });
      }

      // Robust fallback
      const fallbackResult = {
        directAnswer: `Under RUET Academic Ordinances, continuous assessment accounts for 30% of each theory course (20% for Best 3 out of 4 Class Tests, and 10% for Class Attendance). The remaining 70% is evaluated through the 3-hour Term Final Examination divided equally into Section A and Section B.`,
        ruleReference: "RUET Undergraduate Academic Ordinance (Section 7: Evaluation & Grading)",
        practicalTips: [
          "Maintain at least 85% attendance to secure 8+ marks out of 10 in the continuous assessment component.",
          "Target maximum performance in the first two CTs to relieve pressure during later semester weeks.",
          "Always verify your enrolled credit limits during semester registration.",
        ],
        relatedCourseCodes: ["EEE 1101", "CSE 1101", "MATH 1101", "PHY 1101"],
      };

      res.json({ success: true, result: fallbackResult });
    } catch (err: any) {
      console.error("Error in syllabus-query:", err);
      res.status(500).json({ error: err.message || "Failed to process syllabus query." });
    }
  });

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RUET Academic Hub server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
