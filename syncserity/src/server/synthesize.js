// synthesize.js — Private Context Synthesis. Sanitized SLO -> customer-facing draft.
const MODE = process.env.SYNTHESIS_MODE === "live" ? "live" : "stub";
const LIABILITY_TERMS = ["breach", "sla", "guarantee", "outage", "data loss", "refund"];
function detectLiability(text) {
  const lower = text.toLowerCase();
  return LIABILITY_TERMS.filter((t) => lower.includes(t));
}
function stubSynthesize(slo) {
  const templates = {
    commit: () => `Our engineering team has deployed updates targeting your reported issue. Changes are being validated before release.`,
    ci: () => `Automated verification is running against the latest fix. We'll confirm once all checks pass successfully.`,
    ticket: () => `Your case (${slo.summary}) has progressed. Our team is actively working toward resolution.`,
  };
  return (templates[slo.eventType] || (() => `Work is progressing on your case.`))();
}
async function callLiveModel(slo, styleGuide) {
  throw new Error("Live synthesis not configured. Set SYNTHESIS_MODE=stub for the demo, or wire your model provider into callLiveModel().");
}
async function synthesize(sanitizedSLO, styleGuide = {}) {
  let draft;
  if (MODE === "live") draft = await callLiveModel(sanitizedSLO, styleGuide);
  else draft = stubSynthesize(sanitizedSLO);
  return { draft, liabilityFlags: detectLiability(draft + " " + (sanitizedSLO.detail || "")), mode: MODE };
}
module.exports = { synthesize, detectLiability, LIABILITY_TERMS };
