const MODEL_NAME = "gpt-4o-mini";
const STORAGE_KEY = "securex_api_key";
const SAMPLE_CHAT_PATH = "messenger_chat_sample.txt";
const SAMPLE_JIRA_PATH = "jira_task_sample.csv";

const SECTION_TITLES = [
  "일일 업무 요약",
  "주요 완료 업무",
  "진행 중 업무",
  "지연/이슈 사항",
  "내일 예정 업무",
  "지원 필요 사항",
  "내부 공유 메모",
];

const TEXT = {
  title: "SecureX일일 업무보고서 자동 생성기",
  eyebrow: "SECUREX SUPPORT TOOL",
  tagline: "메신저 대화와 JIRA 데이터를 종합해 일일 업무보고서를 생성합니다.",
  sectionInfo: "개요",
  sectionInput: "입력 영역",
  panelNote: "OpenAI API Key를 저장하면 AI 보고서를 생성할 수 있습니다.",
  apiKeyLabel: "OpenAI API Key",
  apiKeyPlaceholder: "OpenAI API Key를 입력하세요",
  apiSave: "API Key 저장",
  apiDelete: "API Key 삭제",
  apiSet: "API Key 설정됨",
  apiUnset: "API Key 미설정",
  loadSample: "샘플 데이터 불러오기",
  localSampleBtn: "로컬 샘플 보고서 생성",
  aiGenerate: "AI 보고서 생성",
  download: "TXT로 다운로드",
  copy: "보고서 복사",
  reset: "초기화",
  outputLabel: "출력 영역",
  outputTitle: "보고서 출력",
  waiting: "보고서가 생성되면 아래에 표시됩니다.",
  outputModeReady: "보고서 생성 방식: 대기",
  outputModeLocal: "보고서 생성 방식: 로컬 샘플 생성",
  outputModeAi: "보고서 생성 방식: AI 생성",
  apiNotice: "로컬 샘플 보고서는 API Key 없이 실행할 수 있습니다.",
  apiKeyNotShown: "API Key 원문은 화면에 표시되지 않습니다.",
  dateLabel: "작성일",
  messengerLabel: "메신저 대화 내용",
  jiraLabel: "JIRA 업무 데이터",
  readyHint: "샘플 데이터를 불러오거나 직접 입력한 뒤 보고서를 생성해 주세요.",
  sampleLoaded: "샘플 데이터를 불러왔습니다.",
  sampleGenerated: "로컬 샘플 보고서를 생성했습니다.",
  apiStored: "API Key가 저장되었습니다.",
  apiDeleted: "API Key가 삭제되었습니다.",
  apiMissing: "API Key가 설정되지 않았습니다. 먼저 API Key를 입력해 주세요.",
  aiLoading: "AI 보고서를 생성 중입니다...",
  reportReady: "보고서가 생성되었습니다.",
  copied: "보고서를 복사했습니다.",
  copyEmpty: "복사할 보고서가 없습니다.",
  copyFail: "보고서 복사에 실패했습니다. 직접 선택해서 복사해 주세요.",
  apiAuthError: "API Key를 확인할 수 없습니다. 저장된 값을 다시 입력해 주세요.",
  apiRequestFail: "AI 보고서를 생성하지 못했습니다. 네트워크 상태를 확인해 주세요.",
  apiResponseMissing: "AI 응답에서 보고서 내용을 찾지 못했습니다. 다시 시도해 주세요.",
  apiReportFail: "AI 보고서 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.",
  sampleFail: "샘플 파일을 불러오지 못했습니다. 같은 폴더에 파일이 있는지 확인해 주세요.",
  localSampleFail: "로컬 샘플 보고서를 생성하지 못했습니다. 샘플 파일을 다시 확인해 주세요.",
  footerIdle: "생성 시각: -",
  outputEmpty: "보고서가 생성되면 여기에 요약표와 본문이 표시됩니다.",
};

const els = {
  title: document.getElementById("appTitle"),
  eyebrow: document.getElementById("appEyebrow"),
  tagline: document.getElementById("appTagline"),
  sectionInfo: document.getElementById("sectionInfo"),
  sectionInput: document.getElementById("sectionInput"),
  panelNote: document.getElementById("panelNote"),
  apiKeyLabel: document.getElementById("apiKeyLabel"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  apiKeyStatus: document.getElementById("apiKeyStatus"),
  saveApiKeyBtn: document.getElementById("saveApiKeyBtn"),
  deleteApiKeyBtn: document.getElementById("deleteApiKeyBtn"),
  inputHint: document.getElementById("inputHint"),
  dateLabel: document.getElementById("dateLabel"),
  messengerLabel: document.getElementById("messengerLabel"),
  jiraLabel: document.getElementById("jiraLabel"),
  loadSampleBtn: document.getElementById("loadSampleBtn"),
  localSampleBtn: document.getElementById("localSampleBtn"),
  aiGenerateBtn: document.getElementById("aiGenerateBtn"),
  copyBtn: document.getElementById("copyBtn"),
  downloadBtn: document.getElementById("downloadBtn"),
  resetBtn: document.getElementById("resetBtn"),
  status: document.getElementById("statusMessage"),
  outputLabel: document.getElementById("outputLabel"),
  outputTitle: document.getElementById("outputTitle"),
  outputMeta: document.getElementById("outputMeta"),
  outputMode: document.getElementById("outputMode"),
  apiNotice: document.getElementById("apiNotice"),
  apiKeyHint: document.getElementById("apiKeyHint"),
  reportTitle: document.getElementById("reportTitle"),
  reportGeneratedAt: document.getElementById("reportGeneratedAt"),
  summaryTableWrap: document.getElementById("summaryTableWrap"),
  reportBody: document.getElementById("reportBody"),
  reportFooter: document.getElementById("reportFooter"),
  messenger: document.getElementById("messengerInput"),
  jira: document.getElementById("jiraInput"),
  reportDate: document.getElementById("reportDate"),
};

let sampleChatText = "";
let sampleJiraText = "";
let sampleDataPromise = null;
let currentReport = null;

function todayString() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

function normalizeDateIso(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? value : todayString();
}

function formatDisplayDate(dateIso) {
  const [year, month, day] = normalizeDateIso(dateIso).split("-");
  return `${year}.${month}.${day}`;
}

function formatGeneratedAt(date = new Date()) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function setStatus(message) {
  els.status.textContent = message;
}

function setReportMode(message) {
  els.outputMode.textContent = message;
}

function setOutputMeta(message) {
  els.outputMeta.textContent = message;
}

function getStoredApiKey() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function setStoredApiKey(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Keep the UI usable if storage is blocked.
  }
}

function deleteStoredApiKey() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Keep the UI usable if storage is blocked.
  }
}

function getApiKey() {
  return getStoredApiKey().trim();
}

function updateApiKeyStatus() {
  els.apiKeyStatus.textContent = getApiKey() ? TEXT.apiSet : TEXT.apiUnset;
}

function splitCsvLine(line) {
  const cells = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      cells.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current);
  return cells.map((cell) => cell.trim());
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length <= 1) {
    return [];
  }

  const headers = splitCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    const record = {};
    headers.forEach((header, index) => {
      record[header] = values[index] ?? "";
    });
    return record;
  });
}

function parseChat(text) {
  const entries = [];
  let current = null;

  text.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || /^=+$/.test(trimmed)) {
      return;
    }

    const match = trimmed.match(/^(\d{2}:\d{2})\s+(.+)$/);
    if (match) {
      if (current) {
        entries.push(current);
      }

      current = {
        time: match[1],
        speaker: match[2],
        body: [],
      };
      return;
    }

    if (current) {
      current.body.push(trimmed);
    }
  });

  if (current) {
    entries.push(current);
  }

  return entries.map((entry) => ({
    ...entry,
    text: entry.body.join(" ").replace(/\s+/g, " ").trim(),
  }));
}

function truncate(text, maxLength) {
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}...`;
}

function parsePercent(value) {
  const numeric = Number.parseInt(String(value).replace("%", ""), 10);
  return Number.isFinite(numeric) ? numeric : 0;
}

function nextDateIso(dateText) {
  const base = normalizeDateIso(dateText);
  const [year, month, day] = base.split("-").map((value) => Number(value));
  const nextDay = new Date(Date.UTC(year, month - 1, day + 1));
  return nextDay.toISOString().slice(0, 10);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeText(text) {
  if (!text) {
    return "추가 확인 필요";
  }

  return String(text)
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "마스킹 필요")
    .replace(/\bhttps?:\/\/[^\s,]+/gi, "마스킹 필요")
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "마스킹 필요")
    .replace(/\b(?:고객사|고객명|계정)\s*([A-Za-z0-9가-힣_-]+)/g, (_, value) => `마스킹 필요`)
    .trim();
}

function collectKeywords(...values) {
  return values
    .flatMap((value) => String(value || "").split(/[\s,()/._-]+/))
    .map((value) => value.trim())
    .filter((value) => value.length >= 2);
}

function findChatEvidence(chats, task) {
  const keywords = collectKeywords(task.title, task.related_system, task.task_type, task.issue_summary);
  if (keywords.length === 0) {
    return "";
  }

  for (const entry of chats) {
    const text = `${entry.speaker} ${entry.text}`.toLowerCase();
    const matched = keywords.some((keyword) => text.includes(keyword.toLowerCase()));
    if (matched) {
      return truncate(sanitizeText(entry.text || "추가 확인 필요"), 64);
    }
  }

  return "";
}

function normalizeStatus(rawStatus, task) {
  const status = String(rawStatus || "").trim();
  if (status === "완료") return "완료";
  if (status === "진행 중") return "진행 중";
  if (status === "대기") return "대기";
  if (status === "모니터링") return "모니터링";
  if (status === "예정") return "예정";

  const progress = parsePercent(task?.progress);
  if (Number.isFinite(progress) && progress > 0) {
    return "진행 중";
  }

  return "추가 확인 필요";
}

function normalizePriority(rawPriority) {
  const priority = String(rawPriority || "").trim();
  if (priority === "High" || priority === "Medium" || priority === "Low") {
    return priority;
  }

  return "추가 확인 필요";
}

function classifyTask(task, tomorrowIso) {
  const status = normalizeStatus(task.status, task);
  const priority = normalizePriority(task.priority);
  const dueDate = String(task.due_date || "").trim();
  const progress = parsePercent(task.progress);

  if (status === "완료") {
    return "완료 업무";
  }

  if (dueDate === tomorrowIso || status === "예정") {
    return "내일 예정 업무";
  }

  if (priority === "High" && (progress < 80 || status === "대기")) {
    return "지원 필요 업무";
  }

  if (status === "진행 중" || status === "모니터링") {
    return "진행 중 업무";
  }

  if (status === "대기") {
    return "지연/이슈 업무";
  }

  if (priority === "High") {
    return "지연/이슈 업무";
  }

  return "추가 확인 필요";
}

function splitTextIntoItems(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim());
}

function parseCsvTaskRecord(task, chats, tomorrowIso) {
  const category = classifyTask(task, tomorrowIso);
  const status = normalizeStatus(task.status, task);
  const priority = normalizePriority(task.priority);
  const evidence = findChatEvidence(chats, task);
  const mainContentParts = [sanitizeText(task.title || "추가 확인 필요")];

  if (evidence) {
    mainContentParts.push(`메신저 확인: ${evidence}`);
  }

  if (task.issue_summary && category !== "완료 업무") {
    mainContentParts.push(`이슈: ${sanitizeText(task.issue_summary)}`);
  }

  const nextAction = sanitizeText(task.next_action || task.issue_summary || evidence || "추가 확인 필요");

  return {
    category,
    mainContent: mainContentParts.join(" / "),
    owner: sanitizeText(task.owner || "추가 확인 필요"),
    status,
    priority,
    nextAction,
    sortScore: (priority === "High" ? 0 : priority === "Medium" ? 1 : 2),
  };
}

function buildSummaryRows(chatEntries, tasks, dateIso) {
  const tomorrowIso = nextDateIso(dateIso);
  const rows = tasks.map((task) => parseCsvTaskRecord(task, chatEntries, tomorrowIso));
  const grouped = new Map([
    ["완료 업무", []],
    ["진행 중 업무", []],
    ["지연/이슈 업무", []],
    ["내일 예정 업무", []],
    ["지원 필요 업무", []],
    ["추가 확인 필요", []],
  ]);

  rows.forEach((row) => {
    const bucket = grouped.get(row.category) || grouped.get("추가 확인 필요");
    bucket.push(row);
  });

  const orderedRows = [...grouped.entries()]
    .flatMap(([category, bucketRows]) => {
      const sortedRows = bucketRows
        .slice()
        .sort((left, right) => {
          if (left.sortScore !== right.sortScore) {
            return left.sortScore - right.sortScore;
          }

          return left.mainContent.localeCompare(right.mainContent, "ko");
        });

      if (sortedRows.length === 0 && category !== "추가 확인 필요") {
        sortedRows.push({
          category,
          mainContent: "추가 확인 필요",
          owner: "추가 확인 필요",
          status: "추가 확인 필요",
          priority: "추가 확인 필요",
          nextAction: "추가 확인 필요",
          sortScore: 99,
        });
      }

      return sortedRows.slice(0, category === "추가 확인 필요" ? 1 : 2);
    })
    .slice(0, 10);

  if (orderedRows.length === 0) {
    return [
      {
        category: "추가 확인 필요",
        mainContent: "JIRA 또는 메신저 데이터가 없어 자동 분류를 수행하지 못했습니다.",
        owner: "추가 확인 필요",
        status: "추가 확인 필요",
        priority: "추가 확인 필요",
        nextAction: "샘플 데이터를 불러오거나 입력값을 다시 확인해 주세요.",
        sortScore: 99,
      },
    ];
  }

  return orderedRows;
}

function buildLocalBodySections(chatEntries, tasks, summaryRows, dateIso) {
  const tomorrowIso = nextDateIso(dateIso);
  const completedTasks = tasks.filter((task) => normalizeStatus(task.status, task) === "완료");
  const inProgressTasks = tasks.filter((task) => {
    const status = normalizeStatus(task.status, task);
    return status === "진행 중" || status === "모니터링";
  });
  const issueTasks = tasks.filter((task) => classifyTask(task, tomorrowIso) === "지연/이슈 업무");
  const tomorrowTasks = tasks.filter((task) => classifyTask(task, tomorrowIso) === "내일 예정 업무");
  const supportTasks = tasks.filter((task) => classifyTask(task, tomorrowIso) === "지원 필요 업무");
  const highPriorityCount = summaryRows.filter((row) => row.priority === "High").length;
  const chatSummary = chatEntries
    .slice(0, 4)
    .map((entry) => `${entry.time} ${entry.speaker}: ${truncate(sanitizeText(entry.text || "추가 확인 필요"), 80)}`)
    .join(" / ");

  return [
    {
      title: "일일 업무 요약",
      items: [
        `${formatDisplayDate(dateIso)} 기준 JIRA ${tasks.length}건과 메신저 ${chatEntries.length}건을 종합했습니다.`,
        `완료 ${completedTasks.length}건, 진행 중 ${inProgressTasks.length}건, 지연/이슈 ${issueTasks.length}건, 내일 예정 ${tomorrowTasks.length}건으로 정리했습니다.`,
        `우선순위 High 업무는 ${highPriorityCount}건이며, 외부 공유 전 민감정보 마스킹이 필요한 항목은 추가 확인이 필요합니다.`,
        chatSummary ? `메신저 주요 내용: ${chatSummary}` : "메신저 주요 내용은 추가 확인 필요",
      ],
    },
    {
      title: "주요 완료 업무",
      items:
        completedTasks.length > 0
          ? completedTasks.slice(0, 6).map((task) => {
              const owner = sanitizeText(task.owner || "추가 확인 필요");
              return `${sanitizeText(task.ticket_id || "추가 확인 필요")} ${sanitizeText(task.title || "추가 확인 필요")} / ${owner}`;
            })
          : ["추가 확인 필요"],
    },
    {
      title: "진행 중 업무",
      items:
        inProgressTasks.length > 0
          ? inProgressTasks.slice(0, 6).map((task) => {
              const owner = sanitizeText(task.owner || "추가 확인 필요");
              const progress = sanitizeText(task.progress || "추가 확인 필요");
              return `${sanitizeText(task.ticket_id || "추가 확인 필요")} ${sanitizeText(task.title || "추가 확인 필요")} / ${progress} / ${owner}`;
            })
          : ["추가 확인 필요"],
    },
    {
      title: "지연/이슈 사항",
      items:
        issueTasks.length > 0
          ? issueTasks.slice(0, 8).map((task) => {
              const detail = sanitizeText(task.issue_summary || task.next_action || "추가 확인 필요");
              return `${sanitizeText(task.ticket_id || "추가 확인 필요")} ${sanitizeText(task.title || "추가 확인 필요")} / ${sanitizeText(task.status || "추가 확인 필요")} / ${detail}`;
            })
          : ["추가 확인 필요"],
    },
    {
      title: "내일 예정 업무",
      items:
        tomorrowTasks.length > 0
          ? tomorrowTasks.slice(0, 6).map((task) => {
              const nextAction = sanitizeText(task.next_action || "추가 확인 필요");
              return `${sanitizeText(task.ticket_id || "추가 확인 필요")} ${sanitizeText(task.title || "추가 확인 필요")} / ${sanitizeText(task.owner || "추가 확인 필요")} / ${nextAction}`;
            })
          : ["추가 확인 필요"],
    },
    {
      title: "지원 필요 사항",
      items:
        supportTasks.length > 0
          ? supportTasks.slice(0, 6).map((task) => {
              const customerHint = task.customer ? "마스킹 필요" : "추가 확인 필요";
              return `${sanitizeText(task.ticket_id || "추가 확인 필요")} ${sanitizeText(task.title || "추가 확인 필요")} / 우선 검토 필요 / ${customerHint}`;
            })
          : ["추가 확인 필요"],
    },
    {
      title: "내부 공유 메모",
      items: [
        "NAC 인증 실패, Agent Offline, EDR 탐지 반복 여부를 우선 점검하는 것이 좋습니다.",
        "고객명, 계정, IP, 내부 URL 등 민감정보는 외부 공유 전 마스킹 필요로 처리해 주세요.",
        "메신저 대화와 JIRA 상태를 함께 보면 담당자별 진행상황 정리와 내일 확인 항목 도출에 도움이 됩니다.",
      ],
    },
  ];
}

function buildBodySectionsFromAiText(text) {
  const sections = [];
  let current = null;

  const pushCurrent = () => {
    if (!current) {
      return;
    }

    const items = current.items.length > 0 ? current.items : ["추가 확인 필요"];
    sections.push({ title: current.title, items });
    current = null;
  };

  splitTextIntoItems(text).forEach((line) => {
    const headingMatch = line.match(/^(?:##\s*)?\[?(일일 업무 요약|주요 완료 업무|진행 중 업무|지연\/이슈 사항|내일 예정 업무|지원 필요 사항|내부 공유 메모)\]?$/);
    if (headingMatch) {
      pushCurrent();
      current = { title: headingMatch[1], items: [] };
      return;
    }

    if (!current) {
      current = { title: "일일 업무 요약", items: [] };
    }

    current.items.push(sanitizeText(line.replace(/^[-*•]\s*/, "").trim()));
  });

  pushCurrent();

  const missingTitles = SECTION_TITLES.filter((title) => !sections.some((section) => section.title === title));
  missingTitles.forEach((title) => {
    sections.push({ title, items: ["추가 확인 필요"] });
  });

  return SECTION_TITLES.map((title) => sections.find((section) => section.title === title) || { title, items: ["추가 확인 필요"] });
}

async function fetchText(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`${path} 파일을 불러오지 못했습니다.`);
  }

  return response.text();
}

async function loadSampleFiles() {
  if (sampleChatText && sampleJiraText) {
    return { chat: sampleChatText, jira: sampleJiraText };
  }

  if (!sampleDataPromise) {
    sampleDataPromise = Promise.all([fetchText(SAMPLE_CHAT_PATH), fetchText(SAMPLE_JIRA_PATH)])
      .then(([chat, jira]) => {
        sampleChatText = chat;
        sampleJiraText = jira;
        return { chat, jira };
      })
      .catch((error) => {
        sampleDataPromise = null;
        throw error;
      });
  }

  return sampleDataPromise;
}

function renderSummaryTableHtml(rows) {
  if (!rows || rows.length === 0) {
    return '<div class="report-empty">업무 현황 요약표가 비어 있습니다.</div>';
  }

  const header = `
    <thead>
      <tr>
        <th>구분</th>
        <th>주요 내용</th>
        <th>담당자</th>
        <th>상태</th>
        <th>우선순위</th>
        <th>다음 조치</th>
      </tr>
    </thead>
  `;

  const body = rows
    .map((row) => {
      const rowClass = row.priority === "High" ? "priority-high" : "";
      return `
        <tr class="${rowClass}">
          <td>${escapeHtml(row.category)}</td>
          <td>${escapeHtml(row.mainContent)}</td>
          <td>${escapeHtml(row.owner)}</td>
          <td>${escapeHtml(row.status)}</td>
          <td><span class="priority-pill">${escapeHtml(row.priority)}</span></td>
          <td>${escapeHtml(row.nextAction)}</td>
        </tr>
      `;
    })
    .join("");

  return `<table class="summary-table">${header}<tbody>${body}</tbody></table>`;
}

function renderSummaryTableText(rows) {
  const headers = ["구분", "주요 내용", "담당자", "상태", "우선순위", "다음 조치"];
  const data = [headers, ...rows.map((row) => [row.category, row.mainContent, row.owner, row.status, row.priority, row.nextAction])];
  const widths = headers.map((_, index) => Math.max(...data.map((row) => String(row[index] || "").length), headers[index].length));

  const formatRow = (row) =>
    `| ${row
      .map((cell, index) => String(cell || "").padEnd(widths[index], " "))
      .join(" | ")} |`;

  const separator = `| ${widths.map((width) => "-".repeat(Math.max(width, 3))).join(" | ")} |`;
  return [formatRow(headers), separator, ...rows.map((row) => formatRow([row.category, row.mainContent, row.owner, row.status, row.priority, row.nextAction]))].join("\n");
}

function renderBodyHtml(sections) {
  if (!sections || sections.length === 0) {
    return '<div class="report-empty">일일 업무보고서 본문이 비어 있습니다.</div>';
  }

  return sections
    .map(
      (section) => `
        <section class="report-section">
          <h2 class="report-section-title">${escapeHtml(section.title)}</h2>
          <ul class="report-list">
            ${section.items
              .map((item) => `<li>${escapeHtml(item)}</li>`)
              .join("")}
          </ul>
        </section>
      `,
    )
    .join("");
}

function renderBodyText(sections) {
  return sections
    .map((section) => {
      const items = section.items.length > 0 ? section.items : ["추가 확인 필요"];
      return [`## ${section.title}`, ...items.map((item) => `- ${item}`)].join("\n");
    })
    .join("\n\n");
}

function buildExportText(report) {
  const lines = [];
  lines.push(`## ${report.title}`);
  lines.push(`작성일: ${report.dateIso}`);
  lines.push(`생성 시각: ${report.generatedAtLabel}`);
  lines.push("");
  lines.push("## 업무 현황 요약표");
  lines.push(renderSummaryTableText(report.summaryRows));
  lines.push("");
  lines.push("## 일일 업무보고서 본문");
  lines.push(renderBodyText(report.bodySections));
  lines.push("");
  lines.push(`생성 시각: ${report.generatedAtLabel}`);
  return lines.join("\n");
}

function buildReportPackage({ dateIso, summaryRows, bodySections, modeLabel, bodyText }) {
  const normalizedDateIso = normalizeDateIso(dateIso);
  const title = `SecureX일일 업무보고서 (${formatDisplayDate(normalizedDateIso)})`;
  const generatedAtLabel = formatGeneratedAt();
  const report = {
    dateIso: normalizedDateIso,
    title,
    generatedAtLabel,
    summaryRows,
    bodySections,
    modeLabel,
    bodyText,
  };

  report.exportText = buildExportText(report);
  return report;
}

function renderReport(report) {
  currentReport = report;
  els.reportTitle.textContent = report.title;
  els.reportGeneratedAt.textContent = `생성 시각: ${report.generatedAtLabel}`;
  els.reportFooter.textContent = `생성 시각: ${report.generatedAtLabel}`;
  els.summaryTableWrap.innerHTML = renderSummaryTableHtml(report.summaryRows);
  els.reportBody.innerHTML = renderBodyHtml(report.bodySections);
  setReportMode(report.modeLabel);
  setOutputMeta(`${report.modeLabel} · 표 ${report.summaryRows.length}건 · 본문 ${report.bodySections.length}개 섹션`);
  setStatus(TEXT.reportReady);
}

function renderEmptyReport() {
  currentReport = null;
  els.reportTitle.textContent = "SecureX일일 업무보고서";
  els.reportGeneratedAt.textContent = TEXT.footerIdle;
  els.reportFooter.textContent = TEXT.footerIdle;
  els.summaryTableWrap.innerHTML = `<div class="report-empty">${TEXT.outputEmpty}</div>`;
  els.reportBody.innerHTML = `<div class="report-empty">${TEXT.outputEmpty}</div>`;
  setReportMode(TEXT.outputModeReady);
  setOutputMeta(TEXT.waiting);
}

function loadLabels() {
  document.title = TEXT.title;
  els.title.textContent = TEXT.title;
  els.eyebrow.textContent = TEXT.eyebrow;
  els.tagline.textContent = TEXT.tagline;
  els.sectionInfo.textContent = TEXT.sectionInfo;
  els.sectionInput.textContent = TEXT.sectionInput;
  els.panelNote.textContent = TEXT.panelNote;
  els.apiKeyLabel.textContent = TEXT.apiKeyLabel;
  els.apiKeyInput.placeholder = TEXT.apiKeyPlaceholder;
  els.saveApiKeyBtn.textContent = TEXT.apiSave;
  els.deleteApiKeyBtn.textContent = TEXT.apiDelete;
  els.inputHint.textContent = TEXT.readyHint;
  els.dateLabel.textContent = TEXT.dateLabel;
  els.messengerLabel.textContent = TEXT.messengerLabel;
  els.jiraLabel.textContent = TEXT.jiraLabel;
  els.loadSampleBtn.textContent = TEXT.loadSample;
  els.localSampleBtn.textContent = TEXT.localSampleBtn;
  els.aiGenerateBtn.textContent = TEXT.aiGenerate;
  els.copyBtn.textContent = TEXT.copy;
  els.downloadBtn.textContent = TEXT.download;
  els.resetBtn.textContent = TEXT.reset;
  els.outputLabel.textContent = TEXT.outputLabel;
  els.outputTitle.textContent = TEXT.outputTitle;
  els.apiNotice.textContent = TEXT.apiNotice;
  els.apiKeyHint.textContent = TEXT.apiKeyNotShown;
  els.reportDate.setAttribute("aria-label", TEXT.dateLabel);
  els.messenger.setAttribute("aria-label", TEXT.messengerLabel);
  els.jira.setAttribute("aria-label", TEXT.jiraLabel);
  updateApiKeyStatus();
  renderEmptyReport();
}

async function populateSampleInputs() {
  const { chat, jira } = await loadSampleFiles();
  els.reportDate.value = todayString();
  els.messenger.value = chat;
  els.jira.value = jira;
  return { chat, jira };
}

async function loadSampleData() {
  try {
    await populateSampleInputs();
    setStatus(TEXT.sampleLoaded);
    setOutputMeta(TEXT.sampleLoaded);
  } catch {
    setStatus(TEXT.sampleFail);
  }
}

function generateLocalReport() {
  const dateIso = normalizeDateIso(els.reportDate.value);
  const chatEntries = parseChat(els.messenger.value);
  const tasks = parseCsv(els.jira.value);
  const summaryRows = buildSummaryRows(chatEntries, tasks, dateIso);
  const bodySections = buildLocalBodySections(chatEntries, tasks, summaryRows, dateIso);
  const report = buildReportPackage({
    dateIso,
    summaryRows,
    bodySections,
    modeLabel: TEXT.outputModeLocal,
    bodyText: renderBodyText(bodySections),
  });

  renderReport(report);
}

async function generateLocalSampleReport() {
  try {
    await populateSampleInputs();
    generateLocalReport();
    setStatus(TEXT.sampleGenerated);
  } catch {
    setStatus(TEXT.localSampleFail);
  }
}

function buildAiPrompt(dateText, chatText, jiraText) {
  const reportDate = normalizeDateIso(dateText);

  return [
    "당신은 SecureX 기술지원팀의 팀장 보고용 일일 업무보고서를 작성하는 도우미입니다.",
    `작성일은 ${reportDate}입니다.`,
    "메신저 대화와 JIRA 업무 데이터를 함께 분석해 업무보고서 본문을 작성해 주세요.",
    "반드시 아래 구조를 정확히 사용해 주세요.",
    "[일일 업무 요약]",
    "[주요 완료 업무]",
    "[진행 중 업무]",
    "[지연/이슈 사항]",
    "[내일 예정 업무]",
    "[지원 필요 사항]",
    "[내부 공유 메모]",
    "각 섹션은 팀장에게 공유할 수 있는 업무보고서 톤으로 간결하고 실무적으로 작성해 주세요.",
    "입력 데이터에 없는 사실은 추측하지 말고 '추가 확인 필요'라고 표시해 주세요.",
    "고객명, 계정, IP, 내부 URL, API Key 같은 민감정보는 그대로 노출하지 말고 '마스킹 필요'라고 표시해 주세요.",
    "완료 업무, 진행 중 업무, 지연/이슈 업무, 내일 예정 업무, 지원 필요 사항을 모두 반영해 주세요.",
    "각 섹션 아래에는 가능하면 글머리표 형식으로 작성해 주세요.",
    "",
    "메신저 대화 내용:",
    chatText || "추가 확인 필요",
    "",
    "JIRA 업무 데이터:",
    jiraText || "추가 확인 필요",
  ].join("\n");
}

function extractResponseText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const chunks = [];
  const output = Array.isArray(data?.output) ? data.output : [];

  output.forEach((item) => {
    const content = Array.isArray(item?.content) ? item.content : [];
    content.forEach((part) => {
      if (typeof part?.text === "string") {
        chunks.push(part.text);
      }

      if (typeof part?.output_text === "string") {
        chunks.push(part.output_text);
      }
    });
  });

  return chunks.join("\n").trim();
}

function getApiErrorMessage(responseStatus) {
  if (responseStatus === 401 || responseStatus === 403) {
    return TEXT.apiAuthError;
  }

  return TEXT.apiRequestFail;
}

async function requestAiReport() {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(TEXT.apiMissing);
  }

  setStatus(TEXT.aiLoading);
  setReportMode(TEXT.outputModeAi);

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL_NAME,
      input: buildAiPrompt(els.reportDate.value, els.messenger.value, els.jira.value),
    }),
  });

  if (!response.ok) {
    throw new Error(getApiErrorMessage(response.status));
  }

  const data = await response.json();
  const reportText = extractResponseText(data);

  if (!reportText) {
    throw new Error(TEXT.apiResponseMissing);
  }

  return reportText;
}

async function generateAiReport() {
  els.aiGenerateBtn.disabled = true;

  try {
    const dateIso = normalizeDateIso(els.reportDate.value);
    const chatEntries = parseChat(els.messenger.value);
    const tasks = parseCsv(els.jira.value);
    const summaryRows = buildSummaryRows(chatEntries, tasks, dateIso);
    const aiText = await requestAiReport();
    const bodySections = buildBodySectionsFromAiText(aiText);
    const report = buildReportPackage({
      dateIso,
      summaryRows,
      bodySections,
      modeLabel: TEXT.outputModeAi,
      bodyText: aiText,
    });

    renderReport(report);
  } catch (error) {
    setReportMode(TEXT.outputModeReady);
    setOutputMeta(TEXT.apiReportFail);
    setStatus(error instanceof Error ? error.message : TEXT.apiReportFail);
  } finally {
    els.aiGenerateBtn.disabled = false;
  }
}

function saveApiKey() {
  const rawValue = els.apiKeyInput.value.trim();
  if (!rawValue) {
    deleteStoredApiKey();
    updateApiKeyStatus();
    setStatus(TEXT.apiUnset);
    return;
  }

  setStoredApiKey(rawValue);
  els.apiKeyInput.value = "";
  updateApiKeyStatus();
  setStatus(TEXT.apiStored);
}

function deleteApiKey() {
  deleteStoredApiKey();
  els.apiKeyInput.value = "";
  updateApiKeyStatus();
  setStatus(TEXT.apiDeleted);
}

function getCurrentReportText() {
  return currentReport ? currentReport.exportText : "";
}

async function copyReport() {
  const text = getCurrentReportText();
  if (!text) {
    setStatus(TEXT.copyEmpty);
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    setStatus(TEXT.copied);
  } catch {
    const tempArea = document.createElement("textarea");
    tempArea.value = text;
    tempArea.setAttribute("readonly", "true");
    tempArea.style.position = "fixed";
    tempArea.style.left = "-9999px";
    document.body.appendChild(tempArea);
    tempArea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(tempArea);
    setStatus(copied ? TEXT.copied : TEXT.copyFail);
  }
}

function downloadTxt() {
  const text = getCurrentReportText();
  if (!text) {
    setStatus(TEXT.copyEmpty);
    return;
  }

  const dateIso = currentReport ? currentReport.dateIso : normalizeDateIso(els.reportDate.value);
  const fileName = `daily_report_${dateIso}.txt`;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  setStatus(`${fileName} 파일을 다운로드했습니다.`);
}

function resetForm() {
  els.reportDate.value = todayString();
  els.messenger.value = "";
  els.jira.value = "";
  els.apiKeyInput.value = "";
  renderEmptyReport();
  setStatus(TEXT.readyHint);
}

function init() {
  loadLabels();
  els.reportDate.value = todayString();
  els.apiKeyInput.value = "";

  els.loadSampleBtn.addEventListener("click", loadSampleData);
  els.localSampleBtn.addEventListener("click", generateLocalSampleReport);
  els.aiGenerateBtn.addEventListener("click", generateAiReport);
  els.saveApiKeyBtn.addEventListener("click", saveApiKey);
  els.deleteApiKeyBtn.addEventListener("click", deleteApiKey);
  els.copyBtn.addEventListener("click", copyReport);
  els.downloadBtn.addEventListener("click", downloadTxt);
  els.resetBtn.addEventListener("click", resetForm);

  updateApiKeyStatus();
  renderEmptyReport();
  setStatus(TEXT.readyHint);
}

init();
