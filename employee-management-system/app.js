/* ==========================================================================
   Employee Management System - Application Logic (Vanilla JavaScript)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "ems_employees_v1";
  const THEME_KEY = "ems_theme_v1";

  const AVATAR_COLORS = [
    "#0f4c81",
    "#0b7a75",
    "#1d4ed8",
    "#0369a1",
    "#047857",
    "#b45309",
    "#9a3412",
    "#334155"
  ];

  const DEFAULT_EMPLOYEES = [
    {
      id: "EMP-1001",
      name: "Aarav Sharma",
      email: "aarav.sharma@company.com",
      phone: "+91 98201 44512",
      department: "Engineering",
      role: "Staff Backend Engineer",
      status: "Active",
      salary: 142000,
      joinDate: "2022-03-14",
      location: "Bengaluru, India",
      notes: "Leads the core payments API platform and mentors junior backend engineers."
    },
    {
      id: "EMP-1002",
      name: "Priya Nair",
      email: "priya.nair@company.com",
      phone: "+91 98450 77821",
      department: "Design",
      role: "Principal Product Designer",
      status: "Active",
      salary: 118000,
      joinDate: "2021-11-01",
      location: "Kochi, India",
      notes: "Owns the design system and accessibility standards across web and mobile apps."
    },
    {
      id: "EMP-1003",
      name: "Rohan Patel",
      email: "rohan.patel@company.com",
      phone: "+91 98980 23194",
      department: "Product",
      role: "Senior Product Manager",
      status: "Active",
      salary: 129000,
      joinDate: "2023-01-09",
      location: "Mumbai, India",
      notes: "Drives enterprise roadmap planning and quarterly OKR alignment."
    },
    {
      id: "EMP-1004",
      name: "Meera Iyer",
      email: "meera.iyer@company.com",
      phone: "+91 97112 65083",
      department: "Engineering",
      role: "Frontend Engineer",
      status: "On Leave",
      salary: 94000,
      joinDate: "2024-02-19",
      location: "Chennai, India",
      notes: "Scheduled parental leave through next month; handover complete."
    },
    {
      id: "EMP-1005",
      name: "Vikram Desai",
      email: "vikram.desai@company.com",
      phone: "+91 99250 11847",
      department: "Finance",
      role: "Financial Controller",
      status: "Active",
      salary: 112000,
      joinDate: "2020-08-17",
      location: "Pune, India",
      notes: "Oversees annual budgeting, payroll compliance, and quarterly audits."
    },
    {
      id: "EMP-1006",
      name: "Ananya Gupta",
      email: "ananya.gupta@company.com",
      phone: "+91 98114 33920",
      department: "Human Resources",
      role: "HR Business Partner",
      status: "Active",
      salary: 86000,
      joinDate: "2023-06-05",
      location: "New Delhi, India",
      notes: "Manages hiring loops, onboarding programs, and employee engagement surveys."
    },
    {
      id: "EMP-1007",
      name: "Kabir Mehta",
      email: "kabir.mehta@company.com",
      phone: "+91 98761 55209",
      department: "Sales",
      role: "Account Executive",
      status: "Active",
      salary: 98000,
      joinDate: "2024-07-22",
      location: "Hyderabad, India",
      notes: "Focused on mid-market APAC accounts and annual contract renewals."
    },
    {
      id: "EMP-1008",
      name: "Sneha Verma",
      email: "sneha.verma@company.com",
      phone: "+91 99001 84326",
      department: "Marketing",
      role: "Content Strategist",
      status: "Inactive",
      salary: 74000,
      joinDate: "2022-09-12",
      location: "Gurugram, India",
      notes: "Completed fixed-term contract; available for future consulting projects."
    }
  ];

  // Application State
  let employees = loadEmployees();
  let viewMode = "table"; // "table" | "grid"
  let activeTab = "directory"; // "directory" | "departments"
  let selectedEmployeeId = null;
  let lastDeleted = null;
  let confirmCallback = null;

  // DOM References
  const el = {
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    resetDataBtn: document.getElementById("resetDataBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    addEmployeeBtn: document.getElementById("addEmployeeBtn"),

    statTotal: document.getElementById("statTotal"),
    statActive: document.getElementById("statActive"),
    statLeave: document.getElementById("statLeave"),
    statDepartments: document.getElementById("statDepartments"),
    statPayroll: document.getElementById("statPayroll"),

    tabDirectory: document.getElementById("tabDirectory"),
    tabDepartments: document.getElementById("tabDepartments"),
    tabDirectoryCount: document.getElementById("tabDirectoryCount"),
    panelDirectory: document.getElementById("panelDirectory"),
    panelDepartments: document.getElementById("panelDepartments"),

    searchInput: document.getElementById("searchInput"),
    departmentFilter: document.getElementById("departmentFilter"),
    statusFilter: document.getElementById("statusFilter"),
    sortSelect: document.getElementById("sortSelect"),
    viewTableBtn: document.getElementById("viewTableBtn"),
    viewGridBtn: document.getElementById("viewGridBtn"),

    resultsMeta: document.getElementById("resultsMeta"),
    tableView: document.getElementById("tableView"),
    employeeTableBody: document.getElementById("employeeTableBody"),
    gridView: document.getElementById("gridView"),
    emptyState: document.getElementById("emptyState"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),

    avgSalaryValue: document.getElementById("avgSalaryValue"),
    departmentList: document.getElementById("departmentList"),

    employeeModal: document.getElementById("employeeModal"),
    modalTitle: document.getElementById("modalTitle"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    cancelModalBtn: document.getElementById("cancelModalBtn"),
    employeeForm: document.getElementById("employeeForm"),
    saveEmployeeBtn: document.getElementById("saveEmployeeBtn"),

    empIdHidden: document.getElementById("empIdHidden"),
    empName: document.getElementById("empName"),
    empEmail: document.getElementById("empEmail"),
    empPhone: document.getElementById("empPhone"),
    empDepartment: document.getElementById("empDepartment"),
    empRole: document.getElementById("empRole"),
    empStatus: document.getElementById("empStatus"),
    empSalary: document.getElementById("empSalary"),
    empJoinDate: document.getElementById("empJoinDate"),
    empLocation: document.getElementById("empLocation"),
    empNotes: document.getElementById("empNotes"),

    errName: document.getElementById("errName"),
    errEmail: document.getElementById("errEmail"),
    errPhone: document.getElementById("errPhone"),
    errDepartment: document.getElementById("errDepartment"),
    errRole: document.getElementById("errRole"),
    errSalary: document.getElementById("errSalary"),
    errJoinDate: document.getElementById("errJoinDate"),

    detailDrawer: document.getElementById("detailDrawer"),
    closeDrawerBtn: document.getElementById("closeDrawerBtn"),
    drawerAvatar: document.getElementById("drawerAvatar"),
    drawerName: document.getElementById("drawerName"),
    drawerRole: document.getElementById("drawerRole"),
    drawerBody: document.getElementById("drawerBody"),
    drawerEditBtn: document.getElementById("drawerEditBtn"),
    drawerDeleteBtn: document.getElementById("drawerDeleteBtn"),

    confirmModal: document.getElementById("confirmModal"),
    confirmTitle: document.getElementById("confirmTitle"),
    confirmMessage: document.getElementById("confirmMessage"),
    confirmCancelBtn: document.getElementById("confirmCancelBtn"),
    confirmOkBtn: document.getElementById("confirmOkBtn"),

    toastContainer: document.getElementById("toastContainer")
  };

  // Persistence Helpers
  function loadEmployees() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to default seed data if storage is unavailable
    }
    return DEFAULT_EMPLOYEES.map((item) => ({ ...item }));
  }

  function saveEmployees() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // Ignore quota or privacy mode errors
    }
  }

  function initTheme() {
    let theme = "light";
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") {
        theme = saved;
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        theme = "dark";
      }
    } catch {
      // default light
    }
    applyTheme(theme);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    el.themeIconSun.classList.toggle("hidden", isDark);
    el.themeIconMoon.classList.toggle("hidden", !isDark);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }

  // Formatting & Utility Helpers
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(num);
  }

  function formatDate(dateStr) {
    if (!dateStr) return "—";
    const parsed = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function calculateTenure(dateStr) {
    if (!dateStr) return "—";
    const start = new Date(dateStr + "T00:00:00");
    const now = new Date();
    if (Number.isNaN(start.getTime()) || start > now) return "Upcoming";

    let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    if (now.getDate() < start.getDate()) months -= 1;
    if (months < 1) return "< 1 month";

    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    const parts = [];
    if (years > 0) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
    if (remMonths > 0) parts.push(`${remMonths} mo${remMonths > 1 ? "s" : ""}`);
    return parts.join(" ");
  }

  function getInitials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ? part[0].toUpperCase() : "")
      .join("");
  }

  function getAvatarColor(seed) {
    let hash = 0;
    const str = String(seed || "");
    for (let i = 0; i < str.length; i += 1) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }

  function getStatusClass(status) {
    if (status === "Active") return "status-active";
    if (status === "On Leave") return "status-on-leave";
    return "status-inactive";
  }

  function generateNextId() {
    let maxNum = 1000;
    for (const emp of employees) {
      const match = /^EMP-(\d+)$/.exec(emp.id);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
    return `EMP-${maxNum + 1}`;
  }

  // Filtering & Sorting
  function getFilteredEmployees() {
    const query = el.searchInput.value.trim().toLowerCase();
    const dept = el.departmentFilter.value;
    const status = el.statusFilter.value;
    const sort = el.sortSelect.value;

    const filtered = employees.filter((emp) => {
      if (dept !== "all" && emp.department !== dept) return false;
      if (status !== "all" && emp.status !== status) return false;
      if (query) {
        const haystack = `${emp.id} ${emp.name} ${emp.email} ${emp.role} ${emp.department} ${emp.location || ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (sort) {
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "salary-desc":
          return Number(b.salary) - Number(a.salary);
        case "salary-asc":
          return Number(a.salary) - Number(b.salary);
        case "date-desc":
          return (b.joinDate || "").localeCompare(a.joinDate || "");
        case "date-asc":
          return (a.joinDate || "").localeCompare(b.joinDate || "");
        case "name-asc":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }

  // Rendering
  function render() {
    renderStats();
    populateDepartmentFilter();
    renderDirectory();
    renderDepartments();
  }

  function renderStats() {
    const total = employees.length;
    const active = employees.filter((e) => e.status === "Active").length;
    const onLeave = employees.filter((e) => e.status === "On Leave").length;
    const departments = new Set(employees.map((e) => e.department)).size;
    const totalPayroll = employees.reduce((sum, e) => sum + (Number(e.salary) || 0), 0);

    el.statTotal.textContent = String(total);
    el.statActive.textContent = String(active);
    el.statLeave.textContent = String(onLeave);
    el.statDepartments.textContent = String(departments);
    el.statPayroll.textContent = formatCurrency(totalPayroll);
    el.tabDirectoryCount.textContent = String(total);
  }

  function populateDepartmentFilter() {
    const current = el.departmentFilter.value;
    const uniqueDepts = [...new Set(employees.map((e) => e.department))].sort((a, b) => a.localeCompare(b));

    el.departmentFilter.innerHTML = `<option value="all">All Departments</option>` +
      uniqueDepts.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");

    if (current === "all" || uniqueDepts.includes(current)) {
      el.departmentFilter.value = current;
    } else {
      el.departmentFilter.value = "all";
    }
  }

  function renderDirectory() {
    const list = getFilteredEmployees();
    const isFiltered =
      el.searchInput.value.trim() !== "" ||
      el.departmentFilter.value !== "all" ||
      el.statusFilter.value !== "all";

    el.resultsMeta.textContent = isFiltered
      ? `Showing ${list.length} of ${employees.length} employees`
      : `${employees.length} employee${employees.length === 1 ? "" : "s"}`;

    if (list.length === 0) {
      el.tableView.classList.add("hidden");
      el.gridView.classList.add("hidden");
      el.emptyState.classList.remove("hidden");
      el.clearFiltersBtn.classList.toggle("hidden", !isFiltered);
      return;
    }

    el.emptyState.classList.add("hidden");
    el.tableView.classList.toggle("hidden", viewMode !== "table");
    el.gridView.classList.toggle("hidden", viewMode !== "grid");

    if (viewMode === "table") {
      renderTable(list);
    } else {
      renderGrid(list);
    }
  }

  function renderTable(list) {
    el.employeeTableBody.innerHTML = list.map((emp) => `
      <tr data-id="${escapeHtml(emp.id)}">
        <td>
          <div class="emp-cell">
            <span class="avatar" style="background:${getAvatarColor(emp.id)}">${escapeHtml(getInitials(emp.name))}</span>
            <div>
              <div class="emp-name">${escapeHtml(emp.name)}</div>
              <div class="emp-email">${escapeHtml(emp.email)}</div>
            </div>
          </div>
        </td>
        <td><span class="emp-id-code">${escapeHtml(emp.id)}</span></td>
        <td>${escapeHtml(emp.department)}</td>
        <td>${escapeHtml(emp.role)}</td>
        <td class="tabular">${escapeHtml(formatDate(emp.joinDate))}</td>
        <td class="text-right tabular">${escapeHtml(formatCurrency(emp.salary))}</td>
        <td><span class="status-badge ${getStatusClass(emp.status)}">${escapeHtml(emp.status)}</span></td>
        <td class="text-right">
          <div class="row-actions">
            <button type="button" class="icon-btn" data-action="view" data-id="${escapeHtml(emp.id)}" title="View profile" aria-label="View ${escapeHtml(emp.name)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
            <button type="button" class="icon-btn" data-action="edit" data-id="${escapeHtml(emp.id)}" title="Edit employee" aria-label="Edit ${escapeHtml(emp.name)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button type="button" class="icon-btn danger" data-action="delete" data-id="${escapeHtml(emp.id)}" title="Delete employee" aria-label="Delete ${escapeHtml(emp.name)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  function renderGrid(list) {
    el.gridView.innerHTML = list.map((emp) => `
      <article class="emp-card" data-id="${escapeHtml(emp.id)}">
        <div class="emp-card-top">
          <div class="emp-cell">
            <span class="avatar" style="background:${getAvatarColor(emp.id)}">${escapeHtml(getInitials(emp.name))}</span>
            <div>
              <div class="emp-name">${escapeHtml(emp.name)}</div>
              <div class="emp-email">${escapeHtml(emp.role)}</div>
            </div>
          </div>
          <span class="status-badge ${getStatusClass(emp.status)}">${escapeHtml(emp.status)}</span>
        </div>

        <div class="emp-card-meta">
          <div>
            <span class="meta-label">Department</span>
            <span class="meta-value">${escapeHtml(emp.department)}</span>
          </div>
          <div>
            <span class="meta-label">Salary</span>
            <span class="meta-value tabular">${escapeHtml(formatCurrency(emp.salary))}</span>
          </div>
          <div>
            <span class="meta-label">Joined</span>
            <span class="meta-value tabular">${escapeHtml(formatDate(emp.joinDate))}</span>
          </div>
          <div>
            <span class="meta-label">Location</span>
            <span class="meta-value">${escapeHtml(emp.location || "—")}</span>
          </div>
        </div>

        <div class="emp-card-footer">
          <span class="emp-id-code">${escapeHtml(emp.id)}</span>
          <div class="row-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(emp.id)}">Edit</button>
            <button type="button" class="icon-btn danger" data-action="delete" data-id="${escapeHtml(emp.id)}" title="Delete employee" aria-label="Delete ${escapeHtml(emp.name)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `).join("");
  }

  function renderDepartments() {
    const totalPayroll = employees.reduce((sum, e) => sum + (Number(e.salary) || 0), 0);
    const avgSalary = employees.length ? Math.round(totalPayroll / employees.length) : 0;
    el.avgSalaryValue.textContent = formatCurrency(avgSalary);

    const map = new Map();
    for (const emp of employees) {
      const dept = emp.department || "Unassigned";
      const entry = map.get(dept) || { name: dept, count: 0, payroll: 0 };
      entry.count += 1;
      entry.payroll += Number(emp.salary) || 0;
      map.set(dept, entry);
    }

    const sorted = [...map.values()].sort((a, b) => b.payroll - a.payroll);
    if (sorted.length === 0) {
      el.departmentList.innerHTML = `<p class="section-desc">No departments to display yet. Add an employee to get started.</p>`;
      return;
    }

    const maxPayroll = Math.max(...sorted.map((d) => d.payroll), 1);

    el.departmentList.innerHTML = sorted.map((dept) => {
      const widthPct = Math.max(4, Math.round((dept.payroll / maxPayroll) * 100));
      return `
        <button type="button" class="dept-row" data-dept="${escapeHtml(dept.name)}">
          <span class="dept-name">${escapeHtml(dept.name)}</span>
          <span class="dept-bar-track" aria-hidden="true">
            <span class="dept-bar-fill" style="display:block;width:${widthPct}%"></span>
          </span>
          <span class="dept-headcount">${dept.count} employee${dept.count === 1 ? "" : "s"}</span>
          <span class="dept-payroll">${escapeHtml(formatCurrency(dept.payroll))}</span>
        </button>
      `;
    }).join("");
  }

  // Modal: Add / Edit
  function clearFormErrors() {
    [
      [el.empName, el.errName],
      [el.empEmail, el.errEmail],
      [el.empPhone, el.errPhone],
      [el.empDepartment, el.errDepartment],
      [el.empRole, el.errRole],
      [el.empSalary, el.errSalary],
      [el.empJoinDate, el.errJoinDate]
    ].forEach(([input, errEl]) => {
      input.classList.remove("invalid");
      errEl.textContent = "";
    });
  }

  function openAddModal() {
    clearFormErrors();
    el.employeeForm.reset();
    el.empIdHidden.value = "";
    el.empStatus.value = "Active";
    el.empJoinDate.value = new Date().toISOString().slice(0, 10);
    el.modalTitle.textContent = "Add Employee";
    el.saveEmployeeBtn.textContent = "Add Employee";
    el.employeeModal.classList.remove("hidden");
    el.empName.focus();
  }

  function openEditModal(id) {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;

    closeDrawer();
    clearFormErrors();
    el.empIdHidden.value = emp.id;
    el.empName.value = emp.name;
    el.empEmail.value = emp.email;
    el.empPhone.value = emp.phone || "";
    el.empDepartment.value = emp.department;
    el.empRole.value = emp.role;
    el.empStatus.value = emp.status;
    el.empSalary.value = emp.salary;
    el.empJoinDate.value = emp.joinDate || "";
    el.empLocation.value = emp.location || "";
    el.empNotes.value = emp.notes || "";

    el.modalTitle.textContent = `Edit Employee (${emp.id})`;
    el.saveEmployeeBtn.textContent = "Save Changes";
    el.employeeModal.classList.remove("hidden");
    el.empName.focus();
  }

  function closeModal() {
    el.employeeModal.classList.add("hidden");
  }

  function validateForm() {
    clearFormErrors();
    let valid = true;

    const editingId = el.empIdHidden.value;
    const name = el.empName.value.trim();
    const email = el.empEmail.value.trim().toLowerCase();
    const department = el.empDepartment.value.trim();
    const role = el.empRole.value.trim();
    const salaryRaw = el.empSalary.value.trim();
    const salary = Number(salaryRaw);
    const joinDate = el.empJoinDate.value;

    if (name.length < 2) {
      el.empName.classList.add("invalid");
      el.errName.textContent = "Please enter the employee's full name.";
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      el.empEmail.classList.add("invalid");
      el.errEmail.textContent = "Please enter a valid work email address.";
      valid = false;
    } else if (employees.some((e) => e.email.toLowerCase() === email && e.id !== editingId)) {
      el.empEmail.classList.add("invalid");
      el.errEmail.textContent = "An employee with this email already exists.";
      valid = false;
    }

    if (!department) {
      el.empDepartment.classList.add("invalid");
      el.errDepartment.textContent = "Department is required.";
      valid = false;
    }

    if (!role) {
      el.empRole.classList.add("invalid");
      el.errRole.textContent = "Job title / role is required.";
      valid = false;
    }

    if (salaryRaw === "" || Number.isNaN(salary) || salary < 0) {
      el.empSalary.classList.add("invalid");
      el.errSalary.textContent = "Enter a valid non-negative salary.";
      valid = false;
    }

    if (!joinDate) {
      el.empJoinDate.classList.add("invalid");
      el.errJoinDate.textContent = "Join date is required.";
      valid = false;
    }

    return valid;
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const editingId = el.empIdHidden.value;
    const payload = {
      name: el.empName.value.trim(),
      email: el.empEmail.value.trim(),
      phone: el.empPhone.value.trim(),
      department: el.empDepartment.value.trim(),
      role: el.empRole.value.trim(),
      status: el.empStatus.value,
      salary: Number(el.empSalary.value),
      joinDate: el.empJoinDate.value,
      location: el.empLocation.value.trim(),
      notes: el.empNotes.value.trim()
    };

    if (editingId) {
      const idx = employees.findIndex((e) => e.id === editingId);
      if (idx !== -1) {
        employees[idx] = { id: editingId, ...payload };
        saveEmployees();
        closeModal();
        render();
        showToast(`Updated ${payload.name}`);
      }
    } else {
      const newEmp = { id: generateNextId(), ...payload };
      employees.unshift(newEmp);
      saveEmployees();
      closeModal();
      switchTab("directory");
      render();
      showToast(`Added ${newEmp.name} (${newEmp.id})`);
    }
  }

  // Detail Drawer
  function openDrawer(id) {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;

    selectedEmployeeId = emp.id;
    el.drawerAvatar.textContent = getInitials(emp.name);
    el.drawerAvatar.style.background = getAvatarColor(emp.id);
    el.drawerName.textContent = emp.name;
    el.drawerRole.textContent = `${emp.role} · ${emp.department}`;

    el.drawerBody.innerHTML = `
      <div>
        <span class="status-badge ${getStatusClass(emp.status)}">${escapeHtml(emp.status)}</span>
      </div>

      <div>
        <h3 class="detail-section-title">Employment</h3>
        <div class="detail-list">
          <div class="detail-item">
            <span class="detail-label">Employee ID</span>
            <span class="detail-value"><span class="emp-id-code">${escapeHtml(emp.id)}</span></span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Department</span>
            <span class="detail-value">${escapeHtml(emp.department)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Annual Salary</span>
            <span class="detail-value tabular">${escapeHtml(formatCurrency(emp.salary))}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Monthly Gross</span>
            <span class="detail-value tabular">${escapeHtml(formatCurrency(Math.round(Number(emp.salary) / 12)))}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Join Date</span>
            <span class="detail-value tabular">${escapeHtml(formatDate(emp.joinDate))}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Tenure</span>
            <span class="detail-value">${escapeHtml(calculateTenure(emp.joinDate))}</span>
          </div>
        </div>
      </div>

      <div>
        <h3 class="detail-section-title">Contact</h3>
        <div class="detail-list">
          <div class="detail-item full">
            <span class="detail-label">Work Email</span>
            <span class="detail-value">${escapeHtml(emp.email)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Phone</span>
            <span class="detail-value">${escapeHtml(emp.phone || "Not provided")}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Location</span>
            <span class="detail-value">${escapeHtml(emp.location || "Not specified")}</span>
          </div>
        </div>
      </div>

      <div>
        <h3 class="detail-section-title">Notes</h3>
        <p class="detail-notes">${emp.notes ? escapeHtml(emp.notes) : "No notes recorded for this employee."}</p>
      </div>
    `;

    el.detailDrawer.classList.remove("hidden");
  }

  function closeDrawer() {
    el.detailDrawer.classList.add("hidden");
    selectedEmployeeId = null;
  }

  // Confirm Dialog & Delete / Reset
  function openConfirm({ title, message, confirmText, onConfirm }) {
    el.confirmTitle.textContent = title;
    el.confirmMessage.textContent = message;
    el.confirmOkBtn.textContent = confirmText || "Confirm";
    confirmCallback = onConfirm;
    el.confirmModal.classList.remove("hidden");
    el.confirmOkBtn.focus();
  }

  function closeConfirm() {
    el.confirmModal.classList.add("hidden");
    confirmCallback = null;
  }

  function requestDeleteEmployee(id) {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;

    openConfirm({
      title: "Delete Employee",
      message: `Remove ${emp.name} (${emp.id}) from the directory? You can undo this action immediately afterward.`,
      confirmText: "Delete",
      onConfirm: () => {
        const index = employees.findIndex((e) => e.id === id);
        if (index === -1) return;
        const [removed] = employees.splice(index, 1);
        lastDeleted = { emp: removed, index };
        saveEmployees();
        if (selectedEmployeeId === id) closeDrawer();
        render();
        showToast(`Deleted ${removed.name}`, "Undo", () => {
          if (!lastDeleted) return;
          employees.splice(lastDeleted.index, 0, lastDeleted.emp);
          lastDeleted = null;
          saveEmployees();
          render();
          showToast("Employee restored");
        });
      }
    });
  }

  function requestResetData() {
    openConfirm({
      title: "Reset Demo Data",
      message: "This will replace your current employee records with the default 8 sample employees.",
      confirmText: "Reset Data",
      onConfirm: () => {
        employees = DEFAULT_EMPLOYEES.map((item) => ({ ...item }));
        lastDeleted = null;
        el.searchInput.value = "";
        el.departmentFilter.value = "all";
        el.statusFilter.value = "all";
        saveEmployees();
        render();
        showToast("Sample employee data restored");
      }
    });
  }

  // CSV Export
  function exportCsv() {
    const list = getFilteredEmployees();
    if (list.length === 0) {
      showToast("No employees to export");
      return;
    }

    const headers = ["ID", "Name", "Email", "Phone", "Department", "Role", "Status", "Salary (USD)", "Join Date", "Location", "Notes"];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = [
      headers.map(escapeCsv).join(","),
      ...list.map((e) => [
        e.id, e.name, e.email, e.phone, e.department, e.role, e.status, e.salary, e.joinDate, e.location, e.notes
      ].map(escapeCsv).join(","))
    ];

    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `employees-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${list.length} employee${list.length === 1 ? "" : "s"} to CSV`);
  }

  // Tabs & View Toggle
  function switchTab(tab) {
    activeTab = tab;
    const isDir = tab === "directory";
    el.tabDirectory.classList.toggle("active", isDir);
    el.tabDirectory.setAttribute("aria-selected", String(isDir));
    el.tabDepartments.classList.toggle("active", !isDir);
    el.tabDepartments.setAttribute("aria-selected", String(!isDir));
    el.panelDirectory.classList.toggle("hidden", !isDir);
    el.panelDepartments.classList.toggle("hidden", isDir);
  }

  function setViewMode(mode) {
    viewMode = mode;
    const isTable = mode === "table";
    el.viewTableBtn.classList.toggle("active", isTable);
    el.viewTableBtn.setAttribute("aria-pressed", String(isTable));
    el.viewGridBtn.classList.toggle("active", !isTable);
    el.viewGridBtn.setAttribute("aria-pressed", String(!isTable));
    renderDirectory();
  }

  // Toast Notifications
  function showToast(message, actionLabel, onAction) {
    const toast = document.createElement("div");
    toast.className = "toast";

    const textSpan = document.createElement("span");
    textSpan.textContent = message;
    toast.appendChild(textSpan);

    let timer = null;
    if (actionLabel && typeof onAction === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-action";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        clearTimeout(timer);
        toast.remove();
        onAction();
      });
      toast.appendChild(btn);
    }

    el.toastContainer.appendChild(toast);
    timer = setTimeout(() => {
      toast.remove();
    }, actionLabel ? 5500 : 3200);
  }

  // Event Delegation & Bindings
  function handleDirectoryClick(event) {
    const actionBtn = event.target.closest("[data-action]");
    if (actionBtn) {
      event.stopPropagation();
      const { action, id } = actionBtn.dataset;
      if (action === "view") openDrawer(id);
      if (action === "edit") openEditModal(id);
      if (action === "delete") requestDeleteEmployee(id);
      return;
    }

    const rowOrCard = event.target.closest("[data-id]");
    if (rowOrCard) {
      openDrawer(rowOrCard.dataset.id);
    }
  }

  function bindEvents() {
    el.themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });

    el.addEmployeeBtn.addEventListener("click", openAddModal);
    el.exportCsvBtn.addEventListener("click", exportCsv);
    el.resetDataBtn.addEventListener("click", requestResetData);

    el.tabDirectory.addEventListener("click", () => switchTab("directory"));
    el.tabDepartments.addEventListener("click", () => switchTab("departments"));

    el.searchInput.addEventListener("input", renderDirectory);
    el.departmentFilter.addEventListener("change", renderDirectory);
    el.statusFilter.addEventListener("change", renderDirectory);
    el.sortSelect.addEventListener("change", renderDirectory);

    el.viewTableBtn.addEventListener("click", () => setViewMode("table"));
    el.viewGridBtn.addEventListener("click", () => setViewMode("grid"));

    el.clearFiltersBtn.addEventListener("click", () => {
      el.searchInput.value = "";
      el.departmentFilter.value = "all";
      el.statusFilter.value = "all";
      renderDirectory();
    });

    el.employeeTableBody.addEventListener("click", handleDirectoryClick);
    el.gridView.addEventListener("click", handleDirectoryClick);

    el.departmentList.addEventListener("click", (event) => {
      const deptBtn = event.target.closest("[data-dept]");
      if (!deptBtn) return;
      el.departmentFilter.value = deptBtn.dataset.dept;
      switchTab("directory");
      renderDirectory();
    });

    // Modal bindings
    el.employeeForm.addEventListener("submit", handleFormSubmit);
    el.closeModalBtn.addEventListener("click", closeModal);
    el.cancelModalBtn.addEventListener("click", closeModal);
    el.employeeModal.addEventListener("click", (e) => {
      if (e.target === el.employeeModal) closeModal();
    });

    // Drawer bindings
    el.closeDrawerBtn.addEventListener("click", closeDrawer);
    el.detailDrawer.addEventListener("click", (e) => {
      if (e.target === el.detailDrawer) closeDrawer();
    });
    el.drawerEditBtn.addEventListener("click", () => {
      if (selectedEmployeeId) openEditModal(selectedEmployeeId);
    });
    el.drawerDeleteBtn.addEventListener("click", () => {
      if (selectedEmployeeId) requestDeleteEmployee(selectedEmployeeId);
    });

    // Confirm bindings
    el.confirmCancelBtn.addEventListener("click", closeConfirm);
    el.confirmModal.addEventListener("click", (e) => {
      if (e.target === el.confirmModal) closeConfirm();
    });
    el.confirmOkBtn.addEventListener("click", () => {
      const fn = confirmCallback;
      closeConfirm();
      if (typeof fn === "function") fn();
    });

    // Keyboard escape handling
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!el.confirmModal.classList.contains("hidden")) {
        closeConfirm();
      } else if (!el.employeeModal.classList.contains("hidden")) {
        closeModal();
      } else if (!el.detailDrawer.classList.contains("hidden")) {
        closeDrawer();
      }
    });
  }

  // Boot
  initTheme();
  bindEvents();
  render();
})();
