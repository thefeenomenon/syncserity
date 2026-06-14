// sanitizer.js — Edge Sanitization Pipeline (ESP). Scrubs secrets/PII.
const RULES = [
  { label: "API key / token", pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g, replacement: "[REDACTED:TOKEN]" },
  { label: "Bearer / Authorization header", pattern: /\bBearer\s+[A-Za-z0-9._\-]{10,}\b/gi, replacement: "[REDACTED:AUTH]" },
  { label: "AWS access key", pattern: /\bAKIA[0-9A-Z]{16}\b/g, replacement: "[REDACTED:AWS_KEY]" },
  { label: "Generic secret assignment", pattern: /\b(secret|password|passwd|api[_-]?key|token)\s*[:=]\s*["']?[^\s"']{6,}["']?/gi, replacement: "$1=[REDACTED:SECRET]" },
  { label: "Email address (PII)", pattern: /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/g, replacement: "[REDACTED:EMAIL]" },
  { label: "Internal IP address", pattern: /\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){1,3}\b/g, replacement: "[REDACTED:INTERNAL_IP]" },
  { label: "Private hostname", pattern: /\b[a-z0-9\-]+\.(?:internal|local|corp|vpc)\b/gi, replacement: "[REDACTED:HOSTNAME]" },
];
function scrub(input) {
  if (typeof input !== "string") input = String(input ?? "");
  let clean = input;
  const findings = [];
  for (const rule of RULES) {
    const matches = clean.match(rule.pattern);
    if (matches && matches.length) {
      findings.push({ label: rule.label, count: matches.length });
      clean = clean.replace(rule.pattern, rule.replacement);
    }
  }
  return { clean, findings };
}
module.exports = { scrub, RULES };
