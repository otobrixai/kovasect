#!/usr/bin/env tsx
/**
 * GUARDIAN SYSTEM
 * Runs pre-flight checks before any file modification
 * Usage: guardian.ts --check <filepath> [--content <newContent>]
 */

import { readFileSync, existsSync } from 'fs';
import { resolve, relative } from 'path';

interface SafetyLimits {
  modes: {
    EXPLORE: ModeLimits;
    COMMIT: ModeLimits;
  };
  absoluteLimits: {
    maxLineChange: number;
    maxContextTokens: number;
    maxCostUSD: number;
    forbiddenPatterns: string[];
    requiredImports: Record<string, string>;
  };
}

interface ModeLimits {
  maxFilesPerOperation: number;
  allowTypeDuplicates: boolean;
  requireTests: boolean;
  schemaMutable: boolean;
  autoFix: boolean;
  snapshotInterval: number;
}

interface CheckResult {
  allowed: boolean;
  violations: string[];
  autoFixable: boolean;
  suggestedAction: string;
}

class Guardian {
  private root = process.cwd();
  private protocolsPath = resolve(this.root, '.agent/protocols/safety-limits.json');
  private osPath = resolve(this.root, '.agent/OS.md');
  private limits: SafetyLimits;
  private currentMode: 'EXPLORE' | 'COMMIT';

  constructor() {
    this.limits = this.loadProtocols();
    this.currentMode = this.detectMode();
  }

  private loadProtocols(): SafetyLimits {
    if (!existsSync(this.protocolsPath)) {
      throw new Error('Guardian FATAL: safety-limits.json not found. Run init first.');
    }
    return JSON.parse(readFileSync(this.protocolsPath, 'utf-8'));
  }

  private detectMode(): 'EXPLORE' | 'COMMIT' {
    if (!existsSync(this.osPath)) return 'EXPLORE';
    const content = readFileSync(this.osPath, 'utf-8');
    const match = content.match(/mode:\s*(EXPLORE|COMMIT)/);
    return match ? (match[1] as 'EXPLORE' | 'COMMIT') : 'EXPLORE';
  }

  public check(filepath: string, newContent?: string): CheckResult {
    const violations: string[] = [];
    const modeLimits = this.limits.modes[this.currentMode];
    const abs = this.limits.absoluteLimits;

    // 1. Check absolute limits (apply in ALL modes)
    
    // Secret scanning
    if (newContent) {
      for (const pattern of abs.forbiddenPatterns) {
        const regex = new RegExp(pattern, 'i');
        if (regex.test(newContent)) {
          violations.push(`SECURITY VIOLATION: Potential secret detected (pattern: ${pattern})`);
        }
      }
    }

    // Line count limit
    if (newContent) {
      const lines = newContent.split('\n').length;
      if (lines > abs.maxLineChange) {
        violations.push(`SIZE LIMIT: Change is ${lines} lines (max: ${abs.maxLineChange})`);
      }
    }

    // 2. Check mode-specific limits
    
    // SSOT Check (Type duplication)
    if (!modeLimits.allowTypeDuplicates && this.isTypeDefinition(filepath, newContent)) {
      if (this.hasDuplicateType(filepath, newContent)) {
        violations.push(`SSOT VIOLATION: Type defined outside core/schema.ts`);
      }
    }

    // Import checks
    if (filepath.includes('apps/')) {
      const app = filepath.includes('apps/web') ? 'apps/web' : 'apps/api';
      const required = abs.requiredImports[app];
      if (newContent && !newContent.includes(required) && this.needsSchema(filepath)) {
        violations.push(`IMPORT MISSING: Must import from ${required}`);
      }
    }

    // Schema mutation check (COMMIT mode)
    if (!modeLimits.schemaMutable && this.isSchemaChange(filepath, newContent)) {
      violations.push(`SCHEMA FROZEN: Changes require Change Request. Run: evolve-schema.ts`);
    }

    return {
      allowed: violations.length === 0,
      violations,
      autoFixable: modeLimits.autoFix && violations.every(v => !v.includes('SECURITY')),
      suggestedAction: violations.length > 0 
        ? this.generateAction(violations, modeLimits.autoFix)
        : 'PROCEED'
    };
  }

  private isTypeDefinition(filepath: string, content?: string): boolean {
    if (!content) return false;
    const typePatterns = [
      /interface\s+\w+/,
      /type\s+\w+\s*=/,
      /struct\s+\w+/,
      /class\s+\w+.*:/
    ];
    return typePatterns.some(p => p.test(content));
  }

  private hasDuplicateType(filepath: string, content?: string): boolean {
    if (!content) return false;
    // Check if type exists in core/schema.ts
    const schemaPath = resolve(this.root, 'core/schema.ts');
    if (!existsSync(schemaPath)) return false;
    
    const schemaContent = readFileSync(schemaPath, 'utf-8');
    
    // Extract type names from new content
    const typeMatches = content.match(/interface\s+(\w+)/g) || [];
    const typeNames = typeMatches.map(m => m.replace('interface ', ''));
    
    return typeNames.some(name => schemaContent.includes(`interface ${name}`));
  }

  private needsSchema(filepath: string): boolean {
    return /\.(ts|tsx|js|jsx)$/.test(filepath) && !filepath.includes('test');
  }

  private isSchemaChange(filepath: string, content?: string): boolean {
    const isCoreSchema = filepath.includes('core/schema');
    const isMigration = filepath.includes('migrations/') || filepath.includes('prisma/');
    return (isCoreSchema || isMigration) && !!content;
  }

  private generateAction(violations: string[], autoFixAllowed: boolean): string {
    if (violations.some(v => v.includes('SECURITY'))) {
      return 'BLOCK: Security violation. Manual review required.';
    }
    if (autoFixAllowed) {
      return 'AUTO-FIX: Run execution/surgeon.ts to resolve';
    }
    if (violations.some(v => v.includes('SCHEMA FROZEN'))) {
      return 'REQUIRES CR: Create Change Request first';
    }
    return 'BLOCK: Fix violations manually or switch to EXPLORE mode';
  }
}

// CLI Interface
const [,, cmd, filepath, ...args] = process.argv;

if (cmd === '--check' && filepath) {
  const contentArg = args.find(a => a.startsWith('--content='));
  const content = contentArg ? contentArg.replace('--content=', '') : undefined;
  
  // If no content provided, read file
  const checkContent = content || (existsSync(filepath) ? readFileSync(filepath, 'utf-8') : undefined);
  
  const guardian = new Guardian();
  const result = guardian.check(filepath, checkContent);
  
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.allowed ? 0 : 1);
} else {
  console.log('Usage: guardian.ts --check <filepath> [--content=<base64>]');
  process.exit(1);
}