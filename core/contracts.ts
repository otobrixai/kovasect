/**
 * API CONTRACTS
 * Type definitions for all API endpoints.
 * Frontend and backend must implement these exactly.
 */

import { User, Order, ApiResponse, PaginatedResponse, UserCreateInput, UserUpdateInput } from './schema';

// User API
export interface UserContract {
  'GET /users': {
    request: {
      query?: {
        page?: number;
        limit?: number;
        status?: 'active' | 'suspended';
      };
    };
    response: PaginatedResponse<User>;
  };
  
  'GET /users/:id': {
    request: {
      params: { id: string };
    };
    response: ApiResponse<User>;
  };
  
  'POST /users': {
    request: {
      body: UserCreateInput;
    };
    response: ApiResponse<User>;
  };
  
  'PATCH /users/:id': {
    request: {
      params: { id: string };
      body: UserUpdateInput;
    };
    response: ApiResponse<User>;
  };
  
  'DELETE /users/:id': {
    request: {
      params: { id: string };
    };
    response: ApiResponse<{ deleted: true }>;
  };
}

// Order API
export interface OrderContract {
  'GET /orders': {
    request: {
      query?: {
        userId?: string;
        status?: 'pending' | 'paid' | 'shipped';
      };
    };
    response: PaginatedResponse<Order>;
  };
  
  'POST /orders': {
    request: {
      body: {
        items: Array<{
          productId: string;
          quantity: number;
        }>;
        currency: string;
      };
    };
    response: ApiResponse<Order>;
  };
}

// Union of all contracts
export type ApiContract = UserContract & OrderContract;

// Helper to extract route types
export type RoutePath = keyof ApiContract;
export type RouteMethod<T extends RoutePath> = ApiContract[T] extends { request: any; response: any } 
  ? T 
  : never;