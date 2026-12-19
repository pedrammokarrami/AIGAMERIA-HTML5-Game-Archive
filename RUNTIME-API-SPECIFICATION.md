# Runtime API Specification

Version: `v1`. Base path: `/api/v1/runtime`. The API is additive to the existing AIGAMERIA static API; existing routes and catalog data are untouched.

## Authentication and transport

- Dynamic endpoints require `Authorization: Bearer <token>`. `AIGAMERIA_RUNTIME_TOKEN` has read+write; `AIGAMERIA_RUNTIME_READ_TOKEN` has read only.
- `GET /api/v1/runtime/health` is the only unauthenticated liveness endpoint and exposes no secrets.
- POST bodies must be `application/json`, at most 64 KiB, with unknown fields rejected. All path/ID fields are validated; shell strings are never executed from request input.
- Responses use `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` and a `request_id`. Errors are `{ ok: false, error: { code, message } }`.
- In-memory rate limiting is applied per actor (120 requests/minute default). The API binds to `127.0.0.1` by default and is not deployed to production.

## Endpoints

| Method / path | Auth | Request | Response / behavior |
| --- | --- | --- | --- |
| GET /health | none | none | Service health, configured hosts, active sessions, no secret paths. |
| GET /catalog | read | query filters: system, adapter_status, license_class | Generated runtime catalog from source metadata. Browser availability is honest. |
| GET /platforms | read | none | Platform execution strategies and runtime-verified entries (currently Linux x64 only). |
| GET /compatibility | read | none | Generated compatibility summary for all 101 entries. |
| POST /resolve | read | `{ system, environment, requirements? }` | Evidence-based ranked runtime selection; may return no launchable browser/console runtime with blockers. |
| POST /install | write | `{ runtime_id }` | Copies a verified compiled core artifact into a versioned runtime directory; license policy enforced. |
| POST /launch | write | `{ runtime_id, user_id, game_id, game_file, input_profile?, client_environment? }` | Starts isolated child-process session and loads the user-supplied game file. |
| POST /pause | write | `{ session_id }` | Pauses the child runtime. |
| POST /resume | write | `{ session_id }` | Resumes a paused child runtime. |
| POST /stop | write | `{ session_id }` | Stops execution; save files remain under the isolated save namespace. |
| POST /reset | write | `{ session_id }` | Calls libretro reset; tested in adapter/API tests where supported. |
| POST /save-state | write | `{ session_id, slot? }` | Saves state to `<dataDir>/saves/<user>/<game>/<runtime>/<slot>.state`; returns bytes/SHA/path. |
| POST /load-state | write | `{ session_id, slot? }` | Restores isolated state; rejects missing/oversized files. |
| GET /status | read | query `session_id` optional | Live session status; without ID returns active-session summary. |


## Static read-only endpoints

- `/api/v1/runtime/catalog`
- `/api/v1/runtime/platforms`
- `/api/v1/runtime/compatibility`
- `/api/v1/runtime/licenses`

## Request examples

```json
POST /api/v1/runtime/resolve
{"system":"NES","environment":{"os":"linux","arch":"x86_64","browser":false},"requirements":{"require_runtime_verified":true}}
```

Expected evidence-backed result on this branch: `selected_runtime_id: libretro-libretro-fceumm`, `selected_status: RECOMMENDED_RUNTIME_VERIFIED`, `launchable: true`. A browser environment returns `NO_BROWSER_ADAPTER` and `launchable: false`; Switch has source entries (for example DevilutionX) but returns `ADAPTER_NOT_IMPLEMENTED` and `launchable: false`.

```json
POST /api/v1/runtime/launch
{"runtime_id":"libretro-libretro-fceumm","user_id":"test-user","game_id":"homebrew-nes","game_file":"test-user/homebrew.nes"}
```

Game files are relative to the configured games directory; `../`, absolute paths, backslashes, shell metacharacters and unknown fields are rejected. No ROM is bundled.

## Error codes

- 400: `INVALID_JSON`, `UNKNOWN_FIELD`, `INVALID_FIELD`, `UNSAFE_PATH`, `UNSUPPORTED_GAME_EXTENSION`, invalid environment/requirements.
- 401/403: `MISSING_AUTHORIZATION`, `INVALID_TOKEN`, `INSUFFICIENT_SCOPE`, `LICENSE_NOT_APPROVED`.
- 404: `RUNTIME_NOT_FOUND`, `GAME_FILE_NOT_FOUND`, `SESSION_NOT_FOUND`, `ROUTE_NOT_FOUND`.
- 405: `METHOD_NOT_ALLOWED`.
- 409: `ADAPTER_NOT_IMPLEMENTED`, `CORE_ARTIFACT_NOT_CONFIGURED`, `INVALID_STATE`, `MAX_SESSIONS_REACHED` (429 in manager).
- 413/429/504: `BODY_TOO_LARGE`, `GAME_FILE_TOO_LARGE`, `RATE_LIMITED`, `HOST_COMMAND_TIMEOUT`.

## Audit and isolation

Every request and lifecycle action is appended to `<AIGAMERIA_RUNTIME_DATA_DIR>/audit.log.jsonl` with timestamp, actor, action, result and request ID; bearer tokens are never logged. Runtime child processes use a per-session temporary cwd, minimal environment, separate process and optional `prlimit` CPU/address-space limits. The API does not expose arbitrary shell command execution.

## API test evidence

| Field | Actual result |
| --- | --- |
| Result | PASS |
| Requests recorded | 26 |
| Status counts | {"200":16,"201":2,"400":4,"401":1,"403":1,"404":1,"405":1} |
| Session | c14d0f2b-0e63-4771-8fac-031d605ab5b7 |
| Audit log lines | 42 |
| Evidence file | [api-test-results.json](runtime/evidence/api-test-results.json) |


## Future endpoints/adapters

Additional adapters (browser WASM, standalone emulator processes, PC compatibility layers, game ports, engines, AI agents) should implement the same adapter interface and add per-platform runtime evidence before being marked launchable. This is a specification, not a claim that they already exist.

