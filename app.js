const state = {
  currentScreen: "home",
  selectedDay: "2026-06-07",
  breakWeek: false,
  toastTimer: null,
  currentUserId: "chen-yu",
  calendar: {
    semesterStart: "2026-03-02",
    semesterEnd: "2026-07-05",
    breakRanges: [
      { start: "2026-07-06", end: "2026-08-30", label: "暑假" },
    ],
    suspendedDates: ["2026-06-21"],
  },
  players: [
    { id: "chen-yu", name: "陈宇", role: "QB", total: 18, major: 12, small: 6 },
    { id: "ajie", name: "阿杰", role: "RB", total: 14, major: 10, small: 4 },
    { id: "xiaolin", name: "小林", role: "WR", total: 20, major: 13, small: 7 },
    { id: "dayu", name: "大宇", role: "LB", total: 13, major: 9, small: 4 },
    { id: "haozi", name: "浩子", role: "OL", total: 11, major: 8, small: 3 },
  ],
  sessions: [
    {
      id: "major-0607",
      date: "2026-06-07",
      week: 6,
      type: "major",
      title: "教学周周日大训练",
      place: "同济大学四平校区",
      time: "09:00",
      settled: false,
      records: {
        "chen-yu": "not-responded",
        ajie: "arrived",
        xiaolin: "leave",
        dayu: "not-responded",
        haozi: "arrived",
      },
    },
    {
      id: "small-0610",
      date: "2026-06-10",
      week: 6,
      type: "small",
      title: "传接球小训练",
      place: "同济大学四平校区",
      time: "19:30",
      settled: false,
      records: {
        "chen-yu": "effective",
        ajie: "effective",
        xiaolin: "not-responded",
        dayu: "effective",
        haozi: "leave",
      },
    },
  ],
  penalties: [
    { id: "p-001", playerId: "dayu", sessionId: "major-0531", status: "owed", reason: "第 5 周大训练未请假缺勤" },
    { id: "p-002", playerId: "ajie", sessionId: "small-0527", status: "settled", reason: "小训练未请假缺勤" },
  ],
  history: [
    { date: "2026-05-31", title: "第 5 周大训练", result: "有效出勤" },
    { date: "2026-05-27", title: "防守组小训练", result: "有效出勤" },
    { date: "2026-05-24", title: "第 4 周大训练", result: "已请假" },
  ],
};

const statusLabel = {
  "not-responded": "未响应",
  leave: "已请假",
  arrived: "已到场待确认",
  effective: "有效出勤",
  absent: "未请假缺勤",
};

const statusClass = {
  "not-responded": "",
  leave: "green",
  arrived: "blue",
  effective: "green",
  absent: "red",
};

const playerById = (id) => state.players.find((player) => player.id === id);
const currentSession = () => state.sessions.find((session) => session.id === "major-0607");
const currentUser = () => playerById(state.currentUserId);
const currentRecord = () => currentSession().records[state.currentUserId];

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return `${String(date.getMonth() + 1).padStart(2, "0")}月${String(date.getDate()).padStart(2, "0")}日`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function setScreen(screen, updateHash = true) {
  state.currentScreen = screen;
  document.querySelectorAll(".screen").forEach((node) => {
    node.classList.toggle("is-active", node.dataset.screen === screen);
  });
  document.querySelectorAll(".nav-item").forEach((node) => {
    node.classList.toggle("is-active", node.dataset.nav === screen);
  });
  if (updateHash && location.hash.slice(1) !== screen) {
    history.replaceState(null, "", `#${screen}`);
  }
}

function statusCounts(session) {
  const records = Object.values(session.records);
  return {
    leave: records.filter((value) => value === "leave").length,
    arrived: records.filter((value) => value === "arrived").length,
    effective: records.filter((value) => value === "effective").length,
    missing: records.filter((value) => value === "not-responded" || value === "absent").length,
  };
}

function owedPenalties() {
  return state.penalties.filter((penalty) => penalty.status === "owed");
}

function userOwedPenalties(playerId = state.currentUserId) {
  return owedPenalties().filter((penalty) => penalty.playerId === playerId);
}

function renderStatusStrip() {
  const counts = statusCounts(currentSession());
  document.getElementById("statusStrip").innerHTML = `
    <div class="status-chip"><strong>${counts.arrived}</strong><span>待确认</span></div>
    <div class="status-chip"><strong>${counts.leave}</strong><span>已请假</span></div>
    <div class="status-chip"><strong>${owedPenalties().length}</strong><span>欠水箱</span></div>
  `;
}

function renderHome() {
  const session = currentSession();
  const record = currentRecord();
  const counts = statusCounts(session);
  document.getElementById("heroTitle").textContent = session.title;
  document.getElementById("heroMeta").textContent = `${session.place} · ${formatDate(session.date)} ${session.time}`;
  document.getElementById("weekLabel").textContent = `第 ${session.week} 周`;

  document.getElementById("myStateCard").innerHTML = `
    <div class="state-line">
      <div>
        <p class="eyebrow">我的本场状态</p>
        <h3>${currentUser().name} · ${currentUser().role}</h3>
        <p class="muted">${record === "arrived" ? "已完成定位签到，训练后等待管理员确认有效出勤。" : "请假自动通过；签到只算到场证据。"}</p>
      </div>
      <span class="state-badge ${statusClass[record]}">${statusLabel[record]}</span>
    </div>
  `;

  document.querySelector('[data-action="request-leave"]').disabled = record !== "not-responded";
  document.querySelector('[data-action="check-in"]').disabled = record === "leave" || record === "effective" || record === "arrived";

  const owed = owedPenalties().length;
  document.getElementById("waterSummary").textContent = `待补交 ${owed} 箱`;
  document.getElementById("reservoirHome").innerHTML = owed
    ? owedPenalties().slice(0, 6).map((penalty) => `<div class="water-crate">${playerById(penalty.playerId).name}</div>`).join("")
    : `<div class="score-tile" style="grid-column:1 / -1"><strong>0</strong><span>当前没有待补交水箱</span></div>`;

  document.getElementById("sessionOverview").innerHTML = `
    <div class="score-tile"><strong>${counts.arrived}</strong><span>到场待确认</span></div>
    <div class="score-tile"><strong>${counts.leave}</strong><span>自动请假</span></div>
    <div class="score-tile"><strong>${counts.missing}</strong><span>欠水风险</span></div>
  `;
}

function isBreakDate(dateString) {
  if (state.breakWeek && dateString >= "2026-06-15" && dateString <= "2026-06-21") return true;
  if (state.calendar.suspendedDates.includes(dateString)) return true;
  return state.calendar.breakRanges.some((range) => dateString >= range.start && dateString <= range.end);
}

function isTeachingDate(dateString) {
  return dateString >= state.calendar.semesterStart && dateString <= state.calendar.semesterEnd && !isBreakDate(dateString);
}

function sessionOnDate(dateString) {
  return state.sessions.find((session) => session.date === dateString);
}

function renderCalendar() {
  const grid = document.getElementById("calendarGrid");
  const cells = [];
  const firstDayOffset = 0;
  for (let i = 0; i < firstDayOffset; i += 1) cells.push(`<button class="day is-muted" type="button" disabled></button>`);
  for (let day = 1; day <= 30; day += 1) {
    const date = `2026-06-${String(day).padStart(2, "0")}`;
    const session = sessionOnDate(date);
    const classes = ["day"];
    if (!isTeachingDate(date)) classes.push("is-muted");
    if (session?.type === "major") classes.push("is-major");
    if (session?.type === "small") classes.push("is-small");
    if (date === "2026-06-04") classes.push("is-today");
    if (date === state.selectedDay) classes.push("is-selected");
    const label = session ? (session.type === "major" ? "大训" : "小训") : (isTeachingDate(date) ? "" : "假期");
    cells.push(`
      <button class="${classes.join(" ")}" type="button" data-day="${date}">
        <b>${day}</b>
        <small>${label}</small>
      </button>
    `);
  }
  grid.innerHTML = cells.join("");
  renderDayDetail();
}

function renderDayDetail() {
  const detail = document.getElementById("dayDetail");
  const session = sessionOnDate(state.selectedDay);
  if (!isTeachingDate(state.selectedDay)) {
    detail.innerHTML = `
      <p class="eyebrow">${formatDate(state.selectedDay)}</p>
      <h3>非教学周 / 停课日</h3>
      <p class="muted">这一天不会自动生成周日大训练。管理员仍可按需要手动创建小训练。</p>
    `;
    return;
  }
  if (!session) {
    detail.innerHTML = `
      <p class="eyebrow">${formatDate(state.selectedDay)}</p>
      <h3>暂无训练</h3>
      <p class="muted">教学周内的普通日期不自动生成训练，管理员可以创建小训练。</p>
    `;
    return;
  }
  const counts = statusCounts(session);
  detail.innerHTML = `
    <p class="eyebrow">${session.type === "major" ? "教学周大训练" : "日常小训练"}</p>
    <h3>${session.title}</h3>
    <p class="muted">${session.place} · ${session.time}</p>
    <div class="mini-scoreboard" style="margin-top:12px">
      <div class="score-tile"><strong>${counts.leave}</strong><span>请假</span></div>
      <div class="score-tile"><strong>${counts.arrived}</strong><span>待确认</span></div>
      <div class="score-tile"><strong>${counts.missing}</strong><span>风险</span></div>
    </div>
  `;
}

function renderWaterBoard() {
  const owed = owedPenalties();
  const latest = owed[0];
  document.getElementById("wantedCard").innerHTML = latest ? `
    <div class="wanted-player">
      <div class="pixel-mugshot">${playerById(latest.playerId).role}</div>
      <div>
        <p class="eyebrow">像素通缉令</p>
        <h2>${playerById(latest.playerId).name} 欠水一箱</h2>
        <p class="muted">${latest.reason}。请管理员核销后从待补交榜移除。</p>
      </div>
    </div>
  ` : `
    <div class="wanted-player">
      <div class="pixel-mugshot">OK</div>
      <div>
        <p class="eyebrow">队伍水库</p>
        <h2>今天没有通缉令</h2>
        <p class="muted">所有水箱都已核销，训练秩序很清爽。</p>
      </div>
    </div>
  `;
  document.getElementById("waterBoardCount").textContent = `${owed.length} 箱待补交`;
  document.getElementById("waterList").innerHTML = state.players.map((player) => {
    const crates = userOwedPenalties(player.id).length;
    return `
      <div class="person-row">
        <div>
          <strong>${player.name} · ${player.role}</strong>
          <p>${crates ? "个人记录挂水箱 icon，等待管理员核销。" : "当前没有待补交水箱。"}</p>
        </div>
        <div class="inline-crates">${crates ? Array.from({ length: crates }, () => `<span class="tiny-crate"></span>`).join("") : `<span class="tag">清白</span>`}</div>
      </div>
    `;
  }).join("");
}

function renderAdmin() {
  const session = currentSession();
  const pendingIds = Object.entries(session.records).filter(([, status]) => status === "arrived").map(([id]) => id);
  document.getElementById("pendingCount").textContent = `${pendingIds.length} 人待确认`;
  document.getElementById("rosterList").innerHTML = state.players.map((player) => {
    const status = session.records[player.id];
    return `
      <div class="person-row">
        <div>
          <strong>${player.name} · ${player.role}</strong>
          <p>${statusLabel[status]}</p>
        </div>
        <button class="mini-button" type="button" data-action="confirm-one" data-player="${player.id}" ${status !== "arrived" ? "disabled" : ""}>确认</button>
      </div>
    `;
  }).join("");
  document.querySelector('[data-action="settle-session"]').disabled = session.settled;

  const rows = state.penalties.map((penalty) => `
    <div class="admin-water-row">
      <div>
        <strong>${playerById(penalty.playerId).name} · ${penalty.status === "owed" ? "待补交" : penalty.status === "settled" ? "已核销" : "已免除"}</strong>
        <p>${penalty.reason}</p>
      </div>
      <button class="mini-button" type="button" data-action="settle-penalty" data-penalty="${penalty.id}" ${penalty.status !== "owed" ? "disabled" : ""}>核销</button>
    </div>
  `).join("");
  document.getElementById("adminWaterList").innerHTML = rows || `<div class="person-row"><strong>暂无罚水记录</strong><span class="tag">OK</span></div>`;
}

function renderStats() {
  const user = currentUser();
  const owed = userOwedPenalties(user.id).length;
  document.getElementById("profilePenalty").textContent = owed ? `当前待补交 ${owed} 箱水` : "当前无待补交水箱";
  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card"><strong>${user.total}</strong><span>总出勤</span></div>
    <div class="stat-card"><strong>${user.major}</strong><span>大训练</span></div>
    <div class="stat-card"><strong>${user.small}</strong><span>小训练</span></div>
  `;
  document.getElementById("historyList").innerHTML = state.history.map((item) => `
    <div class="history-row">
      <div>
        <strong>${item.title}</strong>
        <p>${item.date}</p>
      </div>
      <span class="state-badge ${item.result === "有效出勤" ? "green" : ""}">${item.result}</span>
    </div>
  `).join("");
}

function renderAll() {
  renderStatusStrip();
  renderHome();
  renderCalendar();
  renderWaterBoard();
  renderAdmin();
  renderStats();
}

function requestLeave() {
  const session = currentSession();
  if (session.records[state.currentUserId] !== "not-responded") return;
  session.records[state.currentUserId] = "leave";
  showToast("请假已自动通过，本场不会进入欠水风险。");
  renderAll();
}

function checkIn() {
  const session = currentSession();
  if (session.records[state.currentUserId] !== "not-responded") return;
  session.records[state.currentUserId] = "arrived";
  showToast("定位签到成功：已到场，等待管理员确认有效出勤。");
  renderAll();
}

function confirmPlayer(playerId) {
  const session = currentSession();
  if (session.records[playerId] === "arrived") {
    session.records[playerId] = "effective";
    const player = playerById(playerId);
    player.total += 1;
    player.major += 1;
    if (playerId === state.currentUserId) {
      state.history.unshift({ date: session.date, title: session.title, result: "有效出勤" });
    }
    showToast(`${player.name} 已确认有效出勤。`);
    renderAll();
  }
}

function confirmAll() {
  const session = currentSession();
  Object.entries(session.records).forEach(([playerId, status]) => {
    if (status === "arrived") confirmPlayer(playerId);
  });
  showToast("已批量确认所有到场待确认队员。");
}

function settleSession() {
  const session = currentSession();
  if (session.settled) return;
  Object.entries(session.records).forEach(([playerId, status]) => {
    if (status === "not-responded") {
      session.records[playerId] = "absent";
      state.penalties.unshift({
        id: `p-${Date.now()}-${playerId}`,
        playerId,
        sessionId: session.id,
        status: "owed",
        reason: `第 ${session.week} 周大训练未请假缺勤`,
      });
    }
  });
  session.settled = true;
  showToast("本场已结算：未请假且未有效出勤者已生成一箱水。");
  renderAll();
}

function settlePenalty(penaltyId) {
  const penalty = state.penalties.find((item) => item.id === penaltyId);
  if (!penalty || penalty.status !== "owed") return;
  penalty.status = "settled";
  showToast(`${playerById(penalty.playerId).name} 的一箱水已核销。`);
  renderAll();
}

function createSmallTraining() {
  if (state.sessions.some((session) => session.id === "small-0617")) {
    showToast("小训练已创建。");
    return;
  }
  state.sessions.push({
    id: "small-0617",
    date: "2026-06-17",
    week: 7,
    type: "small",
    title: "冲刺脚步小训练",
    place: "同济大学四平校区",
    time: "20:00",
    settled: false,
    records: {
      "chen-yu": "not-responded",
      ajie: "not-responded",
      xiaolin: "not-responded",
      dayu: "not-responded",
      haozi: "not-responded",
    },
  });
  state.selectedDay = "2026-06-17";
  setScreen("calendar");
  showToast("已创建 06月17日小训练。");
  renderAll();
}

function toggleBreakWeek() {
  state.breakWeek = !state.breakWeek;
  showToast(state.breakWeek ? "已模拟 06月15日-21日为非教学周。" : "已恢复第 7 周为教学周。");
  renderAll();
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-nav]");
  if (nav) {
    setScreen(nav.dataset.nav);
    return;
  }

  const day = event.target.closest("[data-day]");
  if (day) {
    state.selectedDay = day.dataset.day;
    renderCalendar();
    return;
  }

  const action = event.target.closest("[data-action]");
  if (!action) return;
  const actionName = action.dataset.action;
  if (actionName === "request-leave") requestLeave();
  if (actionName === "check-in") checkIn();
  if (actionName === "go-admin") setScreen("admin");
  if (actionName === "confirm-one") confirmPlayer(action.dataset.player);
  if (actionName === "confirm-all") confirmAll();
  if (actionName === "settle-session") settleSession();
  if (actionName === "settle-penalty") settlePenalty(action.dataset.penalty);
  if (actionName === "create-small") createSmallTraining();
  if (actionName === "toggle-break") toggleBreakWeek();
});

renderAll();

const initialScreen = location.hash.slice(1);
if (["home", "calendar", "water", "admin", "stats"].includes(initialScreen)) {
  setScreen(initialScreen, false);
}

window.addEventListener("hashchange", () => {
  const nextScreen = location.hash.slice(1);
  if (["home", "calendar", "water", "admin", "stats"].includes(nextScreen)) {
    setScreen(nextScreen, false);
  }
});
