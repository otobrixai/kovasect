#!/usr/bin/env tsx
/**
 * SECURITY SCANNER
 * Blocks secrets from entering codebase
 * Usage: check_secrets.ts [--staged]
 */

import { readFileSync, existsSync } from 'fs';
import { execSync } from 'child_process';
import { resolve } from 'path';

const root = process.cwd();

const PATTERNS = [
  { name: 'AWS Key', regex: /AKIA[0-9A-Z]{16}/ },
  { name: 'Private Key', regex: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'GitHub Token', regex: /gh[pousr]_[A-Za-z0-9_]{36,}/ },
  { name: 'Slack Token', regex: /xox[baprs]-[0-9a-zA-Z]{10,48}/ },
  { name: 'Generic Secret', regex: /(?:password|secret|api[_-]?key)\s*[=:]\s*['"][^'"\s]+['"]/i },
  { name: 'Connection String', regex: /(?:mongodb|postgres|mysql):\/\/[^:]+:[^@]+@/ },
  { name: '.env File', check: (f: string) => f.endsWith('.env') && !f.includes('.example') }
];

const staged = process.argv.includes('--staged');
let filesToCheck: string[] = [];

if (staged) {
  // Git staged files
  try {
    const output = execSync('git diff --cached --name-only', { cwd: root, encoding: 'utf-8' });
    filesToCheck = output.trim().split('\n').filter(f => existsSync(resolve(root, f)));
  } catch {
    console.log('Not a git repo or no staged files');
    process.exit(0);
  }
} else {
  // All source files
  filesToCheck = ['core', 'apps', 'shared', 'execution']
    .flatMap(dir => {
      try {
        return execSync(`find ${dir} -type f \\( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.json" \\)`, 
          { cwd: root, encoding: 'utf-8' }).trim().split('\n');
      } catch {
        return [];
      }
    })
    .filter(f => existsSync(resolve(root, f)));
}

const violations: Array<{file: string; line?: number; pattern: string; match: string}> = [];

filesToCheck.forEach(file => {
  const fullPath = resolve(root, file);
  
  // Check filename patterns (.env)
  PATTERNS.filter(p => p.check).forEach(pattern => {
    if (pattern.check!(file)) {
      violations.push({ file, pattern: pattern.name, match: 'Forbidden file' });
    }
  });
  
  // Check content
  try {
    const content = readFileSync(fullPath, 'utf-8');
    const lines = content.split('\n');
    
    lines.forEach((line, idx) => {
      // Skip comments explaining what not to do
      if (line.includes('example') || line.includes('placeholder') || line.includes('REDACTED')) return;
      
      PATTERNS.filter(p => p.regex).forEach(pattern => {
        if (pattern.regex!.test(line)) {
          violations.push({
            file,
            line: idx + 1,
            pattern: pattern.name,
            match: line.trim().substring(0, 50)
          });
        }
      });
    });
  } catch {
    // Binary file or unreadable
  }
});

if (violations.length > 0) {
  console.log('❌ SECURITY VIOLATIONS DETECTED:\n');
  violations.forEach(v => {
    console.log(`   [${v.pattern}] ${v.file}${v.line ? ':' + v.line : ''}`);
    if (v.match) console.log(`      Match: ${v.match}`);
  });
  console.log('\n🛑 Commit blocked. Remove secrets before proceeding.');
  process.exit(1);
}

console.log('🔒 Security scan passed');
process.exit(0);