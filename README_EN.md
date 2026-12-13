# OPC · One Person Company

[中文首页](README.md) · [Product white paper in Chinese](docs/whitepaper.md) · [Roadmap](ROADMAP.md)

Describe a deliverable, set a budget and decide what counts as done. OPC proposes a temporary AI team for that project. Each role gets a job description, a limited workspace and a practical readiness check. Work starts once every required role is ready.

**v0.1 · Local simulator.** Open `app/index.html` in a modern browser. Select 自动运行 to run the example, 查看交付报告 to inspect the report and 验收并解散 to approve. The Chinese interface uses deterministic roles, synthetic quotes and simulated costs. No API key or live model is required. Browser storage is local to the current origin. Run `node --test tests/*.test.js` with Node.js 22+ to check the engine.

## Follow a project

A five-person support team needs ticket export and can spend CNY 500 per month. A researcher extracts terms from three quotes, an analyst computes the full price, and a separate reviewer checks the report against the original evidence.

The cheapest plan lacks export. Another costs CNY 360 for three seats plus CNY 90 for each additional seat. The remaining plan meets both requirements at CNY 400. The AI execution budget is tracked separately.

The owner can reject a draft and keep the team for revisions. Approval freezes one version. The system then stops jobs, revokes temporary access, verifies the archive and issues a closure record. A future project can reuse an approved role template without inheriting private conversations or credentials.

## Explore the design

- [Example data](examples/quotes.json) and [workflow](workflows/quote-review.json)
- [Reviewer role](employees/reviewer.json) and [seat pricing skill](skills/seat-cost.json)
- [Contribution guide](CONTRIBUTING.md) and [security guidance](SECURITY.md)

Contributions in English or Chinese are welcome. Include a reproducible example, expected output and a failure case. Use synthetic data only.

Released under the [MIT License](LICENSE).
