#!/usr/bin/env tsx
/**
 * MODE SWITCHER
 * Manages transitions between EXPLORE ↔ COMMIT
 * Usage: mode-switcher.ts --to=COMMIT [--force] [--reason="..."]
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import { execSync } from 'child_process';

type Mode = 'EXPLORE' | 'COMMIT';

interface ModeConfig {
  name: Mode;
  constraints: {
    schemaMutable: boolean;
    typeDuplicatesAllowed: boolean;
    testsRequired: boolean;
    maxFilesPerChange: number;
    autoHeal: boolean;
    validationLevel: 'warn' | 'block' | 'strict';
  };
  entryRequirements: string[];
  exitChecks: string[];
}

interface SystemState {
  mode: Mode;
  phase: number;
  snapshots: {
    lastExplore: string | null;
    lastCommit: string | null;
    preSwitch: string | null;
  };
  metrics: {
    filesCreated: number;
    testsWritten: number;
    errorsCaught: number;
    healingsApplied: number;
    rollbacks: number;
  };
  history: {
    timestamp: string;
    from: Mode;
    to: Mode;
    reason: string;
    success: boolean;
  }[];
}

class ModeSwitcher {
  private root = process.cwd();
  private osPath = resolve(this.root, '.agent/OS.md');
  private statePath = resolve(this.root, '.agent/state.json');
  private protocolsPath = resolve(this.root, '.agent/protocols');
  
  private modes: Record<Mode, ModeConfig> = {
    EXPLORE: {
      name: 'EXPLORE',
      constraints: {
        schemaMutable: true,
        typeDuplicatesAllowed: true,
        testsRequired: false,
        maxFilesPerChange: 5,
        autoHeal: true,
        validationLevel: 'warn'
      },
      entryRequirements: [],
      exitChecks: []
    },
    COMMIT: {
      name: 'COMMIT',
      constraints: {
        schemaMutable: false,
        typeDuplicatesAllowed: false,
        testsRequired: true,
        maxFilesPerChange: 0,
        autoHeal: false,
        validationLevel: 'strict'
      },
      entryRequirements: [
        'validate.ts --strict',
        'enforce-ssot.ts',
        'test-smart.ts --coverage=80',
        'check-secrets.ts'
      ],
      exitChecks: [
        'validate.ts' // Less strict going down
      ]
    }
  };

  public async switch(targetMode: Mode, force: boolean = false, reason: string = ''): Promise<boolean> {
    const currentState = this.getState();
    const currentMode = currentState.mode;
    
    if (currentMode === targetMode) {
      console.log(`Already in ${targetMode} mode`);
      return true;
    }

    console.log(`\n🔄 Mode Transition: ${currentMode} → ${targetMode}`);
    console.log(`   Reason: ${reason || 'Manual switch'}`);
    console.log(`   Force: ${force ? 'YES' : 'NO'}\n`);

    // Pre-switch snapshot (always)
    console.log('📸 Creating safety snapshot...');
    this.createSnapshot(`pre-switch-${currentMode}-to-${targetMode}`);

    // Validate transition
    if (targetMode === 'COMMIT' && !force) {
      const ready = await this.validateCommitReadiness();
      if (!ready) {
        console.log('\n❌ COMMIT requirements not met. Staying in EXPLORE.');
        console.log('   Fix issues above or use --force (not recommended)');
        return false;
      }
    }

    // Perform switch
    try {
      this.updateOS(targetMode, reason);
      this.updateState(currentMode, targetMode, reason, true);
      this.applyConstraints(targetMode);
      
      console.log(`\n✅ Successfully switched to ${targetMode} mode`);
      this.printModeGuide(targetMode);
      
      return true;
    } catch (e) {
      console.error(`\n❌ Switch failed: ${e.message}`);
      console.log('🔄 Rolling back to previous mode...');
      this.rollbackSwitch();
      return false;
    }
  }

  private async validateCommitReadiness(): Promise<boolean> {
    console.log('🔍 Validating COMMIT readiness...\n');
    
    const checks = [
      { name: 'Structure Validation', cmd: 'tsx execution/validate.ts --strict' },
      { name: 'SSOT Compliance', cmd: 'tsx execution/enforce_ssot.ts' },
      { name: 'Security Scan', cmd: 'tsx execution/check_secrets.ts' },
      { name: 'Type Check', cmd: 'npm run type-check' },
      { name: 'Test Coverage', cmd: 'npm run test:unit -- --coverage' }
    ];

    let allPassed = true;
    const results = [];

    for (const check of checks) {
      process.stdout.write(`   ${check.name}... `);
      try {
        execSync(check.cmd, { cwd: this.root, stdio: 'pipe' });
        console.log('✓ PASS');
        results.push({ check: check.name, passed: true });
      } catch (e) {
        console.log('✗ FAIL');
        results.push({ check: check.name, passed: false, error: e.message });
        allPassed = false;
      }
    }

    // Additional heuristic checks
    console.log('\n📊 Heuristic Analysis:');
    
    const state = this.getState();
    if (state.metrics.rollbacks > 3) {
      console.log('   ⚠️  High rollback count detected (>3)');
      console.log('   Suggestion: Remain in EXPLORE mode until architecture stabilizes');
      allPassed = false;
    }

    if (state.metrics.filesCreated > 50 && state.metrics.testsWritten < 10) {
      console.log('   ⚠️  Low test coverage ratio');
      console.log(`   Files: ${state.metrics.filesCreated}, Tests: ${state.metrics.testsWritten}`);
      allPassed = false;
    }

    return allPassed;
  }

  private createSnapshot(trigger: string): string {
    try {
      const output = execSync(`tsx execution/rollback.ts --snapshot --trigger="${trigger}" --auto`, 
        { cwd: this.root, encoding: 'utf-8' });
      const match = output.match(/snap-[a-z0-9-]+/);
      return match ? match[0] : 'unknown';
    } catch {
      return 'failed';
    }
  }

  private updateOS(mode: Mode, reason: string) {
    const template = `# Agent Operating State
updated: ${new Date().toISOString()}

mode: ${mode}
phase: ${mode === 'COMMIT' ? '1' : '0'}
confidence: HIGH
context_usage: 0%

## Session
task: ${reason || 'Mode switch'}
last_transition: ${new Date().toLocaleString()}

## Constraints Active
${this.formatConstraints(mode)}

## Metrics
${this.formatMetrics()}

## Next Actions
${mode === 'EXPLORE' ? '- Iterate rapidly\n- Validate when stable\n- Run: mode-switcher.ts --to=COMMIT' : '- Maintain discipline\n- All changes validated\n- Schema frozen'}
`;

    writeFileSync(this.osPath, template);
  }

  private formatConstraints(mode: Mode): string {
    const c = this.modes[mode].constraints;
    return `- Schema: ${c.schemaMutable ? 'MUTABLE' : 'FROZEN'}
- Types: ${c.typeDuplicatesAllowed ? 'Duplicates OK' : 'SSOT Enforced'}
- Tests: ${c.testsRequired ? 'REQUIRED' : 'Optional'}
- Validation: ${c.validationLevel.toUpperCase()}
- Auto-Heal: ${c.autoHeal ? 'ON' : 'OFF'}`;
  }

  private formatMetrics(): string {
    const state = this.getState();
    return `- Files created: ${state.metrics.filesCreated}
- Tests written: ${state.metrics.testsWritten}
- Errors caught: ${state.metrics.errorsCaught}
- Healings: ${state.metrics.healingsApplied}
- Rollbacks: ${state.metrics.rollbacks}`;
  }

  private getState(): SystemState {
    if (existsSync(this.statePath)) {
      return JSON.parse(readFileSync(this.statePath, 'utf-8'));
    }
    return this.getDefaultState();
  }

  private getDefaultState(): SystemState {
    return {
      mode: 'EXPLORE',
      phase: 0,
      snapshots: { lastExplore: null, lastCommit: null, preSwitch: null },
      metrics: { filesCreated: 0, testsWritten: 0, errorsCaught: 0, healingsApplied: 0, rollbacks: 0 },
      history: []
    };
  }

  private updateState(from: Mode, to: Mode, reason: string, success: boolean) {
    const state = this.getState();
    
    state.mode = to;
    state.phase = to === 'COMMIT' ? 1 : 0;
    state.history.push({
      timestamp: new Date().toISOString(),
      from,
      to,
      reason,
      success
    });

    // Update snapshot refs
    if (to === 'EXPLORE') state.snapshots.lastExplore = new Date().toISOString();
    if (to === 'COMMIT') state.snapshots.lastCommit = new Date().toISOString();

    writeFileSync(this.statePath, JSON.stringify(state, null, 2));
  }

  private applyConstraints(mode: Mode) {
    // Update watchman config dynamically
    const watchmanPath = resolve(this.root, '.agent/watchman.json');
    if (existsSync(watchmanPath)) {
      const config = JSON.parse(readFileSync(watchmanPath, 'utf-8'));
      
      // Adjust trigger sensitivity based on mode
      config.triggers.forEach((t: any) => {
        if (mode === 'COMMIT') {
          t.on_fail = 'block'; // Hard block in COMMIT
        } else {
          t.on_fail = 'warn'; // Just warn in EXPLORE
        }
      });
      
      writeFileSync(watchmanPath, JSON.stringify(config, null, 2));
    }

    // Update git hooks if present
    this.updateGitHooks(mode);
  }

  private updateGitHooks(mode: Mode) {
    const hookPath = resolve(this.root, '.git/hooks/pre-commit');
    if (!existsSync(resolve(this.root, '.git'))) return;

    const hookScript = mode === 'COMMIT' 
      ? `#!/bin/bash
# Auto-generated by Mode Switcher (COMMIT mode)
tsx execution/guardian.ts --check-staged || exit 1
tsx execution/check_secrets.ts || exit 1
npm run type-check || exit 1
`
      : `#!/bin/bash
# Auto-generated by Mode Switcher (EXPLORE mode)
# Validation relaxed - warnings only
tsx execution/guardian.ts --check-staged --warn-only
`;

    writeFileSync(hookPath, hookScript);
    execSync(`chmod +x ${hookPath}`);
  }

  private rollbackSwitch() {
    try {
      execSync('tsx execution/rollback.ts --rollback', { cwd: this.root });
    } catch (e) {
      console.error('Rollback failed:', e.message);
    }
  }

  private printModeGuide(mode: Mode) {
    console.log('\n📋 Mode Guide:');
    
    if (mode === 'EXPLORE') {
      console.log(`
   EXPLORE Mode (Fast, Unsafe)
   ───────────────────────────
   ✓ Rapid prototyping
   ✓ Type duplication allowed
   ✓ Auto-healing active
   ✓ 5 file limit per change
   ✗ No production deploys
   
   Next: Validate with --to=COMMIT when stable
`);
    } else {
      console.log(`
   COMMIT Mode (Strict, Safe)
   ───────────────────────────
   ✓ Production ready
   ✓ SSOT enforced strictly
   ✓ All changes validated
   ✓ Schema frozen
   ✗ Changes require discipline
   
   Next: Maintain quality or emergency revert to EXPLORE
`);
    }
  }

  public status(): void {
    const state = this.getState();
    console.log(`
╔════════════════════════════════════╗
║        SYSTEM STATUS               ║
╠════════════════════════════════════╣
║ Mode:        ${state.mode.padEnd(25)}║
║ Phase:       ${String(state.phase).padEnd(25)}║
║ Stability:   ${(state.metrics.rollbacks === 0 ? 'STABLE' : 'UNSTABLE').padEnd(25)}║
╠════════════════════════════════════╣
║ Recent Transitions:                ║
${state.history.slice(-3).map(h => 
  `║ ${h.from}→${h.to} ${h.success ? '✓' : '✗'} ${new Date(h.timestamp).toLocaleDateString()}`.padEnd(36) + '║'
).join('\n')}
╚════════════════════════════════════╝
`);
  }
}

// CLI
const [,, ...args] = process.argv;
const switcher = new ModeSwitcher();

const toArg = args.find(a => a.startsWith('--to='));
const force = args.includes('--force');
const reasonArg = args.find(a => a.startsWith('--reason='));
const reason = reasonArg ? reasonArg.replace('--reason=', '') : '';

if (toArg) {
  const target = toArg.replace('--to=', '') as Mode;
  if (target !== 'EXPLORE' && target !== 'COMMIT') {
    console.error('Invalid mode. Use EXPLORE or COMMIT');
    process.exit(1);
  }
  
  switcher.switch(target, force, reason).then(success => {
    process.exit(success ? 0 : 1);
  });
} else if (args.includes('--status')) {
  switcher.status();
  process.exit(0);
} else {
  console.log('Usage:');
  console.log('  mode-switcher.ts --to=COMMIT [--force] [--reason="stabilizing feature X"]');
  console.log('  mode-switcher.ts --to=EXPLORE [--reason="emergency rollback"]');
  console.log('  mode-switcher.ts --status');
  process.exit(1);
}