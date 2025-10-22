import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ApiClient } from './client'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('ApiClient', () => {
  let apiClient: ApiClient

  beforeEach(() => {
    apiClient = new ApiClient({
      baseURL: 'https://api.example.com',
      timeout: 5000,
    })
    mockFetch.mockClear()
  })

  describe('constructor', () => {
    it('creates instance with default configuration', () => {
      const client = new ApiClient()
      expect(client).toBeInstanceOf(ApiClient)
    })

    it('creates instance with custom configuration', () => {
      const client = new ApiClient({
        baseURL: 'https://custom.api.com',
        timeout: 10000,
        headers: { 'Custom-Header': 'value' },
      })
      expect(client).toBeInstanceOf(ApiClient)
    })
  })

  describe('GET requests', () => {
    it('makes successful GET request', async () => {
      const mockResponse = { data: 'test' }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      const result = await apiClient.get('/test')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          signal: expect.any(AbortSignal),
        })
      )
      expect(result).toEqual(mockResponse)
    })

    it('makes GET request with query parameters', async () => {
      const mockResponse = { data: 'test' }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      await apiClient.get('/test', { params: { page: 1, limit: 10 } })

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test?page=1&limit=10',
        expect.any(Object)
      )
    })

    it('handles GET request with custom headers', async () => {
      const mockResponse = { data: 'test' }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      await apiClient.get('/test', {
        headers: { Authorization: 'Bearer token' },
      })

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer token',
          }),
        })
      )
    })
  })

  describe('POST requests', () => {
    it('makes successful POST request with JSON data', async () => {
      const mockResponse = { id: 1, name: 'Created' }
      const postData = { name: 'Test', value: 123 }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      const result = await apiClient.post('/test', { data: postData })

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(postData),
        })
      )
      expect(result).toEqual(mockResponse)
    })

    it('makes POST request with FormData', async () => {
      const mockResponse = { success: true }
      const formData = new FormData()
      formData.append('file', new Blob(['test']), 'test.txt')

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      const result = await apiClient.post('/upload', { data: formData })

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/upload',
        expect.objectContaining({
          method: 'POST',
          body: formData,
          // Content-Type should not be set for FormData (browser sets it with boundary)
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('PUT requests', () => {
    it('makes successful PUT request', async () => {
      const mockResponse = { id: 1, name: 'Updated' }
      const putData = { name: 'Updated Test' }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      const result = await apiClient.put('/test/1', { data: putData })

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test/1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(putData),
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('PATCH requests', () => {
    it('makes successful PATCH request', async () => {
      const mockResponse = { id: 1, name: 'Patched' }
      const patchData = { name: 'Patched Test' }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      const result = await apiClient.patch('/test/1', { data: patchData })

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test/1',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify(patchData),
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('DELETE requests', () => {
    it('makes successful DELETE request', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        text: () => Promise.resolve(''),
        headers: new Headers(),
      })

      const result = await apiClient.delete('/test/1')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test/1',
        expect.objectContaining({
          method: 'DELETE',
        })
      )
      expect(result).toBe('')
    })
  })

  describe('Error handling', () => {
    it('throws error for HTTP error status', async () => {
      const errorResponse = { error: 'Not found', code: 'NOT_FOUND' }
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: () => Promise.resolve(errorResponse),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      await expect(apiClient.get('/nonexistent')).rejects.toThrow('HTTP 404: Not Found')
    })

    it('throws error for network failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      await expect(apiClient.get('/test')).rejects.toThrow('Network error')
    })

    it('handles timeout', async () => {
      const client = new ApiClient({ timeout: 100 })
      
      // Mock a delayed response
      mockFetch.mockImplementationOnce(() => 
        new Promise(resolve => setTimeout(resolve, 200))
      )

      await expect(client.get('/slow')).rejects.toThrow()
    })

    it('handles non-JSON error responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: () => Promise.reject(new Error('Not JSON')),
        text: () => Promise.resolve('Server Error'),
        headers: new Headers({ 'content-type': 'text/plain' }),
      })

      await expect(apiClient.get('/error')).rejects.toThrow('HTTP 500: Internal Server Error')
    })
  })

  describe('Request configuration', () => {
    it('applies default headers', async () => {
      const client = new ApiClient({
        headers: { 'X-API-Key': 'test-key' },
      })

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      await client.get('/test')

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-API-Key': 'test-key',
          }),
        })
      )
    })

    it('merges request headers with default headers', async () => {
      const client = new ApiClient({
        headers: { 'X-API-Key': 'test-key' },
      })

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      await client.get('/test', {
        headers: { Authorization: 'Bearer token' },
      })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-API-Key': 'test-key',
            Authorization: 'Bearer token',
          }),
        })
      )
    })

    it('builds correct URLs with base URL', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      await apiClient.get('/api/v1/test')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/api/v1/test',
        expect.any(Object)
      )
    })

    it('handles absolute URLs', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
        headers: new Headers({ 'content-type': 'application/json' }),
      })

      await apiClient.get('https://other-api.com/test')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://other-api.com/test',
        expect.any(Object)
      )
    })
  })
})