/**
 * SINGLE SOURCE OF TRUTH (SSOT)
 * All types used across frontend and backend originate here.
 * This file is sacred - modifications trigger validation gates.
 */

// Base Entity - All domain entities extend this
export interface BaseEntity {
  id: string;
  createdAt: string; // ISO 8601 string for compatibility with both DB and JSON
  updatedAt: string;
}

// Organization Domain
export interface Organization extends BaseEntity {
  name: string;
  slug: string;
}

export interface OrganizationCreateInput {
  name: string;
  slug: string;
}

// Membership Domain
export interface OrganizationMember extends BaseEntity {
  organizationId: string;
  userId: string;
  role: 'admin' | 'member';
}

export interface OrganizationMemberCreateInput {
  organizationId: string;
  userId: string;
  role: 'admin' | 'member';
}

// Task Domain (Business Entity)
export interface Task extends BaseEntity {
  organizationId: string;
  createdBy: string;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
}

export interface TaskCreateInput {
  organizationId: string;
  createdBy: string;
  title: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'done';
}

export interface TaskUpdateInput {
  title?: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'done';
}

// User Profile (Supabase Auth adjunct)
export interface UserProfile extends BaseEntity {
  email: string;
  name: string | null;
}

// API Contracts
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    timestamp: string;
    requestId: string;
    pagination: {
      page: number;
      limit: number;
      total: number;
      hasMore: boolean;
    };
  };
}

// Database-agnostic types
export type DbOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'in';
export interface QueryFilter {
  field: string;
  operator: DbOperator;
  value: unknown;
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type Nullable<T> = T | null;