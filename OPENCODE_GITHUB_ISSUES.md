# OpenCode GitHub Issues (anomalyco/opencode)

**Source:** GitHub Issues search (open, reproduced, recent)  
**Date fetched:** 2027-01-01  
**Note:** This is a snapshot of open issues. For real-time status, visit: https://github.com/anomalyco/opencode/issues

---

## Summary Statistics

| Category | Open Issues (approx) |
|----------|---------------------|
| **Bug** | 100+ |
| **Feature Request** | 50+ |
| **Reproduced** | 30+ |
| **Discussion** | 10+ |
| **Total Open** | 200+ |

---

## Critical Bugs (High Impact / Regression)

| # | Issue | Area | Platform | Description |
|---|-------|------|----------|-------------|
| 1 | [#77670](https://github.com/anomalyco/opencode/issues/77670) | core | Windows | **Held subagent report never times out and cancelling it discards a succeeded child result** — subagent coordination deadlock |
| 2 | [#63282](https://github.com/anomalyco/opencode/issues/63282) | core | — | **Committed revert can leave session_v2.revert pointing at deleted boundary, permanently blocking sends** — data corruption risk |
| 3 | [#63816](https://github.com/anomalyco/opencode/issues/63816) | plugins | Linux | **Non-Effect "effect" export hangs activation, 503s /api/provider and /api/model** — plugin loading breaks API |
| 4 | [#63273](https://github.com/anomalyco/opencode/issues/63273) | cli | — | **`opencode api model.list --standalone` returns 503 "Location plugins did not finish activating"** |
| 5 | [#63221](https://github.com/anomalyco/opencode/issues/63221) | cli | — | **`opencode api` reads before plugins load, so `--standalone api get /api/skill` returns empty/partial lists** |
| 6 | [#63863](https://github.com/anomalyco/opencode/issues/63863) | desktop | macOS | **Project created at "/" from service cwd, re-created every launch, one model-switched event per catalog model** |
| 7 | [#63250](https://github.com/anomalyco/opencode/issues/63250) | web | iOS | **Native Basic-auth dialog reappears every ~3s on connect screen and blocks pairing field (iOS Safari)** |
| 8 | [#63189](https://github.com/anomalyco/opencode/issues/63189) | claude-agent | — | **Claude subscription limit classified as unknown provider error** — misclassified error handling |
| 9 | [#63174](https://github.com/anomalyco/opencode/issues/63174) | ai | — | **Invalid retry-after-ms overrides a valid Retry-After header** — retry logic bug |

---

## TUI Bugs

| # | Issue | Platform | Description |
|---|-------|----------|-------------|
| 10 | [#77726](https://github.com/anomalyco/opencode/issues/77726) | Windows | **Math with `\vec` and text subscripts collapses into misaligned multi-row output** |
| 11 | [#77688](https://github.com/anomalyco/opencode/issues/77688) | — | **Exit epilogue prints `opencode -s undefined` when session has no id** |
| 12 | [#77687](https://github.com/anomalyco/opencode/issues/77687) | — | **Makefile, Dockerfile and uppercase extensions get no syntax highlighting** |
| 13 | [#77671](https://github.com/anomalyco/opencode/issues/77671) | — | **Workspace dialog title overflows instead of truncating in narrow terminals** |
| 14 | [#66304](https://github.com/anomalyco/opencode/issues/66304) | Linux | **Message navigation forgets current message after switching tabs** |
| 15 | [#63267](https://github.com/anomalyco/opencode/issues/63267) | — | **Keyboard shortcuts stop working after switching session tabs with autocomplete popup open** |
| 16 | [#63192](https://github.com/anomalyco/opencode/issues/63192) | — | **`--prompt` sessions start with `build` instead of `default_agent` when agents still loading (2.2.7)** |
| 17 | [#63613](https://github.com/anomalyco/opencode/issues/63613) | — | **go-upsell-art test fails when COLORTERM=truecolor is set** |

---

## Desktop Bugs

| # | Issue | Platform | Description |
|---|-------|----------|-------------|
| 18 | [#77722](https://github.com/anomalyco/opencode/issues/77722) | macOS | **Image copied on iPhone doesn't paste (Universal Clipboard)** |
| 19 | [#77714](https://github.com/anomalyco/opencode/issues/77714) | Linux | **Desktop 2.7.0 regression: mouse input broken under X2Go/nxagent (XInput 1.3)** |
| 20 | [#77702](https://github.com/anomalyco/opencode/issues/77702) | Linux | **IME candidates appear but committed text never inserts on X11 with old libX11 (Kylin V10, fcitx4/5)** |
| 21 | [#77701](https://github.com/anomalyco/opencode/issues/77701) | macOS | **UI glitches - flickering, table cells disappearing** |
| 22 | [#77692](https://github.com/anomalyco/opencode/issues/77692) | Linux | **Window never opens under Wayland session (ukui-kwin/Kylin ARM64); `env -u WAYLAND_DISPLAY` works** |
| 23 | [#77682](https://github.com/anomalyco/opencode/issues/77682) | macOS | **Quoting text inside `/btw` side thread attaches quote to main composer** |
| 24 | [#77679](https://github.com/anomalyco/opencode/issues/77679) | macOS | **Active question step resets when switching between sessions with questions** |
| 24 | [#63863](https://github.com/anomalyco/opencode/issues/63863) | macOS | **Project created at "/" from service cwd, re-created every launch** |
| 25 | [#63724](https://github.com/anomalyco/opencode/issues/63724) | Windows | **winget Anomaly.OpenCode.Desktop not updating, stuck at 2.0.29** |
| 26 | [#63194](https://github.com/anomalyco/opencode/issues/63194) | Linux | **Desktop IPC handler failed when opening files with VS Code if `code` not installed** |

---

## Web UI Bugs

| # | Issue | Platform | Description |
|---|-------|----------|-------------|
| 27 | [#77715](https://github.com/anomalyco/opencode/issues/77715) | Linux | **Terminal pane cannot render images (kitty graphics/sixel), forced output garbled** |
| 28 | [#77696](https://github.com/anomalyco/opencode/issues/77696) | Windows/WSL | **Unassigned Ctrl+Shift+A still blocks Chrome's Search tabs** |
| 29 | [#63644](https://github.com/anomalyco/opencode/issues/63644) | Linux | **Scripts in HTML file previews never run (blob: frame inherits web UI's CSP)** |
| 30 | [#63483](https://github.com/anomalyco/opencode/issues/63483) | Linux | **Untracked folder expansion uses main checkout instead of active worktree** |
| 31 | [#63584](https://github.com/anomalyco/opencode/issues/63584) | WSL | **HEAD /auth/connect/:code spends the one-time pairing code** |
| 32 | [#63541](https://github.com/anomalyco/opencode/issues/63541) | Linux | **Delete popup disappears when attempting to hover over it** |
| 33 | [#63250](https://github.com/anomalyco/opencode/issues/63250) | iOS | **Basic-auth dialog reappears every ~3s on connect screen, blocks pairing field** |

---

## MCP / Integration Bugs

| # | Issue | Platform | Description |
|---|-------|----------|-------------|
| 34 | [#77710](https://github.com/anomalyco/opencode/issues/77710) | macOS | **Remote server tools never appear in new sessions after transient outage; location/reload does not re-probe** |
| 35 | [#77707](https://github.com/anomalyco/opencode/issues/77707) | macOS | **MCP sign-in does not reauthorize the saved account** |
| 36 | [#63245](https://github.com/anomalyco/opencode/issues/63245) | — | **MCP sign-in dialog overflows when authorization URL is long** |
| 37 | [#63816](https://github.com/anomalyco/opencode/issues/63816) | Linux | **Plugin non-Effect "effect" export hangs activation** |

---

## Permission / Auth Bugs

| # | Issue | Platform | Description |
|---|-------|----------|-------------|
| 38 | [#63879](https://github.com/anomalyco/opencode/issues/63879) | Linux | **Project's agent permissions override managed permission rules, contrary to docs** |
| 39 | [#63319](https://github.com/anomalyco/opencode/issues/63319) | — | **Permissions listed under "Always allow" are incomplete** (severity: high) |
| 40 | [#63239](https://github.com/anomalyco/opencode/issues/63239) | — | **TUI desktop notifications silently disabled when SSH_* env vars present** |
| 41 | [#77706](https://github.com/anomalyco/opencode/issues/77706) | macOS | **`opencode service set cors` rejects `chrome-extension://` origins (serve --cors allows them)** |

---

## Provider / Model Bugs

| # | Issue | Platform | Description |
|---|-------|----------|-------------|
| 42 | [#77703](https://github.com/anomalyco/opencode/issues/77703) | Windows | **Fresh install defaults to data-retaining Crux-Alpha Free with no first-run notice/consent** |
| 43 | [#63293](https://github.com/anomalyco/opencode/issues/63293) | — | **Vercel AI Gateway billed cost and serving provider dropped from session messages** |
| 44 | [#63331](https://github.com/anomalyco/opencode/issues/63331) | — | **`github-copilot/auto` missing in standalone mode** |
| 45 | [#63189](https://github.com/anomalyco/opencode/issues/63189) | — | **Claude subscription limit classified as unknown provider error** |

---

## Free Tier / Billing Issues

| # | Issue | Platform | Description |
|---|-------|----------|-------------|
| 46 | [#77721](https://github.com/anomalyco/opencode/issues/77721) | Windows | **Limit reset problem** (free tier) |
| 47 | [#59387](https://github.com/anomalyco/opencode/issues/59387) | — | **Free tier issues: read this first, then post report here** (545 comments) |

---

## Feature Requests (Open)

| # | Issue | Area | Description |
|---|-------|------|-------------|
| 48 | [#77727](https://github.com/anomalyco/opencode/issues/77727) | sdk-api | **Close worker turn without waking for background shell results** |
| 49 | [#77720](https://github.com/anomalyco/opencode/issues/77720) | desktop | **Prefer native Wayland for embedded browser** (Linux) |
| 50 | [#77718](https://github.com/anomalyco/opencode/issues/77718) | providers | **Multi-select provider filter in model picker** |
| 51 | [#77713](https://github.com/anomalyco/opencode/issues/77713) | desktop | **Restore local network pairing in OpenCode Desktop** |
| 52 | [#77704](https://github.com/anomalyco/opencode/issues/77704) | core | **Detect project icons in docs/** |
| 53 | [#73157](https://github.com/anomalyco/opencode/issues/73157) | desktop | **Archived sessions tab on Desktop Home with Restore, Archive/Restore in session context menu** |
| 54 | [#61573](https://github.com/anomalyco/opencode/issues/61573) | tui | **TUI session tabs: automatic groups, nested subagent sessions, automatic order** |
| 55 | [#77706](https://github.com/anomalyco/opencode/issues/77706) | service | **`opencode service set cors` allow `chrome-extension://` origins** |
| 56 | [#77729](https://github.com/anomalyco/opencode/issues/77729) | desktop | **Coralbricks Key** (macOS) |

---

## Reproduced Issues (Confirmed Bugs)

| # | Issue | Area | Platform | Description |
|---|-------|------|----------|-------------|
| 57 | [#63879](https://github.com/anomalyco/opencode/issues/63879) | core | Linux | Project agent permissions override managed rules |
| 58 | [#63864](https://github.com/anomalyco/opencode/issues/63864) | tui | Windows | Duplicate "session" key in cli.json makes settings dialog writes land in ignored block |
| 59 | [#63863](https://github.com/anomalyco/opencode/issues/63863) | desktop | macOS | Project created at "/" from service cwd |
| 60 | [#63816](https://github.com/anomalyco/opencode/issues/63816) | plugins | Linux | Non-Effect "effect" export hangs activation |
| 61 | [#63724](https://github.com/anomalyco/opencode/issues/63724) | install-upgrade | Windows | winget Anomaly.OpenCode.Desktop not updating |
| 62 | [#63644](https://github.com/anomalyco/opencode/issues/63644) | web | Linux | Scripts in HTML previews never run (CSP) |
| 63 | [#63613](https://github.com/anomalyco/opencode/issues/63613) | tui | — | go-upsell-art test fails with COLORTERM=truecolor |
| 64 | [#63584](https://github.com/anomalyco/opencode/issues/63584) | web | WSL | HEAD /auth/connect/:code spends one-time pairing code |
| 64 | [#63541](https://github.com/anomalyco/opencode/issues/63541) | web | Linux | Delete popup disappears on hover |
| 65 | [#63494](https://github.com/anomalyco/opencode/issues/63494) | — | — | Discord release announcements show unsupported heading markers |
| 66 | [#63483](https://github.com/anomalyco/opencode/issues/63483) | web | Linux | Untracked folder expansion uses main checkout instead of worktree |
| 67 | [#63331](https://github.com/anomalyco/opencode/issues/63331) | cli | — | github-copilot/auto missing in standalone mode |
| 68 | [#63319](https://github.com/anomalyco/opencode/issues/63319) | — | — | "Always allow" permissions incomplete |
| 69 | [#63293](https://github.com/anomalyco/opencode/issues/63293) | — | — | Vercel AI Gateway cost/serving provider dropped |
| 70 | [#63282](https://github.com/anomalyco/opencode/issues/63282) | core | — | Committed revert leaves session_v2.revert at deleted boundary |
| 71 | [#63273](https://github.com/anomalyco/opencode/issues/63273) | cli | — | `opencode api model.list --standalone` returns 503 |
| 72 | [#63267](https://github.com/anomalyco/opencode/issues/63267) | tui | — | Keyboard shortcuts stop working after tab switch with autocomplete |
| 73 | [#63250](https://github.com/anomalyco/opencode/issues/63250) | web | iOS | Basic-auth dialog reappears every ~3s |
| 74 | [#63245](https://github.com/anomalyco/opencode/issues/63245) | — | — | MCP sign-in dialog overflows with long auth URL |
| 75 | [#63239](https://github.com/anomalyco/opencode/issues/63239) | — | — | TUI notifications disabled with SSH_* env vars |
| 76 | [#63221](https://github.com/anomalyco/opencode/issues/63221) | cli | — | `opencode api` reads before plugins load |
| 77 | [#63194](https://github.com/anomalyco/opencode/issues/63194) | desktop | Linux | Desktop IPC handler failed opening files with VS Code |
| 78 | [#63192](https://github.com/anomalyco/opencode/issues/63192) | tui | — | `--prompt` sessions start with `build` not `default_agent` |
| 79 | [#63189](https://github.com/anomalyco/opencode/issues/63189) | claude-agent | — | Claude subscription limit = unknown provider error |
| 80 | [#63174](https://github.com/anomalyco/opencode/issues/63174) | ai | — | Invalid retry-after-ms overrides valid Retry-After |

---

## Older but Notable Issues (from search results)

| # | Issue | Area | Description |
|---|-------|------|-------------|
| 81 | [#22132](https://github.com/anomalyco/opencode/issues/22132) | core | Subagents in `opencode.json` incorrectly treated as primary agents (ignoring `mode: subagent`) |
| 82 | [#22115](https://github.com/anomalyco/opencode/issues/22115) | web | Shell missing new line with `--help` |
| 83 | [#22095](https://github.com/anomalyco/opencode/issues/22095) | core | RFC 9728 support for webfetch (OAuth server discovery) |
| 84 | [#22078](https://github.com/anomalyco/opencode/issues/22078) | core | Option to run compaction when main agent reaches max steps |
| 85 | [#22073](https://github.com/anomalyco/opencode/issues/22073) | cli | Add `--no-color` to `opencode run` |
| 86 | [#22067](https://github.com/anomalyco/opencode/issues/22067) | core | `/tree` command for visual session navigation |
| 87 | [#22059](https://github.com/anomalyco/opencode/issues/22059) | core | Prompt for pending todo updates when session finishing |
| 88 | [#22037](https://github.com/anomalyco/opencode/issues/22037) | desktop | Add date to request timestamp in Desktop for macOS |
| 89 | [#21978](https://github.com/anomalyco/opencode/issues/21978) | core | AGENTS.md startup instructions not executed proactively |
| 90 | [#21945](https://github.com/anomalyco/opencode/issues/21945) | core | Option to disable .gitignore in file autocomplete |
| 91 | [#21939](https://github.com/anomalyco/opencode/issues/21939) | desktop | Disable persistent session animations (spinner/progress line when idle) |

---

## By Label (for filtering)

### `area/core` — Core Functionality
- #77670, #63282, #63879, #63221, #63174, #77704, #63282, #22132, #22095, #22078

### `area/desktop` — Desktop App
- #77722, #77714, #77702, #77701, #77692, #77682, #77679, #63863, #63724, #63194, #77720, #77713, #73157, #77729, #22037, #21939

### `area/tui` — Terminal UI
- #77726, #77688, #77687, #77671, #66304, #63267, #63192, #63613, #77715, #61573

### `area/web` — Web UI
- #77715, #77696, #63644, #63483, #63584, #63541, #63250, #77715

### `area/mcp` — MCP Integration
- #77710, #77707, #63245, #63816

### `area/plugins` — Plugin System
- #63816, #77718

### `area/providers` — LLM Providers
- #77703, #63293, #63331, #63189, #77718

### `area/service` — Background Service
- #77706, #63273

### `area/sdk-api` — SDK/API
- #77727

### `area/install-upgrade` — Installation
- #63724

### `inference/free-tier` — Free Tier
- #59387, #77721, #77703

### `type/bug` — Bug Reports
- Most issues above

### `type/feature` — Feature Requests
- #77727, #77720, #77718, #77713, #77704, #73157, #61573, #77706, #22078, #22073, #22067, #22059, #22037, #21978, #21945, #21939

### `status/reproduced` — Confirmed Reproducible
- #63879, #63864, #63863, #63816, #63724, #63644, #63613, #63584, #63541, #63494, #63483, #63331, #63319, #63293, #63282, #63273, #63267, #63250, #63245, #63239, #63221, #63194, #63192, #63189, #63174

### `status/repro-simulated` — Simulated Reproduction
- #77729, #77726, #77722, #77707, #77688, #77687, #77682, #77679, #77670

### `status/regression` — Regressions
- #77714, #77670

### `severity:high` — High Severity
- #63319

### `platform/windows` — Windows-Specific
- #77670, #77696, #63864, #63724, #77721, #77703, #59387, #22115, #63267

### `platform/macos` — macOS-Specific
- #77729, #77722, #77707, #77701, #77682, #63863, #63194, #77679, #63189

### `platform/linux` — Linux-Specific
- #77720, #77702, #77701, #77692, #63879, #63863, #63816, #63724, #63644, #63541, #63483, #63613, #63584, #63194

### `platform/wsl` — WSL
- #77696, #63584

### `platform/ios` — iOS
- #77722, #63250

---

## Action Items for OpenCode Team

| Priority | Action | Related Issues |
|----------|--------|----------------|
| P0 | Fix subagent report timeout / cancellation data loss | #77670 |
| P0 | Fix committed revert boundary corruption | #63282 |
| P0 | Fix plugin activation hang (non-Effect export) | #63816 |
| P0 | Fix standalone API plugin loading race | #63273, #63221 |
| P0 | Fix macOS project created at "/" | #63863 |
| P1 | Fix TUI math rendering (`\vec`, subscripts) | #77726 |
| P1 | Fix Universal Clipboard paste on macOS | #77722 |
| P1 | Fix X2Go mouse regression (2.7.0) | #77714 |
| P1 | Fix Wayland window not opening (ARM64) | #77692 |
| P1 | Fix MCP remote server tools after outage | #77710 |
| P1 | Fix MCP sign-in reauthorization | #77707 |
| P1 | Fix permission override of managed rules | #63879 |
| P1 | Fix "Always allow" permissions incomplete | #63319 |
| P1 | Fix free tier limit reset | #77721 |
| P1 | Fix winget Desktop not updating | #63724 |
| P2 | Fix TUI message navigation after tab switch | #66304 |
| P2 | Fix keyboard shortcuts after autocomplete | #63267 |
| P2 | Fix web terminal image rendering (kitty/sixel) | #77715 |
| P2 | Fix HTML preview scripts (CSP) | #63644 |
| P2 | Fix iOS Basic-auth dialog loop | #63250 |
| P2 | Fix claude-agent subscription limit classification | #63189 |
| P2 | Fix retry-after-ms overriding Retry-After | #63174 |
| P2 | Fix duplicated session key in cli.json | #63864 |
| P3 | Implement Wayland native browser | #77720 |
| P3 | Implement multi-select provider filter | #77718 |
| P3 | Implement archived sessions tab | #73157 |
| P3 | Implement TUI session tab groups/nesting | #61573 |
| P3 | Fix VS Code open without `code` in PATH | #63194 |

---

## How to Use This File

1. **Triage**: Filter by `Priority` column above
2. **Assign**: Match `Area` to team ownership (core, desktop, tui, web, mcp, plugins)
3. **Track**: Update status in GitHub (add labels: `status/in-progress`, `status/blocked`, etc.)
4. **Reference**: Link PRs to issues using `Fixes #XXXX` or `Closes #XXXX`

---

## Notes

- This is a **snapshot** from 2027-01-01. Issue statuses change rapidly.
- For real-time data: https://github.com/anomalyco/opencode/issues
- Use GitHub's advanced search: `repo:anomalyco/opencode is:issue is:open label:bug area:core`
- Many older issues (#22xxx) may be stale or fixed in v2 — verify before acting.