#!/usr/bin/env tsx
/**
 * SURGEON SYSTEM
 * Auto-heals code based on error patterns
 * Usage: surgeon.ts --heal <error-output-file> [--file <target-file>]
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';

interface HealingPattern {
  id: string;
  trigger: string;
  type: string;
  fix: string;
  position?: string;
  action?: string;
  confidence: number;
}

interface HealingMap {
  version: string;
  patterns: HealingPattern[];
  strategies: {
    auto_apply_confidence_threshold: number;
    max_attempts_per_error: number;
    rollback_on_failure: boolean;
  };
}

interface HealingResult {
  success: boolean;
  applied_fixes: string[];
  failed_fixes: string[];
  new_content?: string;
  requires_human: boolean;
}

class Surgeon {
  private root = process.cwd();
  private mapPath = resolve(this.root, '.agent/protocols/healing-map.json');
  private map: HealingMap;

  constructor() {
    this.map = this.loadHealingMap();
  }

  private loadHealingMap(): HealingMap {
    if (!existsSync(this.mapPath)) {
      throw new Error('Surgeon FATAL: healing-map.json not found');
    }
    return JSON.parse(readFileSync(this.mapPath, 'utf-8'));
  }

  public async heal(errorOutput: string, targetFile: string): Promise<HealingResult> {
    const content = readFileSync(targetFile, 'utf-8');
    let newContent = content;
    const applied: string[] = [];
    const failed: string[] = [];

    // Match patterns against error output
    for (const pattern of this.map.patterns) {
      const regex = new RegExp(pattern.trigger, 'g');
      const matches = [...errorOutput.matchAll(regex)];

      for (const match of matches) {
        if (pattern.confidence >= this.map.strategies.auto_apply_confidence_threshold) {
          try {
            const fix = this.applyFix(newContent, pattern, match, targetFile);
            if (fix !== newContent) {
              newContent = fix;
              applied.push(pattern.id);
              console.log(`✓ Applied: ${pattern.id} (${Math.round(pattern.confidence * 100)}% confidence)`);
            }
          } catch (e) {
            failed.push(pattern.id);
            console.log(`✗ Failed: ${pattern.id} - ${e.message}`);
          }
        } else {
          console.log(`? Low confidence: ${pattern.id} (${Math.round(pattern.confidence * 100)}%) - Manual review needed`);
        }
      }
    }

    // Check if we should auto-apply
    const requiresHuman = failed.length > 0 || applied.length === 0;

    if (!requiresHuman && applied.length > 0) {
      writeFileSync(targetFile, newContent);
      return {
        success: true,
        applied_fixes: applied,
        failed_fixes: failed,
        new_content: newContent,
        requires_human: false
      };
    }

    return {
      success: false,
      applied_fixes: applied,
      failed_fixes: failed,
      requires_human: true
    };
  }

  private applyFix(content: string, pattern: HealingPattern, match: RegExpMatchArray, filepath: string): string {
    const vars: Record<string, string> = {};
    
    // Extract capture groups
    match.forEach((val, idx) => {
      vars[idx] = val;
    });

    // Replace variables in fix template
    let fixCode = pattern.fix;
    for (const [key, val] of Object.entries(vars)) {
      fixCode = fixCode.replace(`$${key}`, val);
    }

    // Handle special actions
    if (pattern.action === 'extract_type_to_core') {
      return this.extractTypeToCore(content, match[1], filepath);
    }

    // Handle position-based insertion
    if (pattern.position === 'top-of-file') {
      const lines = content.split('\n');
      const lastImport = lines.findLastIndex(l => l.startsWith('import'));
      lines.splice(lastImport + 1, 0, fixCode);
      return lines.join('\n');
    }

    if (pattern.position === 'before-test') {
      // Find describe/it block and insert before
      const testStart = content.search(/describe\(|it\(/);
      if (testStart > -1) {
        return content.slice(0, testStart) + fixCode + '\n\n' + content.slice(testStart);
      }
    }

    // Default: cursor position or line replacement
    return content.replace(match[0], fixCode);
  }

  private extractTypeToCore(content: string, typeName: string, sourceFile: string): string {
    // Extract interface/type from file
    const typeRegex = new RegExp(`(interface|type)\\s+${typeName}\\s*[={][^;]+;`, 's');
    const typeMatch = content.match(typeRegex);
    
    if (!typeMatch) return content;

    const typeDef = typeMatch[0];
    
    // Remove from current file
    let newContent = content.replace(typeDef, `// MOVED TO CORE: ${typeName}`);
    
    // Add to core/schema.ts
    const coreSchema = resolve(this.root, 'core/schema.ts');
    if (existsSync(coreSchema)) {
      const core = readFileSync(coreSchema, 'utf-8');
      writeFileSync(coreSchema, core + '\n\n' + typeDef);
      console.log(`  → Moved ${typeName} to core/schema.ts`);
    }

    // Add import to current file
    const importLine = `import { ${typeName} } from '@core/schema';\n`;
    if (!newContent.includes('@core/schema')) {
      const lines = newContent.split('\n');
      lines.unshift(importLine);
      newContent = lines.join('\n');
    }

    return newContent;
  }

  public diagnose(errorLog: string): string[] {
    // Analyze error log and suggest which patterns will apply
    const applicable: string[] = [];
    
    for (const pattern of this.map.patterns) {
      const regex = new RegExp(pattern.trigger);
      if (regex.test(errorLog)) {
        applicable.push(`${pattern.id} (${Math.round(pattern.confidence * 100)}%)`);
      }
    }
    
    return applicable;
  }
}

// CLI Interface
const [,, cmd, errorFile, ...args] = process.argv;

if (cmd === '--heal' && errorFile) {
  const targetArg = args.find(a => a.startsWith('--file='));
  const targetFile = targetArg ? targetArg.replace('--file=', '') : errorFile.replace('.err', '.ts');
  
  if (!existsSync(errorFile)) {
    console.error(`Error file not found: ${errorFile}`);
    process.exit(1);
  }

  const errors = readFileSync(errorFile, 'utf-8');
  const surgeon = new Surgeon();
  
  console.log('🔧 Surgeon: Analyzing errors...');
  const diagnosis = surgeon.diagnose(errors);
  console.log(`Found ${diagnosis.length} healable patterns: ${diagnosis.join(', ')}`);
  
  surgeon.heal(errors, targetFile).then(result => {
    console.log('\n--- Result ---');
    console.log(`Success: ${result.success}`);
    console.log(`Applied: ${result.applied_fixes.join(', ') || 'None'}`);
    console.log(`Failed: ${result.failed_fixes.join(', ') || 'None'}`);
    
    if (result.requires_human) {
      console.log('\n⚠️  Requires human intervention');
      process.exit(1);
    } else {
      console.log('\n✅ Auto-healed successfully');
      process.exit(0);
    }
  });
} else if (cmd === '--diagnose' && errorFile) {
  const errors = readFileSync(errorFile, 'utf-8');
  const surgeon = new Surgeon();
  const patterns = surgeon.diagnose(errors);
  console.log('Applicable healing patterns:');
  patterns.forEach(p => console.log(`  - ${p}`));
} else {
  console.log('Usage:');
  console.log('  surgeon.ts --heal <error.log> --file=<target.ts>');
  console.log('  surgeon.ts --diagnose <error.log>');
  process.exit(1);
}