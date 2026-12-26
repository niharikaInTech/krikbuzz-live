# Architecture

One Node.js process serves the web client, the REST API and the WebSocket hub, and runs the match simulator. Data is in SQLite.

```mermaid
flowchart LR
  C[Web client] -- REST --> S[Node server]
  S -- WebSocket --> C
  B[Ball simulator] --> S
  S --> D[(SQLite)]
  S --> L[LLM API]
  S --> P[CricketData API]
```

## Files
- `server.js`: auth, API, WebSocket hub, simulator, AI and provider calls
- `rules.js`: scoring and over calculations, with tests in `rules.test.js`
- `public/index.html`: main screens
- `public/explore.js`: series, players and match details
- `public/sw.js`: offline support

## A ball, step by step
1. The simulator builds the delivery and gives it the next `seq`.
2. It is stored, then sent to every connected client with a template commentary line.
3. AI commentary is requested without waiting, and sent later as a separate message.
4. At the end of an over, predictions are scored and clients refresh the leaderboard.

## Reconnect
The client sends its last `seq` when it connects. The server sends the later balls and adds the client to the live set without any `await` in between, so no ball is missed or sent out of order.

## Data
`users`, `balls`, `preds`, `chat`, plus `updates`, `apicache` and `apicalls` for real match data. The primary key on `preds` (user, match innings, over) prevents double predictions.

## Security
Passwords are hashed with scrypt and a salt. Tokens are signed with HMAC and expire after 7 days. Roles are read from the database on each request. API keys stay on the server.

## AI guardrails
For "Ask the match", code computes every number and the model only picks the question type. AI commentary is discarded if it contains a number that was not in the input. Chat is checked by a word list and the model; if the model is unavailable, only the word list applies.

## At 100,000 fans
Sending each ball from one process breaks first. Next: several WebSocket servers joined by Redis pub/sub, Postgres in place of SQLite, rate limits in Redis and a queue for AI calls.
