// Content API service functions (Blog, News, Resources)

import { apiClient } from './client'
import { 
  ApiResponse, 
  PaginationParams,
  PaginatedResponse 
} from '@/types/api'
import { BlogPost, FAQ, CaseStudy } from '@/types/data'

export interface BlogListResponse {
  posts: BlogPost[];
  total: number;
  page: number;
  totalPages: number;
}

export interface FAQListResponse {
  faqs: FAQ[];
  categories: string[];
}

export interface CaseStudyListResponse {
  caseStudies: CaseStudy[];
  total: number;
  page: number;
  totalPages: number;
}

export interface BlogSearchParams {
  category?: string;
  tag?: string;
  search?: string;
  author?: string;
  featured?: boolean;
}

export class ContentApi {
  static async getBlogPosts(params?: {
    page?: number
    limit?: number
    category?: string
    tag?: string
    search?: string
    featured?: boolean
  }): Promise<ApiResponse<PaginatedResponse<BlogPost>>> {
    return apiClient.get('/blog', { params })
  }

  static async getBlogPost(slug: string): Promise<ApiResponse<BlogPost>> {
    return apiClient.get(`/blog/posts/${slug}`)
  }

  static async getBlogCategories(): Promise<ApiResponse<any[]>> {
    return apiClient.get('/blog/categories')
  }

  static async getBlogTags(): Promise<ApiResponse<any[]>> {
    return apiClient.get('/blog/tags')
  }

  static async getFeaturedBlogPosts(limit?: number): Promise<ApiResponse<BlogPost[]>> {
    return apiClient.get('/blog/featured', { params: { limit } })
  }

  static async getRelatedBlogPosts(slug: string, limit?: number): Promise<ApiResponse<BlogPost[]>> {
    return apiClient.get(`/blog/posts/${slug}/related`, { params: { limit } })
  }

  static async getFAQs(category?: string): Promise<ApiResponse<FAQ[]>> {
    return apiClient.get('/faq', { params: { category } })
  }

  static async getFAQCategories(): Promise<ApiResponse<any[]>> {
    return apiClient.get('/faq/categories')
  }

  static async getTestimonials(params?: {
    page?: number
    limit?: number
    featured?: boolean
    service?: string
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    return apiClient.get('/testimonials', { params })
  }

  static async submitTestimonial(data: any): Promise<ApiResponse<{ message: string; id: string }>> {
    return apiClient.post('/testimonials', { data })
  }

  static async getCompanyInfo(): Promise<ApiResponse<any>> {
    return apiClient.get('/company/info')
  }

  static async getTeamMembers(): Promise<ApiResponse<any[]>> {
    return apiClient.get('/company/team')
  }

  static async getCompanyHistory(): Promise<ApiResponse<any[]>> {
    return apiClient.get('/company/history')
  }

  static async getSiteSettings(): Promise<ApiResponse<any>> {
    return apiClient.get('/settings')
  }

  static async searchContent(query: string, params?: {
    type?: 'blog' | 'faq' | 'testimonials' | 'all'
    limit?: number
  }): Promise<ApiResponse<any>> {
    return apiClient.get('/search', { params: { q: query, ...params } })
  }

  /**
   * Get case studies
   */
  static async getCaseStudies(params?: PaginationParams): Promise<ApiResponse<CaseStudyListResponse>> {
    const searchParams = new URLSearchParams()
    
    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())

    const queryString = searchParams.toString()
    const endpoint = `/case-studies${queryString ? `?${queryString}` : ''}`
    
    return apiClient.get(endpoint)
  }

  /**
   * Get a single case study by slug
   */
  static async getCaseStudy(slug: string): Promise<ApiResponse<CaseStudy>> {
    return apiClient.get(`/case-studies/${slug}`)
  }

  /**
   * Get downloadable resources
   */
  static async getDownloads(category?: string): Promise<ApiResponse<{
    downloads: Array<{
      id: number;
      title: string;
      category: string;
      type: string;
      size: string;
      pages?: number;
      duration?: string;
      downloads: number;
      rating: number;
      description: string;
      date: string;
      featured?: boolean;
      downloadUrl: string;
      previewUrl?: string;
    }>;
    categories: Array<{
      id: string;
      name: string;
      count: number;
    }>;
  }>> {
    const searchParams = new URLSearchParams()
    if (category && category !== 'all') searchParams.append('category', category)

    const queryString = searchParams.toString()
    const endpoint = `/downloads${queryString ? `?${queryString}` : ''}`
    
    return apiClient.get(endpoint)
  }

  /**
   * Track download
   */
  static async trackDownload(downloadId: number): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post(`/downloads/${downloadId}/track`, {})
  }
}

export default ContentApi