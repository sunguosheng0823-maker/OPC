// Deterministic simulator. All money is stored in fen.
const OPC = (() => {
  const stages = [
    "需求评估",
    "招聘组队",
    "协作执行",
    "独立质检",
    "老板验收",
    "团队解散",
  ];
  const roles = [
    ["林夏", "调研员", "摘录报价条款与证据编号", "只读报价、写入摘录"],
    ["陈屿", "分析师 · 负责人", "核算月费，整理选型建议", "读取摘录、编辑报告"],
    ["苏宁", "质检员", "独立复算并核对硬性条件", "只读报告、写入质检意见"],
  ];
  const quotes = [
    {
      id: "A-01",
      base: 0,
      included: 0,
      extra: 8000,
      export: true,
      terms: "每席 80 元",
    },
    {
      id: "B-01",
      base: 36000,
      included: 3,
      extra: 9000,
      export: true,
      terms: "360 元含 3 席，增席 90 元",
    },
    {
      id: "C-01",
      base: 30000,
      included: 5,
      extra: 0,
      export: false,
      terms: "300 元含 5 席，最多 5 席",
      max: 5,
    },
  ];
  const money = (n) => "¥" + (n / 100).toFixed(2);
  const log = (p, text) =>
    p.events.unshift({ at: new Date().toISOString(), text });
  function create({
    title = "客服工具选型调研",
    seats = 5,
    limit = 50000,
    budget = 1000,
    need = true,
    missing = false,
    error = false,
  } = {}) {
    if (
      !title.trim() ||
      ![seats, limit, budget].every(
        (n) => Number.isSafeInteger(n) && n > 0 && n <= 100000000,
      ) ||
      seats > 100
    )
      throw Error("请检查项目名称、人数和预算");
    const p = {
      id: Date.now(),
      title: title.trim(),
      seats,
      limit,
      budget,
      need,
      missing,
      error,
      stage: 0,
      spent: 0,
      events: [],
      versions: [],
      ready: 0,
      step: 0,
      retries: 0,
      paused: "",
      draft: null,
      closed: null,
    };
    log(p, "老板发布需求，AI 人事开始评估");
    return p;
  }
  function rows(p) {
    return quotes.map((q) => {
      const cost = q.base + Math.max(0, p.seats - q.included) * q.extra;
      const reason =
        p.seats > q.max
          ? "席位不足"
          : p.need && !q.export
            ? "不支持导出"
            : cost > p.limit
              ? "超出预算"
              : "符合要求";
      return { ...q, cost, reason };
    });
  }
  const actions = [
    "确认评估并招聘",
    "完成入职检查",
    "推进协作",
    "开始独立质检",
    "查看交付报告",
    "查看解散回执",
  ];
  const cost = (p) => [0, 0, p.step ? 120 : 60, 40, 0, 0][p.stage];
  function advance(p) {
    if (p.closed || p.paused || p.stage >= 4) return;
    if (p.spent + cost(p) > p.budget) {
      p.paused = "预算不足";
      return log(p, "下一步需 " + money(cost(p)) + "，已暂停派工");
    }
    p.spent += cost(p);
    switch (p.stage) {
      case 0:
        p.stage = 1;
        return log(p, "人事确认 3 个岗位，执行与质检分离");
      case 1:
        if (p.missing) {
          p.ready = 2;
          p.paused = "质检员缺岗";
          return log(p, "苏宁试岗失败，全员到齐前暂停开工");
        }
        p.ready = 3;
        p.stage = 2;
        return log(p, "三人通过试岗，已分配项目权限");
      case 2:
        if (!p.step) {
          p.step = 1;
          return log(p, "林夏已摘录 A-01、B-01、C-01 三份报价");
        }
        p.draft = rows(p);
        if (p.error)
          p.draft[1].cost += p.seats > 3 ? -9000 * (p.seats - 3) : 9000;
        p.stage = 3;
        return log(p, "陈屿提交对比表，等待独立复算");
      case 3: {
        const bad = p.draft.find((r, i) => {
          const q = quotes[i];
          const total =
            i === 0
              ? p.seats * 8000
              : i === 1
                ? 36000 + 9000 * Math.max(p.seats - 3, 0)
                : 30000;
          const reason =
            p.seats > q.max
              ? "席位不足"
              : p.need && !q.export
                ? "不支持导出"
                : total > p.limit
                  ? "超出预算"
                  : "符合要求";
          return r.cost !== total || r.reason !== reason || r.id !== q.id;
        });
        if (bad) {
          p.error = false;
          return rework(
            p,
            "质检退回 " +
              bad.id +
              "，报价 " +
              money(bad.cost) +
              " 与原始条款不符",
          );
        }
        const best = p.draft
          .filter((r) => r.reason === "符合要求")
          .sort((a, b) => a.cost - b.cost)[0];
        p.versions.push({
          number: p.versions.length + 1,
          rows: p.draft,
          best: best?.id || "",
          note: p.note || "",
          at: new Date().toISOString(),
        });
        p.stage = 4;
        return log(
          p,
          "独立质检通过，V" + p.versions.length + " 已提交老板验收",
        );
      }
    }
  }
  function rework(p, reason) {
    p.retries++;
    p.stage = 2;
    p.draft = null;
    if (p.retries > 3) p.paused = "返工达到上限";
    log(
      p,
      reason.replace(/[。！]+$/, "") +
        (p.paused ? "，等待老板处理" : "，分析师重新核算"),
    );
  }
  function review(p, version, note = "") {
    if (p.closed) return p.closed;
    if (p.stage !== 4 || p.paused || version !== p.versions.length)
      throw Error("请验收最新版本");
    if (note.trim()) {
      p.note = note.trim();
      return rework(p, "老板驳回 V" + version + "：" + p.note);
    }
    return close(p, true);
  }
  function close(p, approved = false) {
    if (p.closed) return p.closed;
    if (approved && (p.stage !== 4 || p.paused)) throw Error("尚未通过质检");
    p.stage = 5;
    p.ready = 0;
    p.paused = "";
    p.draft = null;
    log(
      p,
      approved
        ? "老板验收通过，已归档并解散团队"
        : "老板取消项目，已回收项目权限",
    );
    p.closed = {
      result: approved ? "验收通过" : "项目取消",
      version: approved ? p.versions.length : null,
      at: p.events[0].at,
      spent: p.spent,
      active: p.ready,
      queued: 0,
      wakeups: 0,
      grants: 0,
      simulated: true,
    };
    return p.closed;
  }
  function resume(p, budget) {
    if (!p.paused || p.closed) return;
    if (p.paused === "预算不足") {
      if (
        !Number.isSafeInteger(budget) ||
        budget < p.spent + cost(p) ||
        budget > 100000000
      )
        throw Error("新预算不足或超出上限");
      p.budget = budget;
    }
    if (p.paused === "返工达到上限") p.retries = 0;
    p.missing = false;
    log(p, "老板处理「" + p.paused + "」，恢复项目");
    p.paused = "";
  }
  function reportText(p, version) {
    const v = p.versions[version - 1];
    const r = v.rows.find((row) => row.id === v.best);
    return [
      p.title + " · V" + version + "（模拟报告）",
      p.seats +
        " 人 · 采购月预算 " +
        money(p.limit) +
        (p.need ? " · 必须支持工单导出" : " · 导出不限"),
      "资料来源：OPC 内置模拟报价，非真实供应商数据",
      "",
      ...v.rows.map((row) =>
        [
          row.id,
          row.terms,
          row.export ? "支持导出" : "不支持导出",
          money(row.cost),
          row.reason,
        ].join(" | "),
      ),
      "",
      r
        ? "推荐 " +
          r.id +
          "，满足要求且月费最低。" +
          (version > 1 ? "每月预算余量 " + money(p.limit - r.cost) : "")
        : "没有满足全部条件的方案。",
      "质检通过 · " +
        (p.closed?.version === version ? "老板已验收" : "未获最终验收"),
      v.note ? "老板批注：" + v.note : "",
    ].join("\n");
  }
  return {
    reportText,
    create,
    advance,
    review,
    cancel: (p) => close(p),
    resume,
    roles,
    stages,
    quotes,
    money,
    actions,
    cost,
  };
})();
if (typeof module !== "undefined") module.exports = OPC;
