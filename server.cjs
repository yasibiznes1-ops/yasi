const crypto = require("crypto");
const fs = require("fs");
const https = require("https");
const http = require("http");
const path = require("path");

const root = __dirname;
const dataDir = path.resolve(root, process.env.DATA_DIR || "data");
const uploadDir = path.resolve(root, process.env.UPLOAD_DIR || "uploads");
const dbPath = path.join(dataDir, "db.json");
const startPort = process.env.PORT === "0" ? 0 : Number(process.env.PORT) || 5173;
const host = process.env.HOST || "127.0.0.1";
const portFile = path.join(root, ".server-port");
const sessions = new Map();
const allowedPositions = new Set(["Direktor", "Ijrochi"]);
const supabaseUrl = cleanSupabaseUrl(process.env.SUPABASE_URL);
const supabaseServiceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const supabaseStateTable = String(process.env.SUPABASE_STATE_TABLE || "tender_app_state").trim();
const supabaseStateRowId = String(process.env.SUPABASE_STATE_ROW_ID || "main").trim();
const supabaseStorageBucket = String(process.env.SUPABASE_STORAGE_BUCKET || "tender-files").trim();
let supabaseStatePushPending = null;
let supabaseStatePushing = false;

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

function cleanSupabaseUrl(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

function hasSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseServiceRoleKey);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const actual = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function normalizePosition(value, fallback = "Ijrochi") {
  const position = String(value || "").trim();
  return allowedPositions.has(position) ? position : fallback;
}

function makeInitialDb() {
  return {
    users: [
      {
        id: 1,
        role: "admin",
        username: "admin",
        passwordHash: hashPassword("admin123", "demo-admin-salt"),
        displayName: "Bosh admin",
        position: "Direktor",
        isProtected: true,
      },
      {
        id: 2,
        role: "employee",
        username: "azizbek",
        passwordHash: hashPassword("12345", "demo-azizbek-salt"),
        displayName: "Azizbek",
        position: "Ijrochi",
      },
      {
        id: 3,
        role: "employee",
        username: "shahzod",
        passwordHash: hashPassword("12345", "demo-shahzod-salt"),
        displayName: "Shahzod",
        position: "Ijrochi",
      },
      {
        id: 4,
        role: "employee",
        username: "madina",
        passwordHash: hashPassword("12345", "demo-madina-salt"),
        displayName: "Madina",
        position: "Ijrochi",
      },
    ],
    tasks: [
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
    ],
    settings: {
      telegram: {
        botToken: "",
        chatId: "",
        deadlineHours: 24,
      },
    },
  };
}

function ensureStorage() {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(uploadDir, { recursive: true });
  if (!fs.existsSync(dbPath)) writeLocalDb(makeInitialDb());
}

function readDb() {
  ensureStorage();
  const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
  let changed = false;

  db.users = Array.isArray(db.users) ? db.users : [];
  db.tasks = Array.isArray(db.tasks) ? db.tasks : [];
  db.settings = db.settings || {};
  db.settings.telegram = {
    botToken: "",
    chatId: "",
    deadlineHours: 24,
    ...(db.settings.telegram || {}),
  };

  db.users = db.users.map((user) => {
    let next = user;
    if (user.password && !user.passwordHash) {
      changed = true;
      next = { ...next, passwordHash: hashPassword(user.password) };
      delete next.password;
    }

    if (!next.position) {
      changed = true;
      next = {
        ...next,
        position: next.role === "admin" ? "Direktor" : "Ijrochi",
      };
    } else {
      const normalized = normalizePosition(next.position, next.role === "admin" ? "Direktor" : "Ijrochi");
      if (normalized !== next.position) {
        changed = true;
        next = { ...next, position: normalized };
      }
    }

    if (next.telegramChatId === undefined) {
      changed = true;
      next = { ...next, telegramChatId: "" };
    }

    return next;
  });

  db.tasks = db.tasks.map((task) => {
    const next = {
      ...task,
      uploadedFiles: Array.isArray(task.uploadedFiles) ? task.uploadedFiles : [],
    };
    if (task.taskStatus === "done" && task.sentStatus === "review") {
      next.taskStatus = "submitted";
      changed = true;
    }
    return next;
  });

  if (changed) writeDb(db);
  return db;
}

function writeLocalDb(db) {
  fs.mkdirSync(dataDir, { recursive: true });
  const tmpPath = `${dbPath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, dbPath);
}

function writeDb(db) {
  writeLocalDb(db);
  queueSupabaseStatePush(db);
}

function dbHasExpectedShape(db) {
  return Boolean(db && Array.isArray(db.users) && Array.isArray(db.tasks));
}

function encodeStoragePath(value) {
  return String(value || "")
    .split("/")
    .filter(Boolean)
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function supabaseRequest(method, pathname, options = {}) {
  if (!hasSupabaseConfig()) return Promise.reject(new Error("SUPABASE_NOT_CONFIGURED"));

  const url = new URL(pathname, supabaseUrl);
  for (const [key, value] of Object.entries(options.search || {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }

  let body = options.body;
  if (body && !Buffer.isBuffer(body) && typeof body !== "string") body = JSON.stringify(body);

  const headers = {
    apikey: supabaseServiceRoleKey,
    Authorization: `Bearer ${supabaseServiceRoleKey}`,
    ...(options.headers || {}),
  };

  if (body && !headers["Content-Length"]) headers["Content-Length"] = Buffer.byteLength(body);
  if (body && !headers["Content-Type"] && !headers["content-type"]) {
    headers["Content-Type"] = Buffer.isBuffer(body) ? "application/octet-stream" : "application/json";
  }

  const transport = url.protocol === "http:" ? http : https;

  return new Promise((resolve, reject) => {
    const req = transport.request(
      url,
      {
        method,
        headers,
        timeout: Number(options.timeout || 15000),
      },
      (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          const buffer = Buffer.concat(chunks);
          const text = buffer.toString("utf8");

          if (response.statusCode < 200 || response.statusCode >= 300) {
            const error = new Error(`Supabase ${method} ${url.pathname} failed: ${response.statusCode} ${text}`);
            error.statusCode = response.statusCode;
            reject(error);
            return;
          }

          if (options.responseType === "buffer") {
            resolve(buffer);
            return;
          }

          if (!text || options.responseType === "text") {
            resolve(text);
            return;
          }

          try {
            resolve(JSON.parse(text));
          } catch {
            resolve(text);
          }
        });
      },
    );

    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy(new Error("SUPABASE_TIMEOUT"));
    });
    if (body) req.write(body);
    req.end();
  });
}

async function loadSupabaseDb() {
  const rows = await supabaseRequest("GET", `/rest/v1/${encodeURIComponent(supabaseStateTable)}`, {
    search: {
      id: `eq.${supabaseStateRowId}`,
      select: "data",
      limit: 1,
    },
  });

  return Array.isArray(rows) && dbHasExpectedShape(rows[0]?.data) ? rows[0].data : null;
}

function upsertSupabaseDb(db) {
  return supabaseRequest("POST", `/rest/v1/${encodeURIComponent(supabaseStateTable)}`, {
    search: { on_conflict: "id" },
    headers: {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: {
      id: supabaseStateRowId,
      data: db,
      updated_at: new Date().toISOString(),
    },
    responseType: "text",
  });
}

function queueSupabaseStatePush(db) {
  if (!hasSupabaseConfig()) return;
  supabaseStatePushPending = JSON.parse(JSON.stringify(db));
  if (supabaseStatePushing) return;
  supabaseStatePushing = true;
  setImmediate(flushSupabaseStatePush);
}

async function flushSupabaseStatePush() {
  try {
    while (supabaseStatePushPending) {
      const next = supabaseStatePushPending;
      supabaseStatePushPending = null;
      await upsertSupabaseDb(next);
    }
  } catch (error) {
    console.warn(`Supabase state sync failed: ${error.message}`);
  } finally {
    supabaseStatePushing = false;
    if (supabaseStatePushPending) {
      supabaseStatePushing = true;
      setImmediate(flushSupabaseStatePush);
    }
  }
}

async function initSupabaseSync() {
  ensureStorage();
  if (!hasSupabaseConfig()) {
    console.log("Storage mode: local JSON/files");
    return;
  }

  try {
    const remoteDb = await loadSupabaseDb();
    if (remoteDb) {
      writeLocalDb(remoteDb);
      console.log(`Storage mode: Supabase (${supabaseStateTable}/${supabaseStorageBucket}), remote state loaded`);
      return;
    }

    await upsertSupabaseDb(readDb());
    console.log(`Storage mode: Supabase (${supabaseStateTable}/${supabaseStorageBucket}), initial state seeded`);
  } catch (error) {
    console.warn(`Supabase sync disabled for this run: ${error.message}`);
  }
}

function uploadSupabaseFile(storedName, buffer, contentType) {
  return supabaseRequest("POST", `/storage/v1/object/${encodeURIComponent(supabaseStorageBucket)}/${encodeStoragePath(storedName)}`, {
    headers: {
      "Content-Type": contentType || "application/octet-stream",
      "x-upsert": "true",
    },
    body: buffer,
  });
}

function downloadSupabaseFile(storedName) {
  return supabaseRequest("GET", `/storage/v1/object/${encodeURIComponent(supabaseStorageBucket)}/${encodeStoragePath(storedName)}`, {
    responseType: "buffer",
  });
}

function queueSupabaseFileDelete(storedNames) {
  const prefixes = (storedNames || []).filter(Boolean);
  if (!hasSupabaseConfig() || !prefixes.length) return;
  supabaseRequest("DELETE", `/storage/v1/object/${encodeURIComponent(supabaseStorageBucket)}`, {
    headers: { "Content-Type": "application/json" },
    body: { prefixes },
  }).catch((error) => console.warn(`Supabase file delete failed: ${error.message}`));
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function sendText(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    role: user.role,
    username: user.username,
    displayName: user.displayName,
    position: user.position || (user.role === "admin" ? "Direktor" : "Ijrochi"),
    telegramChatId: user.telegramChatId || "",
    isProtected: Boolean(user.isProtected),
  };
}

function sanitizeSettings(settings) {
  const telegram = settings?.telegram || {};
  return {
    telegram: {
      botTokenSet: Boolean(telegram.botToken),
      chatId: telegram.chatId || "",
      deadlineHours: Number(telegram.deadlineHours || 24),
    },
  };
}

function statePayload(db, user, token) {
  const safeUser = sanitizeUser(user);
  const manager = isManager(safeUser);
  return {
    token,
    currentUser: safeUser,
    users: db.users.map(sanitizeUser),
    tasks: manager ? db.tasks : db.tasks.filter((task) => task.employee === user.displayName),
    settings: sanitizeSettings(db.settings),
  };
}

function getToken(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7);
  return "";
}

function getAuth(req) {
  const token = getToken(req);
  const session = sessions.get(token);
  if (!token || !session) return null;

  const db = readDb();
  const user = db.users.find((item) => item.id === session.userId);
  if (!user) {
    sessions.delete(token);
    return null;
  }

  return { token, db, user };
}

function requireAuth(req, res) {
  const auth = getAuth(req);
  if (!auth) sendJson(res, 401, { error: "Avval tizimga kiring" });
  return auth;
}

function requireAdmin(req, res) {
  const auth = requireAuth(req, res);
  if (!auth) return null;
  if (auth.user.role !== "admin") {
    sendJson(res, 403, { error: "Bu amal faqat admin uchun" });
    return null;
  }
  return auth;
}

function isManager(user) {
  return Boolean(user && (user.role === "admin" || user.position === "Direktor"));
}

function requireManager(req, res) {
  const auth = requireAuth(req, res);
  if (!auth) return null;
  if (!isManager(auth.user)) {
    sendJson(res, 403, { error: "Bu amal faqat admin yoki direktor uchun" });
    return null;
  }
  return auth;
}

function readJsonBody(req, limit = 80 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > limit) {
        reject(new Error("BODY_TOO_LARGE"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });
    req.on("error", reject);
  });
}

function safeOriginalName(value) {
  return path.basename(String(value || "fayl")).replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").slice(0, 180) || "fayl";
}

function nowUz() {
  return new Date().toLocaleString("uz-UZ", {
    timeZone: "Asia/Tashkent",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function taskInput(body) {
  const organization = String(body.organization || "").trim();
  return {
    lot: String(body.lot || "").trim(),
    lotLink: String(body.lotLink || "").trim() || "#",
    title: String(body.title || "").trim(),
    employee: String(body.employee || "").trim(),
    organization,
    deadline: String(body.deadline || "").trim(),
    notes: String(body.notes || "").trim(),
    lotInfo: {
      budget: String(body.budget || "").trim() || "-",
      category: String(body.category || "").trim() || "-",
      region: String(body.region || "").trim() || "-",
      customer: organization,
      requirement: String(body.requirement || "").trim() || "-",
    },
  };
}

function validateTaskInput(db, input) {
  if (!input.employee || !input.lot || !input.title || !input.organization || !input.deadline) {
    return "Lot uchun majburiy maydonlarni to'ldiring";
  }

  const employeeExists = db.users.some(
    (user) => user.role === "employee" && user.displayName === input.employee,
  );
  if (!employeeExists) return "Xodim topilmadi";
  return "";
}

function removeTaskFiles(task) {
  const storedNames = [];
  for (const file of task.uploadedFiles || []) {
    if (!file.storedName) continue;
    storedNames.push(file.storedName);
    const fullPath = path.resolve(uploadDir, file.storedName);
    if (fullPath.toLowerCase().startsWith(uploadDir.toLowerCase())) {
      fs.rmSync(fullPath, { force: true });
    }
  }
  queueSupabaseFileDelete(storedNames);
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function buildTasksCsv(tasks) {
  const db = readDb();
  const positionByName = new Map(db.users.map((user) => [user.displayName, user.position || "Ijrochi"]));
  const headers = [
    "Lot",
    "Vazifa",
    "Xodim",
    "Lavozim",
    "Tashkilot",
    "Deadline",
    "Vazifa holati",
    "Yuborish holati",
    "Natija",
    "Shartnoma",
    "To'lov",
    "Yetkazish",
    "Byudjet",
    "Kategoriya",
    "Hudud",
    "Signal",
    "Fayllar",
    "Sabab",
    "Izoh",
  ];

  const rows = tasks.map((task) => [
    task.lot,
    task.title,
    task.employee,
    positionByName.get(task.employee) || "",
    task.organization,
    task.deadline,
    labelsForCsv(task.taskStatus),
    labelsForCsv(task.sentStatus),
    labelsForCsv(task.resultStatus),
    task.contractSigned ? "Qilingan" : "Yo'q",
    labelsForCsv(task.paymentStatus),
    labelsForCsv(task.deliveryStatus),
    task.lotInfo?.budget,
    task.lotInfo?.category,
    task.lotInfo?.region,
    task.reminders || 0,
    (task.uploadedFiles || []).length,
    task.reason,
    task.notes,
  ]);

  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

const crcTable = new Uint32Array(256).map((_, index) => {
  let c = index;
  for (let bit = 0; bit < 8; bit += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function zipFiles(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuffer = Buffer.from(file.name, "utf8");
    const data = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data, "utf8");
    const crc = crc32(data);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(data.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(nameBuffer.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuffer, data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(data.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(nameBuffer.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);
    centralParts.push(centralHeader, nameBuffer);

    offset += localHeader.length + nameBuffer.length + data.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const localData = Buffer.concat(localParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(localData.length, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([localData, centralDir, end]);
}

function xml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function columnName(index) {
  let name = "";
  let n = index + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

function sheetXml(rows) {
  const xmlRows = rows
    .map((row, rowIndex) => {
      const cells = row
        .map((cell, colIndex) => {
          const ref = `${columnName(colIndex)}${rowIndex + 1}`;
          const style = rowIndex === 0 ? ' s="1"' : "";
          if (typeof cell === "number") return `<c r="${ref}"${style}><v>${cell}</v></c>`;
          return `<c r="${ref}" t="inlineStr"${style}><is><t>${xml(cell)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rowIndex + 1}">${cells}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>
    <col min="1" max="1" width="20" customWidth="1"/>
    <col min="2" max="2" width="42" customWidth="1"/>
    <col min="3" max="20" width="18" customWidth="1"/>
  </cols>
  <sheetData>${xmlRows}</sheetData>
</worksheet>`;
}

function buildTasksXlsx(db) {
  const tasks = db.tasks;
  const positionByName = new Map(db.users.map((user) => [user.displayName, user.position || "Ijrochi"]));
  const stats = {
    total: tasks.length,
    done: tasks.filter((task) => task.taskStatus === "done").length,
    sent: tasks.filter((task) => task.sentStatus === "sent").length,
    won: tasks.filter((task) => task.resultStatus === "won").length,
    files: tasks.reduce((acc, task) => acc + (task.uploadedFiles || []).length, 0),
  };

  const summaryRows = [
    ["Ko'rsatkich", "Qiymat"],
    ["Jami lot", stats.total],
    ["Bajarilgan", stats.done],
    ["Yuborilgan", stats.sent],
    ["Yutilgan", stats.won],
    ["Yuklangan fayllar", stats.files],
    ["Hisobot vaqti", nowUz()],
  ];

  const taskRows = [
    [
      "Lot",
      "Vazifa",
      "Xodim",
      "Lavozim",
      "Tashkilot",
      "Deadline",
      "Vazifa holati",
      "Yuborish holati",
      "Natija",
      "Shartnoma",
      "To'lov",
      "Yetkazish",
      "Byudjet",
      "Kategoriya",
      "Hudud",
      "Signal",
      "Fayllar",
      "Sabab",
      "Izoh",
    ],
    ...tasks.map((task) => [
      task.lot,
      task.title,
      task.employee,
      positionByName.get(task.employee) || "",
      task.organization,
      task.deadline,
      labelsForCsv(task.taskStatus),
      labelsForCsv(task.sentStatus),
      labelsForCsv(task.resultStatus),
      task.contractSigned ? "Qilingan" : "Yo'q",
      labelsForCsv(task.paymentStatus),
      labelsForCsv(task.deliveryStatus),
      task.lotInfo?.budget,
      task.lotInfo?.category,
      task.lotInfo?.region,
      Number(task.reminders || 0),
      (task.uploadedFiles || []).length,
      task.reason,
      task.notes,
    ]),
  ];

  return zipFiles([
    {
      name: "[Content_Types].xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`,
    },
    {
      name: "_rels/.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`,
    },
    {
      name: "docProps/core.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>Tender Nazorat hisoboti</dc:title>
  <dc:creator>Tender Nazorat</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString()}</dcterms:created>
</cp:coreProperties>`,
    },
    {
      name: "docProps/app.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Tender Nazorat</Application></Properties>`,
    },
    {
      name: "xl/workbook.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Dashboard" sheetId="1" r:id="rId1"/>
    <sheet name="Lotlar" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`,
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
    },
    {
      name: "xl/styles.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font></fonts>
  <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F766E"/><bgColor indexed="64"/></patternFill></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>
</styleSheet>`,
    },
    { name: "xl/worksheets/sheet1.xml", data: sheetXml(summaryRows) },
    { name: "xl/worksheets/sheet2.xml", data: sheetXml(taskRows) },
  ]);
}

function labelsForCsv(value) {
  const labels = {
    in_progress: "Jarayonda",
    done: "Bajarildi",
    submitted: "Tekshiruvga yuborildi",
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
  return labels[value] || value || "";
}

function sendTelegramMessage(text, settings = {}, chatIdOverride = "") {
  const telegram = settings.telegram || {};
  const token = telegram.botToken || process.env.TELEGRAM_BOT_TOKEN;
  const chatId = chatIdOverride || telegram.chatId || process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return Promise.resolve(false);

  const payload = JSON.stringify({
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  });

  return new Promise((resolve) => {
    const req = https.request(
      {
        hostname: "api.telegram.org",
        path: `/bot${token}/sendMessage`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
        timeout: 6000,
      },
      (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode >= 200 && res.statusCode < 300));
      },
    );

    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
    req.write(payload);
    req.end();
  });
}

function escapeTelegram(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function findTaskById(db, taskId) {
  return db.tasks.find((task) => String(task.id) === String(taskId));
}

function canReadTask(user, task) {
  return isManager(user) || task.employee === user.displayName;
}

async function scanDeadlineReminders() {
  const db = readDb();
  const telegram = db.settings?.telegram || {};
  if (!(telegram.botToken || process.env.TELEGRAM_BOT_TOKEN) || !(telegram.chatId || process.env.TELEGRAM_CHAT_ID)) {
    return;
  }

  const now = Date.now();
  const hours = Math.max(1, Math.min(168, Number(telegram.deadlineHours || 24)));
  const horizon = now + hours * 60 * 60 * 1000;
  let changed = false;

  for (const task of db.tasks) {
    const deadlineTime = new Date(task.deadline).getTime();
    if (!Number.isFinite(deadlineTime)) continue;
    if (deadlineTime < now || deadlineTime > horizon) continue;
    if (task.deadlineReminderSentAt) continue;
    if (task.sentStatus === "sent" || task.resultStatus === "won" || task.resultStatus === "cancelled") continue;

    const ok = await sendTelegramMessage(
      [
        "<b>Deadline eslatma</b>",
        `Lot: ${escapeTelegram(task.lot)}`,
        `Xodim: ${escapeTelegram(task.employee)}`,
        `Lavozim: ${escapeTelegram(db.users.find((user) => user.displayName === task.employee)?.position || "")}`,
        `Vazifa: ${escapeTelegram(task.title)}`,
        `Deadline: ${escapeTelegram(task.deadline)}`,
      ].join("\n"),
      db.settings,
    );

    if (ok) {
      task.deadlineReminderSentAt = new Date().toISOString();
      changed = true;
    }
  }

  if (changed) writeDb(db);
}

async function handleApi(req, res, url) {
  try {
    if (req.method === "GET" && url.pathname === "/api/health") {
      const db = readDb();
      sendJson(res, 200, {
        ok: true,
        users: db.users.length,
        tasks: db.tasks.length,
        uploads: fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir).length : 0,
        storageMode: hasSupabaseConfig() ? "supabase" : "local",
        supabaseTable: hasSupabaseConfig() ? supabaseStateTable : "",
        supabaseBucket: hasSupabaseConfig() ? supabaseStorageBucket : "",
        time: new Date().toISOString(),
      });
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/bootstrap") {
      const auth = getAuth(req);
      if (!auth) {
        sendJson(res, 200, { token: "", currentUser: null, users: [], tasks: [] });
        return;
      }
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/login") {
      const body = await readJsonBody(req);
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "").trim();
      const db = readDb();
      const user = db.users.find((item) => item.username.toLowerCase() === username);

      if (!user || !verifyPassword(password, user.passwordHash)) {
        sendJson(res, 401, { error: "Login yoki parol noto'g'ri" });
        return;
      }

      const token = crypto.randomBytes(32).toString("hex");
      sessions.set(token, { userId: user.id, createdAt: Date.now() });
      sendJson(res, 200, statePayload(db, user, token));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/logout") {
      const token = getToken(req);
      if (token) sessions.delete(token);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/export.csv") {
      const auth = requireManager(req, res);
      if (!auth) return;
      const csv = buildTasksCsv(auth.db.tasks);
      const stamp = new Date().toISOString().slice(0, 10);
      res.writeHead(200, {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tender-hisobot-${stamp}.csv"`,
        "Cache-Control": "no-store",
      });
      res.end(`\uFEFF${csv}`);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/export.xlsx") {
      const auth = requireManager(req, res);
      if (!auth) return;
      const workbook = buildTasksXlsx(auth.db);
      const stamp = new Date().toISOString().slice(0, 10);
      res.writeHead(200, {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="tender-hisobot-${stamp}.xlsx"`,
        "Cache-Control": "no-store",
      });
      res.end(workbook);
      return;
    }

    if (req.method === "PUT" && url.pathname === "/api/settings/telegram") {
      const auth = requireAdmin(req, res);
      if (!auth) return;
      const body = await readJsonBody(req);
      const current = auth.db.settings.telegram || {};
      const incomingToken = String(body.botToken || "").trim();
      const deadlineHours = Math.max(1, Math.min(168, Number(body.deadlineHours || 24)));

      auth.db.settings.telegram = {
        botToken: incomingToken || current.botToken || "",
        chatId: String(body.chatId || "").trim(),
        deadlineHours: Number.isFinite(deadlineHours) ? deadlineHours : 24,
      };

      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/settings/telegram/test") {
      const auth = requireAdmin(req, res);
      if (!auth) return;
      const ok = await sendTelegramMessage(
        `<b>Tender Nazorat</b>\nTelegram ulanish testi: ${escapeTelegram(nowUz())}`,
        auth.db.settings,
      );
      sendJson(res, ok ? 200 : 400, {
        ok,
        error: ok ? "" : "Telegram yuborilmadi. Bot token va chat ID ni tekshiring.",
        ...statePayload(auth.db, auth.user, auth.token),
      });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/employee-action") {
      const auth = requireAuth(req, res);
      if (!auth) return;
      const body = await readJsonBody(req);
      const task = findTaskById(auth.db, body.taskId);

      if (!task || !canReadTask(auth.user, task)) {
        sendJson(res, 404, { error: "Vazifa topilmadi" });
        return;
      }

      if (body.action === "done") {
        if (task.taskStatus !== "in_progress") {
          sendJson(res, 400, { error: "Bu vazifa allaqachon tekshiruvga yuborilgan" });
          return;
        }
        task.taskStatus = "submitted";
        task.sentStatus = "review";
        task.submittedAt = new Date().toISOString();
        task.submittedBy = auth.user.displayName;
      } else if (body.action === "not_done") {
        task.taskStatus = "not_done";
        task.sentStatus = "review";
        task.submittedAt = new Date().toISOString();
        task.submittedBy = auth.user.displayName;
      } else if (body.action === "remind") {
        task.reminders = Number(task.reminders || 0) + 1;
        await sendTelegramMessage(
          [
            "<b>Tender Nazorat signal</b>",
            `Xodim: ${escapeTelegram(auth.user.displayName)}`,
            `Lavozim: ${escapeTelegram(auth.user.position || "Ijrochi")}`,
            `Lot: ${escapeTelegram(task.lot)}`,
            `Vazifa: ${escapeTelegram(task.title)}`,
            `Deadline: ${escapeTelegram(task.deadline)}`,
          ].join("\n"),
          auth.db.settings,
        );
      } else {
        sendJson(res, 400, { error: "Noma'lum amal" });
        return;
      }

      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/admin-action") {
      const auth = requireManager(req, res);
      if (!auth) return;
      const body = await readJsonBody(req);
      const task = findTaskById(auth.db, body.taskId);

      if (!task) {
        sendJson(res, 404, { error: "Vazifa topilmadi" });
        return;
      }

      if (body.action === "review" || body.action === "accept") {
        task.taskStatus = "done";
        task.sentStatus = "accepted";
        task.acceptedAt = new Date().toISOString();
        task.acceptedBy = auth.user.displayName;
      }
      else if (body.action === "sent") {
        if (task.taskStatus !== "done") {
          sendJson(res, 400, { error: "Avval ishni qabul qiling" });
          return;
        }
        task.sentStatus = "sent";
      }
      else if (body.action === "won") {
        if (task.taskStatus !== "done") {
          sendJson(res, 400, { error: "Avval ishni qabul qiling" });
          return;
        }
        task.resultStatus = "won";
        task.contractSigned = true;
        task.paymentStatus = "partial";
        task.deliveryStatus = "in_delivery";
        task.sentStatus = task.sentStatus === "not_sent" || task.sentStatus === "review" ? "sent" : task.sentStatus;
        task.reason = "";
      } else if (body.action === "lost") {
        if (task.taskStatus !== "done") {
          sendJson(res, 400, { error: "Avval ishni qabul qiling" });
          return;
        }
        task.resultStatus = "lost";
        task.contractSigned = false;
        task.paymentStatus = "pending";
        task.deliveryStatus = "pending";
        task.sentStatus = task.sentStatus === "not_sent" || task.sentStatus === "review" ? "sent" : task.sentStatus;
        task.reason = "Boshqa ishtirokchi arzonroq taklif berdi";
      } else if (body.action === "cancelled") {
        if (task.taskStatus !== "done") {
          sendJson(res, 400, { error: "Avval ishni qabul qiling" });
          return;
        }
        task.resultStatus = "cancelled";
        task.contractSigned = false;
        task.paymentStatus = "pending";
        task.deliveryStatus = "pending";
        task.sentStatus = task.sentStatus === "not_sent" || task.sentStatus === "review" ? "sent" : task.sentStatus;
        task.reason = "Buyurtmachi lotni bekor qildi";
      } else if (body.action === "paid") {
        task.paymentStatus = "paid";
        task.deliveryStatus = "delivered";
        if (task.resultStatus === "won") task.contractSigned = true;
      } else if (body.action === "contract") {
        task.contractSigned = !task.contractSigned;
      } else if (body.action === "payment") {
        const nextPayment = { pending: "partial", partial: "paid", paid: "pending" };
        task.paymentStatus = nextPayment[task.paymentStatus] || "pending";
      } else if (body.action === "delivery") {
        const nextDelivery = { pending: "in_delivery", in_delivery: "delivered", delivered: "pending" };
        task.deliveryStatus = nextDelivery[task.deliveryStatus] || "pending";
      } else {
        sendJson(res, 400, { error: "Noma'lum amal" });
        return;
      }

      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/users") {
      const auth = requireAdmin(req, res);
      if (!auth) return;
      const body = await readJsonBody(req);
      const displayName = String(body.displayName || "").trim();
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "").trim();
      const position = normalizePosition(body.position);
      const telegramChatId = String(body.telegramChatId || "").trim();

      if (!displayName || !username || password.length < 4) {
        sendJson(res, 400, { error: "Ism, login va kamida 4 belgili parol kiriting" });
        return;
      }

      if (auth.db.users.some((user) => user.username.toLowerCase() === username)) {
        sendJson(res, 409, { error: "Bu login allaqachon mavjud" });
        return;
      }

      auth.db.users.push({
        id: Date.now(),
        role: "employee",
        username,
        passwordHash: hashPassword(password),
        displayName,
        position,
        telegramChatId,
      });
      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    const deleteUserMatch = url.pathname.match(/^\/api\/users\/([^/]+)$/);
    if ((req.method === "PUT" || req.method === "DELETE") && deleteUserMatch) {
      const auth = requireAdmin(req, res);
      if (!auth) return;
      const userId = deleteUserMatch[1];
      const user = auth.db.users.find((item) => String(item.id) === String(userId));

      if (!user || user.isProtected) {
        sendJson(res, 400, { error: "Bu foydalanuvchini o'chirib bo'lmaydi" });
        return;
      }

      if (req.method === "PUT") {
        const body = await readJsonBody(req);
        user.position = normalizePosition(body.position, user.position || "Ijrochi");
        user.telegramChatId = String(body.telegramChatId || "").trim();
        const password = String(body.password || "").trim();
        if (password) {
          if (password.length < 4) {
            sendJson(res, 400, { error: "Parol kamida 4 belgidan iborat bo'lsin" });
            return;
          }
          user.passwordHash = hashPassword(password);
        }
        writeDb(auth.db);
        sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
        return;
      }

      auth.db.users = auth.db.users.filter((item) => String(item.id) !== String(userId));
      auth.db.tasks = auth.db.tasks.map((task) => {
        if (task.employee !== user.displayName) return task;
        return {
          ...task,
          employee: "Xodim o'chirilgan",
          notes: task.notes
            ? `${task.notes} | Avvalgi xodim o'chirilgan`
            : "Avvalgi xodim o'chirilgan",
        };
      });

      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/tasks") {
      const auth = requireManager(req, res);
      if (!auth) return;
      const body = await readJsonBody(req);
      const input = taskInput(body);
      const validationError = validateTaskInput(auth.db, input);

      if (validationError) {
        sendJson(res, 400, { error: validationError });
        return;
      }

      const assignedUser = auth.db.users.find(
        (user) => user.role === "employee" && user.displayName === input.employee,
      );
      const newTask = {
        id: Date.now(),
        ...input,
        createdAt: new Date().toISOString(),
        createdBy: auth.user.displayName,
        taskStatus: "in_progress",
        sentStatus: "not_sent",
        resultStatus: "pending",
        reason: "",
        contractSigned: false,
        paymentStatus: "pending",
        deliveryStatus: "pending",
        reminders: 0,
        uploadedFiles: [],
      };

      auth.db.tasks.unshift(newTask);
      await sendTelegramMessage(
        [
          "<b>Yangi tender vazifasi</b>",
          `Lot: ${escapeTelegram(newTask.lot)}`,
          `Vazifa: ${escapeTelegram(newTask.title)}`,
          `Tashkilot: ${escapeTelegram(newTask.organization)}`,
          `Deadline: ${escapeTelegram(newTask.deadline)}`,
        ].join("\n"),
        auth.db.settings,
        assignedUser?.telegramChatId || "",
      );

      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    const taskMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);
    if ((req.method === "PUT" || req.method === "DELETE") && taskMatch) {
      const auth = requireManager(req, res);
      if (!auth) return;
      const task = findTaskById(auth.db, taskMatch[1]);

      if (!task) {
        sendJson(res, 404, { error: "Vazifa topilmadi" });
        return;
      }

      if (req.method === "DELETE") {
        removeTaskFiles(task);
        auth.db.tasks = auth.db.tasks.filter((item) => String(item.id) !== String(task.id));
        writeDb(auth.db);
        sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
        return;
      }

      const body = await readJsonBody(req);
      const input = taskInput(body);
      const validationError = validateTaskInput(auth.db, input);

      if (validationError) {
        sendJson(res, 400, { error: validationError });
        return;
      }

      Object.assign(task, input);

      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    const uploadMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)\/files$/);
    if (req.method === "POST" && uploadMatch) {
      const auth = requireAuth(req, res);
      if (!auth) return;
      const task = findTaskById(auth.db, uploadMatch[1]);

      if (!task || !canReadTask(auth.user, task)) {
        sendJson(res, 404, { error: "Vazifa topilmadi" });
        return;
      }

      const body = await readJsonBody(req);
      const files = Array.isArray(body.files) ? body.files : [];
      const saved = [];

      for (const item of files.slice(0, 8)) {
        const originalName = safeOriginalName(item.name);
        const buffer = Buffer.from(String(item.data || ""), "base64");
        if (!buffer.length) continue;

        const fileId = crypto.randomBytes(16).toString("hex");
        const ext = path.extname(originalName).slice(0, 20);
        const storedName = `${fileId}${ext}`;
        const fullPath = path.resolve(uploadDir, storedName);
        const fileType = String(item.type || mime[ext.toLowerCase()] || "application/octet-stream");

        if (!fullPath.toLowerCase().startsWith(uploadDir.toLowerCase())) {
          sendJson(res, 400, { error: "Fayl nomi noto'g'ri" });
          return;
        }

        fs.writeFileSync(fullPath, buffer);
        if (hasSupabaseConfig()) {
          await uploadSupabaseFile(storedName, buffer, fileType);
        }
        saved.push({
          id: fileId,
          name: originalName,
          size: buffer.length,
          type: fileType,
          uploadedAt: nowUz(),
          uploadedBy: auth.user.displayName,
          storedName,
        });
      }

      if (!saved.length) {
        sendJson(res, 400, { error: "Yuklash uchun fayl topilmadi" });
        return;
      }

      task.uploadedFiles = [...saved, ...task.uploadedFiles];

      writeDb(auth.db);
      sendJson(res, 200, statePayload(auth.db, auth.user, auth.token));
      return;
    }

    const fileMatch = url.pathname.match(/^\/api\/files\/([^/]+)$/);
    if (req.method === "GET" && fileMatch) {
      const auth = requireAuth(req, res);
      if (!auth) return;
      const fileId = fileMatch[1];
      const task = auth.db.tasks.find((item) =>
        item.uploadedFiles.some((file) => String(file.id) === String(fileId)),
      );
      const file = task?.uploadedFiles.find((item) => String(item.id) === String(fileId));

      if (!task || !file || !canReadTask(auth.user, task)) {
        sendJson(res, 404, { error: "Fayl topilmadi" });
        return;
      }

      const fullPath = path.resolve(uploadDir, file.storedName || "");
      if (!fullPath.toLowerCase().startsWith(uploadDir.toLowerCase()) || !fs.existsSync(fullPath)) {
        if (hasSupabaseConfig() && file.storedName) {
          try {
            const buffer = await downloadSupabaseFile(file.storedName);
            fs.mkdirSync(uploadDir, { recursive: true });
            fs.writeFileSync(fullPath, buffer);
            res.writeHead(200, {
              "Content-Type": file.type || mime[path.extname(file.name).toLowerCase()] || "application/octet-stream",
              "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
              "Cache-Control": "no-store",
            });
            res.end(buffer);
            return;
          } catch (error) {
            console.warn(`Supabase file download failed: ${error.message}`);
          }
        }

        sendJson(res, 404, { error: "Fayl topilmadi" });
        return;
      }

      res.writeHead(200, {
        "Content-Type": file.type || mime[path.extname(file.name).toLowerCase()] || "application/octet-stream",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "Cache-Control": "no-store",
      });
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    sendJson(res, 404, { error: "API topilmadi" });
  } catch (error) {
    const message =
      error.message === "BODY_TOO_LARGE"
        ? "Yuborilgan ma'lumot juda katta"
        : error.message === "INVALID_JSON"
          ? "JSON formati noto'g'ri"
          : "Server xatosi";
    console.error(error);
    sendJson(res, error.message === "BODY_TOO_LARGE" ? 413 : 500, { error: message });
  }
}

function serveStatic(req, res, port) {
  const url = new URL(req.url, `http://${req.headers.host || `127.0.0.1:${port}`}`);
  const pathname = decodeURIComponent(url.pathname);
  const requested = pathname === "/" ? "index.html" : pathname.slice(1);
  const filePath = path.resolve(root, requested);

  if (!filePath.toLowerCase().startsWith(root.toLowerCase())) {
    sendText(res, 403, "Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      sendText(res, 404, "Not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": mime[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(data);
  });
}

function createServer(port) {
  ensureStorage();
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || `127.0.0.1:${port}`}`);
    if (url.pathname.startsWith("/api/")) {
      handleApi(req, res, url);
      return;
    }
    serveStatic(req, res, port);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && startPort !== 0 && port < startPort + 30) {
      createServer(port + 1);
      return;
    }
    throw error;
  });

  server.listen(port, host, () => {
    const actualPort = server.address().port;
    fs.writeFileSync(portFile, String(actualPort), "utf8");
    console.log(`Tender Nazorat running at http://${host}:${actualPort}`);
    setTimeout(() => scanDeadlineReminders().catch(console.error), 2000);
    setInterval(() => scanDeadlineReminders().catch(console.error), 5 * 60 * 1000);
  });
}

initSupabaseSync()
  .then(() => createServer(startPort))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
