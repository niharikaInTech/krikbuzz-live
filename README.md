# Krikbuzz Live
Needs Node 24+. `npm install && npm start`, then open http://localhost:3000. Tests: `npm test`

Environment: SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, DB_FILE (put on a persistent disk),
LLM_URL (full chat completions URL), LLM_KEY, LLM_MODEL.

CRICKET_KEY: free key from cricketdata.org for real match scores.

## Walkthrough notes
- Reconnect: the client sends its last seq; the server replays and then subscribes in one synchronous block.
- No invented stats: code computes every number; the LLM only classifies, rephrases, with digit checks.
- At 100,000 fans: the single process breaks first (socket fan-out). Next: several hubs with Redis pub/sub, a shared database, queued AI calls.
