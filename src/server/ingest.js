// ingest.js — Webhook ingestion + Event Schema Registry -> Shared Logic Object.
const crypto = require("crypto");
function verifySignature(rawBody, signatureHeader, secret) {
  if (!secret) return true;
  if (!signatureHeader) return false;
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(signatureHeader), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const SCHEMA_REGISTRY = {
  "github:push": { version: 1, map: (p) => ({ source: "github", eventType: "commit", ref: p.ref,
    actor: p.pusher?.name ?? "unknown", summary: `${p.commits?.length ?? 0} commit(s) pushed to ${p.ref ?? "branch"}`,
    detail: (p.commits ?? []).map((c) => c.message).join(" | ") }) },
  "github:check_run": { version: 1, map: (p) => ({ source: "github", eventType: "ci",
    actor: p.check_run?.app?.name ?? "CI", summary: `Check "${p.check_run?.name}" ${p.check_run?.conclusion ?? p.check_run?.status}`,
    detail: p.check_run?.output?.summary ?? "" }) },
  "jira:issue_updated": { version: 1, map: (p) => ({ source: "jira", eventType: "ticket",
    actor: p.user?.displayName ?? "agent", summary: `${p.issue?.key}: ${p.issue?.fields?.status?.name ?? "updated"}`,
    detail: p.issue?.fields?.summary ?? "" }) },
};
function toSLO(eventKey, payload, incidentId) {
  const schema = SCHEMA_REGISTRY[eventKey];
  if (!schema) throw new Error(`No schema registered for event "${eventKey}"`);
  const mapped = schema.map(payload);
  return { incidentId: incidentId ?? "INC-DEMO", schemaVersion: schema.version, receivedAt: new Date().toISOString(), ...mapped };
}
module.exports = { verifySignature, toSLO, SCHEMA_REGISTRY };
