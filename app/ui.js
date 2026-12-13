const $ = (id) => document.getElementById(id);
const modal = $("modal"),
  root = $("root");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const { money, roles, stages } = OPC;
const paths = {
  home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  team: "M15 21v-2a6 5 0 0 0-12 0v2 M13 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0 M16 4q6 3 0 7 M17 14q5 1 5 7",
  review: "M5 4h14v17H5zM9 2h6v4H9z M8 13l3 3 5-6",
  archive: "M3 6h7l2 2h9v12H3z M3 6V4h7l2 2",
  cost: "M3 7h18v13H3zM3 7V4h15v3M21 11h-6v5h6",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 0-1 2 M12 17h.01",
  plus: "M12 4v16M4 12h16",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  play: "M6 4v16l13-8z",
  pause: "M8 5v14M16 5v14",
  check: "M5 12l5 5L20 6",
  close: "M6 6l12 12M6 18 18 6",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  down: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
};
const icon = (key, n = 18) =>
  '<svg width="' +
  n +
  '" height="' +
  n +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[key] +
  '"/></svg>';
function avatar(i) {
  const [bg, shirt, hair, cut] = [
    [
      "#ffe6d9",
      "#ee8664",
      "#58352f",
      "M10 34Q4 6 23 6Q42 7 37 36L32 31V19L17 13L13 23V34Z",
    ],
    [
      "#dceaff",
      "#5481e9",
      "#242139",
      "M12 24L9 12L16 13L14 7Q39 2 36 24L30 15Q22 20 14 17Z",
    ],
    [
      "#e8dfff",
      "#8563d8",
      "#322039",
      "M8 34V21Q9 4 24 6Q41 6 39 34L33 35V21L25 14L23 19L14 20L14 34Z",
    ],
  ][i];
  return (
    '<svg width="44" height="44" viewBox="0 0 48 48" style="border-radius:50%"><rect width="48" height="48" fill="' +
    bg +
    '"/><path fill="' +
    shirt +
    '" d="M2 53Q5 33 24 33Q43 33 46 53Z"/><rect x="20" y="29" width="8" height="9" rx="4" fill="#efac81"/><ellipse cx="23.5" cy="22" rx="11" ry="13" fill="#ffcca6"/><path fill="' +
    hair +
    '" d="' +
    cut +
    '"/><circle cx="19" cy="23" r="1.2"/><circle cx="28" cy="23" r="1.2"/><path d="M21 28q3 3 6 0" fill="none" stroke="#a05245" stroke-linecap="round"/></svg>'
  );
}
const pages = {
  home: "项目工作台",
  team: "人事中心",
  review: "验收中心",
  archive: "成果仓库",
  cost: "成本中心",
  help: "使用说明",
};
const btn = (id, label, cls = "", ico = "") =>
  '<button type="button" class="' +
  cls +
  '" data-do="' +
  id +
  '">' +
  (ico ? icon(ico, 16) : "") +
  label +
  "</button>";
const tag = (txt, cls = "") =>
  '<span class="tag ' + cls + '">' + txt + "</span>";
const time = (s) => new Date(s).toLocaleTimeString("zh-CN", { hour12: false });
const key = "opc-v01-local";
let projects,
  volatile = false;
try {
  projects = JSON.parse(localStorage.getItem(key) || "null");
} catch {
  volatile = true;
}
if (!projects?.length) projects = [OPC.create()];
let p = projects[0],
  page = "home",
  timer = null,
  version = 0;
function stop() {
  clearInterval(timer);
  timer = null;
}
function save() {
  if (volatile) return;
  try {
    localStorage.setItem(key, JSON.stringify(projects));
  } catch {
    volatile = true;
    stop();
    alert("浏览器存储不可用，请下载报告备份。");
  }
}
function dialog(title, body) {
  modal.innerHTML =
    '<div class="between"><h2>' +
    title +
    "</h2>" +
    btn("dismiss", "关闭", "plain", "close") +
    "</div>" +
    body;
  modal.showModal();
}
function team(details = false) {
  return roles
    .map(([name, job, desc, tools], i) => {
      const ready = i < p.ready;
      const status = p.closed
        ? "已离岗"
        : ready
          ? p.paused
            ? "待命"
            : p.stage === 4
              ? "待验收"
              : (p.stage === 2 && p.step === i) || (p.stage === 3 && i === 2)
                ? "工作中"
                : "已就绪"
          : p.paused === "质检员缺岗"
            ? "待补岗"
            : p.stage === 0
              ? "拟聘"
              : "试岗中";
      return (
        '<div class="person">' +
        avatar(i) +
        "<div><strong>" +
        name +
        '</strong><span class="role">' +
        job +
        "</span><small>" +
        desc +
        "</small>" +
        (details ? "<small>权限范围 · " + tools + "</small>" : "") +
        "</div>" +
        tag(status, ready ? "good" : p.paused ? "warn" : "") +
        "</div>"
      );
    })
    .join("");
}
function events() {
  return (
    '<div class="timeline">' +
    p.events
      .map(
        (e) =>
          '<div class="event">' +
          esc(e.text) +
          "<br><time>" +
          time(e.at) +
          "</time></div>",
      )
      .join("") +
    "</div>"
  );
}
function table(rows) {
  return (
    '<div class="scroll"><table><thead><tr><th>证据</th><th>计价规则</th><th>工单导出</th>' +
    (rows[0].cost != null ? "<th>月费</th><th>结论</th>" : "") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (r) =>
          "<tr><td>" +
          r.id +
          "</td><td>" +
          r.terms +
          "</td><td>" +
          (r.export ? "支持" : "不支持") +
          "</td>" +
          (r.cost != null
            ? "<td>" + money(r.cost) + "</td><td>" + r.reason + "</td>"
            : "") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
const brief = (x) =>
  "比较 3 款客服工具 · " +
  x.seats +
  " 人使用 · 月预算 " +
  money(x.limit) +
  (x.need ? " · 必须支持工单导出" : " · 导出不限");
function controls() {
  if (p.paused) return btn("resume", "处理并恢复", "primary", "play");
  if (p.stage >= 4)
    return btn(
      p.closed ? "receipt" : "review",
      OPC.actions[p.stage],
      "primary",
      "review",
    );
  return timer
    ? btn("stop", "暂停演示", "primary", "pause")
    : btn(
        "next",
        p.stage === 2
          ? p.step
            ? "生成报告"
            : "摘录报价"
          : OPC.actions[p.stage],
        "primary",
        "arrow",
      ) + btn("auto", "自动运行", "", "play");
}
function home() {
  const stepper = stages
    .map(
      (s, i) =>
        (i ? '<i class="' + (p.stage >= i ? "done" : "") + '"></i>' : "") +
        '<span class="' +
        (p.stage > i || p.closed ? "done" : p.stage === i ? "current" : "") +
        '"><b>' +
        (p.stage > i || p.closed ? icon("check", 14) : i + 1) +
        "</b>" +
        s +
        "</span>",
    )
    .join("");
  return (
    '<section class="card hero"><div class="banner"><div class="copy"><div class="row">' +
    tag(
      p.closed
        ? p.closed.result
        : p.paused
          ? "已暂停"
          : stages[p.stage] + (p.stage === 4 ? "" : "中"),
      p.closed ? "good" : p.paused ? "warn" : "",
    ) +
    "<small>项目 #" +
    String(projects.length).padStart(3, "0") +
    "</small></div><h2>" +
    esc(p.title) +
    "</h2><p>" +
    brief(p) +
    '</p><div class="actions">' +
    controls() +
    btn("details", "需求详情", "plain") +
    "</div></div></div>" +
    (p.paused
      ? '<div class="notice between">' +
        esc(p.paused) +
        " · " +
        esc(p.events[0].text) +
        "</div>"
      : "") +
    '<div class="steps">' +
    stepper +
    "</div></section>" +
    '<div class="grid"><section class="card pad"><div class="between"><h2>项目团队 <small> · ' +
    p.ready +
    " / 3 人</small></h2>" +
    btn("team", "人事中心", "plain", "team") +
    "</div>" +
    team() +
    "</section>" +
    '<section class="card pad"><div class="between"><h2>工作动态</h2>' +
    btn("log", "全部记录", "plain", "clock") +
    "</div>" +
    events() +
    "</section></div>" +
    '<div class="card pad stack"><div class="between"><h2>模拟执行费用</h2>' +
    btn("cost", money(p.spent) + " / " + money(p.budget), "plain", "cost") +
    "</div></div>"
  );
}
function report(x, v) {
  const r = v.rows.find((r) => r.id === v.best);
  return (
    '<div class="between"><h2>' +
    esc(x.title) +
    " · V" +
    v.number +
    "</h2>" +
    tag("质检通过", "good") +
    '</div><p class="muted">' +
    brief(x) +
    "</p>" +
    table(v.rows) +
    '<div class="info">' +
    (r
      ? "<strong>推荐 " +
        r.id +
        "</strong> · 月费 " +
        money(r.cost) +
        "，满足要求且月费最低。" +
        (v.number > 1 ? " 每月预算余量 " + money(x.limit - r.cost) + "。" : "")
      : "没有满足全部条件的方案，请调整需求。") +
    "</div>" +
    (v.note
      ? "<p>老板批注 · " +
        esc(v.note) +
        "</p><small>模拟返工已重新核算并列出余量。其他自由文本仅作记录。</small>"
      : "")
  );
}
function receipt(x) {
  const c = x.closed;
  return (
    '<div class="info"><strong>' +
    c.result +
    " · 团队已解散</strong><p>" +
    new Date(c.at).toLocaleString("zh-CN") +
    " · 模拟支出 " +
    money(c.spent) +
    "</p><p>运行 " +
    c.active +
    " · 排队 " +
    c.queued +
    " · 定时唤醒 " +
    c.wakeups +
    " · 有效授权 " +
    c.grants +
    "</p><small>项目 " +
    x.id +
    " · 本机模拟回执</small></div>"
  );
}
function review() {
  const v = p.versions[version - 1] || p.versions.at(-1);
  if (!v)
    return (
      '<div class="card pad"><h2>尚无交付版本</h2><p class="info">独立质检通过后，报告会出现在这里。</p>' +
      btn("home", "返回工作台") +
      "</div>"
    );
  const can = p.stage === 4 && v.number === p.versions.length;
  return (
    '<section class="card pad"><div class="actions">' +
    p.versions
      .map((a) =>
        btn(
          "v" + a.number,
          "V" + a.number,
          a.number === v.number ? "primary" : "",
        ),
      )
      .join("") +
    "</div><br>" +
    report(p, v) +
    (p.closed ? receipt(p) : "") +
    '<div class="actions">' +
    (can
      ? btn("approve", "验收并解散", "primary", "check") +
        btn("reject", "驳回修改")
      : "") +
    btn("txt0-" + v.number, "下载报告", "", "down") +
    btn("download0", "下载项目记录", "", "down") +
    btn("home", "返回工作台", "plain") +
    "</div></section>"
  );
}
function other() {
  if (page === "team")
    return (
      '<div class="card pad"><h2>AI 人事 · 用人计划</h2><div class="info">调研和核算分工，质检独立复算。三人通过试岗后才开工，每人只获得本项目所需的模拟权限。</div>' +
      team(true) +
      btn("home", "返回工作台") +
      "</div>"
    );
  if (page === "review") return review();
  if (page === "archive")
    return (
      projects
        .map((x, i) =>
          x.closed
            ? '<section class="card pad">' +
              (x.closed.version
                ? report(x, x.versions.at(-1))
                : "<h2>" + esc(x.title) + "</h2>") +
              receipt(x) +
              (x.closed.version
                ? btn(
                    "txt" + i + "-" + x.closed.version,
                    "下载报告",
                    "",
                    "down",
                  )
                : "") +
              btn("download" + i, "下载项目记录", "", "down") +
              "</section>"
            : "",
        )
        .join("") ||
      '<div class="card pad">暂无归档。验收或取消项目后，解散回执将保存在这里。</div>'
    );
  if (page === "cost")
    return (
      '<div class="card pad"><h2>项目模拟费用 · ' +
      money(p.spent) +
      " / " +
      money(p.budget) +
      '</h2><div class="bar"><div style="width:' +
      (100 * p.spent) / p.budget +
      '%"></div></div><div class="info">剩余 ' +
      money(p.budget - p.spent) +
      " · 下一步 " +
      money(OPC.cost(p)) +
      "</div><p>摘录报价 ¥0.60 / 次，生成报告 ¥1.20 / 次，独立质检 ¥0.40 / 次。免费模拟，不会产生真实账单。</p><p>采购月预算 " +
      money(p.limit) +
      " 单独计算。</p><br>" +
      btn("home", "返回工作台") +
      "</div>"
    );
  return (
    '<div class="card pad"><h2>OPC v0.1 · 本机模拟</h2><div class="info">点击「自动运行」可直接走到老板验收，也可以逐步推进。验收前可驳回并添加批注。通过后项目会归档并解散团队。</div><p>本版固定为三款客服工具比价。新建需求时可改变人数、预算、导出要求，并注入缺岗或错误报价。模拟员工按规则执行，不调用真实模型或外部工具。</p><br><p>切换页面时自动演示会继续，暂停请回到工作台。同时仅运行一个项目。数据保存在当前浏览器，刷新后需手动继续。切换浏览器或清除站点数据会失去记录，请及时下载备份。请勿在多个标签页同时编辑。</p><br>' +
    btn("home", "返回工作台", "primary") +
    "</div>"
  );
}
function render() {
  const nav = (keys) =>
    "<nav>" +
    keys.map((k) => btn(k, pages[k], page === k ? "on" : "", k)).join("") +
    "</nav>";
  root.innerHTML =
    '<aside><div class="brand"><svg width="33" height="35" viewBox="0 0 32 34" fill="#6047e8"><path d="M0 10 16 1 32 10 16 19Z M0 17 5 14 16 20.5 27 14 32 17 16 26Z M0 24 5 21 16 27.5 27 21 32 24 16 33Z"/></svg>OPC<small>v0.1</small></div><div class="label">工作空间</div>' +
    nav(["home", "team", "review", "archive"]) +
    '<div class="label">管理</div>' +
    nav(["cost", "help"]) +
    '<div class="identity"><b>B</b><div><strong>Boss</strong><br><small>公司所有者</small></div></div></aside>' +
    '<main><header><div class="row"><span class="muted">一人公司</span> / ' +
    pages[page] +
    '</div><div class="row muted"><i class="dot"></i>本地模拟 · 零真实费用</div></header><div class="wrap"><div class="between"><h1>' +
    pages[page] +
    "</h1>" +
    btn("new", "发布需求", "primary", "plus") +
    "</div>" +
    (volatile
      ? '<div class="notice">存储不可用，关闭页面前请下载备份。</div>'
      : "") +
    (page === "home" ? home() : '<div class="stack">' + other() + "</div>") +
    "</div></main>";
}
function ask(title, body, action, label) {
  dialog(
    title,
    '<form id="inputForm"><div class="info">' +
      body +
      '</div><div class="actions"><button class="primary">' +
      label +
      "</button>" +
      btn("dismiss", "返回") +
      "</div></form>",
  );
  $("inputForm").onsubmit = (e) => {
    e.preventDefault();
    try {
      action(new FormData(e.target));
      modal.close();
      save();
      render();
    } catch (err) {
      alert(err.message);
    }
  };
}
function newProject() {
  if (!p.closed && p.stage !== 0)
    return dialog(
      "已有进行中的项目",
      '<div class="info">v0.1 同时支持一个项目。请先验收当前项目，或取消并归档。</div>' +
        btn("cancel", "取消当前项目", "danger"),
    );
  ask(
    "发布需求 · 客服工具比价",
    "<small>固定使用三份模拟报价。" +
      (!p.closed ? "发布后将取代未开工的需求，旧需求归档为取消。" : "") +
      '</small><label>项目名称<input name="title" maxlength="48" value="客服工具选型调研" required></label><label>使用人数<input type="number" name="seats" min="1" max="100" value="5" required></label><label>采购月预算（元）<input name="limit" type="number" min="1" max="1000000" value="500" required></label><label>模拟执行预算（元）<input type="number" name="budget" min="0.01" max="1000000" step="0.01" value="10" required></label><label><input type="checkbox" name="need" checked> 必须支持工单导出</label><hr><small>异常演练 · 可多选</small><label><input type="checkbox" name="missing"> 质检员首次试岗失败</label><label><input type="checkbox" name="error"> 分析师首次算错 B 方案月费</label>',
    (f) => {
      const next = OPC.create({
        title: f.get("title"),
        seats: +f.get("seats"),
        limit: +f.get("limit") * 100,
        budget: Math.round(+f.get("budget") * 100),
        need: f.has("need"),
        missing: f.has("missing"),
        error: f.has("error"),
      });
      if (!p.closed) OPC.cancel(p);
      projects.unshift(next);
      p = next;
      page = "home";
      version = 0;
    },
    "发布并开始评估",
  );
}
function tick() {
  OPC.advance(p);
  if (p.stage >= 4 || p.paused) stop();
  save();
  render();
}
function act(id) {
  if (id === "dismiss") return modal.close();
  if (timer && ["stop", "new", "details", "cancel"].includes(id)) {
    stop();
    render();
  }
  if (id in pages) {
    page = id;
    version = 0;
    render();
    return;
  }
  if (/^v\d+$/.test(id)) {
    version = +id.slice(1);
    render();
    return;
  }
  if (id === "next") return tick();
  if (id === "auto") {
    stop();
    timer = setInterval(tick, 1250);
    return tick();
  }
  if (id === "new") return newProject();
  if (id === "details")
    return dialog(
      "需求与原始报价",
      '<div class="info">' +
        brief(p) +
        "。仅使用以下报价，交付对比表和推荐理由，不联系供应商。</div>" +
        table(OPC.quotes) +
        "<p>执行预算 " +
        money(p.budget) +
        "</p><br>" +
        (p.closed ? "" : btn("cancel", "取消并归档项目", "danger")),
    );
  if (id === "cancel")
    return ask(
      "确认取消项目？",
      "当前项目将停止并归档为取消，无法继续执行。",
      () => {
        OPC.cancel(p);
        page = "home";
      },
      "确认取消",
    );
  if (id === "log") return dialog("全部工作记录", events());
  if (id === "resume")
    return ask(
      p.paused,
      p.paused === "预算不足"
        ? '<label>调整执行预算（元）<input name="amount" required type="number" step="0.01" min="' +
            (p.spent + OPC.cost(p)) / 100 +
            '" value="' +
            (p.spent + 1000) / 100 +
            '"></label>'
        : p.missing
          ? "重新安排质检员试岗。通过后才能开工。"
          : "批准再进行最多 3 轮返工，仍受原预算限制。",
      (f) => OPC.resume(p, Math.round(+f.get("amount") * 100)),
      "确认恢复",
    );
  if (id === "receipt")
    return dialog(
      "项目解散回执",
      receipt(p) + btn("download0", "下载项目记录", "", "down"),
    );
  const v = version || p.versions.length;
  if (id === "approve")
    return ask(
      "确认验收 V" + v + "？",
      "冻结当前版本并归档，停止所有模拟员工、回收权限。解散后不能再返工。",
      () => {
        OPC.review(p, v);
        page = "home";
      },
      "确认验收并解散",
    );
  if (id === "reject")
    return ask(
      "驳回 V" + v,
      '<label>修改意见<textarea name="note" required maxlength="500">请列出推荐方案的每月预算余量。</textarea></label><small>演示支持补充预算余量，其他批注仅记录。</small>',
      (f) => {
        if (!f.get("note").trim()) throw Error("请填写批注");
        OPC.review(p, v, f.get("note"));
        page = "home";
        version = 0;
      },
      "提交返工",
    );
  if (id.startsWith("txt")) {
    const [i, n] = id.slice(3).split("-").map(Number);
    const x = projects[i],
      a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([OPC.reportText(x, n)], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "OPC-" + x.id + "-V" + n + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  if (id.startsWith("download")) {
    const x = projects[+id.slice(8)],
      a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(x, null, 2)], { type: "application/json" }),
    );
    a.download = "OPC-" + x.id + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (b) act(b.dataset.do);
});
save();
render();
