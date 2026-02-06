#!/usr/bin/env tsx
/**
 * ROLLBACK SYSTEM
 * Instant recovery to last known good state
 * Usage: rollback.ts [--trigger=guardian|surgeon|manual] [--reason="..."]
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, copyFileSync, readdirSync, statSync, rmSync } from 'fs';
import { resolve, join, basename } from 'path';
import { execSync } from 'child_process';

interface Snapshot {
  id: string;
  timestamp: string;
  mode: 'EXPLORE' | 'COMMIT';
  files: string[];
  hash: string;
  trigger: string;
  auto: boolean;
}

interface RecoveryPoint {
  snapshot: Snapshot;
  content: Map<string, string>;
}

class RollbackManager {
  private root = process.cwd();
  private snapshotDir = resolve(this.root, '.agent/recovery/snapshots');
  private stateFile = resolve(this.root, '.agent/recovery/state.json');
  private maxSnapshots = 10;

  constructor() {
    this.ensureStructure();
  }

  private ensureStructure() {
    if (!existsSync(this.snapshotDir)) {
      mkdirSync(this.snapshotDir, { recursive: true });
    }
  }

  public createSnapshot(trigger: string = 'manual', auto: boolean = false): Snapshot {
    const timestamp = Date.now();
    const id = `snap-${timestamp}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Get current git status or file list
    const files = this.getTrackedFiles();
    const hash = this.computeHash(files);
    
    const snapshot: Snapshot = {
      id,
      timestamp: new Date().toISOString(),
      mode: this.getCurrentMode(),
      files,
      hash,
      trigger,
      auto
    };

    // Save snapshot metadata
    const snapshotPath = join(this.snapshotDir, `${id}.json`);
    writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2));

    // Copy current state
    const contentDir = join(this.snapshotDir, id);
    mkdirSync(contentDir, { recursive: true });
    
    files.forEach(file => {
      const src = resolve(this.root, file);
      const dest = join(contentDir, file);
      if (existsSync(src)) {
        mkdirSync(join(dest, '..'), { recursive: true });
        copyFileSync(src, dest);
      }
    });

    // Update state
    this.updateState(snapshot);
    
    // Cleanup old snapshots
    this.cleanupOldSnapshots();

    console.log(`📸 Snapshot created: ${id} (${files.length} files)`);
    return snapshot;
  }

  public rollback(targetId?: string): boolean {
    const state = this.getState();
    const target = targetId || state.lastGoodSnapshot;
    
    if (!target) {
      console.error('❌ No recovery point found. Cannot rollback.');
      return false;
    }

    const snapshotPath = join(this.snapshotDir, `${target}.json`);
    if (!existsSync(snapshotPath)) {
      console.error(`❌ Snapshot not found: ${target}`);
      return false;
    }

    const snapshot: Snapshot = JSON.parse(readFileSync(snapshotPath, 'utf-8'));
    const contentDir = join(this.snapshotDir, snapshot.id);

    console.log(`🔄 Rolling back to: ${snapshot.id}`);
    console.log(`   Timestamp: ${snapshot.timestamp}`);
    console.log(`   Mode: ${snapshot.mode}`);
    console.log(`   Files: ${snapshot.files.length}`);

    // Verify content exists
    if (!existsSync(contentDir)) {
      console.error('❌ Snapshot content missing');
      return false;
    }

    // Perform rollback
    try {
      // First, backup current broken state (for forensics)
      const brokenDir = join(this.snapshotDir, 'broken-' + Date.now());
      mkdirSync(brokenDir, { recursive: true });
      snapshot.files.forEach(file => {
        const src = resolve(this.root, file);
        if (existsSync(src)) {
          const dest = join(brokenDir, file);
          mkdirSync(join(dest, '..'), { recursive: true });
          copyFileSync(src, dest);
        }
      });

      // Restore from snapshot
      snapshot.files.forEach(file => {
        const src = join(contentDir, file);
        const dest = resolve(this.root, file);
        
        if (existsSync(src)) {
          mkdirSync(join(dest, '..'), { recursive: true });
          copyFileSync(src, dest);
          console.log(`   ✓ ${file}`);
        } else {
          // File was added after snapshot, remove it
          if (existsSync(dest)) {
            rmSync(dest);
            console.log(`   🗑️  Removed: ${file}`);
          }
        }
      });

      // Restore mode if different
      if (snapshot.mode !== this.getCurrentMode()) {
        this.setMode(snapshot.mode);
        console.log(`   🔄 Restored mode: ${snapshot.mode}`);
      }

      // Update state
      state.currentSnapshot = snapshot.id;
      state.rollbackCount = (state.rollbackCount || 0) + 1;
      state.lastRollback = new Date().toISOString();
      this.saveState(state);

      console.log(`\n✅ Rollback complete. System restored to ${snapshot.timestamp}`);
      
      if (state.rollbackCount > 3) {
        console.log('\n⚠️  WARNING: Multiple rollbacks detected');
        console.log('   Consider staying in EXPLORE mode longer');
        console.log('   or create more granular snapshots.');
      }

      return true;
    } catch (e) {
      console.error(`❌ Rollback failed: ${e.message}`);
      return false;
    }
  }

  public autoRecover(failureReason: string): boolean {
    console.log(`\n🚨 Auto-recovery triggered: ${failureReason}`);
    
    // Create snapshot of broken state for analysis
    this.createSnapshot(failureReason, true);
    
    // Attempt rollback
    const success = this.rollback();
    
    if (success) {
      // Log the incident
      this.logIncident(failureReason);
      return true;
    }
    
    return false;
  }

  private getTrackedFiles(): string[] {
    try {
      // Try git first
      const output = execSync('git ls-files', { cwd: this.root, encoding: 'utf-8' });
      return output.trim().split('\n').filter(f => f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js') || f.endsWith('.json'));
    } catch {
      // Fallback: track key directories
      const patterns = ['core/', 'apps/', 'shared/'];
      const files: string[] = [];
      
      patterns.forEach(pattern => {
        const dir = resolve(this.root, pattern);
        if (existsSync(dir)) {
          this.walkDir(dir, files);
        }
      });
      
      return files.map(f => f.replace(this.root + '/', ''));
    }
  }

  private walkDir(dir: string, files: string[]) {
    readdirSync(dir).forEach(file => {
      const fullPath = join(dir, file);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory() && !file.includes('node_modules') && !file.includes('.agent')) {
        this.walkDir(fullPath, files);
      } else if (stat.isFile() && (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js'))) {
        files.push(fullPath);
      }
    });
  }

  private computeHash(files: string[]): string {
    // Simple hash of file contents + timestamps
    const crypto = require('crypto');
    const hash = crypto.createHash('md5');
    
    files.slice(0, 50).forEach(file => { // Limit to prevent overflow
      try {
        const stat = statSync(resolve(this.root, file));
        hash.update(`${file}:${stat.mtime.getTime()}`);
      } catch {}
    });
    
    return hash.digest('hex').substr(0, 16);
  }

  private getCurrentMode(): 'EXPLORE' | 'COMMIT' {
    const osPath = resolve(this.root, '.agent/OS.md');
    if (!existsSync(osPath)) return 'EXPLORE';
    const content = readFileSync(osPath, 'utf-8');
    const match = content.match(/mode:\s*(EXPLORE|COMMIT)/);
    return match ? (match[1] as 'EXPLORE' | 'COMMIT') : 'EXPLORE';
  }

  private setMode(mode: 'EXPLORE' | 'COMMIT') {
    const osPath = resolve(this.root, '.agent/OS.md');
    if (existsSync(osPath)) {
      let content = readFileSync(osPath, 'utf-8');
      content = content.replace(/mode:\s*(EXPLORE|COMMIT)/, `mode: ${mode}`);
      writeFileSync(osPath, content);
    }
  }

  private getState(): any {
    if (existsSync(this.stateFile)) {
      return JSON.parse(readFileSync(this.stateFile, 'utf-8'));
    }
    return { lastGoodSnapshot: null, rollbackCount: 0 };
  }

  private saveState(state: any) {
    writeFileSync(this.stateFile, JSON.stringify(state, null, 2));
  }

  private updateState(snapshot: Snapshot) {
    const state = this.getState();
    state.lastSnapshot = snapshot.id;
    state.lastGoodSnapshot = snapshot.id; // Assume good until proven otherwise
    this.saveState(state);
  }

  private cleanupOldSnapshots() {
    const snapshots = readdirSync(this.snapshotDir)
      .filter(f => f.endsWith('.json') && !f.includes('broken'))
      .map(f => ({
        file: f,
        stat: statSync(join(this.snapshotDir, f))
      }))
      .sort((a, b) => b.stat.mtime.getTime() - a.stat.mtime.getTime());

    // Keep last N snapshots
    if (snapshots.length > this.maxSnapshots) {
      snapshots.slice(this.maxSnapshots).forEach(snap => {
        const id = basename(snap.file, '.json');
        rmSync(join(this.snapshotDir, snap.file));
        
        // Also remove content directory
        const contentDir = join(this.snapshotDir, id);
        if (existsSync(contentDir)) {
          rmSync(contentDir, { recursive: true });
        }
      });
    }
  }

  private logIncident(reason: string) {
    const incidentDir = resolve(this.root, '.agent/recovery/incidents');
    if (!existsSync(incidentDir)) mkdirSync(incidentDir, { recursive: true });
    
    const incidentFile = join(incidentDir, `incident-${Date.now()}.json`);
    const incident = {
      timestamp: new Date().toISOString(),
      reason,
      snapshot: this.getState().lastGoodSnapshot,
      recovered: true
    };
    
    writeFileSync(incidentFile, JSON.stringify(incident, null, 2));
  }

  public listSnapshots(): void {
    const snapshots = readdirSync(this.snapshotDir)
      .filter(f => f.endsWith('.json') && !f.includes('broken'))
      .map(f => JSON.parse(readFileSync(join(this.snapshotDir, f), 'utf-8')))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    console.log('Available recovery points:');
    snapshots.forEach((snap, idx) => {
      const marker = idx === 0 ? ' (current)' : '';
      const auto = snap.auto ? ' [auto]' : '';
      console.log(`  ${snap.id} - ${snap.timestamp} - ${snap.mode}${marker}${auto}`);
    });
  }
}

// CLI Interface
const [,, cmd, ...args] = process.argv;
const manager = new RollbackManager();

if (cmd === '--snapshot') {
  const trigger = args.find(a => a.startsWith('--trigger='))?.replace('--trigger=', '') || 'manual';
  const auto = args.includes('--auto');
  manager.createSnapshot(trigger, auto);
} else if (cmd === '--rollback') {
  const target = args.find(a => a.startsWith('--target='))?.replace('--target=', '');
  const success = manager.rollback(target);
  process.exit(success ? 0 : 1);
} else if (cmd === '--auto-recover') {
  const reason = args.find(a => a.startsWith('--reason='))?.replace('--reason=', '') || 'unknown failure';
  const success = manager.autoRecover(reason);
  process.exit(success ? 0 : 1);
} else if (cmd === '--list') {
  manager.listSnapshots();
} else {
  console.log('Usage:');
  console.log('  rollback.ts --snapshot [--trigger=reason] [--auto]');
  console.log('  rollback.ts --rollback [--target=snap-id]');
  console.log('  rollback.ts --auto-recover --reason="failure description"');
  console.log('  rollback.ts --list');
  process.exit(1);
}