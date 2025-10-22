// Main API exports

export { apiClient, ApiClient } from './client'
export { ProductsApi } from './products'
export { ContactApi } from './contact'
export { ContentApi } from './content'

// Import types for use in this file
import type { ApiResponse } from '@/types/api'

// Re-export types for convenience
export type {
  ApiResponse,
  ApiError,
  ApiClientConfig,
  RequestConfig,
  PaginationParams,
  ProductResponse,
  ContactSubmissionRequest,
  ContactSubmissionResponse,
  NewsletterSubscriptionRequest,
  NewsletterSubscriptionResponse,
} from '@/types/api'

// Utility functions
export const createApiError = (message: string, code?: string | number, details?: any) => ({
  message,
  code,
  details,
})

export const isApiSuccess = <T>(response: ApiResponse<T>): response is ApiResponse<T> & { success: true } => {
  return response.success === true
}

export const isApiError = <T>(response: ApiResponse<T>): response is ApiResponse<T> & { success: false } => {
  return response.success === false
}