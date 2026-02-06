# Solo Agentic System - Quickstart

## Daily Workflow (Zero Commands Needed)

### Morning Startup

1. Open IDE (Cursor/VSCode)
2. Check status bar: Should show `EXPLORE` or `COMMIT`
3. If red/yellow indicators: Click to see guardian warnings
4. Start coding normally

### While Coding (EXPLORE Mode)

- ✅ Rapid changes, up to 5 files
- ✅ Auto-fixing active (types fixed automatically)
- ✅ Snapshots every 10 minutes
- ❌ Can't deploy to production

### When Feature Complete

1. Click status bar → "Validate for COMMIT"
2. System checks: types, tests, secrets, SSOT
3. If pass: Auto-switches to COMMIT
4. If fail: Shows specific fixes needed

### While Coding (COMMIT Mode)

- ✅ All changes validated instantly
- ✅ Schema frozen (no accidental changes)
- ✅ Production safe
- ❌ Slows down on errors (blocks save)

### Emergency

- **Breaking change needed in COMMIT**:
  - Status bar → "Emergency EXPLORE"
  - Or terminal: `npm run agent:explore -- --reason="hotfix"`
- **System broken**:
  - Status bar → "Rollback"
  - Or: `npm run agent:rollback --list` (pick recovery point)

## Indicators

| Icon | Meaning                |
| ---- | ---------------------- |
| 🟢   | EXPLORE mode, all good |
| 🔵   | COMMIT mode, all good  |
| 🟡   | Warning (healable)     |
| 🔴   | Blocked (fix required) |
| 💾   | Snapshot created       |
| 🔄   | Healing in progress    |

## Zero-Command Philosophy

You should **never** run commands during flow state:

- Guardian runs on every save (500ms)
- Surgeon runs on every error (auto)
- Rollback runs on 3rd failure (auto)
- Mode switches via GUI/status bar

Only use terminal for:

- Initial setup (`install.ts`)
- Emergency rollback
- Checking status (`npm run agent:status`)
