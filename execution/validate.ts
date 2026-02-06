#!/usr/bin/env tsx
/**
 * VALIDATION ORCHESTRATOR
 * Runs all validation checks in sequence.
 * Usage: validate.ts [--strict] [--fix]
 */

import { execSync } from 'child_process';
import { existsSync } from 'fs';
import { resolve } from 'path';

interface ValidationCheck {
  name: string;
  command: string;
  critical: boolean;
  canFix: boolean;
}

const checks: ValidationCheck[] = [
  {
    name: 'Structure',
    command: 'npx tsx execution/validate_structure.ts',
    critical: true,
    canFix: true
  },
  {
    name: 'SSOT Enforcement',
    command: 'npx tsx execution/enforce_ssot.ts',
    critical: true,
    canFix: true
  },
  {
    name: 'Security Scan',
    command: 'npx tsx execution/check_secrets.ts',
    critical: true,
    canFix: false
  },
  {
    name: 'Type Check',
    command: 'npm run type-check --silent',
    critical: true,
    canFix: false
  },
  {
    name: 'Lint',
    command: 'npm run lint --silent',
    critical: false,
    canFix: true
  }
];

const strict = process.argv.includes('--strict');
const fix = process.argv.includes('--fix');

console.log(`🔍 Running validation${strict ? ' (STRICT)' : ''}${fix ? ' + auto-fix' : ''}...\n`);

let failed = false;

for (const check of checks) {
  process.stdout.write(`   ${check.name}... `);
  
  try {
    execSync(check.command, { stdio: 'pipe' });
    console.log('✓');
  } catch (error) {
    console.log('✗');
    
    if (fix && check.canFix) {
      process.stdout.write(`      Attempting fix... `);
      try {
        // Try with --fix flag
        execSync(`${check.command} --fix`, { stdio: 'pipe' });
        console.log('✓ (fixed)');
        continue;
      } catch {
        console.log('✗ (fix failed)');
      }
    }
    
    if (check.critical || strict) {
      failed = true;
    }
  }
}

if (failed) {
  console.log('\n❌ Validation failed');
  process.exit(1);
} else {
  console.log('\n✅ Validation passed');
  process.exit(0);
}