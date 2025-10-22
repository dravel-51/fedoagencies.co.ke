// Product API service functions

import { apiClient } from './client'
import { 
  ApiResponse, 
  ProductResponse, 
  PaginationParams,
  PaginatedResponse 
} from '@/types/api'

export class ProductsApi {
  static async getProducts(params?: {
    page?: number
    limit?: number
    category?: string
    search?: string
    featured?: boolean
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    return apiClient.get('/products', { params })
  }

  static async getProduct(id: string): Promise<ApiResponse<any>> {
    return apiClient.get(`/products/${id}`)
  }

  static async getProductsByCategory(
    category: string,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<PaginatedResponse<any>>> {
    return apiClient.get('/products', { params: { category, ...params } })
  }

  static async searchProducts(
    query: string,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<PaginatedResponse<any>>> {
    return apiClient.get('/products', { params: { search: query, ...params } })
  }

  static async getFeaturedProducts(limit?: number): Promise<ApiResponse<any[]>> {
    return apiClient.get('/products', { params: { featured: true, limit } })
  }

  static async getCategories(): Promise<ApiResponse<any[]>> {
    return apiClient.get('/products/categories')
  }

  static async getRelatedProducts(productId: string, limit?: number): Promise<ApiResponse<any[]>> {
    return apiClient.get(`/products/${productId}/related`, { params: { limit } })
  }
}

export default ProductsApi