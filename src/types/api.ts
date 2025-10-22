// API-related type definitions

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp?: string;
}

export interface ApiError {
  message: string;
  code?: string | number;
  details?: any;
  stack?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface SearchParams extends PaginationParams {
  query?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
}

// Contact API types
export interface ContactSubmissionRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  location?: string;
  subject: string;
  message: string;
  inquiryType: string;
}

export interface ContactSubmissionResponse {
  id: string;
  submittedAt: string;
  status: 'pending' | 'processing' | 'resolved';
}

// Product API types
export interface ProductRequest extends PaginationParams {
  category?: string;
  inStock?: boolean;
  priceRange?: {
    min: number;
    max: number;
  };
}

export interface ProductResponse {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  currency: string;
  inStock: boolean;
  images: string[];
  features: string[];
  specifications: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

// Newsletter API types
export interface NewsletterSubscriptionRequest {
  email: string;
  firstName?: string;
  lastName?: string;
  interests?: string[];
}

export interface NewsletterSubscriptionResponse extends ApiResponse {
  data: {
    email: string;
    subscribed: boolean;
    subscribedAt: string;
  };
}

// File upload types
export interface FileUploadRequest {
  file: File;
  category?: string;
  description?: string;
}

export interface FileUploadResponse extends ApiResponse {
  data: {
    id: string;
    filename: string;
    originalName: string;
    size: number;
    mimeType: string;
    url: string;
    uploadedAt: string;
  };
}

// Authentication types (if needed in future)
export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse extends ApiResponse {
  data: {
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: string;
    };
    token: string;
    refreshToken: string;
    expiresAt: string;
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// Generic HTTP methods
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestConfig {
  method: HttpMethod;
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
}

// API client configuration
export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
  retries: number;
}

// Error handling
export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

export interface ApiValidationError extends ApiError {
  details: ValidationError[];
}

// Rate limiting
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

export interface RateLimitedResponse extends ApiResponse {
  rateLimit: RateLimitInfo;
}