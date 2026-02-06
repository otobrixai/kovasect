#!/usr/bin/env tsx
/**
 * PROJECT BOOTSTRAPPER
 * Reads prompt.md and auto-generates project structure
 * Usage: npx tsx execution/bootstrap.ts --prompt=project-prompt.md
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';

interface ProjectRequirements {
  name: string;
  type: 'saas' | 'webapp' | 'api';
  database: 'supabase' | 'postgres' | 'sqlite';
  features: string[];
  entities: string[];
  auth: boolean;
  multiTenant: boolean;
}

class ProjectBootstrapper {
  private root = process.cwd();
  private promptPath: string;

  constructor(promptFile: string) {
    this.promptPath = resolve(this.root, promptFile);
  }

  public async bootstrap() {
    console.log('🚀 Bootstrapping project from prompt...\n');

    if (!existsSync(this.promptPath)) {
      console.error(`❌ Prompt file not found: ${this.promptPath}`);
      console.log('   Create a project-prompt.md file first.');
      process.exit(1);
    }

    const prompt = readFileSync(this.promptPath, 'utf-8');
    const reqs = this.parsePrompt(prompt);

    console.log(`📋 Detected Project: ${reqs.name}`);
    console.log(`   Type: ${reqs.type}`);
    console.log(`   Database: ${reqs.database}`);
    console.log(`   Multi-tenant: ${reqs.multiTenant ? 'YES' : 'NO'}`);
    console.log(`   Entities: ${reqs.entities.join(', ')}\n`);

    // Create folder structure
    this.createFolders(reqs);
    
    // Generate core/schema.ts from prompt
    this.generateSchema(reqs);
    
    // Generate core/rules.ts
    this.generateRules(reqs);
    
    // Generate execution/plan.md (step-by-step build plan)
    this.generateBuildPlan(reqs);
    
    // Update .agent/OS.md with project context
    this.updateOS(reqs);

    console.log('✅ Project structure generated!\n');
    console.log('Next steps:');
    console.log('1. Review core/schema.ts (auto-generated)');
    console.log('2. Run: npx tsx execution/validate.ts --strict');
    console.log('3. When ready: npx tsx execution/mode-switcher.ts --to=COMMIT');
    console.log('4. AntiGravity will now build following execution/plan.md');
  }

  private parsePrompt(content: string): ProjectRequirements {
    // Extract project name
    const nameMatch = content.match(/PROJECT NAME\s+([^\n]+)/);
    const name = nameMatch ? nameMatch[1].trim() : 'UntitledProject';

    // Detect multi-tenancy
    const multiTenant = content.includes('multi-tenant') || 
                       content.includes('multi_tenant') ||
                       content.includes('organization') ||
                       content.includes('tenant');

    // Detect database
    const database = content.includes('Supabase') ? 'supabase' : 
                    content.includes('Postgres') ? 'postgres' : 'sqlite';

    // Extract entities (tables)
    const entityMatches = content.match(/(?:tables?|entities?):\s*([^\n]+)/gi) || [];
    const entities = ['users']; // Always have users
    
    // Look for common entity patterns
    if (content.includes('organization')) entities.push('organizations');
    if (content.includes('project')) entities.push('projects');
    if (content.includes('task')) entities.push('tasks');
    if (content.includes('member')) entities.push('members');

    // Parse features
    const features: string[] = [];
    if (content.includes('auth')) features.push('authentication');
    if (content.includes('RLS')) features.push('row-level-security');
    if (multiTenant) features.push('multi-tenancy');

    return {
      name,
      type: 'saas',
      database,
      features,
      entities,
      auth: content.includes('auth') || content.includes('login'),
      multiTenant
    };
  }

  private createFolders(reqs: ProjectRequirements) {
    const folders = [
      'apps/web/app',
      'apps/web/components',
      'apps/web/lib',
      'apps/api/routes',
      'supabase/migrations',
      'supabase/policies',
      'docs',
      'tests'
    ];

    folders.forEach(folder => {
      mkdirSync(resolve(this.root, folder), { recursive: true });
    });

    console.log('📁 Created folder structure');
  }

  private generateSchema(reqs: ProjectRequirements) {
    let schemaContent = `/**
 * ${reqs.name.toUpperCase()} - SINGLE SOURCE OF TRUTH (SSOT)
 * Auto-generated from project prompt
 * Database: ${reqs.database}
 */

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

`;

    // Generate User entity
    schemaContent += `export interface User extends BaseEntity {
  email: string;
  // Auth handled by ${reqs.database === 'supabase' ? 'Supabase Auth' : 'custom auth'}
}\n\n`;

    // Generate multi-tenancy entities if needed
    if (reqs.multiTenant) {
      schemaContent += `/**
 * ORGANIZATION (Tenant Root)
 * RLS: Users can only access orgs they belong to
 */
export interface Organization extends BaseEntity {
  name: string;
  slug: string;
  ownerId: string;
}\n\n`;

      schemaContent += `/**
 * ORGANIZATION MEMBER (Access Control Bridge)
 * Controls all data access via RLS policies
 */
export interface OrganizationMember extends BaseEntity {
  organizationId: string;
  userId: string;
  role: 'admin' | 'member';
  joinedAt: string;
}\n\n`;
    }

    // Generate business entities
    reqs.entities.forEach(entity => {
      if (entity === 'users' || entity === 'organizations' || entity === 'members') return;
      
      const entityName = entity.charAt(0).toUpperCase() + entity.slice(1);
      schemaContent += `/**
 * ${entityName}
 * ${reqs.multiTenant ? 'Scoped to organization via organizationId' : 'User-scoped via userId'}
 */
export interface ${entityName.slice(0, -1)} extends BaseEntity {
  ${reqs.multiTenant ? 'organizationId: string;' : 'userId: string;'}
  createdBy: string;
  title: string;
  description?: string | null;
  status: 'active' | 'archived';
}\n\n`;
    });

    // Add API contracts
    schemaContent += `
// API Contracts
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export type UserRole = 'admin' | 'member';
`;

    writeFileSync(resolve(this.root, 'core/schema.ts'), schemaContent);
    console.log('✅ Generated core/schema.ts');
  }

  private generateRules(reqs: ProjectRequirements) {
    const rulesContent = `/**
 * ${reqs.name.toUpperCase()} BUSINESS RULES
 * Auto-generated from project prompt
 */

export const ${reqs.name}Rules = {
  organization: {
    maxMembers: 100,
    minNameLength: 2,
    maxNameLength: 100,
    slugRegex: /^[a-z0-9-]+$/
  },
  
  membership: {
    allowedRoles: ['admin', 'member'] as const,
    defaultRole: 'member' as const,
    canInvite: (role: string) => role === 'admin',
    canManage: (role: string) => role === 'admin'
  },
  
  validation: {
    isValidEmail: (email: string) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email),
    isValidUuid: (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  }
} as const;

export type OrganizationRole = typeof ${reqs.name}Rules.membership.allowedRoles[number];
`;

    writeFileSync(resolve(this.root, 'core/rules.ts'), rulesContent);
    console.log('✅ Generated core/rules.ts');
  }

  private generateBuildPlan(reqs: ProjectRequirements) {
    const plan = `# ${reqs.name} Build Plan
Auto-generated from project prompt

## Phase 1: Database Schema (EXPLORE Mode)
- [ ] Create Supabase project
- [ ] Run SQL migrations in supabase/migrations/
- [ ] Enable RLS on all tables
- [ ] Test RLS policies with direct SQL

## Phase 2: RLS Policies (COMMIT Mode)
- [ ] organizations table policies
- [ ] organization_members table policies  
- [ ] ${reqs.entities.filter(e => !['users','organizations','members'].includes(e)).join(', ')} table policies
- [ ] Security audit: Verify no data leaks

## Phase 3: API Layer
- [ ] Supabase client setup
- [ ] Auth routes (login/signup)
- [ ] Organization CRUD
- [ ] ${reqs.entities.filter(e => !['users','organizations','members'].includes(e)).join(', ')} CRUD with RLS

## Phase 4: UI (Minimal)
- [ ] Login page
- [ ] Dashboard with org switcher
- [ ] Data tables with role-based actions

## Security Checklist
- [ ] User A cannot see Org B data (test via REST API)
- [ ] Member cannot access admin endpoints
- [ ] RLS prevents direct table access
`;

    writeFileSync(resolve(this.root, 'execution/plan.md'), plan);
    console.log('✅ Generated execution/plan.md');
  }

  private updateOS(reqs: ProjectRequirements) {
    const osContent = `# Agent Operating State
updated: ${new Date().toISOString()}

mode: EXPLORE
phase: 0
project: ${reqs.name}
database: ${reqs.database}
multi_tenant: ${reqs.multiTenant}

## Constraints Active
- Schema: MUTABLE (Phase 1)
- Types: Can duplicate temporarily
- Auto-fix: ENABLED
- Max files per operation: 5

## Next Actions
1. Review auto-generated core/schema.ts
2. Adjust types if needed
3. Run: npx tsx execution/validate.ts
4. When stable: Switch to COMMIT mode
5. Follow execution/plan.md

## Project Context
${reqs.name} is a ${reqs.multiTenant ? 'multi-tenant ' : ''}${reqs.type}
using ${reqs.database} with ${reqs.features.join(', ')}.
`;

    writeFileSync(resolve(this.root, '.agent/OS.md'), osContent);
  }
}

// CLI
const args = process.argv;
const promptArg = args.find(a => a.startsWith('--prompt='));

if (promptArg) {
  const bootstrapper = new ProjectBootstrapper(promptArg.replace('--prompt=', ''));
  bootstrapper.bootstrap();
} else {
  console.log('Usage: npx tsx execution/bootstrap.ts --prompt=project-prompt.md');
  process.exit(1);
}