// pipeline.test.js — verifies the core pipeline without the server running.
const assert = require("assert");
const { Ledger } = require("../src/server/ledger");
const { scrub } = require("../src/server/sanitizer");
const { toSLO } = require("../src/server/ingest");
let pass = 0;
function ok(name) { console.log("  ✓ " + name); pass++; }
const dirty = "rotate api_key=sk_live_8842adef contact ops@acme.com on db-01.internal 10.0.4.7";
const { clean, findings } = scrub(dirty);
assert(!clean.includes("sk_live_8842adef")); assert(!clean.includes("ops@acme.com"));
assert(!clean.includes("10.0.4.7")); assert(findings.length >= 3);
ok("Edge Sanitization strips secrets, email, and internal IP");
const slo = toSLO("github:push", { ref: "refs/heads/main", pusher: { name: "dev" }, commits: [{ message: "fix retry logic" }] }, "INC-1");
assert.strictEqual(slo.eventType, "commit"); assert.strictEqual(slo.incidentId, "INC-1");
ok("Schema registry maps webhook to a typed SLO");
const led = new Ledger();
led.append({ type: "A", text: "first" }); led.append({ type: "B", text: "second" }); led.append({ type: "C", text: "third" });
assert.strictEqual(led.verifyChain().valid, true); assert.strictEqual(led.all().length, 3);
ok("Ledger seals entries into a verifiable chain");
led.entries[1].payload.text = "TAMPERED";
const result = led.verifyChain();
assert.strictEqual(result.valid, false); assert.strictEqual(result.brokenAt, 1);
ok("Ledger detects tampering and pinpoints the broken entry");
console.log(`\nAll ${pass} checks passed.`);
