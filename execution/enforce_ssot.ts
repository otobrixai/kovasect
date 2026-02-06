#!/usr/bin/env tsx
/**
 * SSOT ENFORCER
 * Ensures no types are defined outside core/schema.ts
 * Usage: enforce_ssot.ts [--fix]
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, relative } from 'path';
import { globSync } from 'glob';

const root = process.cwd();
const coreSchema = resolve(root, 'core/schema.ts');
const fix = process.argv.includes('--fix');

if (!existsSync(coreSchema)) {
  console.error('❌ core/schema.ts not found');
  process.exit(1);
}

// Get all types from core/schema.ts
const coreContent = readFileSync(coreSchema, 'utf-8');
const typeRegex = /(?:export\s+)?(?:interface|type)\s+(\w+)/g;
const coreTypes = new Set<string>();
let match;

while ((match = typeRegex.exec(coreContent)) !== null) {
  coreTypes.add(match[1]);
}

console.log(`   Found ${coreTypes.size} types in core/schema.ts`);

// Check all files outside core/
const files = globSync('{apps,shared,execution}/**/*.{ts,tsx}', { cwd: root });
const violations: Array<{file: string; line: number; type: string; code: string}> = [];

files.forEach(file => {
  const content = readFileSync(resolve(root, file), 'utf-8');
  const lines = content.split('\n');
  
  lines.forEach((line, idx) => {
    // Skip imports
    if (line.trim().startsWith('import')) return;
    
    // Check for interface/type definitions
    const localMatch = line.match(/(?:interface|type)\s+(\w+)/);
    if (localMatch) {
      const typeName = localMatch[1];
      if (coreTypes.has(typeName)) {
        violations.push({
          file,
          line: idx + 1,
          type: typeName,
          code: line.trim()
        });
      }
    }
  });
});

if (violations.length === 0) {
  console.log('   ✓ No SSOT violations');
  process.exit(0);
}

console.log(`   ❌ Found ${violations.length} violations:\n`);
violations.forEach(v => {
  console.log(`   ${v.file}:${v.line}`);
  console.log(`      Duplicate: ${v.type}`);
  console.log(`      Code: ${v.code.substring(0, 50)}...`);
});

if (fix) {
  console.log('\n   Attempting auto-fix...');
  // Remove duplicates and add imports
  violations.forEach(v => {
    const filePath = resolve(root, v.file);
    let content = readFileSync(filePath, 'utf-8');
    
    // Comment out the duplicate
    const lines = content.split('\n');
    const targetLine = lines[v.line - 1];
    lines[v.line - 1] = `// SSOT_VIOLATION_MOVED: ${targetLine}`;
    
    // Add import if not present
    if (!content.includes('@core/schema') && !content.includes('../../core/schema')) {
      lines.unshift(`import { ${v.type} } from '@core/schema';`);
    }
    
    writeFileSync(filePath, lines.join('\n'));
    console.log(`   ✓ Fixed ${v.file}`);
  });
}

process.exit(violations.length > 0 ? 1 : 0);