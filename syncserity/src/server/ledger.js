// ledger.js — Append-only, cryptographically verifiable event ledger.
const crypto = require("crypto");
const GENESIS_PREV_HASH = "0000000000000000000000000000000000000000000000000000000000000000";
function canonical(obj) {
  if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(canonical).join(",") + "]";
  const keys = Object.keys(obj).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical(obj[k])).join(",") + "}";
}
function hashEntry(prevHash, timestamp, payload) {
  const material = prevHash + "|" + timestamp + "|" + canonical(payload);
  return crypto.createHash("sha256").update(material).digest("hex");
}
class Ledger {
  constructor() { this.entries = []; }
  get lastHash() {
    return this.entries.length ? this.entries[this.entries.length - 1].hash : GENESIS_PREV_HASH;
  }
  append(payload) {
    const prevHash = this.lastHash;
    const timestamp = new Date().toISOString();
    const index = this.entries.length;
    const hash = hashEntry(prevHash, timestamp, payload);
    const entry = { index, timestamp, prevHash, hash, payload };
    this.entries.push(entry);
    return entry;
  }
  verifyChain() {
    let prevHash = GENESIS_PREV_HASH;
    for (const entry of this.entries) {
      if (entry.prevHash !== prevHash) return { valid: false, brokenAt: entry.index, reason: "prevHash mismatch" };
      const recomputed = hashEntry(entry.prevHash, entry.timestamp, entry.payload);
      if (recomputed !== entry.hash) return { valid: false, brokenAt: entry.index, reason: "hash mismatch (tampering)" };
      prevHash = entry.hash;
    }
    return { valid: true, length: this.entries.length };
  }
  all() { return this.entries; }
}
module.exports = { Ledger };
