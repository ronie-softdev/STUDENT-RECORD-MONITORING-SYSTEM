const initialStudents = [
  { id: 1, name: "Maria Santos", studentId: "2024-001", course: "Computer Science", year: 3, gpa: 3.85, email: "maria.santos@uni.edu", status: "Active", enrolled: "2022-08-15" },
  { id: 2, name: "Juan dela Cruz", studentId: "2024-002", course: "Engineering", year: 2, gpa: 3.42, email: "juan.delacruz@uni.edu", status: "Active", enrolled: "2023-08-14" },
  { id: 3, name: "Ana Reyes", studentId: "2024-003", course: "Business Admin", year: 4, gpa: 3.91, email: "ana.reyes@uni.edu", status: "Inactive", enrolled: "2021-08-16" },
  { id: 4, name: "Carlo Mendoza", studentId: "2024-004", course: "Medicine", year: 1, gpa: 3.67, email: "carlo.mendoza@uni.edu", status: "Active", enrolled: "2024-08-12" },
  { id: 5, name: "Luz Bautista", studentId: "2024-005", course: "Education", year: 3, gpa: 3.55, email: "luz.bautista@uni.edu", status: "Active", enrolled: "2022-08-18" }
];

const courses = [
  "Computer Science",
  "Engineering",
  "Business Admin",
  "Medicine",
  "Education",
  "Law",
  "Architecture",
  "Nursing"
];

const EMPTY_FORM = {
  name: "",
  studentId: "",
  course: "",
  year: "1",
  gpa: "",
  email: "",
  status: "Active",
  enrolled: ""
};

let students = [...initialStudents];
let currentView = "dashboard";
let currentForm = { ...EMPTY_FORM };
let editId = null;
let selectedStudent = null;
let search = "";
let filterCourse = "All";
let filterStatus = "All";
let sortBy = "name";
let errors = {};

const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");
const dashboardView = document.getElementById("dashboardView");
const listView = document.getElementById("listView");
const formView = document.getElementById("formView");
const detailView = document.getElementById("detailView");
const statsGrid = document.getElementById("statsGrid");
const studentTableBody = document.getElementById("studentTableBody");
const detailCard = document.getElementById("detailCard");
const toast = document.getElementById("toast");
const topAddBtn = document.getElementById("topAddBtn");
const filterCourseEl = document.getElementById("filterCourse");
const filterStatusEl = document.getElementById("filterStatus");
const sortByEl = document.getElementById("sortBy");
const searchInput = document.getElementById("searchInput");
const formHeading = document.getElementById("formHeading");
const formSubheading = document.getElementById("formSubheading");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const menuButtons = document.querySelectorAll(".menu-btn");

const formFields = {
  name: document.getElementById("name"),
  studentId: document.getElementById("studentId"),
  course: document.getElementById("course"),
  year: document.getElementById("year"),
  gpa: document.getElementById("gpa"),
  email: document.getElementById("email"),
  status: document.getElementById("status"),
  enrolled: document.getElementById("enrolled")
};

function gpaColor(gpa) {
  if (gpa >= 3.7) return "#4ade80";
  if (gpa >= 3.0) return "#facc15";
  return "#f87171";
}

function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast ${type}`;
  setTimeout(() => {
    toast.className = "toast hidden";
  }, 2800);
}

function setView(view) {
  currentView = view;

  [dashboardView, listView, formView, detailView].forEach(el => {
    el.classList.remove("active-view");
  });

  menuButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });

  if (view === "dashboard") {
    dashboardView.classList.add("active-view");
    pageTitle.textContent = "Dashboard";
    pageSubtitle.textContent = "Overview of student records and academic data.";
  }

  if (view === "list") {
    listView.classList.add("active-view");
    pageTitle.textContent = "Student List";
    pageSubtitle.textContent = "Browse, search, filter, and manage all student records.";
  }

  if (view === "form") {
    formView.classList.add("active-view");
    pageTitle.textContent = editId !== null ? "Edit Student" : "Add Student";
    pageSubtitle.textContent = editId !== null
      ? "Update student information below."
      : "Fill in the student information form.";
  }

  if (view === "detail") {
    detailView.classList.add("active-view");
    pageTitle.textContent = "Student Detail";
    pageSubtitle.textContent = "Detailed student information and academic profile.";
  }
}

function getStats() {
  return {
    total: students.length,
    active: students.filter(s => s.status === "Active").length,
    avgGpa: students.length
      ? (students.reduce((sum, s) => sum + Number(s.gpa), 0) / students.length).toFixed(2)
      : "0.00",
    courses: [...new Set(students.map(s => s.course))].length
  };
}

function getFilteredStudents() {
  return [...students]
    .filter(s =>
      (filterCourse === "All" || s.course === filterCourse) &&
      (filterStatus === "All" || s.status === filterStatus) &&
      (
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.studentId.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
      )
    )
    .sort((a, b) => {
      if (sortBy === "gpa") return b.gpa - a.gpa;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "year") return a.year - b.year;
      return 0;
    });
}

function renderStats() {
  const stats = getStats();
  statsGrid.innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Students</div>
      <div class="stat-value">${stats.total}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Active Students</div>
      <div class="stat-value">${stats.active}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Average GPA</div>
      <div class="stat-value">${stats.avgGpa}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Courses</div>
      <div class="stat-value">${stats.courses}</div>
    </div>
  `;
}

function renderCourseOptions() {
  filterCourseEl.innerHTML = `<option value="All">All Courses</option>` +
    courses.map(course => `<option value="${course}">${course}</option>`).join("");

  formFields.course.innerHTML = `<option value="">Select Course</option>` +
    courses.map(course => `<option value="${course}">${course}</option>`).join("");
}

function renderStudentList() {
  const filtered = getFilteredStudents();

  if (filtered.length === 0) {
    studentTableBody.innerHTML = `
      <div class="empty-state">
        <div class="icon">🔍</div>
        <div><strong>No students found</strong></div>
      </div>
    `;
    return;
  }

  studentTableBody.innerHTML = filtered.map((s, i) => `
    <div class="student-row">
      <div>
        <div class="student-name">${s.name}</div>
        <div class="student-email">${s.email}</div>
      </div>
      <span class="mono">${s.studentId}</span>
      <span class="small-text">${s.course}</span>
      <span class="mono">${s.year}</span>
      <span class="mono" style="font-weight:800;color:${gpaColor(s.gpa)}">${s.gpa}</span>
      <span class="tag ${s.status === "Active" ? "active" : "inactive"}">${s.status}</span>
      <div class="actions">
        <button class="btn btn-view" onclick="viewStudent(${s.id})">View</button>
        <button class="btn btn-edit" onclick="editStudent(${s.id})">Edit</button>
        <button class="btn btn-delete" onclick="deleteStudent(${s.id})">Del</button>
      </div>
    </div>
  `).join("");
}

function renderDetail() {
  if (!selectedStudent) {
    detailCard.innerHTML = "";
    return;
  }

  const initials = selectedStudent.name
    .split(" ")
    .map(part => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  detailCard.innerHTML = `
    <div class="detail-card">
      <div class="detail-top">
        <div class="detail-user">
          <div class="avatar">${initials}</div>
          <div>
            <div class="detail-name">${selectedStudent.name}</div>
            <div class="detail-email">${selectedStudent.email}</div>
          </div>
        </div>
        <span class="tag ${selectedStudent.status === "Active" ? "active" : "inactive"}">${selectedStudent.status}</span>
      </div>

      <div class="detail-grid">
        <div class="detail-item">
          <small>Student ID</small>
          <strong>${selectedStudent.studentId}</strong>
        </div>
        <div class="detail-item">
          <small>Course</small>
          <strong>${selectedStudent.course}</strong>
        </div>
        <div class="detail-item">
          <small>Year Level</small>
          <strong>${selectedStudent.year}</strong>
        </div>
        <div class="detail-item">
          <small>GPA</small>
          <strong style="color:${gpaColor(selectedStudent.gpa)}">${selectedStudent.gpa}</strong>
        </div>
        <div class="detail-item">
          <small>Enrolled Date</small>
          <strong>${selectedStudent.enrolled}</strong>
        </div>
        <div class="detail-item">
          <small>Status</small>
          <strong>${selectedStudent.status}</strong>
        </div>
      </div>

      <div class="form-actions" style="margin-top:24px">
        <button class="btn btn-muted" onclick="setView('list')">Back</button>
        <button class="btn btn-primary" onclick="editStudent(${selectedStudent.id})">Edit Student</button>
      </div>
    </div>
  `;
}

function clearErrors() {
  errors = {};
  Object.keys(formFields).forEach(name => {
    formFields[name].classList.remove("input-error");
    const errorEl = document.getElementById(`error-${name}`);
    if (errorEl) errorEl.textContent = "";
  });
}

function showErrors() {
  clearErrors();
  Object.keys(errors).forEach(name => {
    formFields[name].classList.add("input-error");
    const errorEl = document.getElementById(`error-${name}`);
    if (errorEl) errorEl.textContent = errors[name];
  });
}

function validateForm() {
  const e = {};

  if (!currentForm.name.trim()) e.name = "Required";
  if (!currentForm.studentId.trim()) e.studentId = "Required";
  if (!currentForm.course) e.course = "Required";
  if (!currentForm.email.includes("@")) e.email = "Invalid email";
  if (!currentForm.gpa || isNaN(currentForm.gpa) || currentForm.gpa < 0 || currentForm.gpa > 4) {
    e.gpa = "GPA must be 0–4";
  }
  if (!currentForm.enrolled) e.enrolled = "Required";

  return e;
}

function fillForm() {
  Object.keys(formFields).forEach(name => {
    formFields[name].value = currentForm[name] ?? "";
  });
}

function resetForm() {
  currentForm = { ...EMPTY_FORM };
  editId = null;
  formHeading.textContent = "Add New Student";
  formSubheading.textContent = "Fill in the details to create a new student record.";
  saveBtn.textContent = "Save Student";
  fillForm();
  clearErrors();
}

function saveStudent() {
  currentForm = {
    name: formFields.name.value,
    studentId: formFields.studentId.value,
    course: formFields.course.value,
    year: formFields.year.value,
    gpa: formFields.gpa.value,
    email: formFields.email.value,
    status: formFields.status.value,
    enrolled: formFields.enrolled.value
  };

  errors = validateForm();
  if (Object.keys(errors).length) {
    showErrors();
    return;
  }

  const payload = {
    ...currentForm,
    year: parseInt(currentForm.year, 10),
    gpa: parseFloat(currentForm.gpa)
  };

  if (editId !== null) {
    students = students.map(st => st.id === editId ? { ...payload, id: editId } : st);
    showToast("Student record updated!");
  } else {
    const newId = Math.max(0, ...students.map(s => s.id)) + 1;
    students.push({ ...payload, id: newId });
    showToast("Student added successfully!");
  }

  resetForm();
  renderAll();
  setView("list");
}

function editStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  editId = id;
  currentForm = {
    ...student,
    year: String(student.year),
    gpa: String(student.gpa)
  };

  formHeading.textContent = "Edit Student";
  formSubheading.textContent = "Update student information below.";
  saveBtn.textContent = "Save Changes";

  fillForm();
  clearErrors();
  setView("form");
}

function deleteStudent(id) {
  students = students.filter(st => st.id !== id);

  if (selectedStudent && selectedStudent.id === id) {
    selectedStudent = null;
    setView("list");
  }

  renderAll();
  showToast("Record deleted.", "error");
}

function viewStudent(id) {
  selectedStudent = students.find(s => s.id === id) || null;
  renderDetail();
  setView("detail");
}

function renderAll() {
  renderStats();
  renderStudentList();
  renderDetail();
}

menuButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const view = btn.dataset.view;
    if (view === "form") resetForm();
    setView(view);
  });
});

topAddBtn.addEventListener("click", () => {
  resetForm();
  setView("form");
});

saveBtn.addEventListener("click", saveStudent);

cancelBtn.addEventListener("click", () => {
  resetForm();
  setView("list");
});

searchInput.addEventListener("input", e => {
  search = e.target.value;
  renderStudentList();
});

filterCourseEl.addEventListener("change", e => {
  filterCourse = e.target.value;
  renderStudentList();
});

filterStatusEl.addEventListener("change", e => {
  filterStatus = e.target.value;
  renderStudentList();
});

sortByEl.addEventListener("change", e => {
  sortBy = e.target.value;
  renderStudentList();
});

window.setView = setView;
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.viewStudent = viewStudent;

renderCourseOptions();
fillForm();
renderAll();
setView("dashboard");