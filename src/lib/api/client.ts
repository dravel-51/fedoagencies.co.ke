// API client configuration and utilities

export interface ApiClientConfig {
  baseURL?: string
  timeout?: number
  headers?: Record<string, string>
}

export interface RequestOptions {
  params?: Record<string, any>
  data?: any
  headers?: Record<string, string>
}

class ApiClient {
  private config: Required<ApiClientConfig>

  constructor(config: ApiClientConfig = {}) {
    this.config = {
      baseURL: config.baseURL || process.env.NEXT_PUBLIC_API_URL || '/api',
      timeout: config.timeout || 10000,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }
  }

  private buildUrl(endpoint: string, params?: Record<string, any>): string {
    // Handle absolute URLs
    const baseUrl = endpoint.startsWith('http') ? endpoint : `${this.config.baseURL}${endpoint}`
    
    if (!params) return baseUrl

    const url = new URL(baseUrl)
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value))
      }
    })
    
    return url.toString()
  }

  private async makeRequest<T>(
    endpoint: string,
    method: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { params, data, headers } = options
    const url = this.buildUrl(endpoint, params)
    const controller = new AbortController()
    
    // Set timeout
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const requestHeaders = { ...this.config.headers, ...headers }
      
      // Handle FormData - don't set Content-Type for FormData
      let body: string | FormData | undefined
      if (data instanceof FormData) {
        body = data
        delete requestHeaders['Content-Type']
      } else if (data) {
        body = JSON.stringify(data)
      }

      const response = await fetch(url, {
        method,
        headers: requestHeaders,
        body,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        let errorData
        try {
          errorData = await response.json()
        } catch {
          errorData = await response.text()
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      // Handle empty responses (like 204 No Content)
      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return '' as T
      }

      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        return await response.json()
      } else {
        return await response.text() as T
      }
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.makeRequest<T>(endpoint, 'GET', options)
  }

  async post<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.makeRequest<T>(endpoint, 'POST', options)
  }

  async put<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.makeRequest<T>(endpoint, 'PUT', options)
  }

  async patch<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.makeRequest<T>(endpoint, 'PATCH', options)
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.makeRequest<T>(endpoint, 'DELETE', options)
  }
}

// Create and export a default API client instance
export const apiClient = new ApiClient()

// Export the class for custom instances
export { ApiClient }