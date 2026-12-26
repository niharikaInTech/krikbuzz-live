# Krikbuzz Live

A mobile-first, real-time cricket match centre.

**Live link:** https://krikbuzz-live-7xue.onrender.com

## Features
- Sign up and log in, with fan and admin roles checked on the server
- Always-live simulated match (`demo`) with ball-by-ball WebSocket feed and reconnect replay
- Scoreboard, scorecard and highlights for 4s, 6s, wickets, no balls and dropped catches
- Next-over predictions with a leaderboard
- Fan chat with rate limiting and moderation
- AI commentary and "Ask the match"
- Real match scores, series, squads and players from CricketData.org
- Offline scorecard, voice questions, dark and light themes

## Stack
Node.js 24, `ws`, built-in SQLite, plain HTML, CSS and JavaScript.

## Run locally
    npm install
    npm start

Open http://localhost:3000. Run unit tests with `npm test`.

## Settings (`.env`, never commit it)
| Name | Purpose |
|---|---|
| `SECRET` | Signs login tokens. Set a long random value in production |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Creates the admin account |
| `DB_FILE` | Database path. Use a persistent disk |
| `CRICKET_KEY` | CricketData.org API key for real matches |
| `LLM_KEY` | Groq key for AI features |
| `LLM_URL`, `LLM_MODEL` | Optional: another OpenAI-compatible provider |

## API
| Method and path | Notes |
|---|---|
| `GET /api/health` | `{ "status": "ok" }` |
| `POST /api/auth/signup`, `/api/auth/login` | Returns a bearer token |
| `GET /api/matches` | Lists the demo match |
| `GET /api/matches/demo/balls?since=<seq>` | Balls after `seq` |
| `WS /ws?matchId=demo&since=<seq>` | Replay, then live balls |
| `POST /api/matches/demo/predictions` | `{innings, over, bucket}`, login needed |
| `GET /api/matches/demo/leaderboard` | Points table |
| `POST /api/matches/demo/chat` | 5 per 10 s (429); abuse is blocked (422) |
| `POST /api/matches/demo/ask` | `{question}`, login needed |
| `POST /api/matches/demo/simulate` | Admin only |

## Design notes
- **Reconnect:** the server replays missed balls and subscribes the client in one synchronous block, so none slip through the gap.
- **Grounded answers:** code calculates every number. The AI only classifies the question.
- **Commentary:** a template line is sent first. AI text follows, and is rejected if it adds a number.
- **Predictions:** only the next over is open. A database key stops duplicates.
- **API quota:** provider responses are cached and the key stays on the server.

## Limitations
- One server process. At 100,000 fans, WebSocket fan-out breaks first. The next step is several instances with Redis pub/sub.
- Real match scores are delayed, not ball-by-ball.
- Free AI and cricket API limits can run out. Commentary then uses templates.
- No contract tests yet.
