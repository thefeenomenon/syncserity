const express = require("express");
const path = require("path");
const { Ledger } = require("./ledger");
const { scrub } = require("./sanitizer");
const { verifySignature, toSLO } = require("./ingest");
const { synthesize } = require("./synthesize");
const app = express();
const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";
const ledger = new Ledger();
const pendingQueue = [];
const published = [];
let resolutionNodes = [];
let seq = 0;
app.use(express.json({ verify: (req, _res, buf) => { req.rawBody = buf.toString("utf8"); } }));
app.post("/webhook/:source/:event", async (req, res) => {
  const eventKey = `${req.params.source}:${req.params.event}`;
  const sig = req.headers["x-hub-signature-256"];
  if (!verifySignature(req.rawBody || "", sig, WEBHOOK_SECRET)) return res.status(401).json({ error: "signature verification failed" });
  let slo;
  try { slo = toSLO(eventKey, req.body, req.body.incidentId); } catch (e) { return res.status(422).json({ error: e.message }); }
  const sumScrub = scrub(slo.summary);
  const detailScrub = scrub(slo.detail);
  const findings = [...sumScrub.findings, ...detailScrub.findings];
  const sanitizedSLO = { ...slo, summary: sumScrub.clean, detail: detailScrub.clean };
  const { draft, liabilityFlags, mode } = await synthesize(sanitizedSLO);
  const item = { id: `UPD-${++seq}`, incidentId: sanitizedSLO.incidentId, eventType: sanitizedSLO.eventType, rawSummary: slo.summary, sanitizedSummary: sanitizedSLO.summary, draft, findings, liabilityFlags, synthesisMode: mode, createdAt: new Date().toISOString(), status: "pending" };
  pendingQueue.push(item);
  res.json({ accepted: true, id: item.id, sanitized: findings.length > 0 });
});
app.get("/api/state", (_req, res) => {
  res.json({ pending: pendingQueue.filter((i) => i.status === "pending"), published, nodes: resolutionNodes, ledger: ledger.all(), chain: ledger.verifyChain() });
});
app.post("/api/approve/:id", (req, res) => {
  const item = pendingQueue.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: "not found" });
  if (item.status !== "pending") return res.status(409).json({ error: "already handled" });
  if (typeof req.body.editedDraft === "string" && req.body.editedDraft.trim()) item.draft = req.body.editedDraft.trim();
  item.status = "published";
  item.approvedBy = req.body.resolver || "Resolver";
  item.publishedAt = new Date().toISOString();
  const sealed = ledger.append({ type: "UPDATE_PUBLISHED", updateId: item.id, incidentId: item.incidentId, text: item.draft, redactionsApplied: item.findings, approvedBy: item.approvedBy });
  published.unshift({ ...item, ledgerHash: sealed.hash, ledgerIndex: sealed.index });
  resolutionNodes.push({ id: item.id, label: labelForEvent(item.eventType), state: "complete", at: item.publishedAt });
  res.json({ published: true, ledgerIndex: sealed.index, hash: sealed.hash });
});
app.post("/api/reject/:id", (req, res) => {
  const item = pendingQueue.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: "not found" });
  item.status = "rejected";
  res.json({ rejected: true });
});
function labelForEvent(type) { return { commit: "Fix Deployed", ci: "Verification", ticket: "Case Update" }[type] || "Update"; }
app.use(express.static(path.join(__dirname, "..", "client")));
app.listen(PORT, () => { console.log(`Syncserity running on http://localhost:${PORT}`); });
