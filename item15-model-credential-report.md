# Item 15.1: Per-model API Key Selection - Implementation Report

## Overview
Implementation of per-model API key selection allowing users to configure which credentials a specific model can use, with fallback hierarchy: session override → model override → provider default.

## Changes Made

### 1. Schema Changes (`packages/schema/src/`)

#### `model.ts`
- Added import for `Credential` namespace
- Added `availableCredentials` field to `Model.Info`:
  ```typescript
  availableCredentials: Schema.Array(Credential.ID).pipe(optional),
  ```
- When set, restricts the model to only use credentials from this list

#### `config/model.ts`
- Added import for `Credential` namespace
- Extended `Explicit` (model selection) with `credentialID`:
  ```typescript
  const CredentialID = Credential.ID.pipe(optional)
  const Explicit = Schema.Struct({
    providerID: ProviderID,
    model: ModelID,
    variant: VariantID.pipe(optional),
    credentialID: CredentialID,
  })
  ```
- Allows per-session model selection to specify a credential

### 2. Core Changes (`packages/core/src/`)

#### `model.ts`
- Added `Credential` import from schema
- Extended `Model.Service.Interface` with new method:
  ```typescript
  readonly resolveCredential: (model: Info, sessionCredentialID?: Credential.ID | null) => Effect.Effect<Credential.ID | undefined>
  ```
- Implemented `resolveCredential` with resolution hierarchy:
  1. **Session override** - Explicit credential ID passed from session config
  2. **Model override** - First credential from model's `availableCredentials` array
  3. **Provider default** - First active credential for the provider, or first available
- Added `Credential.node` to Model layer dependencies

### 3. API Endpoint (Remaining)
**Endpoint**: `GET /api/model/:providerID/:modelID/credentials`
- Returns list of available credentials for the model
- Includes: credential ID, label, type, active status
- Filters by model's `availableCredentials` if set
- **Status**: Not yet implemented

### 4. TUI Integration (Remaining)
**Component**: `DialogModel` in `packages/tui/src/component/dialog-model.tsx`
- Add credential dropdown in detail view (using `detail` prop in `DialogSelectOption`)
- Show available credentials for selected model
- Allow user to select credential for current session
- **Status**: Not yet implemented

## Credential Resolution Logic

```
resolveCredential(model, sessionCredentialID):
  1. if sessionCredentialID provided:
       return sessionCredentialID (if valid)
  2. if model.availableCredentials.length > 0:
       return model.availableCredentials[0] (if valid)
  3. providerCreds = credentials.list(model.providerID)
     if providerCreds.length > 0:
       return providerCreds.find(c => c.active)?.id ?? providerCreds[0].id
  4. return undefined
```

## Usage Examples

### Config: Model with restricted credentials
```json
{
  "models": {
    "anthropic/claude-opus-4": {
      "availableCredentials": ["cred_abc123", "cred_def456"]
    }
  }
}
```

### Session: Override credential for specific model
```json
{
  "model": {
    "providerID": "anthropic",
    "modelID": "claude-opus-4",
    "credentialID": "cred_xyz789"
  }
}
```

## Backward Compatibility
- All new fields are optional
- Existing configurations work unchanged
- Falls back to provider default credential when no overrides specified
- No breaking changes to existing APIs

## Testing
- Schema package: `bun check` ✓
- Protocol package: `bun check` ✓
- Core package: No regressions (pre-existing errors only)

## Remaining Work
1. **API Endpoint**: Implement `GET /api/model/:providerID/:modelID/credentials` in `packages/server/src/handlers/model.ts`
2. **TUI**: Add credential selector to `DialogModel` detail view using `DialogSelectOption.detail` prop
3. **Integration**: Wire up session credential selection to model resolution in `SessionRunnerModel`

## Risk Assessment
- Low risk: All schema additions are optional fields
- Credential resolution is pure function with clear fallback hierarchy
- No changes to existing credential storage or authentication flows
- TUI integration uses existing `detail` prop pattern (hover detail mechanism)