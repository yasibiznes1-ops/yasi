const initialUsers = [
  {
    id: 1,
    role: "admin",
    username: "admin",
    displayName: "Bosh admin",
    isProtected: true,
  },
  {
    id: 2,
    role: "employee",
    username: "azizbek",
    displayName: "Azizbek",
  },
  {
    id: 3,
    role: "employee",
    username: "shahzod",
    displayName: "Shahzod",
  },
  {
    id: 4,
    role: "employee",
    username: "madina",
    displayName: "Madina",
  },
];

const initialTasks = [
  {
    id: 1,
    lot: "LOT-26120000011570",
    lotLink: "https://etender.uzex.uz/lot/26120000011570",
    title: "Printerlar bo'yicha tijorat taklifi tayyorlash",
    employee: "Azizbek",
    organization: "49479 Harbiy qism",
    deadline: "2026-04-23T17:30:00",
    createdAt: "2026-04-22T09:00:00",
    taskStatus: "in_progress",
    sentStatus: "not_sent",
    resultStatus: "pending",
    reason: "",
    contractSigned: false,
    paymentStatus: "pending",
    deliveryStatus: "pending",
    notes: "3 ta firma narxi solishtirilsin",
    reminders: 2,
    lotInfo: {
      budget: "94 500 000 so'm",
      category: "Printer va MFP",
      region: "Toshkent shahri",
      customer: "49479 Harbiy qism",
      requirement: "Narx taklifi, texnik moslik, yetkazib berish muddati va kafolat ko'rsatilsin",
    },
    uploadedFiles: [],
  },
  {
    id: 2,
    lot: "LOT-26120000011822",
    lotLink: "https://etender.uzex.uz/lot/26120000011822",
    title: "Interaktiv panel bo'yicha taklif yuborish",
    employee: "Shahzod",
    organization: "Viloyat bo'limi",
    deadline: "2026-04-22T20:00:00",
    createdAt: "2026-04-22T08:15:00",
    taskStatus: "done",
    sentStatus: "sent",
    resultStatus: "won",
    reason: "",
    contractSigned: true,
    paymentStatus: "partial",
    deliveryStatus: "in_delivery",
    notes: "OPS moduli bilan",
    reminders: 1,
    lotInfo: {
      budget: "24 990 000 so'm",
      category: "Interaktiv panel",
      region: "Samarqand viloyati",
      customer: "Viloyat bo'limi",
      requirement: "Android 14, 4K, 20 touch, 65 dyuym yoki mos ekvivalent",
    },
    uploadedFiles: [],
  },
  {
    id: 3,
    lot: "LOT-26120000011990",
    lotLink: "https://etender.uzex.uz/lot/26120000011990",
    title: "Monoblok kompyuterlar uchun narx taklifi",
    employee: "Madina",
    organization: "Tuman bo'limi",
    deadline: "2026-04-24T12:00:00",
    createdAt: "2026-04-22T10:00:00",
    taskStatus: "not_done",
    sentStatus: "not_sent",
    resultStatus: "lost",
    reason: "Narx yuqori chiqdi",
    contractSigned: false,
    paymentStatus: "pending",
    deliveryStatus: "pending",
    notes: "Windows pozitsiyasi olinmasin",
    reminders: 3,
    lotInfo: {
      budget: "62 000 000 so'm",
      category: "Monoblok kompyuter",
      region: "Jizzax viloyati",
      customer: "Tuman bo'limi",
      requirement: "24 dyuym IPS, Core i3, 8GB RAM, 256GB SSD, klaviatura+sichqoncha",
    },
    uploadedFiles: [],
  },
  {
    id: 4,
    lot: "LOT-26120000012001",
    lotLink: "https://etender.uzex.uz/lot/26120000012001",
    title: "UPS qurilmalari bo'yicha tender hujjati",
    employee: "Azizbek",
    organization: "Shahar bo'limi",
    deadline: "2026-04-25T11:00:00",
    createdAt: "2026-04-22T11:20:00",
    taskStatus: "done",
    sentStatus: "review",
    resultStatus: "cancelled",
    reason: "Buyurtmachi tomonidan bekor qilingan",
    contractSigned: false,
    paymentStatus: "pending",
    deliveryStatus: "pending",
    notes: "QQS bilan va QQSsizlik alohida ko'rsatilsin",
    reminders: 0,
    lotInfo: {
      budget: "18 400 000 so'm",
      category: "UPS",
      region: "Toshkent viloyati",
      customer: "Shahar bo'limi",
      requirement: "1200 VA, AVR, kamida 2 ta rozetka, 12 oy kafolat",
    },
    uploadedFiles: [],
  },
];

const labels = {
  in_progress: "Jarayonda",
  submitted: "Tekshiruvga yuborildi",
  done: "Bajarildi",
  not_done: "Bajarilmadi",
  not_sent: "Yuborilmadi",
  review: "Admin ko'rmoqda",
  accepted: "Qabul qilindi",
  sent: "Yuborildi",
  pending: "Kutilmoqda",
  won: "Yutildi",
  lost: "Yutqizildi",
  cancelled: "Bekor qilindi",
  partial: "Qisman to'lov",
  paid: "To'langan",
  in_delivery: "Yetkazilmoqda",
  delivered: "Yetkazib berildi",
};

const sessionKey = "tender-nazorat-api-token-v1";
let toastTimer = null;

const state = {
  users: [],
  tasks: [],
  currentUser: null,
  token: sessionStorage.getItem(sessionKey) || "",
  settings: {
    telegram: {
      botTokenSet: false,
      chatId: "",
      deadlineHours: 24,
    },
  },
  loading: true,
  apiError: "",
  editingTaskId: null,
  expandedTaskId: null,
  filters: {
    group: "all",
    employee: "Barchasi",
    region: "Barchasi",
    status: "Barchasi",
    search: "",
  },
  login: {
    username: "",
    password: "",
    error: "",
  },
};

const icons = {
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  filter: '<path d="M22 3H2l8 9.5V20l4 2v-9.5L22 3Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M5 5H3v3a4 4 0 0 0 4 4"/><path d="M19 5h2v3a4 4 0 0 1-4 4"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v7h-3a2 2 0 0 0 0 4h3v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M18 12h.01"/>',
  truck: '<path d="M10 17h4V5H2v12h3"/><path d="M14 17h1"/><path d="M19 17h3v-5l-3-5h-5"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.1-1.1"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5Z"/><path d="M14 2v6h6"/>',
  bell: '<path d="M10 21h4"/><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15 5 4 4"/><path d="m14 8 3 3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
};

function icon(name, className = "icon") {
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.file}</svg>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function applySnapshot(payload = {}) {
  state.users = Array.isArray(payload.users) ? payload.users : [];
  state.tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
  state.settings = payload.settings || state.settings;
  state.currentUser = payload.currentUser || null;
  state.token = payload.token || state.token || "";
  state.loading = false;
  state.apiError = "";
  if (state.editingTaskId && !state.tasks.some((task) => String(task.id) === String(state.editingTaskId))) {
    state.editingTaskId = null;
  }

  if (state.currentUser && state.token) sessionStorage.setItem(sessionKey, state.token);
  else sessionStorage.removeItem(sessionKey);
}

async function apiFetch(path, options = {}) {
  const headers = {
    ...(options.headers || {}),
  };

  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(path, {
    method: options.method || "GET",
    headers,
    body:
      options.body && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body,
  });

  const type = response.headers.get("content-type") || "";
  const payload = type.includes("application/json") ? await response.json() : {};

  if (!response.ok) {
    throw new Error(payload.error || "Server bilan aloqa bo'lmadi");
  }

  return payload;
}

async function loadState() {
  state.loading = true;
  try {
    const payload = await apiFetch("/api/bootstrap");
    applySnapshot(payload);
  } catch (error) {
    state.loading = false;
    state.apiError = error.message || "Server bilan aloqa bo'lmadi";
  }
}

function saveState() {
  return undefined;
}

function currentUser() {
  return state.currentUser;
}

function datetimeLocalValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 16);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function setCurrentUser(user, token = "") {
  state.currentUser = user || null;
  state.token = token || "";
  if (user && token) sessionStorage.setItem(sessionKey, token);
  else sessionStorage.removeItem(sessionKey);
}

function normalizeStatusClass(value) {
  return String(value).replaceAll("_", "-");
}

function statusBadge(value) {
  return `<span class="badge ${normalizeStatusClass(value)}">${escapeHtml(labels[value] || value)}</span>`;
}

function formatCountdown(deadline) {
  const diff = new Date(deadline).getTime() - Date.now();
  if (Number.isNaN(diff)) return { text: "Muddat kiritilmagan", state: "urgent" };
  if (diff <= 0) return { text: "Muddat tugagan", state: "overdue" };
  const totalMinutes = Math.floor(diff / 1000 / 60);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const stateName = diff < 1000 * 60 * 60 * 24 ? "urgent" : "ok";
  if (days > 0) return { text: `${days} kun ${hours} soat`, state: stateName };
  return { text: `${hours} soat ${minutes} daqiqa`, state: stateName };
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatFileSize(bytes) {
  if (!bytes) return "0 KB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function getStats(baseTasks) {
  return {
    total: baseTasks.length,
    done: baseTasks.filter((task) => task.taskStatus === "done").length,
    notDone: baseTasks.filter((task) => task.taskStatus === "not_done").length,
    sent: baseTasks.filter((task) => task.sentStatus === "sent").length,
    won: baseTasks.filter((task) => task.resultStatus === "won").length,
    lost: baseTasks.filter((task) => task.resultStatus === "lost").length,
    cancelled: baseTasks.filter((task) => task.resultStatus === "cancelled").length,
    files: baseTasks.reduce((acc, task) => acc + task.uploadedFiles.length, 0),
  };
}

function visibleTasks() {
  const user = currentUser();
  if (!user) return [];
  const search = state.filters.search.trim().toLowerCase();
  const manager = canManageTasks(user);
  let list = manager
    ? [...state.tasks]
    : state.tasks.filter((task) => task.employee === user.displayName && task.taskStatus === "in_progress");

  list = list.filter((task) => {
    const employeeMatch =
      !manager ||
      state.filters.employee === "Barchasi" ||
      task.employee === state.filters.employee;
    const regionMatch =
      !manager ||
      state.filters.region === "Barchasi" ||
      task.lotInfo?.region === state.filters.region;
    const groupMatch = !manager || taskMatchesGroup(task, state.filters.group);
    const statusMatch =
      state.filters.status === "Barchasi" ||
      task.taskStatus === state.filters.status ||
      task.sentStatus === state.filters.status ||
      task.resultStatus === state.filters.status ||
      task.paymentStatus === state.filters.status ||
      task.deliveryStatus === state.filters.status ||
      (state.filters.status === "contract_signed" && task.contractSigned) ||
      (state.filters.status === "contract_not_signed" && !task.contractSigned);
    const textMatch = [
      task.lot,
      task.title,
      task.employee,
      task.organization,
      task.notes,
      task.lotInfo?.category,
      task.lotInfo?.customer,
      task.lotInfo?.region,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search);
    return employeeMatch && regionMatch && groupMatch && statusMatch && textMatch;
  });

  return list.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
}

function employeeNames() {
  return state.users.filter((user) => user.role === "employee").map((user) => user.displayName);
}

function employeeByName(name) {
  return state.users.find((user) => user.displayName === name) || null;
}

function employeePosition(name) {
  return employeeByName(name)?.position || "";
}

function canManageTasks(user = currentUser()) {
  return Boolean(user && (user.role === "admin" || user.position === "Direktor"));
}

function regionNames() {
  const regions = state.tasks.map((task) => task.lotInfo?.region).filter(Boolean);
  return ["Barchasi", ...Array.from(new Set(regions)).sort((a, b) => a.localeCompare(b))];
}

function taskGroupKey(task) {
  if (task.resultStatus === "won") return "won";
  if (task.resultStatus === "lost" || task.resultStatus === "cancelled") return "closed";
  if (task.taskStatus === "submitted" || task.sentStatus === "review") return "review";
  if (task.taskStatus === "done") return "completed";
  if (task.taskStatus === "in_progress") return "new";
  return "all";
}

function taskMatchesGroup(task, group) {
  if (!group || group === "all") return true;
  return taskGroupKey(task) === group;
}

function employeeStatusTasks(user = currentUser()) {
  if (!user) return [];
  return state.tasks
    .filter((task) => task.employee === user.displayName && task.taskStatus !== "in_progress")
    .sort((a, b) => new Date(b.submittedAt || b.createdAt || b.deadline).getTime() - new Date(a.submittedAt || a.createdAt || a.deadline).getTime());
}

function showToast(message, type = "success") {
  window.clearTimeout(toastTimer);
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  toastTimer = window.setTimeout(() => toast.remove(), 3200);
}

async function fileToPayload(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }

  return {
    name: file.name,
    size: file.size,
    type: file.type,
    data: btoa(binary),
  };
}

function statCard(title, value, iconName, hint) {
  return `
    <div class="stat-card">
      <div class="stat-head">
        <span>${escapeHtml(title)}</span>
        <span class="stat-icon">${icon(iconName)}</span>
      </div>
      <div class="stat-value">${escapeHtml(value)}</div>
      <div class="stat-hint">${escapeHtml(hint)}</div>
    </div>
  `;
}

function renderLogin() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <main class="login-shell">
      <section class="login-brief">
        <div class="login-brief-header">
          <div class="brand-line">
            <span class="brand-mark">${icon("dashboard")}</span>
            <div>
              <p class="brand-title">Tender Nazorat</p>
              <p class="brand-subtitle">Ichki topshiriq va lotlar boshqaruvi</p>
            </div>
          </div>
          <h1>Lotlar, xodimlar va natijalar bir joyda.</h1>
          <p class="panel-note">
            Admin barcha jarayonni ko'radi, xodim esa faqat o'ziga biriktirilgan lotlar bilan ishlaydi.
            Fayl yuklash, status belgilash va yakuniy natijalar serverda saqlanadi.
          </p>

          <div class="brief-grid">
            <div class="brief-metric"><strong>4</strong><span>Demo lotlar bilan tayyor ishchi holat</span></div>
            <div class="brief-metric"><strong>3</strong><span>Xodim rollari va alohida ko'rinish</span></div>
            <div class="brief-metric"><strong>1</strong><span>Admin panel va umumiy statistika</span></div>
          </div>
        </div>

        <div class="process-strip" aria-label="Jarayon">
          <div class="process-step"><b>Lot</b>Vazifa biriktiriladi</div>
          <div class="process-step"><b>Fayl</b>Xodim hujjat yuklaydi</div>
          <div class="process-step"><b>Tekshiruv</b>Admin ko'rib chiqadi</div>
          <div class="process-step"><b>Natija</b>Yutildi yoki yopildi</div>
        </div>
      </section>

      <section class="login-panel">
        <div class="brand-line">
          <span class="brand-mark">${icon("login")}</span>
          <div>
            <h2 class="panel-title">Tizimga kirish</h2>
            <p class="panel-note">Login va parol orqali rolingizga mos panel ochiladi.</p>
          </div>
        </div>

        ${state.apiError ? `<div class="error-box" style="margin-top:18px">${escapeHtml(state.apiError)}</div>` : ""}

        <form class="form-stack" id="login-form">
          <div class="field">
            <label for="login-username">Login</label>
            <input id="login-username" class="input" name="username" autocomplete="username" placeholder="admin yoki azizbek" value="${escapeAttr(state.login.username)}" />
          </div>
          <div class="field">
            <label for="login-password">Parol</label>
            <input id="login-password" class="input" name="password" type="password" autocomplete="current-password" placeholder="Parolni kiriting" value="${escapeAttr(state.login.password)}" />
          </div>
          ${state.login.error ? `<div class="error-box">${escapeHtml(state.login.error)}</div>` : ""}
          <button class="btn btn-primary btn-full" type="submit">${icon("login")} Kirish</button>
        </form>

        <div class="demo-box">
          <b>Demo loginlar</b>
          <div class="demo-line"><span>Admin</span><b>admin / admin123</b></div>
          <div class="demo-line"><span>Xodim</span><b>azizbek / 12345</b></div>
          <div class="demo-line"><span>Xodim</span><b>shahzod / 12345</b></div>
          <div class="demo-line"><span>Xodim</span><b>madina / 12345</b></div>
        </div>
      </section>
    </main>
  `;
}

function renderSidebar(user, stats) {
  const manager = canManageTasks(user);
  return `
    <aside class="sidebar">
      <div class="brand-line">
        <span class="brand-mark">${icon("dashboard")}</span>
        <div>
          <p class="brand-title">Tender Nazorat</p>
          <p class="brand-subtitle">Online ish paneli</p>
        </div>
      </div>

      <div class="user-panel">
        <div class="avatar-row">
          <span class="avatar">${escapeHtml(user.displayName.slice(0, 1).toUpperCase())}</span>
          <div>
            <p class="user-name">${escapeHtml(user.displayName)}</p>
            <p class="user-meta">${escapeHtml(user.username)} · ${user.role === "admin" ? "Admin" : "Xodim"} · ${escapeHtml(user.position || "Ijrochi")}</p>
          </div>
        </div>
        <button class="btn btn-soft btn-full action-logout" type="button" style="margin-top:12px">${icon("logout")} Chiqish</button>
      </div>

      <nav class="side-nav" aria-label="Panel">
        <span class="side-nav-item active">${icon("dashboard")} Boshqaruv paneli</span>
        <span class="side-nav-item">${icon("file")} Lotlar</span>
        <span class="side-nav-item">${manager ? icon("users") + " Guruhlar" : icon("user") + " Mening vazifalarim"}</span>
        <span class="side-nav-item">${icon("shield")} Nazorat</span>
      </nav>

      <div class="sidebar-kpi">
        <div class="mini-kpi"><span>Jami lot</span><b>${stats.total}</b></div>
        <div class="mini-kpi"><span>Yuborilgan</span><b>${stats.sent}</b></div>
        <div class="mini-kpi"><span>Yutgan</span><b>${stats.won}</b></div>
        <div class="mini-kpi"><span>Fayllar</span><b>${stats.files}</b></div>
      </div>
    </aside>
  `;
}

function renderFilters(user) {
  const employees = ["Barchasi", ...employeeNames()];
  const regions = regionNames();
  const manager = canManageTasks(user);
  const groups = [
    ["all", "Barcha lotlar"],
    ["new", "Yangi vazifalar"],
    ["review", "Tekshiruvga kelgan"],
    ["completed", "Bajarilgan ishlar"],
    ["won", "Yutilgan lotlar"],
    ["closed", "Yopilgan lotlar"],
  ];
  const statuses = [
    "Barchasi",
    "in_progress",
    "submitted",
    "done",
    "not_done",
    "review",
    "accepted",
    "sent",
    "won",
    "lost",
    "cancelled",
    "contract_signed",
    "contract_not_signed",
    "pending",
    "partial",
    "paid",
    "in_delivery",
    "delivered",
  ];
  const statusLabel = (status) => {
    if (status === "contract_signed") return "Shartnoma qilingan";
    if (status === "contract_not_signed") return "Shartnoma yo'q";
    return labels[status] || status;
  };

  return `
    ${
      manager
        ? `<div class="group-tabs">
            ${groups
              .map(
                ([value, label]) =>
                  `<button class="group-tab js-group-filter ${state.filters.group === value ? "active" : ""}" data-group="${escapeAttr(value)}" type="button">${escapeHtml(label)}</button>`,
              )
              .join("")}
          </div>`
        : ""
    }
    <div class="filters">
      <div class="search-field">
        ${icon("search")}
        <input
          class="input js-filter"
          data-filter="search"
          placeholder="Lot, tashkilot, kategoriya yoki izoh bo'yicha qidirish"
          value="${escapeAttr(state.filters.search)}"
        />
      </div>
      ${
        manager
          ? `<select class="select js-filter" data-filter="employee" aria-label="Xodim filtri">
              ${employees
                .map(
                  (employee) =>
                    `<option value="${escapeAttr(employee)}" ${employee === state.filters.employee ? "selected" : ""}>${escapeHtml(employee)}</option>`,
                )
                .join("")}
            </select>`
          : `<select class="select" disabled><option>${escapeHtml(user.displayName)}</option></select>`
      }
      ${
        manager
          ? `<select class="select js-filter" data-filter="region" aria-label="Viloyat filtri">
              ${regions
                .map(
                  (region) =>
                    `<option value="${escapeAttr(region)}" ${region === state.filters.region ? "selected" : ""}>${escapeHtml(region)}</option>`,
                )
                .join("")}
            </select>`
          : ""
      }
      <select class="select js-filter" data-filter="status" aria-label="Status filtri">
        ${statuses
          .map(
            (status) =>
              `<option value="${escapeAttr(status)}" ${status === state.filters.status ? "selected" : ""}>${escapeHtml(statusLabel(status))}</option>`,
          )
          .join("")}
      </select>
    </div>
  `;
}

function renderTaskCard(task, user) {
  const countdown = formatCountdown(task.deadline);
  const manager = canManageTasks(user);
  const isEmployee = !manager;
  const files = Array.isArray(task.uploadedFiles) ? task.uploadedFiles : [];
  const position = employeePosition(task.employee);
  const expanded = String(state.expandedTaskId) === String(task.id);
  const inReview = task.taskStatus === "submitted" || task.sentStatus === "review";
  const accepted = task.taskStatus === "done";
  const won = task.resultStatus === "won";
  const employeeCanWork = isEmployee && task.taskStatus === "in_progress";
  const editButtons = `
    <button class="btn btn-soft action-edit-task" data-task-id="${escapeAttr(task.id)}" type="button" title="Lot ma'lumotlarini tahrirlash">${icon("file")} Tahrirlash</button>
    <button class="btn btn-rose action-delete-task" data-task-id="${escapeAttr(task.id)}" type="button" title="Lotni o'chirish">${icon("trash")} O'chirish</button>
  `;
  const managerActions = !manager
    ? ""
    : inReview
      ? `<button class="btn btn-blue action-admin" data-task-id="${escapeAttr(task.id)}" data-action="accept" type="button" title="Ishni qabul qilish">${icon("check")} Qabul qilish</button>${editButtons}`
      : won
        ? `
          <button class="btn btn-soft action-admin" data-task-id="${escapeAttr(task.id)}" data-action="contract" type="button" title="Shartnoma holatini almashtirish">${icon("file")} Shartnoma</button>
          <button class="btn btn-cyan action-admin" data-task-id="${escapeAttr(task.id)}" data-action="payment" type="button" title="To'lov holatini almashtirish">${icon("wallet")} To'lov</button>
          <button class="btn btn-green action-admin" data-task-id="${escapeAttr(task.id)}" data-action="delivery" type="button" title="Mahsulot holatini almashtirish">${icon("truck")} Mahsulot</button>
          <button class="btn btn-rose action-admin" data-task-id="${escapeAttr(task.id)}" data-action="lost" type="button" title="Lot yutqizilganini belgilash">${icon("alert")} Yutqizildi</button>
          <button class="btn btn-orange action-admin" data-task-id="${escapeAttr(task.id)}" data-action="cancelled" type="button" title="Lot bekor qilinganini belgilash">${icon("ban")} Bekor</button>
          ${editButtons}
        `
        : accepted
          ? `
            <button class="btn btn-violet action-admin" data-task-id="${escapeAttr(task.id)}" data-action="sent" type="button" title="Lot yuborilganini belgilash">${icon("send")} Yuborildi</button>
            <button class="btn btn-green action-admin" data-task-id="${escapeAttr(task.id)}" data-action="won" type="button" title="Lot yutilganini belgilash">${icon("trophy")} Yutildi</button>
            <button class="btn btn-rose action-admin" data-task-id="${escapeAttr(task.id)}" data-action="lost" type="button" title="Lot yutqizilganini belgilash">${icon("alert")} Yutqizildi</button>
            <button class="btn btn-orange action-admin" data-task-id="${escapeAttr(task.id)}" data-action="cancelled" type="button" title="Lot bekor qilinganini belgilash">${icon("ban")} Bekor</button>
            ${editButtons}
          `
          : editButtons;

  return `
    <article class="task-card" data-task-card data-task-id="${escapeAttr(task.id)}">
      <div class="task-top">
        <div>
          <div class="task-id-row">
            <span class="lot-pill">${icon("file")} ${escapeHtml(task.lot)}</span>
            ${statusBadge(task.taskStatus)}
            ${statusBadge(task.sentStatus)}
            ${statusBadge(task.resultStatus)}
          </div>
          <h3 class="task-title">${escapeHtml(task.title)}</h3>
          <div class="task-meta">
            <span><b>Xodim:</b> ${escapeHtml(task.employee)}</span>
            ${position ? `<span><b>Lavozim:</b> ${escapeHtml(position)}</span>` : ""}
            <span><b>Tashkilot:</b> ${escapeHtml(task.organization)}</span>
            <span><b>Deadline:</b> ${escapeHtml(formatDateTime(task.deadline))}</span>
            ${task.submittedAt ? `<span><b>Yuborilgan:</b> ${escapeHtml(formatDateTime(task.submittedAt))}</span>` : ""}
            ${task.acceptedBy ? `<span><b>Qabul qildi:</b> ${escapeHtml(task.acceptedBy)}</span>` : ""}
            <span><b>Signal:</b> ${escapeHtml(task.reminders)}</span>
          </div>
        </div>
        <div>
          <span class="countdown ${countdown.state}">${icon("clock")} ${escapeHtml(countdown.text)}</span>
        </div>
      </div>

      <div class="task-body">
        <div class="detail-grid">
          <div class="detail"><span>Byudjet</span><b>${escapeHtml(task.lotInfo?.budget || "-")}</b></div>
          <div class="detail"><span>Kategoriya</span><b>${escapeHtml(task.lotInfo?.category || "-")}</b></div>
          <div class="detail"><span>Hudud</span><b>${escapeHtml(task.lotInfo?.region || "-")}</b></div>
          <div class="detail"><span>Buyurtmachi</span><b>${escapeHtml(task.lotInfo?.customer || task.organization || "-")}</b></div>
        </div>

        <div class="requirement">
          <b>Talab:</b> ${escapeHtml(task.lotInfo?.requirement || "-")}
          ${task.notes ? `<br /><b>Izoh:</b> ${escapeHtml(task.notes)}` : ""}
        </div>

        <div class="status-strip">
          <span class="status-chip">${icon("trophy")} Shartnoma: ${task.contractSigned ? "qilingan" : "yo'q"}</span>
          <span class="status-chip">${icon("wallet")} To'lov: ${escapeHtml(labels[task.paymentStatus] || task.paymentStatus)}</span>
          <span class="status-chip">${icon("truck")} Mahsulot: ${escapeHtml(labels[task.deliveryStatus] || task.deliveryStatus)}</span>
          <a class="status-chip" href="${escapeAttr(task.lotLink || "#")}" target="_blank" rel="noreferrer">${icon("link")} Lot silkasini ochish</a>
        </div>

        ${
          expanded
            ? `<div class="task-detail-panel">
                <div class="detail"><span>Joriy holat</span><b>${escapeHtml(labels[task.taskStatus] || task.taskStatus)} / ${escapeHtml(labels[task.sentStatus] || task.sentStatus)} / ${escapeHtml(labels[task.resultStatus] || task.resultStatus)}</b></div>
                <div class="detail"><span>Kim bajaryapti</span><b>${escapeHtml(task.employee)}${position ? ` (${escapeHtml(position)})` : ""}</b></div>
                <div class="detail"><span>Yubordi</span><b>${escapeHtml(task.submittedBy || "-")} ${task.submittedAt ? `· ${escapeHtml(formatDateTime(task.submittedAt))}` : ""}</b></div>
                <div class="detail"><span>Qabul qildi</span><b>${escapeHtml(task.acceptedBy || "-")} ${task.acceptedAt ? `· ${escapeHtml(formatDateTime(task.acceptedAt))}` : ""}</b></div>
              </div>`
            : ""
        }

        ${task.reason ? `<div class="reason"><b>Sabab:</b> ${escapeHtml(task.reason)}</div>` : ""}

        <div class="file-zone">
          <div class="file-zone-head">
            <div class="file-zone-title">${icon("file")} Bajarilgan fayllar</div>
            ${
              employeeCanWork
                ? `<label class="btn btn-dark" title="Word, Excel, PDF yoki boshqa fayl yuklash">
                    ${icon("upload")} Fayl yuklash
                    <input class="hidden file-input" data-task-id="${escapeAttr(task.id)}" type="file" multiple />
                  </label>`
                : ""
            }
          </div>
          ${
            files.length
              ? `<div class="file-list">
                  ${files
                    .map(
                      (file) => `
                        <div class="file-row">
                          <div>
                            <div class="file-name">${icon("file")} <span>${escapeHtml(file.name)}</span></div>
                            <div class="file-meta">${escapeHtml(formatFileSize(file.size))} · ${escapeHtml(file.uploadedAt)} · ${escapeHtml(file.uploadedBy || "Xodim")}</div>
                          </div>
                          <button class="btn btn-soft action-download" data-file-id="${escapeAttr(file.id)}" type="button" title="Faylni yuklab olish">${icon("download")} Yuklab olish</button>
                        </div>
                      `,
                    )
                    .join("")}
                </div>`
              : `<div class="empty-state">${icon("file")} Hali fayl yuklanmagan</div>`
          }
        </div>
      </div>

      <div class="task-actions ${isEmployee ? "employee-actions" : ""}">
        ${
          employeeCanWork
            ? `
              <button class="btn btn-green action-employee" data-task-id="${escapeAttr(task.id)}" data-action="done" type="button" title="Vazifani bajarilgan deb belgilash">${icon("check")} Bajaridim</button>
              <button class="btn btn-rose action-employee" data-task-id="${escapeAttr(task.id)}" data-action="not_done" type="button" title="Vazifani bajarilmagan deb belgilash">${icon("x")} Bajarmadim</button>
              <button class="btn btn-dark action-employee" data-task-id="${escapeAttr(task.id)}" data-action="remind" type="button" title="Adminga signal yuborish">${icon("bell")} Signal</button>
            `
            : managerActions || `<span class="status-chip">${icon("eye")} Holat ko'rinmoqda</span>`
        }
      </div>
    </article>
  `;
}

function renderEmployeeManager() {
  const employees = state.users.filter((user) => user.role === "employee");
  return `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="section-title">${icon("users")} Xodimlarni boshqarish</h2>
          <p class="section-note">Yangi xodim login-parol bilan qo'shiladi.</p>
        </div>
      </div>

      <form class="form-grid" id="employee-form">
        <div class="field">
          <label for="emp-name">Ism</label>
          <input id="emp-name" class="input" name="displayName" placeholder="Masalan: Dilshod" />
        </div>
        <div class="field">
          <label for="emp-position">Lavozim</label>
          <select id="emp-position" class="select" name="position">
            <option value="Ijrochi">Ijrochi</option>
            <option value="Direktor">Direktor</option>
          </select>
        </div>
        <div class="field">
          <label for="emp-username">Login</label>
          <input id="emp-username" class="input" name="username" placeholder="dilshod" />
        </div>
        <div class="field">
          <label for="emp-password">Parol</label>
          <input id="emp-password" class="input" name="password" placeholder="Kamida 4 belgi" />
        </div>
        <div class="field span-2">
          <label for="emp-telegram">Telegram Chat ID</label>
          <input id="emp-telegram" class="input" name="telegramChatId" placeholder="Xodim chat ID si (ixtiyoriy)" />
        </div>
        <button class="btn btn-primary span-2" type="submit">${icon("plus")} Xodim qo'shish</button>
      </form>

      <div class="employee-list">
        ${employees
          .map(
            (employee) => `
              <div class="employee-item">
                <div>
                  <p><b>${escapeHtml(employee.displayName)}</b></p>
                  <p class="muted small">Login: ${escapeHtml(employee.username)} · Lavozim: ${escapeHtml(employee.position || "Ijrochi")} · Telegram: ${employee.telegramChatId ? "bor" : "yo'q"} · Parol serverda himoyalangan</p>
                </div>
                <div class="employee-tools">
                  <select class="select employee-position" data-user-id="${escapeAttr(employee.id)}">
                    <option value="Ijrochi" ${(employee.position || "Ijrochi") === "Ijrochi" ? "selected" : ""}>Ijrochi</option>
                    <option value="Direktor" ${employee.position === "Direktor" ? "selected" : ""}>Direktor</option>
                  </select>
                  <input class="input employee-telegram" data-user-id="${escapeAttr(employee.id)}" value="${escapeAttr(employee.telegramChatId || "")}" placeholder="Telegram Chat ID" />
                  <button class="btn btn-soft action-save-employee" data-user-id="${escapeAttr(employee.id)}" type="button" title="Lavozim va Telegramni saqlash">${icon("check")} Saqlash</button>
                  <button class="btn btn-rose action-delete-employee" data-user-id="${escapeAttr(employee.id)}" type="button" title="Xodimni o'chirish">${icon("trash")} O'chirish</button>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderTaskCreator() {
  const employees = employeeNames();
  const editingTask = state.tasks.find((task) => String(task.id) === String(state.editingTaskId));
  const isEditing = Boolean(editingTask);
  const defaultDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
  const formTask = editingTask || {
    lot: "",
    lotLink: "",
    title: "",
    employee: employees[0] || "",
    organization: "",
    deadline: defaultDeadline,
    notes: "",
    lotInfo: {
      budget: "",
      category: "",
      region: "",
      requirement: "",
    },
  };

  return `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="section-title">${icon(isEditing ? "file" : "plus")} ${isEditing ? "Lotni tahrirlash" : "Yangi lot qo'shish"}</h2>
          <p class="section-note">${isEditing ? "Tanlangan lot ma'lumotlarini yangilang." : "Admin lotni xodimga biriktiradi, deadline va talablarni kiritadi."}</p>
        </div>
      </div>

      <form class="form-grid" id="task-form">
        <input type="hidden" name="taskId" value="${escapeAttr(formTask.id || "")}" />
        <div class="field">
          <label for="task-lot">Lot raqami</label>
          <input id="task-lot" class="input" name="lot" placeholder="LOT-..." value="${escapeAttr(formTask.lot)}" required />
        </div>
        <div class="field">
          <label for="task-employee">Xodim</label>
          <select id="task-employee" class="select" name="employee" required>
            ${employees.map((employee) => `<option value="${escapeAttr(employee)}" ${employee === formTask.employee ? "selected" : ""}>${escapeHtml(employee)}</option>`).join("")}
          </select>
        </div>
        <div class="field span-2">
          <label for="task-title">Vazifa nomi</label>
          <input id="task-title" class="input" name="title" placeholder="Masalan: Noutbuklar bo'yicha tijorat taklifi" value="${escapeAttr(formTask.title)}" required />
        </div>
        <div class="field span-2">
          <label for="task-link">Lot silkasi</label>
          <input id="task-link" class="input" name="lotLink" placeholder="https://etender.uzex.uz/lot/..." value="${escapeAttr(formTask.lotLink)}" />
        </div>
        <div class="field">
          <label for="task-organization">Tashkilot</label>
          <input id="task-organization" class="input" name="organization" placeholder="Buyurtmachi nomi" value="${escapeAttr(formTask.organization)}" required />
        </div>
        <div class="field">
          <label for="task-deadline">Deadline</label>
          <input id="task-deadline" class="input" name="deadline" type="datetime-local" value="${escapeAttr(datetimeLocalValue(formTask.deadline))}" required />
        </div>
        <div class="field">
          <label for="task-budget">Byudjet</label>
          <input id="task-budget" class="input" name="budget" placeholder="0 so'm" value="${escapeAttr(formTask.lotInfo?.budget || "")}" />
        </div>
        <div class="field">
          <label for="task-category">Kategoriya</label>
          <input id="task-category" class="input" name="category" placeholder="Kompyuter texnikasi" value="${escapeAttr(formTask.lotInfo?.category || "")}" />
        </div>
        <div class="field">
          <label for="task-region">Hudud</label>
          <input id="task-region" class="input" name="region" placeholder="Toshkent shahri" value="${escapeAttr(formTask.lotInfo?.region || "")}" />
        </div>
        <div class="field">
          <label for="task-notes">Izoh</label>
          <input id="task-notes" class="input" name="notes" placeholder="Qo'shimcha ko'rsatma" value="${escapeAttr(formTask.notes || "")}" />
        </div>
        <div class="field span-2">
          <label for="task-requirement">Talab</label>
          <textarea id="task-requirement" class="textarea" name="requirement" placeholder="Texnik talab, yetkazish, kafolat va boshqa shartlar">${escapeHtml(formTask.lotInfo?.requirement || "")}</textarea>
        </div>
        <button class="btn btn-primary ${isEditing ? "" : "span-2"}" type="submit">${icon(isEditing ? "check" : "plus")} ${isEditing ? "Saqlash" : "Lot qo'shish"}</button>
        ${isEditing ? `<button class="btn btn-soft action-cancel-edit" type="button">${icon("x")} Bekor qilish</button>` : ""}
      </form>
    </section>
  `;
}

function renderPerformance() {
  const rows = state.users
    .filter((user) => user.role === "employee")
    .map((user) => {
      const own = state.tasks.filter((task) => task.employee === user.displayName);
      return {
        name: user.displayName,
        username: user.username,
        position: user.position || "Ijrochi",
        total: own.length,
        done: own.filter((task) => task.taskStatus === "done").length,
        notDone: own.filter((task) => task.taskStatus === "not_done").length,
        sent: own.filter((task) => task.sentStatus === "sent").length,
        files: own.reduce((acc, task) => acc + task.uploadedFiles.length, 0),
      };
    });

  return `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="section-title">${icon("file")} Xodimlar statistikasi</h2>
          <p class="section-note">Har bir xodimning bajarish, yuborish va fayl holati.</p>
        </div>
      </div>

      <div class="performance-list">
        ${rows
          .map(
            (row) => `
              <div class="performance-row">
                <div class="performance-top">
                  <div>
                    <p><b>${escapeHtml(row.name)}</b></p>
                    <p class="muted small">Login: ${escapeHtml(row.username)} · ${escapeHtml(row.position)}</p>
                  </div>
                  <span class="badge pending">Jami: ${row.total}</span>
                </div>
                <div class="performance-mini-grid">
                  <div class="performance-mini"><b>${row.done}</b>Bajardi</div>
                  <div class="performance-mini"><b>${row.notDone}</b>Bajarmadi</div>
                  <div class="performance-mini"><b>${row.sent}</b>Yuborildi</div>
                  <div class="performance-mini"><b>${row.files}</b>Fayl</div>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderHelpPanel(user) {
  const admin = canManageTasks(user);
  return `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="section-title">${admin ? icon("shield") : icon("key")} ${admin ? "Admin tartibi" : "Sizning akkauntingiz"}</h2>
          <p class="section-note">
            ${
              admin
                ? "Admin xodim, lot, yuborish va yakuniy natija ustidan nazorat qiladi."
                : "Xodim faqat o'ziga biriktirilgan vazifalarni ko'radi va bajarilgan faylni yuklaydi."
            }
          </p>
        </div>
      </div>
      <div class="requirement">
        ${
          admin
            ? "<b>Ish jarayoni:</b> lot qo'shing, xodimga biriktiring, xodim yuklagan faylni tekshiring, keyin yuborildi va natija statusini belgilang."
            : `<b>Akkaunt:</b> ${escapeHtml(user.displayName)} · login: ${escapeHtml(user.username)} · lavozim: ${escapeHtml(user.position || "Ijrochi")}. Fayl yuklang, keyin Bajaridim bosing; vazifa tekshiruvga o'tadi va sizda faqat holati ko'rinadi.`
        }
      </div>
    </section>
  `;
}

function renderTelegramSettings() {
  const telegram = state.settings?.telegram || {};
  return `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="section-title">${icon("bell")} Telegram signal</h2>
          <p class="section-note">Xodim signal bosganda va deadline yaqinlashganda adminga xabar yuboriladi.</p>
        </div>
      </div>

      <form class="form-grid" id="telegram-form">
        <div class="field span-2">
          <label for="telegram-token">Bot token</label>
          <input id="telegram-token" class="input" name="botToken" type="password" placeholder="${telegram.botTokenSet ? "Token saqlangan, yangilash uchun kiriting" : "123456:ABC..."}" />
        </div>
        <div class="field">
          <label for="telegram-chat">Chat ID</label>
          <input id="telegram-chat" class="input" name="chatId" placeholder="-100..." value="${escapeAttr(telegram.chatId || "")}" />
        </div>
        <div class="field">
          <label for="telegram-hours">Deadline soati</label>
          <input id="telegram-hours" class="input" name="deadlineHours" type="number" min="1" max="168" value="${escapeAttr(telegram.deadlineHours || 24)}" />
        </div>
        <button class="btn btn-primary" type="submit">${icon("check")} Saqlash</button>
        <button class="btn btn-soft action-test-telegram" type="button">${icon("send")} Test</button>
      </form>
      <p class="section-note" style="margin-top:12px">
        Holat: ${telegram.botTokenSet && telegram.chatId ? "sozlangan" : "token va chat ID kiritilmagan"}.
      </p>
    </section>
  `;
}

function renderEmployeeStatusPanel(user) {
  const tasks = employeeStatusTasks(user);
  return `
    <section class="panel">
      <div class="panel-header">
        <div>
          <h2 class="section-title">${icon("eye")} Ishlarim holati</h2>
          <p class="section-note">Bajaridim bosilgandan keyin vazifa bu yerda faqat o'qish uchun ko'rinadi.</p>
        </div>
      </div>
      <div class="employee-list">
        ${
          tasks.length
            ? tasks
                .map(
                  (task) => `
                    <div class="performance-row action-open-task" data-task-id="${escapeAttr(task.id)}">
                      <div class="performance-top">
                        <div>
                          <p><b>${escapeHtml(task.lot)}</b></p>
                          <p class="muted small">${escapeHtml(task.title)}</p>
                        </div>
                        ${statusBadge(task.taskStatus)}
                      </div>
                      <div class="status-strip">
                        ${statusBadge(task.sentStatus)}
                        ${statusBadge(task.resultStatus)}
                        <span class="status-chip">${icon("wallet")} ${escapeHtml(labels[task.paymentStatus] || task.paymentStatus)}</span>
                        <span class="status-chip">${icon("truck")} ${escapeHtml(labels[task.deliveryStatus] || task.deliveryStatus)}</span>
                      </div>
                    </div>
                  `,
                )
                .join("")
            : `<div class="empty-state">${icon("file")} Hali yuborilgan ishlar yo'q</div>`
        }
      </div>
    </section>
  `;
}

function renderApp() {
  const user = currentUser();
  if (state.loading) {
    document.getElementById("app").innerHTML = `
      <main class="login-shell">
        <section class="login-brief">
          <div class="brand-line">
            <span class="brand-mark">${icon("dashboard")}</span>
            <div>
              <p class="brand-title">Tender Nazorat</p>
              <p class="brand-subtitle">Server bilan ulanmoqda</p>
            </div>
          </div>
          <h1>Ma'lumotlar yuklanmoqda.</h1>
          <p class="panel-note">Login, lotlar va fayllar serverdan olinadi.</p>
        </section>
      </main>
    `;
    return;
  }

  if (!user) {
    renderLogin();
    return;
  }

  const manager = canManageTasks(user);
  const scopedTasks = !manager
    ? state.tasks.filter((task) => task.employee === user.displayName)
    : state.tasks;
  const stats = getStats(scopedTasks);
  const tasks = visibleTasks();
  const app = document.getElementById("app");

  app.innerHTML = `
    <div class="app-shell">
      ${renderSidebar(user, stats)}
      <main class="main">
        <div class="topbar">
          <div>
            <span class="eyebrow">${icon(manager ? "shield" : "user")} ${manager ? "Admin/Direktor boshqaruvi" : "Xodim ish paneli"}</span>
            <h1 class="page-title">${manager ? "Tenderlar bo'yicha nazorat paneli" : "Mening faol vazifalarim"}</h1>
            <p class="page-subtitle">
              ${manager
                ? "Tekshiruvga kelgan ishlar, bajarilgan ishlar, yutilgan lotlar va yopilgan lotlar alohida guruhlarda."
                : "Sizga biriktirilgan faol lotlarni ko'ring, fayl yuklang va Bajaridim bosilgandan keyin holatini alohida kuzating."}
            </p>
          </div>
          <div class="top-actions">
            ${manager ? `<button class="btn btn-primary action-export-xlsx" type="button">${icon("download")} Excel</button>` : ""}
            ${manager ? `<button class="btn btn-soft action-export-csv" type="button">${icon("download")} CSV</button>` : ""}
            <button class="btn btn-soft action-reset-filters" type="button">${icon("filter")} Filtrlarni tozalash</button>
            <button class="btn btn-dark action-logout" type="button">${icon("logout")} Chiqish</button>
          </div>
        </div>

        <section class="stats-grid">
          ${statCard("Jami lot", stats.total, "dashboard", "Ko'rinadigan vazifalar")}
          ${statCard("Bajarildi", stats.done, "check", "Xodim yakunlagan")}
          ${statCard("Bajarilmadi", stats.notDone, "x", "Rad etilgan yoki bajarilmagan")}
          ${statCard("Yuborildi", stats.sent, "send", "Admin tasdiqlagan")}
          ${statCard("Yutildi", stats.won, "trophy", "Shartnomaga o'tgan")}
          ${statCard("Bekor", stats.cancelled, "ban", "Yopilgan lotlar")}
          ${statCard("Fayl", stats.files, "file", "Yuklangan hujjatlar")}
        </section>

        <div class="workspace-grid">
          <section>
            <div class="panel">
              <div class="panel-header">
                <div>
                  <h2 class="section-title">${icon("dashboard")} ${manager ? "Lotlar guruhlari" : "Faol vazifalar"}</h2>
                  <p class="section-note">${manager ? "Guruh, viloyat, holat va xodim bo'yicha filtrlash." : "Bajarilmagan faol vazifalar. Bajarilgan ishlar holati o'ng panelda."}</p>
                </div>
              </div>
              ${renderFilters(user)}
            </div>

            <div class="task-list">
              ${
                tasks.length
                  ? tasks.map((task) => renderTaskCard(task, user)).join("")
                  : `<div class="empty-state">${icon("search")} Hozircha mos lot topilmadi.</div>`
              }
            </div>
          </section>

          <aside class="side-stack">
            ${manager ? renderTaskCreator() : ""}
            ${user.role === "admin" ? renderEmployeeManager() : ""}
            ${user.role === "admin" ? renderTelegramSettings() : ""}
            ${renderHelpPanel(user)}
            ${manager ? renderPerformance() : renderEmployeeStatusPanel(user)}
          </aside>
        </div>
      </main>
    </div>
  `;
}

async function login(formData) {
  const username = String(formData.get("username") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "").trim();
  state.login.username = username;
  state.login.password = password;

  try {
    const payload = await apiFetch("/api/login", {
      method: "POST",
      body: { username, password },
    });

    state.login = { username: "", password: "", error: "" };
    state.filters = { group: "all", employee: "Barchasi", region: "Barchasi", status: "Barchasi", search: "" };
    applySnapshot(payload);
    renderApp();
    showToast(`${payload.currentUser.displayName} sifatida kirdingiz`);
  } catch (error) {
    state.login.error = error.message || "Login yoki parol noto'g'ri";
    renderApp();
  }
}

async function logout() {
  try {
    await apiFetch("/api/logout", { method: "POST", body: {} });
  } catch {
    // Local logout should still work if the session already expired.
  }
  setCurrentUser(null);
  state.users = [];
  state.tasks = [];
  state.filters = { group: "all", employee: "Barchasi", region: "Barchasi", status: "Barchasi", search: "" };
  renderApp();
}

async function employeeAction(taskId, action) {
  try {
    const payload = await apiFetch("/api/employee-action", {
      method: "POST",
      body: { taskId, action },
    });
    applySnapshot(payload);
    renderApp();
    showToast(action === "remind" ? "Adminga signal qo'shildi" : "Vazifa holati yangilandi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function adminAction(taskId, action) {
  try {
    const payload = await apiFetch("/api/admin-action", {
      method: "POST",
      body: { taskId, action },
    });
    applySnapshot(payload);
    renderApp();
    showToast("Admin holati yangilandi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function addEmployee(formData) {
  const displayName = String(formData.get("displayName") || "").trim();
  const username = String(formData.get("username") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "").trim();
  const position = String(formData.get("position") || "Ijrochi").trim();
  const telegramChatId = String(formData.get("telegramChatId") || "").trim();

  if (!displayName || !username || !password) {
    showToast("Xodim uchun barcha maydonlarni to'ldiring", "error");
    return;
  }

  if (password.length < 4) {
    showToast("Parol kamida 4 belgidan iborat bo'lsin", "error");
    return;
  }

  try {
    const payload = await apiFetch("/api/users", {
      method: "POST",
      body: { displayName, username, password, position, telegramChatId },
    });
    applySnapshot(payload);
    renderApp();
    showToast("Xodim qo'shildi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function deleteEmployee(userId) {
  try {
    const payload = await apiFetch(`/api/users/${encodeURIComponent(userId)}`, {
      method: "DELETE",
    });
    applySnapshot(payload);
    renderApp();
    showToast("Xodim o'chirildi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function saveEmployeeSettings(userId) {
  const position = document.querySelector(`.employee-position[data-user-id="${CSS.escape(String(userId))}"]`)?.value || "Ijrochi";
  const telegramChatId = document.querySelector(`.employee-telegram[data-user-id="${CSS.escape(String(userId))}"]`)?.value || "";

  try {
    const payload = await apiFetch(`/api/users/${encodeURIComponent(userId)}`, {
      method: "PUT",
      body: { position, telegramChatId },
    });
    applySnapshot(payload);
    renderApp();
    showToast("Xodim sozlamalari saqlandi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

function taskPayloadFromForm(formData) {
  return {
    employee: String(formData.get("employee") || "").trim(),
    lot: String(formData.get("lot") || "").trim(),
    title: String(formData.get("title") || "").trim(),
    organization: String(formData.get("organization") || "").trim(),
    deadline: String(formData.get("deadline") || "").trim(),
    lotLink: String(formData.get("lotLink") || "").trim(),
    notes: String(formData.get("notes") || "").trim(),
    budget: String(formData.get("budget") || "").trim(),
    category: String(formData.get("category") || "").trim(),
    region: String(formData.get("region") || "").trim(),
    requirement: String(formData.get("requirement") || "").trim(),
  };
}

async function saveTask(formData) {
  const employee = String(formData.get("employee") || "").trim();
  const lot = String(formData.get("lot") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const organization = String(formData.get("organization") || "").trim();
  const deadline = String(formData.get("deadline") || "").trim();
  const taskId = String(formData.get("taskId") || state.editingTaskId || "").trim();
  const isEditing = Boolean(taskId);

  if (!employee || !lot || !title || !organization || !deadline) {
    showToast("Lot uchun majburiy maydonlarni to'ldiring", "error");
    return;
  }

  try {
    const payload = await apiFetch(isEditing ? `/api/tasks/${encodeURIComponent(taskId)}` : "/api/tasks", {
      method: isEditing ? "PUT" : "POST",
      body: taskPayloadFromForm(formData),
    });
    applySnapshot(payload);
    state.editingTaskId = null;
    renderApp();
    showToast(isEditing ? "Lot yangilandi" : "Yangi lot qo'shildi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

function startEditTask(taskId) {
  state.editingTaskId = taskId;
  renderApp();
  window.requestAnimationFrame(() => {
    document.getElementById("task-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("task-lot")?.focus();
  });
}

async function deleteTask(taskId) {
  const task = state.tasks.find((item) => String(item.id) === String(taskId));
  const ok = window.confirm(`${task?.lot || "Lot"} o'chirilsinmi? Yuklangan fayllar ham serverdan o'chadi.`);
  if (!ok) return;

  try {
    const payload = await apiFetch(`/api/tasks/${encodeURIComponent(taskId)}`, { method: "DELETE" });
    applySnapshot(payload);
    if (String(state.editingTaskId) === String(taskId)) state.editingTaskId = null;
    renderApp();
    showToast("Lot o'chirildi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function exportCsv() {
  try {
    const response = await fetch("/api/export.csv", {
      headers: state.token ? { Authorization: `Bearer ${state.token}` } : {},
    });
    if (!response.ok) throw new Error("CSV hisobotni yuklab bo'lmadi");

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tender-hisobot-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function exportXlsx() {
  try {
    const response = await fetch("/api/export.xlsx", {
      headers: state.token ? { Authorization: `Bearer ${state.token}` } : {},
    });
    if (!response.ok) throw new Error("Excel hisobotni yuklab bo'lmadi");

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tender-hisobot-${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function saveTelegramSettings(formData) {
  try {
    const payload = await apiFetch("/api/settings/telegram", {
      method: "PUT",
      body: {
        botToken: String(formData.get("botToken") || "").trim(),
        chatId: String(formData.get("chatId") || "").trim(),
        deadlineHours: Number(formData.get("deadlineHours") || 24),
      },
    });
    applySnapshot(payload);
    renderApp();
    showToast("Telegram sozlamalari saqlandi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function testTelegram() {
  try {
    const payload = await apiFetch("/api/settings/telegram/test", {
      method: "POST",
      body: {},
    });
    applySnapshot(payload);
    renderApp();
    showToast("Telegram test xabari yuborildi");
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function uploadFiles(taskId, files) {
  const user = currentUser();
  if (!files.length || !user) return;

  try {
    showToast("Fayl serverga yuklanmoqda...");
    const payloadFiles = await Promise.all(files.map(fileToPayload));
    const payload = await apiFetch(`/api/tasks/${encodeURIComponent(taskId)}/files`, {
      method: "POST",
      body: { files: payloadFiles },
    });
    applySnapshot(payload);
    renderApp();
    showToast("Fayl yuklandi va admin ko'rishiga o'tdi");
  } catch (error) {
    console.error(error);
    showToast("Faylni saqlashda xatolik yuz berdi", "error");
  }
}

async function downloadFile(fileId) {
  try {
    const response = await fetch(`/api/files/${encodeURIComponent(fileId)}`, {
      headers: state.token ? { Authorization: `Bearer ${state.token}` } : {},
    });

    if (!response.ok) throw new Error("Fayl topilmadi. Qayta yuklab ko'ring.");

    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const match = disposition.match(/filename\*=UTF-8''([^;]+)/);
    const fileName = match ? decodeURIComponent(match[1]) : "fayl";
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error(error);
    showToast("Faylni ochishda xatolik yuz berdi", "error");
  }
}

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  const data = new FormData(form);

  if (form.id === "login-form") login(data);
  if (form.id === "employee-form") addEmployee(data);
  if (form.id === "task-form") saveTask(data);
  if (form.id === "telegram-form") saveTelegramSettings(data);
});

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a, label");
  if (!target) {
    const statusRow = event.target.closest(".action-open-task");
    if (statusRow) {
      state.filters.group = "all";
      state.expandedTaskId = statusRow.dataset.taskId;
      renderApp();
      return;
    }
    const card = event.target.closest("[data-task-card]");
    if (card) {
      state.expandedTaskId = String(state.expandedTaskId) === String(card.dataset.taskId) ? null : card.dataset.taskId;
      renderApp();
    }
    return;
  }

  if (target.classList.contains("action-logout")) {
    logout();
    return;
  }

  if (target.classList.contains("action-reset-filters")) {
    state.filters = { group: "all", employee: "Barchasi", region: "Barchasi", status: "Barchasi", search: "" };
    renderApp();
    return;
  }

  if (target.classList.contains("js-group-filter")) {
    state.filters.group = target.dataset.group || "all";
    renderApp();
    return;
  }

  if (target.classList.contains("action-export-csv")) {
    exportCsv();
    return;
  }

  if (target.classList.contains("action-export-xlsx")) {
    exportXlsx();
    return;
  }

  if (target.classList.contains("action-test-telegram")) {
    testTelegram();
    return;
  }

  if (target.classList.contains("action-cancel-edit")) {
    state.editingTaskId = null;
    renderApp();
    return;
  }

  if (target.classList.contains("action-employee")) {
    employeeAction(target.dataset.taskId, target.dataset.action);
    return;
  }

  if (target.classList.contains("action-admin")) {
    adminAction(target.dataset.taskId, target.dataset.action);
    return;
  }

  if (target.classList.contains("action-delete-employee")) {
    deleteEmployee(target.dataset.userId);
    return;
  }

  if (target.classList.contains("action-save-employee")) {
    saveEmployeeSettings(target.dataset.userId);
    return;
  }

  if (target.classList.contains("action-edit-task")) {
    startEditTask(target.dataset.taskId);
    return;
  }

  if (target.classList.contains("action-delete-task")) {
    deleteTask(target.dataset.taskId);
    return;
  }

  if (target.classList.contains("action-download")) {
    downloadFile(target.dataset.fileId);
  }
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
  if (!target.classList.contains("js-filter")) return;
  state.filters[target.dataset.filter] = target.value;
  renderApp();
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (!target.classList.contains("file-input")) return;
  const files = Array.from(target.files || []);
  uploadFiles(target.dataset.taskId, files);
  target.value = "";
});

window.addEventListener("storage", async () => {
  await loadState();
  renderApp();
});

renderApp();
loadState().then(renderApp);
window.setInterval(renderApp, 60000);
