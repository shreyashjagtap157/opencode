# OpenCode Architecture

## Layer Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLI / TUI / Desktop                            │
│  (packages/cli, packages/tui, packages/desktop)                             │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │ @opencode/client (Effect + Promise SDK)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Server (HTTP API)                              │
│                    (packages/server/src/routes.ts)                          │
│  ┌──────────────┬──────────────┬──────────────┬────────────────────────┐   │
│  │  CodeMode    │   Session    │   Plugin     │      Auth / Config     │   │
│  │  API Routes  │   Routes     │   Routes     │      (Basic + Token)   │   │
│  └──────────────┴──────────────┴──────────────┴────────────────────────┘   │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │ LayerNode (service graph)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Core Domain                                    │
│  (packages/core)                                                            │
│  ┌──────────────┬──────────────┬──────────────┬────────────────────────┐   │
│  │   Session    │    Config    │  Permission  │      Plugin System     │   │
│  │  Execution   │   (Flags)    │   Engine     │      (Async Load)      │   │
│  ├──────────────┼──────────────┼──────────────┼────────────────────────┤   │
│  │   Event Bus  │   Database   │   Location   │      Automation        │   │
│  │  (Durable)   │   (SQLite)   │  Service Map │      (Cron/Trigger)    │   │
│  └──────────────┴──────────────┴──────────────┴────────────────────────┘   │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │ @opencode/schema (contracts)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            Schema / Protocol                                │
│  (packages/schema, packages/protocol)                                       │
│  ┌──────────────┬──────────────┬──────────────┬────────────────────────┐   │
│  │   Model      │   Provider   │   Config     │      HttpApi           │   │
│  │   Settings   │   Settings   │   Schema     │      (effect/http)     │   │
│  └──────────────┴──────────────┴──────────────┴────────────────────────┘   │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │ @opencode/ai (provider protocol)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            AI / Providers                                   │
│  (packages/ai, packages/ai-rs, packages/ai-blood)                          │
│  ┌──────────────┬──────────────┬──────────────┬────────────────────────┐   │
│  │   Provider   │   Route      │   Cassette   │      Model             │   │
│  │   Registry   │   Executor   │   Tests      │      Catalog           │   │
│  └──────────────┴──────────────┴──────────────┴────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Package Dependencies (Directed)

```
Schema → Protocol → Server → Core → CLI/TUI
    ↑                           ↓
    └────── Client/SDK ────────┘
    ↑
    └────── AI/Providers (separate, synced with ai-rs)
```

**Rules:**
- Runtime deps: Schema → Core/Protocol → Server
- Client depends on Schema + Protocol only (never Core/Server)
- SDK composes Client + Core + Server
- AI package is separate; synced with ai-rs (Rust port) and ai-blood (Blood port)

## Key Components

### Core Domain (packages/core)
| Service | Responsibility |
|---------|---------------|
| `SessionExecution` | Process-global session coordinator, runs one step per LLM call |
| `Config` + `Flag` | Layered config (global → project → session) with feature flags |
| `Permission` | Rule-based permission engine with `Unattended` context |
| `Plugin` | Async plugin loading; handlers don't await activation |
| `EventBus` | Durable event log with projectors (WAL + sequence) |
| `Database` | SQLite with WAL, PRAGMAs tuned for local dev tool |

### Server (packages/server)
- HTTP API via `effect/platform HttpApi`
- Basic auth + session tokens (HMAC-SHA256, derived from password)
- Legacy token TTL configurable via `OPENCODE_LEGACY_TOKEN_TTL_SECONDS` (default 90 days)
- Password rotation revokes all sessions

### CLI (packages/cli)
- Entry point: `src/index.ts` (secret redaction for `--answer`, `--header`, `--env`, `--data`, `--secret`)
- Commands via `effect/cli` (`Spec` + `Flag` + `Argument`)
- Service management (start/stop/status/get/set/unset)
- Windows: Git Bash detection with winget fallback

### Desktop (packages/desktop)
- Native Rust + WebGPU (Rune framework)
- Psychoscript JS plugins (CommonJS, hot-reloaded)
- Plugin spec generated from `contract.json` via `opencode-plugin-spec`
- CI: `scripts/guardrails.sh` runs `tables-check.sh` → `cargo run -p opencode-plugin-spec -- --check`

### AI/Providers (packages/ai)
- Provider protocol: `RequestExecutor` routes all HTTP (no direct `effect/http` in handlers)
- Cassette tests for wire compatibility
- `fast-check` generators for property-based testing (planned)

## Security Model

- **Server auth**: `OPENCODE_SERVER_PASSWORD` required for non-loopback bind; loopback warns
- **Session tokens**: Signed with password-derived key; rotate on password change
- **Legacy tokens**: TTL configurable, default 90 days
- **CLI logs**: Secret flags redacted (`--secret` pattern added)
- **File tickets**: Short-lived, path-scoped, HMAC-signed
- **No sandbox**: Permission is UX, not isolation (see SECURITY.md)

## Windows-Specific

| Area | Behavior |
|------|----------|
| Shell | Git Bash required; winget Git fallback added |
| Filewatcher | Enabled by default (`@parcel/watcher` native); disable via `OPENCODE_FILEWATCHER_DISABLE=1` |
| FFF | Disabled by default on Windows (filewatcher used instead) |
| bun-pty | Patched for handle leak fix; ARM64 build verified |

## Testing Strategy

- **Core/Server**: Opt-in unit tests (security, durable state, public contracts)
- **TUI**: Fixture-driven stories in `packages/tui/src/feature-plugins/system/storybook`
- **Model-based**: `@anomaly/tear` for stateful domains (session, bus, config)
- **AI**: Cassette tests + `fast-check` property tests (planned)
- **Windows CI**: `bun test --no-isolate` (flaky); isolation fix planned

## Build & Release

- `bun run check` = `bun run lint` + `bun run typecheck:tsc` (all packages)
- Generated files: `bun run check:generated` (pre-merge gate in CI)
- Desktop: `cd packages/desktop && pwsh scripts/guardrails.ps1` before PR
- CHANGELOG: Conventional commits, deduplicated PR links
- Version: `dev` branch; PRs target `dev`

## References

- `packages/desktop/ARCHITECTURE.md` — Desktop (Rune) crate inventory
- `packages/schema/AGENTS.md` — Schema contracts, `Schema.Any` escape hatches
- `packages/ai/AGENTS.md` — Provider protocol, `RequestExecutor`
- `packages/core/AGENTS.md` — Session execution, database, plugin loading
- `SECURITY.md` — Threat model, no sandbox