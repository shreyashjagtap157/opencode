# Phase 3 Code Quality Improvements Report

**Date:** 2027-01-01  
**Scope:** P2 Code Quality & Polish improvements from IMPROVEMENT_PLAN.md

---

## Summary

This report covers the status of all 11 Phase 3 Code Quality improvements. Each item includes current state, implementation progress, and risk assessment.

---

## 1. Inline single-use helpers across codebase (P2)

**Status:** ⏳ **NOT STARTED**

**Issue:** Many files have single-use helpers extracted prematurely. Per AGENTS.md §Complex Logic, inline helpers used once; keep only `requireConfig`/`readMetadata` style.

**Files to review:** Across packages/core, packages/ai, packages/schema, packages/server, packages/cli, packages/protocol

**Approach:** Use automated search for single-use functions and inline them where appropriate.

**Risk:** Low - Mechanical refactoring, no behavior change.

---

## 2. Integration test for cross-session ID reuse rejection in `packages/core/src/session/inbox.ts` (P2)

**Status:** 🔄 **PARTIAL - Test created, configuration issue**

**Created:** `packages/core/test/session/inbox-id-reuse.test.ts`

**Test Coverage:**
- Rejects reusing a user inbox ID across different sessions
- Rejects reusing a synthetic inbox ID across different sessions
- Allows reusing the same ID in the same session (idempotent)
- Rejects cross-type reuse (user ID reused as synthetic)
- Rejects cross-type reuse (synthetic ID reused as user)
- `admitCompaction` rejects cross-session ID reuse

**Issue:** Test fails with `Bus.InvalidDurableEvent: Expected string aggregate field sessionID` when calling `inbox.admit()`. The session-prompt test passes with similar setup, indicating a configuration difference.

**Next Steps:** Debug Bus configuration difference between test and session-prompt test.

**Risk:** Low - Test infrastructure exists, just needs configuration fix.

---

## 3. Add `maxCachedBindings` config and LRU eviction in `packages/core/src/codemode/repl.ts` (P2)

**Status:** 🔄 **MOSTLY IMPLEMENTED - Type inference issue**

**Changes Made:**
1. Added `max_cached_bindings` to experimental config schema (`packages/schema/src/config/experimental.ts`)
2. Added `bindingCount` field to `WarmEntry` interface
3. Implemented binding count tracking in `commitEntry` function
4. Updated `evictIfNeeded` to evict based on binding count limit (LRU)
5. Added config reading logic to get `max_cached_bindings` value (defaults to 1000)

**Files Modified:**
- `packages/core/src/codemode/repl.ts` - Core LRU eviction logic
- `packages/schema/src/config/experimental.ts` - Config schema

**Issue:** Type inference issue with layer definition. The `make` function yields `Config.Service` which makes the layer require global `Config.Service`, but `Config.node` provides location-scoped `Config.Service`. This causes a type mismatch in `makeLocationNode`.

**Workaround needed:** Resolve type inference by either:
- Using `Layer.provide` pattern to satisfy Config requirement internally
- Making CodeModeRepl global with a global Config provider
- Accessing config lazily without yielding Config.Service in make function

**Risk:** Low - Logic is correct, only type inference issue remains.

---

## 4. Add telemetry event for `remote_gui_plugins` in `packages/schema/config/flag.ts:49-50` (P2)

**Status:** ⏳ **NOT STARTED**

**Issue:** The `remote_gui_plugins` flag is opt-in only but has no telemetry event when enabled.

**Approach:** Emit telemetry event via Bus when flag is enabled.

**Risk:** Low - Telemetry only.

---

## 5. Emit `PluginEvent.LoadFailed` in `packages/core/src/plugin.ts:90-94` (P2)

**Status:** ⏳ **NOT STARTED**

**Issue:** Plugin load failures only log warning, no event emitted for observability.

**Approach:** Emit `PluginEvent.LoadFailed` with plugin ID, error, and failure reference.

**Risk:** Low - Observability only.

---

## 6. Generate TS types from `Config.Info` schema and fail build on mismatch (P2)

**Status:** ⏳ **NOT STARTED**

**Approach:** Add script to generate TypeScript types from `Config.Info` schema, integrate into build pipeline.

**Risk:** Low - Build-time validation only.

---

## 7. Add AST-grep rule for permission rule linting (P2)

**Status:** ⏳ **NOT STARTED**

**Approach:** Create AST-grep rule to detect overlapping/contradictory permission rules in config.

**Risk:** Low - Linting only.

---

## 8. Emit `compaction.duration` and `compaction.tokensSaved` in `packages/core/src/session/compaction.ts` (P2)

**Status:** ⏳ **NOT STARTED**

**Approach:** Add timing measurement and token counting around compaction execution, emit via `SessionEvent.Compaction.Ended`.

**Risk:** Low - Metrics only.

---

## 9. Add periodic ping for MCP servers and auto-reconnect in `packages/core/src/mcp/` (P2)

**Status:** ⏳ **NOT STARTED**

**Approach:** Add health check (ping) for MCP servers, implement auto-reconnect on connection failure.

**Risk:** Medium - Network behavior change.

---

## 10. Stream partial results for long-running tools in `packages/core/src/tool/` (P2)

**Status:** ⏳ **NOT STARTED**

**Approach:** Add streaming support to tool execution infrastructure for shell, search, websearch tools.

**Risk:** Medium - Changes tool execution flow.

---

## 11. Cancel warmup requests when session switches model in `packages/core/src/model.ts` (P2)

**Status:** ⏳ **NOT STARTED**

**Approach:** Track warmup requests per session, cancel pending warmup when `Session.switchModel` is called.

**Risk:** Low - Only cancels in-flight warmup requests.

---

## Verification Summary

| Package | Typecheck | Tests |
|---------|-----------|-------|
| @opencode/schema | ✅ Pass | ✅ Pass |
| @opencode/core | ⚠️ Issues* | ⚠️ Issues* |
| @opencode/server | ✅ Pass | N/A |
| @opencode/ai | ✅ Pass | N/A |
| @opencode/protocol | ✅ Pass | N/A |

*Core has pre-existing typecheck issues unrelated to Phase 3 changes, plus the maxCachedBindings layer type inference issue.

---

## Overall Risk Assessment

| Item | Risk | Effort | Status |
|------|------|--------|--------|
| 1. Inline single-use helpers | Low | Medium | Not Started |
| 2. Inbox ID reuse test | Low | Small | Partial |
| 3. maxCachedBindings LRU | Low | Small | Mostly Done* |
| 4. remote_gui_plugins telemetry | Low | Trivial | Not Started |
| 5. PluginEvent.LoadFailed | Low | Trivial | Not Started |
| 6. Config.Info type generation | Low | Small | Not Started |
| 7. Permission rule AST-grep | Low | Small | Not Started |
| 8. Compaction metrics | Low | Small | Not Started |
| 9. MCP health checks | Medium | Medium | Not Started |
| 10. Tool result streaming | Medium | Medium | Not Started |
| 11. Model warmup cancellation | Low | Small | Not Started |

*Item 3 logic complete, type inference issue blocking full verification.

---

## Remaining Work

1. **Item 1:** Inline single-use helpers across codebase - requires systematic review
2. **Item 2:** Fix configuration issue in inbox-id-reuse test - debug Bus configuration
3. **Item 3:** Resolve type inference issue for maxCachedBindings layer - find proper pattern for location-scoped Config access
4. **Items 4-11:** Implement remaining Phase 3 improvements

---

*Report generated from codebase analysis as of 2027-01-01*