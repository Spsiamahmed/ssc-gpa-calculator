// SSC GPA Calculator - Main JavaScript File
// Vanilla JS with LocalStorage persistence
// Official Bangladesh SSC grading scale (5.00) + 4th subject bonus rule

// ==============================================
// CONSTANTS & CONFIGURATION
// ==============================================

const SSC_GRADE_MAPPING = {
  "A+": { gpa: 5.0, minMarks: 80, maxMarks: 100 },
  A: { gpa: 4.0, minMarks: 70, maxMarks: 79 },
  "A-": { gpa: 3.5, minMarks: 60, maxMarks: 69 },
  B: { gpa: 3.0, minMarks: 50, maxMarks: 59 },
  C: { gpa: 2.0, minMarks: 40, maxMarks: 49 },
  D: { gpa: 1.0, minMarks: 33, maxMarks: 39 },
  F: { gpa: 0.0, minMarks: 0, maxMarks: 32 },
};

const GROUP_PRESETS = {
  science: {
    name: "Science (বিজ্ঞান)",
    info: "Science: 11 subjects + Higher Mathematics as 4th subject. A+ (5.00), A (4.00), A- (3.50), B (3.00), C (2.00), D (1.00), F (0.00)",
    subjects: [
      { name: "Bangla 1st Paper (বাংলা ১ম পত্র)", isFourth: false },
      { name: "Bangla 2nd Paper (বাংলা ২য় পত্র)", isFourth: false },
      { name: "English 1st Paper", isFourth: false },
      { name: "English 2nd Paper", isFourth: false },
      { name: "Mathematics (গণিত)", isFourth: false },
      { name: "Physics (পদার্থবিজ্ঞান)", isFourth: false },
      { name: "Chemistry (রসায়ন)", isFourth: false },
      { name: "Biology (জীববিজ্ঞান)", isFourth: false },
      { name: "Bangladesh & Global Studies (বাংলাদেশ ও বিশ্বপরিচয়)", isFourth: false },
      { name: "Religion & Moral Education (ধর্ম ও নৈতিক শিক্ষা)", isFourth: false },
      { name: "Information & Communication Technology (তথ্য ও যোগাযোগ প্রযুক্তি)", isFourth: false },
      { name: "Higher Mathematics (উচ্চতর গণিত)", isFourth: true },
    ],
  },
  business: {
    name: "Business Studies (ব্যবসায় শিক্ষা)",
    info: "Business Studies: 11 subjects + Agriculture Studies as 4th subject. A+ (5.00), A (4.00), A- (3.50), B (3.00), C (2.00), D (1.00), F (0.00)",
    subjects: [
      { name: "Bangla 1st Paper (বাংলা ১ম পত্র)", isFourth: false },
      { name: "Bangla 2nd Paper (বাংলা ২য় পত্র)", isFourth: false },
      { name: "English 1st Paper", isFourth: false },
      { name: "English 2nd Paper", isFourth: false },
      { name: "Mathematics (গণিত)", isFourth: false },
      { name: "Accounting (হিসাববিজ্ঞান)", isFourth: false },
      { name: "Finance & Banking (ফিন্যান্স ও ব্যাংকিং)", isFourth: false },
      { name: "Business Entrepreneurship (ব্যবসায় উদ্যোগ)", isFourth: false },
      { name: "Bangladesh & Global Studies (বাংলাদেশ ও বিশ্বপরিচয়)", isFourth: false },
      { name: "Religion & Moral Education (ধর্ম ও নৈতিক শিক্ষা)", isFourth: false },
      { name: "Information & Communication Technology (তথ্য ও যোগাযোগ প্রযুক্তি)", isFourth: false },
      { name: "Agriculture Studies (কৃষিশিক্ষা)", isFourth: true },
    ],
  },
  humanities: {
    name: "Humanities (মানবিক)",
    info: "Humanities: 11 subjects + Agriculture Studies as 4th subject. A+ (5.00), A (4.00), A- (3.50), B (3.00), C (2.00), D (1.00), F (0.00)",
    subjects: [
      { name: "Bangla 1st Paper (বাংলা ১ম পত্র)", isFourth: false },
      { name: "Bangla 2nd Paper (বাংলা ২য় পত্র)", isFourth: false },
      { name: "English 1st Paper", isFourth: false },
      { name: "English 2nd Paper", isFourth: false },
      { name: "Mathematics (গণিত)", isFourth: false },
      { name: "History of Bangladesh & World Civilization (বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা)", isFourth: false },
      { name: "Geography & Environment (ভূগোল ও পরিবেশ)", isFourth: false },
      { name: "Civics & Citizenship (পৌরনীতি ও নাগরিকতা)", isFourth: false },
      { name: "Economics (অর্থনীতি)", isFourth: false },
      { name: "Religion & Moral Education (ধর্ম ও নৈতিক শিক্ষা)", isFourth: false },
      { name: "Information & Communication Technology (তথ্য ও যোগাযোগ প্রযুক্তি)", isFourth: false },
      { name: "Agriculture Studies (কৃষিশিক্ষা)", isFourth: true },
    ],
  },
  custom: {
    name: "Custom Subjects",
    info: "Custom: add any subjects you want. A+ (5.00), A (4.00), A- (3.50), B (3.00), C (2.00), D (1.00), F (0.00). Tick the 4th Subject box for your optional subject.",
    subjects: [],
  },
};

const STORAGE_KEYS = {
  subjects: "sscgpa_subjects",
  scenarios: "sscgpa_scenarios",
  group: "sscgpa_group",
  theme: "sscgpa_theme",
};

// ==============================================
// GLOBAL STATE
// ==============================================

let subjects = [];
let currentGroup = "science";
let scenarios = {};

// ==============================================
// UTILITY FUNCTIONS
// ==============================================

function parseNumber(value, defaultValue = 0) {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
}

function formatGPA(gpa) {
  return parseNumber(gpa).toFixed(2);
}

function showSimpleMessage(message, type = "info") {
  let statusEl = document.getElementById("simple-status");
  if (!statusEl) {
    statusEl = document.createElement("div");
    statusEl.id = "simple-status";
    statusEl.className =
      "fixed top-4 right-4 px-3 py-2 rounded text-sm font-medium transition-all duration-300 z-50";
    document.body.appendChild(statusEl);
  }

  const colors = {
    success: "bg-green-100 text-green-800 border border-green-200",
    error: "bg-red-100 text-red-800 border border-red-200",
    warning: "bg-yellow-100 text-yellow-800 border border-yellow-200",
    info: "bg-blue-100 text-blue-800 border border-blue-200",
  };

  statusEl.className = `fixed top-4 right-4 px-3 py-2 rounded text-sm font-medium transition-all duration-300 z-50 ${
    colors[type] || colors.info
  }`;
  statusEl.textContent = message;
  statusEl.style.display = "block";
  statusEl.style.opacity = "1";

  setTimeout(() => {
    statusEl.style.opacity = "0";
    setTimeout(() => {
      statusEl.style.display = "none";
    }, 300);
  }, 2500);
}

// ==============================================
// GRADE CONVERSION FUNCTIONS (SSC 5.00 scale)
// ==============================================

function marksToGrade(marks) {
  const m = parseNumber(marks);
  if (m >= 80) return "A+";
  if (m >= 70) return "A";
  if (m >= 60) return "A-";
  if (m >= 50) return "B";
  if (m >= 40) return "C";
  if (m >= 33) return "D";
  return "F";
}

function gradeToGPA(grade) {
  const upperGrade = String(grade).toUpperCase().trim();
  return SSC_GRADE_MAPPING[upperGrade] ? SSC_GRADE_MAPPING[upperGrade].gpa : null;
}

function gpaToGrade(gpa) {
  const g = parseNumber(gpa);
  if (g >= 5) return "A+";
  if (g >= 4) return "A";
  if (g >= 3.5) return "A-";
  if (g >= 3) return "B";
  if (g >= 2) return "C";
  if (g >= 1) return "D";
  return "F";
}

// Accepts a letter grade ("A+"), marks ("85" or "85%"), or a GPA ("4.50").
// Returns { displayGrade, gpa, marks, mode } or throws.
function parseGradeInput(value) {
  const raw = String(value).trim();
  if (!raw) throw new Error("Grade is required");

  // Letter grade
  const upper = raw.toUpperCase();
  if (SSC_GRADE_MAPPING[upper]) {
    return { displayGrade: upper, gpa: SSC_GRADE_MAPPING[upper].gpa, marks: null, mode: "letter" };
  }

  // Numeric input
  const num = parseNumber(raw.replace("%", ""));
  if (isNaN(num)) throw new Error("Invalid grade: " + raw);

  if (raw.includes("%") || num > 5) {
    // Marks (0-100)
    if (num < 0 || num > 100) throw new Error("Marks must be between 0 and 100");
    const grade = marksToGrade(num);
    return { displayGrade: grade, gpa: SSC_GRADE_MAPPING[grade].gpa, marks: num, mode: "marks" };
  }

  // Direct GPA (0-5)
  if (num < 0 || num > 5) throw new Error("GPA must be between 0.00 and 5.00");
  return { displayGrade: gpaToGrade(num), gpa: num, marks: null, mode: "gpa" };
}

// ==============================================
// CALCULATION FUNCTIONS (official SSC formula)
// GPA = (sum of main subjects' grade points + 4th subject bonus) / number of main subjects
// 4th subject bonus = max(0, 4th subject GPA - 2.00). Final GPA capped at 5.00.
// Failing any MAIN subject means overall Fail. Failing the 4th subject alone does not fail you.
// ==============================================

function getMainSubjects(subjectList = subjects) {
  return subjectList.filter((s) => !s.isFourth && s.gpa !== null && s.gpa !== undefined);
}

function getFourthSubject(subjectList = subjects) {
  return subjectList.find((s) => s.isFourth && s.gpa !== null && s.gpa !== undefined) || null;
}

function getFourthBonus(subjectList = subjects) {
  const fourth = getFourthSubject(subjectList);
  if (!fourth) return 0;
  return Math.max(0, fourth.gpa - 2);
}

function computeGPA(subjectList = subjects) {
  const main = getMainSubjects(subjectList);
  if (main.length === 0) return 0.0;

  // Fail in any main subject = overall fail
  if (main.some((s) => s.gpa === 0)) return 0.0;

  const mainSum = main.reduce((total, s) => total + s.gpa, 0);
  const total = mainSum + getFourthBonus(subjectList);
  return Math.min(5.0, total / main.length);
}

function hasFailedMainSubject(subjectList = subjects) {
  return getMainSubjects(subjectList).some((s) => s.gpa === 0);
}

function countUngraded(subjectList = subjects) {
  return subjectList.filter((s) => s.gpa === null || s.gpa === undefined).length;
}

// ==============================================
// SUBJECT MANAGEMENT
// ==============================================

function addSubject(name, gradeValue, options = {}) {
  try {
    const trimmedName = String(name || "").trim();
    if (!trimmedName) throw new Error("Subject name is required");

    let gradeData;
    if (gradeValue === "" || gradeValue === null || gradeValue === undefined) {
      // No grade yet (e.g. loaded from group preset) — allowed, user picks it in the row
      gradeData = { displayGrade: "", gpa: null, marks: null, mode: "none" };
    } else {
      gradeData = parseGradeInput(gradeValue);
    }

    if (options.marks !== undefined && options.marks !== null && options.marks !== "") {
      const marks = parseNumber(options.marks);
      if (marks < 0 || marks > 100) throw new Error("Marks must be between 0 and 100");
      const grade = marksToGrade(marks);
      gradeData = { displayGrade: grade, gpa: SSC_GRADE_MAPPING[grade].gpa, marks: marks, mode: "marks" };
    }

    const isFourth = !!options.isFourth;
    if (isFourth) {
      // Only one 4th subject allowed
      subjects.forEach((s) => { s.isFourth = false; });
    }

    const subject = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      name: trimmedName,
      mode: gradeData.mode,
      originalValue: gradeValue === "" ? "" : String(gradeValue),
      displayGrade: gradeData.displayGrade,
      gpa: gradeData.gpa,
      marks: gradeData.marks,
      isFourth: isFourth,
    };

    subjects.push(subject);
    saveToStorage();
    renderSubjectsList();
    updateResults();

    return true;
  } catch (error) {
    showSimpleMessage(error.message, "error");
    return false;
  }
}

function removeSubject(id) {
  const index = subjects.findIndex((subject) => subject.id === id);
  if (index !== -1) {
    subjects.splice(index, 1);
    saveToStorage();
    renderSubjectsList();
    updateResults();
  }
}

function clearAllSubjects() {
  if (subjects.length === 0) return;
  subjects = [];
  saveToStorage();
  renderSubjectsList();
  updateResults();
  showSimpleMessage("All subjects cleared", "info");
}

function loadGroupSubjects() {
  const preset = GROUP_PRESETS[currentGroup];
  if (!preset || preset.subjects.length === 0) {
    showSimpleMessage("Choose a group first, then load its subjects", "warning");
    return;
  }
  subjects = [];
  preset.subjects.forEach((s) => {
    subjects.push({
      id: Date.now() + Math.floor(Math.random() * 100000),
      name: s.name,
      mode: "none",
      originalValue: "",
      displayGrade: "",
      gpa: null,
      marks: null,
      isFourth: s.isFourth,
    });
  });
  saveToStorage();
  renderSubjectsList();
  updateResults();
  showSimpleMessage(preset.name + " subjects loaded — pick a grade for each one", "success");
}

// ==============================================
// UI RENDERING FUNCTIONS
// ==============================================

function renderSubjectsList() {
  const container = document.getElementById("subjects-list");
  const emptyState = document.getElementById("empty-state");
  const template = document.getElementById("subject-row-template");

  const existingRows = container.querySelectorAll(".subject-row");
  existingRows.forEach((row) => row.remove());

  if (subjects.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  const fragment = document.createDocumentFragment();

  subjects.forEach((subject) => {
    const row = template.content.cloneNode(true);
    const rowElement = row.querySelector(".subject-row");

    const setText = (selector, value) => {
      const el = row.querySelector(selector);
      if (el) el.textContent = value;
    };

    const modeText = (subject.isFourth ? "4th Subject" : "Main Subject") +
      (subject.marks !== null && subject.marks !== undefined ? " • Marks " + subject.marks : "");

    setText(".subject-name", subject.name);
    setText(".subject-name-mobile", subject.name);
    setText(".subject-mode", modeText);
    setText(".subject-mode-mobile", modeText);
    setText(".subject-marks", subject.marks !== null && subject.marks !== undefined ? String(subject.marks) : "—");
    setText(".subject-marks-mobile", subject.marks !== null && subject.marks !== undefined ? String(subject.marks) : "—");
    setText(".subject-grade", subject.displayGrade || "—");
    setText(".subject-grade-mobile", subject.displayGrade || "—");
    setText(".subject-gpa", subject.gpa !== null && subject.gpa !== undefined ? formatGPA(subject.gpa) : "—");
    setText(".subject-gpa-mobile", subject.gpa !== null && subject.gpa !== undefined ? formatGPA(subject.gpa) : "—");

    // Grade selects (one per layout) — keep them in sync
    const gradeSelects = row.querySelectorAll(".row-grade-select");
    gradeSelects.forEach((sel) => {
      sel.value = subject.displayGrade || "";
      sel.addEventListener("change", () => {
        const newGrade = sel.value;
        if (!newGrade) {
          subject.displayGrade = "";
          subject.gpa = null;
          subject.marks = null;
          subject.mode = "none";
        } else {
          subject.displayGrade = newGrade;
          subject.gpa = SSC_GRADE_MAPPING[newGrade].gpa;
          subject.marks = null;
          subject.mode = "letter";
          subject.originalValue = newGrade;
        }
        gradeSelects.forEach((other) => { other.value = newGrade; });
        const newModeText = subject.isFourth ? "4th Subject" : "Main Subject";
        setText(".subject-mode", newModeText);
        setText(".subject-mode-mobile", newModeText);
        setText(".subject-gpa", subject.gpa !== null ? formatGPA(subject.gpa) : "—");
        setText(".subject-gpa-mobile", subject.gpa !== null ? formatGPA(subject.gpa) : "—");
        setText(".subject-marks", "—");
        setText(".subject-marks-mobile", "—");
        saveToStorage();
        updateResults();
      });
    });

    // 4th subject checkboxes (one per layout) — only one 4th subject allowed
    const fourthChecks = row.querySelectorAll(".row-fourth-check");
    fourthChecks.forEach((chk) => {
      chk.checked = !!subject.isFourth;
      chk.addEventListener("change", () => {
        if (chk.checked) {
          subjects.forEach((s) => { s.isFourth = false; });
          subject.isFourth = true;
        } else {
          subject.isFourth = false;
        }
        saveToStorage();
        renderSubjectsList();
        updateResults();
      });
    });

    const removeHandler = () => removeSubject(subject.id);
    const removeBtn = row.querySelector(".remove-btn");
    const removeBtnDesktop = row.querySelector(".remove-btn-desktop");
    if (removeBtn) removeBtn.addEventListener("click", removeHandler);
    if (removeBtnDesktop) removeBtnDesktop.addEventListener("click", removeHandler);

    rowElement.dataset.id = subject.id;
    fragment.appendChild(row);
  });

  container.appendChild(fragment);
}

let updateResultsTimeout;

function updateResults() {
  clearTimeout(updateResultsTimeout);
  updateResultsTimeout = setTimeout(() => {
    const gpa = computeGPA();
    const mainCount = getMainSubjects().length;
    const ungraded = countUngraded();
    const failed = hasFailedMainSubject();
    const bonus = getFourthBonus();
    const fourth = getFourthSubject();

    requestAnimationFrame(() => {
      const gpaEl = document.getElementById("cumulative-gpa");
      const gradeEl = document.getElementById("gpa-grade");
      const totalEl = document.getElementById("total-subjects");
      const bonusEl = document.getElementById("fourth-bonus");
      const fourthNameEl = document.getElementById("fourth-name");
      const statusEl = document.getElementById("result-status");

      if (gpaEl) gpaEl.textContent = failed ? "F" : gpa.toFixed(2);
      if (gradeEl) gradeEl.textContent = "Grade: " + (subjects.length === 0 ? "—" : failed ? "F" : gpaToGrade(gpa));
      if (totalEl) totalEl.textContent = subjects.length + (mainCount > 0 ? " (" + mainCount + " main)" : "");
      if (bonusEl) bonusEl.textContent = "+" + bonus.toFixed(2);
      if (fourthNameEl) {
        fourthNameEl.textContent = fourth
          ? fourth.name + " (" + fourth.displayGrade + ", " + formatGPA(fourth.gpa) + ")"
          : "No 4th subject selected";
      }
      if (statusEl) {
        if (subjects.length === 0) {
          statusEl.textContent = "—";
        } else if (failed) {
          statusEl.textContent = "Fail (F) — a main subject is failed";
          statusEl.className = "text-xl font-semibold text-red-600 dark:text-red-400";
        } else if (ungraded > 0) {
          statusEl.textContent = ungraded + " subject(s) still need a grade";
          statusEl.className = "text-xl font-semibold text-amber-600 dark:text-amber-400";
        } else {
          statusEl.textContent = "Passed — GPA " + gpa.toFixed(2);
          statusEl.className = "text-xl font-semibold text-green-600 dark:text-green-400";
        }
      }
    });
  }, 50);
}

function updateGroupInfo() {
  const preset = GROUP_PRESETS[currentGroup];
  const infoEl = document.getElementById("group-info");
  if (infoEl && preset) {
    infoEl.innerHTML = "<strong>" + preset.name + ":</strong> " + preset.info.replace(/^.*?: /, "");
  }
}

// ==============================================
// FORM HANDLING
// ==============================================

function initializeForm() {
  const form = document.getElementById("add-subject-form");
  const marksInput = document.getElementById("subject-marks");
  const gradeSelect = document.getElementById("grade-select");

  // Marks input auto-selects the grade
  marksInput.addEventListener("input", function () {
    const marks = parseNumber(this.value);
    if (this.value !== "" && !isNaN(marks) && marks >= 0 && marks <= 100) {
      gradeSelect.value = marksToGrade(marks);
    }
  });

  // Picking a grade clears marks (grade wins)
  gradeSelect.addEventListener("change", function () {
    if (this.value) marksInput.value = "";
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("subject-name").value;
    const marks = document.getElementById("subject-marks").value;
    const letterGrade = document.getElementById("grade-select").value;
    const isFourth = document.getElementById("subject-fourth").checked;

    if (!letterGrade && marks === "") {
      showSimpleMessage("Pick a grade or enter marks", "warning");
      return;
    }

    const gradeValue = letterGrade || marks;
    if (addSubject(name, gradeValue, { marks: marks === "" ? null : marks, isFourth: isFourth })) {
      form.reset();
      document.getElementById("subject-name").focus();
    }
  });
}

function quickAddSubject(name, grade) {
  document.getElementById("subject-name").value = name;
  if (grade) document.getElementById("grade-select").value = grade;
  document.getElementById("grade-select").focus();
  updateResults();
}

// ==============================================
// GROUP SELECTION
// ==============================================

function initializeGroupSelector() {
  const selector = document.getElementById("group-select");

  selector.addEventListener("change", function () {
    currentGroup = this.value;
    updateGroupInfo();
    saveToStorage();
  });
}

// ==============================================
// CSV IMPORT/EXPORT
// ==============================================

function parseCSV(text) {
  const lines = text
    .trim()
    .split("\n")
    .filter((line) => line.trim());
  if (lines.length === 0) return [];

  const headers = lines[0]
    .toLowerCase()
    .split(",")
    .map((h) => h.trim());
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim());
    if (values.length < 2) continue;

    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });

    const name = row.subject || row.name || row.course || "";
    const value = row.grade || row.mark || row.marks || row.gpa || row.percentage || "";
    const fourthFlag = row["4th"] || row.fourth || row.optional || "";

    data.push({
      name: name,
      value: value,
      isFourth: ["4th", "yes", "true", "optional", "x"].includes(String(fourthFlag).toLowerCase()),
    });
  }

  return data;
}

function importCSV() {
  const csvText = document.getElementById("csv-input").value.trim();
  if (!csvText) {
    showSimpleMessage("Please paste CSV data first", "warning");
    return;
  }

  try {
    const data = parseCSV(csvText);
    let imported = 0;
    let errors = 0;

    data.forEach((row) => {
      if (row.name && row.value) {
        if (addSubject(row.name, row.value, { isFourth: row.isFourth })) {
          imported++;
        } else {
          errors++;
        }
      } else {
        errors++;
      }
    });

    document.getElementById("csv-input").value = "";
    showSimpleMessage(
      `Imported ${imported} subjects${errors > 0 ? `, ${errors} errors` : ""}`,
      "success"
    );
  } catch (error) {
    showSimpleMessage("Failed to parse CSV: " + error.message, "error");
  }
}

function exportData() {
  if (subjects.length === 0) {
    showSimpleMessage("No subjects to export", "warning");
    return;
  }

  let csvContent = "Subject Name,Marks,Grade,GPA,4th Subject\n";

  subjects.forEach((subject) => {
    csvContent += `"${subject.name}","${subject.marks !== null && subject.marks !== undefined ? subject.marks : ""}","${subject.displayGrade || ""}","${subject.gpa !== null && subject.gpa !== undefined ? subject.gpa : ""}","${subject.isFourth ? "4th" : ""}"\n`;
  });

  csvContent += "\nSUMMARY\n";
  csvContent += `Total Subjects,${subjects.length}\n`;
  csvContent += `SSC GPA,${hasFailedMainSubject() ? "F" : computeGPA().toFixed(2)}\n`;
  csvContent += `Grade,${hasFailedMainSubject() ? "F" : gpaToGrade(computeGPA())}\n`;
  csvContent += `4th Subject Bonus,${getFourthBonus().toFixed(2)}\n`;
  csvContent += `Group,${GROUP_PRESETS[currentGroup].name}\n`;
  csvContent += `Export Date,${new Date().toLocaleDateString()}\n`;

  const blob = new Blob([csvContent], {
    type: "text/csv",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ssc-gpa-export-${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showSimpleMessage("Exported successfully!", "success");
}

// ==============================================
// TARGET PLANNER (5.00 scale)
// ==============================================

function calculateTargetGrades() {
  const targetGPA = parseNumber(document.getElementById("target-gpa").value);
  const remainingSubjects = parseNumber(
    document.getElementById("remaining-subjects").value
  );

  if (targetGPA <= 0 || targetGPA > 5) {
    showSimpleMessage("Target GPA must be between 0.01 and 5.00", "error");
    return;
  }

  if (remainingSubjects <= 0) {
    showSimpleMessage("Remaining subjects must be greater than 0", "error");
    return;
  }

  const main = getMainSubjects();
  const currentMainSum = main.reduce((total, subject) => total + subject.gpa, 0);
  const currentMainCount = main.length;
  const bonus = getFourthBonus();

  const totalSubjectsNeeded = currentMainCount + remainingSubjects;
  const requiredTotalGradePoints = targetGPA * totalSubjectsNeeded;
  const requiredRemainingGradePoints =
    requiredTotalGradePoints - currentMainSum - bonus;
  const requiredAverageGPA = requiredRemainingGradePoints / remainingSubjects;

  const resultDiv = document.getElementById("target-result");

  if (requiredAverageGPA < 0) {
    resultDiv.innerHTML = `<div class="p-3 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 rounded-lg">
            <strong>Good news!</strong> You've already exceeded your target GPA of ${formatGPA(
              targetGPA
            )}.
        </div>`;
  } else if (requiredAverageGPA > 5.0) {
    resultDiv.innerHTML = `<div class="p-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded-lg">
            <strong>Target not achievable.</strong> You would need an average GPA of ${formatGPA(
              requiredAverageGPA
            )}
            in remaining subjects, which exceeds the maximum of 5.00.
        </div>`;
  } else {
    const nearestGrade = gpaToGrade(requiredAverageGPA);

    resultDiv.innerHTML = `<div class="p-3 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-lg">
            <strong>Target achievable!</strong><br>
            Required average GPA: <strong>${formatGPA(
              requiredAverageGPA
            )}</strong><br>
            Nearest grade: <strong>${nearestGrade}</strong><br>
            <small>You need to maintain approximately <strong>${nearestGrade}</strong> grade in your remaining ${remainingSubjects} subject(s).</small>
        </div>`;
  }
}

// ==============================================
// 4TH SUBJECT BONUS CALCULATOR
// ==============================================

function calculateBonus() {
  const baseGPA = parseNumber(document.getElementById("bonus-base-gpa").value);
  const mainCount = parseNumber(document.getElementById("bonus-main-count").value);
  const fourthGrade = document.getElementById("bonus-fourth-grade").value;

  if (isNaN(baseGPA) || baseGPA < 0 || baseGPA > 5) {
    showSimpleMessage("Enter your GPA without 4th subject (0.00 - 5.00)", "error");
    return;
  }
  if (!mainCount || mainCount < 1) {
    showSimpleMessage("Enter the number of main subjects", "error");
    return;
  }
  if (!fourthGrade) {
    showSimpleMessage("Select your 4th subject grade", "error");
    return;
  }

  const fourthGPA = SSC_GRADE_MAPPING[fourthGrade].gpa;
  const bonus = Math.max(0, fourthGPA - 2);
  const finalGPA = Math.min(5.0, baseGPA + bonus / mainCount);

  const finalEl = document.getElementById("bonus-final-gpa");
  const detailEl = document.getElementById("bonus-detail");
  if (finalEl) finalEl.textContent = finalGPA.toFixed(2);
  if (detailEl) {
    detailEl.textContent =
      "4th subject " + fourthGrade + " (" + formatGPA(fourthGPA) + ") gives +" + bonus.toFixed(2) +
      " bonus points ÷ " + mainCount + " subjects = +" + (bonus / mainCount).toFixed(2) +
      " to your GPA. Final grade: " + gpaToGrade(finalGPA) + ".";
  }
}

// ==============================================
// SCENARIO MANAGEMENT
// ==============================================

function saveScenario() {
  const name = document.getElementById("scenario-name").value.trim();
  if (!name) {
    showSimpleMessage("Please enter a scenario name", "warning");
    return;
  }

  scenarios[name] = {
    subjects: [...subjects],
    group: currentGroup,
    gpa: {
      gpa: hasFailedMainSubject() ? "F" : computeGPA(),
      totalSubjects: subjects.length,
      bonus: getFourthBonus(),
    },
    savedDate: new Date().toISOString(),
  };

  saveToStorage();
  updateScenarioList();
  document.getElementById("scenario-name").value = "";
  showSimpleMessage(`"${name}" saved!`, "success");
}

function loadSelectedScenario() {
  const select = document.getElementById("scenario-list");
  const scenarioName = select.value;

  if (!scenarioName || !scenarios[scenarioName]) {
    showSimpleMessage("Please select a scenario to load", "warning");
    return;
  }

  const scenario = scenarios[scenarioName];
  subjects = [...scenario.subjects];
  currentGroup = scenario.group;

  document.getElementById("group-select").value = currentGroup;
  updateGroupInfo();

  saveToStorage();
  renderSubjectsList();
  updateResults();

  showSimpleMessage(`"${scenarioName}" loaded!`, "success");
}

function updateScenarioList() {
  const select = document.getElementById("scenario-list");
  if (!select) return;
  select.innerHTML = '<option value="">Select scenario to load</option>';

  Object.keys(scenarios).forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
}

// ==============================================
// PRINT & COPY FUNCTIONS
// ==============================================

function printSummary() {
  const printContent = `
        <html>
        <head>
            <title>SSC GPA Calculator - Summary</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .summary { background-color: #f9f9f9; padding: 15px; margin: 10px 0; }
            </style>
        </head>
        <body>
            <h1>SSC GPA Calculator - Academic Summary</h1>
            <div class="summary">
                <h2>Results Summary</h2>
                <p><strong>Group:</strong> ${GROUP_PRESETS[currentGroup].name}</p>
                <p><strong>SSC GPA:</strong> ${hasFailedMainSubject() ? "F" : formatGPA(computeGPA())}</p>
                <p><strong>Grade:</strong> ${hasFailedMainSubject() ? "F" : gpaToGrade(computeGPA())}</p>
                <p><strong>Total Subjects:</strong> ${subjects.length}</p>
                <p><strong>4th Subject Bonus:</strong> +${getFourthBonus().toFixed(2)}</p>
                <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            <h2>Subject Details</h2>
            <table>
                <thead>
                    <tr>
                        <th>Subject Name</th>
                        <th>Marks</th>
                        <th>Grade</th>
                        <th>GPA</th>
                        <th>4th Subject</th>
                    </tr>
                </thead>
                <tbody>
                    ${subjects
                      .map(
                        (subject) => `
                        <tr>
                            <td>${subject.name}</td>
                            <td>${subject.marks !== null && subject.marks !== undefined ? subject.marks : "-"}</td>
                            <td>${subject.displayGrade || "-"}</td>
                            <td>${subject.gpa !== null && subject.gpa !== undefined ? formatGPA(subject.gpa) : "-"}</td>
                            <td>${subject.isFourth ? "Yes" : "No"}</td>
                        </tr>
                    `
                      )
                      .join("")}
                </tbody>
            </table>
            <p><em>Generated by SSC GPA Calculator - SP Siam Ahmed</em></p>
        </body>
        </html>
    `;

  const printWindow = window.open("", "_blank");
  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.print();
}

function copySummary() {
  const summary = `
SSC GPA Calculator - Academic Summary
=====================================

Group: ${GROUP_PRESETS[currentGroup].name}
SSC GPA: ${hasFailedMainSubject() ? "F" : formatGPA(computeGPA())}
Grade: ${hasFailedMainSubject() ? "F" : gpaToGrade(computeGPA())}
Total Subjects: ${subjects.length}
4th Subject Bonus: +${getFourthBonus().toFixed(2)}

Subject Details:
${subjects
  .map(
    (subject) =>
      `${subject.name} | ${subject.marks !== null && subject.marks !== undefined ? subject.marks + " marks" : "-"} | ${
        subject.displayGrade || "-"
      } | ${subject.gpa !== null && subject.gpa !== undefined ? formatGPA(subject.gpa) + " GPA" : "-"}${subject.isFourth ? " | 4th Subject" : ""}`
  )
  .join("\n")}

Generated: ${new Date().toLocaleDateString()}
Source: SSC GPA Calculator - SP Siam Ahmed
    `.trim();

  navigator.clipboard
    .writeText(summary)
    .then(() => {
      showSimpleMessage("Copied to clipboard!", "success");
    })
    .catch(() => {
      showSimpleMessage("Failed to copy", "error");
    });
}

// ==============================================
// STORAGE FUNCTIONS
// ==============================================

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(subjects));
    localStorage.setItem(STORAGE_KEYS.scenarios, JSON.stringify(scenarios));
    localStorage.setItem(STORAGE_KEYS.group, currentGroup);
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
    showSimpleMessage("Failed to save data", "error");
  }
}

function loadFromStorage() {
  try {
    const savedSubjects = localStorage.getItem(STORAGE_KEYS.subjects);
    if (savedSubjects) {
      subjects = JSON.parse(savedSubjects);
    }

    const savedScenarios = localStorage.getItem(STORAGE_KEYS.scenarios);
    if (savedScenarios) {
      scenarios = JSON.parse(savedScenarios);
    }

    const savedGroup = localStorage.getItem(STORAGE_KEYS.group);
    if (savedGroup && GROUP_PRESETS[savedGroup]) {
      currentGroup = savedGroup;
    }
  } catch (error) {
    console.error("Failed to load from localStorage:", error);
    subjects = [];
    scenarios = {};
    currentGroup = "science";
  }
}

// ==============================================
// THEME MANAGEMENT
// ==============================================

function initializeTheme() {
  localStorage.removeItem(STORAGE_KEYS.theme);
  document.documentElement.classList.remove("dark");
  setTheme("light");

  const toggleButton = document.getElementById("theme-toggle");
  if (toggleButton) {
    toggleButton.addEventListener("click", toggleTheme);
  }
}

function setTheme(theme) {
  const htmlElement = document.documentElement;
  const sunIcon = document.getElementById("sun-icon");
  const moonIcon = document.getElementById("moon-icon");

  if (theme === "dark") {
    htmlElement.classList.add("dark");
    if (sunIcon && moonIcon) {
      sunIcon.style.display = "block";
      moonIcon.style.display = "none";
    }
  } else {
    htmlElement.classList.remove("dark");
    if (sunIcon && moonIcon) {
      sunIcon.style.display = "none";
      moonIcon.style.display = "block";
    }
  }

  localStorage.setItem(STORAGE_KEYS.theme, theme);

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.content = theme === "dark" ? "#1f2937" : "#2563EB";
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.contains("dark");
  const newTheme = isDark ? "light" : "dark";
  setTheme(newTheme);

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.style.transform = "scale(0.9)";
    setTimeout(() => {
      toggleBtn.style.transform = "scale(1)";
    }, 150);
  }
}

// ==============================================
// INITIALIZATION
// ==============================================

const performanceMetrics = {
  startTime: performance.now(),
  domContentLoaded: null,
  scriptsLoaded: null,
  firstInteraction: null,
};

document.addEventListener("DOMContentLoaded", function () {
  performanceMetrics.domContentLoaded = performance.now();

  loadFromStorage();

  try {
    initializeTheme();
    initializeForm();
    initializeGroupSelector();
  } catch (error) {
    console.error("Initialization error:", error);
    showSimpleMessage("Some features may not work properly", "warning");
  }

  const groupSelect = document.getElementById("group-select");
  if (groupSelect) {
    groupSelect.value = currentGroup;
    updateGroupInfo();
  }

  // First visit: load the Science subject list so the page is ready to use
  if (subjects.length === 0 && !localStorage.getItem("sscgpa_seen")) {
    localStorage.setItem("sscgpa_seen", "1");
    loadGroupSubjects();
  }

  renderSubjectsList();
  updateResults();
  updateScenarioList();

  const advancedToolsSection = document.querySelector(".advanced-tools");
  if (advancedToolsSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          initializeAdvancedFeatures();
          observer.unobserve(entry.target);
        }
      });
    });
    observer.observe(advancedToolsSection);
  }

  window.addEventListener("error", function (e) {
    console.error("Global error:", e);
    showSimpleMessage("An unexpected error occurred", "error");
  });

  document.addEventListener(
    "click",
    function trackFirstInteraction() {
      if (!performanceMetrics.firstInteraction) {
        performanceMetrics.firstInteraction = performance.now();
        document.removeEventListener("click", trackFirstInteraction);
      }
    },
    { once: true }
  );

  performanceMetrics.scriptsLoaded = performance.now();
  console.log("SSC GPA Calculator initialized successfully", {
    initTime: performanceMetrics.scriptsLoaded - performanceMetrics.startTime,
  });
});

function initializeAdvancedFeatures() {
  setTimeout(() => {
    const loadingEl = document.getElementById("advanced-tools-loading");
    const contentEl = document.getElementById("advanced-tools-content");

    if (loadingEl && contentEl) {
      loadingEl.style.opacity = "0";
      loadingEl.style.transform = "translateY(-20px)";

      setTimeout(() => {
        loadingEl.style.display = "none";
        contentEl.style.display = "block";
        contentEl.style.opacity = "0";
        contentEl.style.transform = "translateY(20px)";

        setTimeout(() => {
          contentEl.style.transition = "all 0.5s ease";
          contentEl.style.opacity = "1";
          contentEl.style.transform = "translateY(0)";
        }, 50);
      }, 300);
    }
  }, 1500);

  const csvInput = document.getElementById("csv-input");
  if (csvInput) {
    csvInput.addEventListener("paste", function () {
      setTimeout(() => {
        showSimpleMessage(
          "CSV data pasted. Click 'Import' to process.",
          "info"
        );
      }, 100);
    });
  }

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      const form = document.getElementById("add-subject-form");
      if (form) {
        e.preventDefault();
        form.dispatchEvent(new Event("submit"));
      }
    }

    if (e.key === "Escape") {
      const form = document.getElementById("add-subject-form");
      if (form) {
        form.reset();
        document.getElementById("subject-name").focus();
      }
    }
  });

  const firstInput = document.getElementById("subject-name");
  if (firstInput && document.activeElement === document.body) {
    firstInput.focus();
  }

  console.log("Advanced features initialized");
}

// ==============================================
// GLOBAL FUNCTIONS (for inline onclick handlers)
// ==============================================

window.quickAddSubject = quickAddSubject;
window.loadGroupSubjects = loadGroupSubjects;
window.clearAllSubjects = clearAllSubjects;
window.importCSV = importCSV;
window.exportData = exportData;
window.calculateTargetGrades = calculateTargetGrades;
window.calculateBonus = calculateBonus;
window.saveScenario = saveScenario;
window.loadSelectedScenario = loadSelectedScenario;
window.printSummary = printSummary;
window.copySummary = copySummary;
window.showSubjectCalculator = showSubjectCalculator;
window.showBonusCalculator = showBonusCalculator;

// ==============================================
// CALCULATOR MODE NAVIGATION
// ==============================================

function showSubjectCalculator() {
  const calculatorSection = document.getElementById("calculator");
  if (calculatorSection) {
    calculatorSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}

function showBonusCalculator() {
  const bonusSection = document.getElementById("bonus-calculator");
  if (bonusSection) {
    bonusSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}
