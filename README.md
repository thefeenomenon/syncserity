# Syncserity

**Tickets track conversations. Syncserity tracks resolution velocity.**

A read-only telemetry mirror that surfaces real-time engineering progress to
enterprise customers during incidents — turning support opacity into a
retention feature, without adding overhead to dev teams.

## Run it
```bash
npm install
npm start
# open http://localhost:3000
```
Use the **Simulate Inbound Telemetry** buttons to fire events through the full
pipeline and watch them flow into the Resolver approval queue.

## What's built (working MVP)
1. Webhook ingestion with HMAC-SHA256 verification + versioned schema registry
2. Edge Sanitization — scrubs API keys, secrets, emails, internal IPs, hostnames
3. Private Context Synthesis — offline/free stub by default; SYNTHESIS_MODE=live to wire a model
4. Human-in-the-Loop approval with a 3-second liability latency lock
5. Sincerity Ledger — append-only SHA-256 hash chain; `npm test` proves tamper detection
6. The Prestige dashboard — dark Resolution Map with the live Sync Pulse

## Honest status (read before pitching)
- The pilot metrics and SOC 2 / ISO claims from the original v6.0 doc are NOT yet
  real and must not be presented as completed results. Frame as projected / pre-pilot.
- This MVP is the demo asset, not the full enterprise platform.

## Suggested go-to-market
Enterprise procurement is 6–18 months — wrong first market for early traction. Instead:
1. Ship a self-serve, single-team version (turn on in an afternoon, $49–99/mo, no procurement)
2. Get ~10 paying teams using this demo as proof
3. Then pursue the enterprise blueprint with real references

## License
MIT
