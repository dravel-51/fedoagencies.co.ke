import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useApi, useApiSubmit, usePaginatedApi } from './useApi'
import { ApiResponse } from '@/types/api'

// Mock API function
const mockApiCall = vi.fn<[], Promise<ApiResponse<any>>>()
const mockPaginatedApiCall = vi.fn<[number, number], Promise<ApiResponse<any>>>()

describe('useApi', () => {
  beforeEach(() => {
    mockApiCall.mockClear()
  })

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => useApi(mockApiCall))

    expect(result.current.data).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('executes API call and updates state correctly', async () => {
    const mockData = { id: 1, name: 'Test' }
    const mockResponse: ApiResponse<typeof mockData> = {
      success: true,
      data: mockData
    }
    mockApiCall.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => useApi(mockApiCall))

    act(() => {
      result.current.refetch()
    })

    expect(result.current.loading).toBe(true)
    expect(result.current.error).toBeNull()

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.data).toEqual(mockData)
    expect(result.current.error).toBeNull()
    expect(mockApiCall).toHaveBeenCalled()
  })

  it('handles API call errors correctly', async () => {
    const errorMessage = 'API Error'
    const mockErrorResponse: ApiResponse<any> = {
      success: false,
      error: errorMessage
    }
    mockApiCall.mockResolvedValueOnce(mockErrorResponse)

    const { result } = renderHook(() => useApi(mockApiCall))

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.data).toBeNull()
    expect(result.current.error).toBe(errorMessage)
  })

  it('calls onSuccess callback when API call succeeds', async () => {
    const mockData = { id: 1, name: 'Test' }
    const onSuccess = vi.fn()
    const mockResponse: ApiResponse<typeof mockData> = {
      success: true,
      data: mockData
    }
    mockApiCall.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => useApi(mockApiCall, { onSuccess, immediate: false }))

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(onSuccess).toHaveBeenCalledWith(mockData)
  })

  it('calls onError callback when API call fails', async () => {
    const errorMessage = 'API Error'
    const onError = vi.fn()
    const mockErrorResponse: ApiResponse<any> = {
      success: false,
      error: errorMessage
    }
    mockApiCall.mockResolvedValueOnce(mockErrorResponse)

    const { result } = renderHook(() => useApi(mockApiCall, { onError, immediate: false }))

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(onError).toHaveBeenCalledWith(errorMessage)
  })

  it('executes immediately when immediate option is true', async () => {
    const mockData = { id: 1, name: 'Test' }
    const mockResponse: ApiResponse<typeof mockData> = {
      success: true,
      data: mockData
    }
    mockApiCall.mockResolvedValueOnce(mockResponse)

    renderHook(() => useApi(mockApiCall, { immediate: true }))

    await waitFor(() => {
      expect(mockApiCall).toHaveBeenCalled()
    })
  })

  it('resets state correctly', async () => {
    const mockData = { id: 1, name: 'Test' }
    const mockResponse: ApiResponse<typeof mockData> = {
      success: true,
      data: mockData
    }
    mockApiCall.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => useApi(mockApiCall, { immediate: false }))

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData)
    })

    act(() => {
      result.current.reset()
    })

    expect(result.current.data).toBeNull()
    expect(result.current.error).toBeNull()
    expect(result.current.loading).toBe(false)
  })
})

describe('useApiSubmit', () => {
  beforeEach(() => {
    mockApiCall.mockClear()
  })

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => useApiSubmit(mockApiCall))

    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.success).toBe(false)
  })

  it('submits successfully and updates state', async () => {
    const mockData = { success: true, id: 1 }
    const mockResponse: ApiResponse<typeof mockData> = {
      success: true,
      data: mockData
    }
    mockApiCall.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => useApiSubmit(mockApiCall))

    await act(async () => {
      await result.current.submit('data')
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.success).toBe(true)
    expect(mockApiCall).toHaveBeenCalledWith('data')
  })

  it('handles submission errors correctly', async () => {
    const errorMessage = 'Submission failed'
    const mockErrorResponse: ApiResponse<any> = {
      success: false,
      error: errorMessage
    }
    mockApiCall.mockResolvedValueOnce(mockErrorResponse)

    const { result } = renderHook(() => useApiSubmit(mockApiCall))

    await act(async () => {
      await result.current.submit('data')
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe(errorMessage)
    expect(result.current.success).toBe(false)
  })

  it('calls onSuccess callback when submission succeeds', async () => {
    const mockData = { success: true }
    const mockResponse: ApiResponse<typeof mockData> = {
      success: true,
      data: mockData
    }
    const onSuccess = vi.fn()
    mockApiCall.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => useApiSubmit(mockApiCall, { onSuccess }))

    await act(async () => {
      await result.current.submit('data')
    })

    expect(onSuccess).toHaveBeenCalledWith(mockData)
  })

  it('calls onError callback when submission fails', async () => {
    const errorMessage = 'Submission failed'
    const mockErrorResponse: ApiResponse<any> = {
      success: false,
      error: errorMessage
    }
    const onError = vi.fn()
    mockApiCall.mockResolvedValueOnce(mockErrorResponse)

    const { result } = renderHook(() => useApiSubmit(mockApiCall, { onError }))

    await act(async () => {
      await result.current.submit('data')
    })

    expect(onError).toHaveBeenCalledWith(errorMessage)
  })

  it('resets state correctly', async () => {
    const errorMessage = 'Submission failed'
    const mockErrorResponse: ApiResponse<any> = {
      success: false,
      error: errorMessage
    }
    mockApiCall.mockResolvedValueOnce(mockErrorResponse)

    const { result } = renderHook(() => useApiSubmit(mockApiCall))

    await act(async () => {
      await result.current.submit('data')
    })

    expect(result.current.error).toBe(errorMessage)

    act(() => {
      result.current.reset()
    })

    expect(result.current.error).toBeNull()
    expect(result.current.success).toBe(false)
    expect(result.current.loading).toBe(false)
  })
})

describe('usePaginatedApi', () => {
  beforeEach(() => {
    mockPaginatedApiCall.mockClear()
  })

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => 
      usePaginatedApi(mockPaginatedApiCall, 10, { immediate: false })
    )

    expect(result.current.data).toEqual([])
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.page).toBe(1)
  })

  it('loads initial data correctly', async () => {
    const mockData = [{ id: 1 }, { id: 2 }]
    const mockResponse: ApiResponse<{
      data: typeof mockData;
      total: number;
      page: number;
      totalPages: number;
    }> = {
      success: true,
      data: {
        data: mockData,
        total: 20,
        page: 1,
        totalPages: 2
      }
    }
    mockPaginatedApiCall.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => 
      usePaginatedApi(mockPaginatedApiCall, 10, { immediate: false })
    )

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.data).toEqual(mockData)
    expect(result.current.hasNextPage).toBe(true)
    expect(result.current.total).toBe(20)
    expect(result.current.totalPages).toBe(2)
  })

  it('navigates to next page correctly', async () => {
    const page1Data = [{ id: 1 }, { id: 2 }]
    const page2Data = [{ id: 3 }, { id: 4 }]
    
    const initialResponse: ApiResponse<{
      data: typeof page1Data;
      total: number;
      page: number;
      totalPages: number;
    }> = {
      success: true,
      data: {
        data: page1Data,
        total: 4,
        page: 1,
        totalPages: 2
      }
    }
    
    const nextResponse: ApiResponse<{
      data: typeof page2Data;
      total: number;
      page: number;
      totalPages: number;
    }> = {
      success: true,
      data: {
        data: page2Data,
        total: 4,
        page: 2,
        totalPages: 2
      }
    }

    mockPaginatedApiCall
      .mockResolvedValueOnce(initialResponse)
      .mockResolvedValueOnce(nextResponse)

    const { result } = renderHook(() => 
      usePaginatedApi(mockPaginatedApiCall, 2, { immediate: false })
    )

    // Load initial data
    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.data).toHaveLength(2)
    })

    expect(result.current.data).toEqual(page1Data)

    // Go to next page
    act(() => {
      result.current.nextPage()
    })

    await waitFor(() => {
      expect(result.current.page).toBe(2)
    })

    expect(result.current.data).toEqual(page2Data)
  })

  it('handles errors correctly', async () => {
    const errorMessage = 'Load failed'
    const mockErrorResponse: ApiResponse<any> = {
      success: false,
      error: errorMessage
    }
    mockPaginatedApiCall.mockResolvedValueOnce(mockErrorResponse)

    const { result } = renderHook(() => 
      usePaginatedApi(mockPaginatedApiCall, 10, { immediate: false })
    )

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBe(errorMessage)
    expect(result.current.data).toEqual([])
  })

  it('refreshes data correctly', async () => {
    const initialData = [{ id: 1 }, { id: 2 }]
    const refreshData = [{ id: 3 }, { id: 4 }]
    
    const initialResponse: ApiResponse<{
      data: typeof initialData;
      total: number;
      page: number;
      totalPages: number;
    }> = {
      success: true,
      data: {
        data: initialData,
        total: 2,
        page: 1,
        totalPages: 1
      }
    }
    
    const refreshResponse: ApiResponse<{
      data: typeof refreshData;
      total: number;
      page: number;
      totalPages: number;
    }> = {
      success: true,
      data: {
        data: refreshData,
        total: 2,
        page: 1,
        totalPages: 1
      }
    }

    mockPaginatedApiCall
      .mockResolvedValueOnce(initialResponse)
      .mockResolvedValueOnce(refreshResponse)

    const { result } = renderHook(() => 
      usePaginatedApi(mockPaginatedApiCall, 10, { immediate: false })
    )

    // Load initial data
    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.data).toEqual(initialData)
    })

    // Refresh data
    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.data).toEqual(refreshData)
    })

    expect(result.current.page).toBe(1)
  })

  it('loads data immediately when immediate option is true', async () => {
    const mockData = [{ id: 1 }]
    const mockResponse: ApiResponse<{
      data: typeof mockData;
      total: number;
      page: number;
      totalPages: number;
    }> = {
      success: true,
      data: {
        data: mockData,
        total: 1,
        page: 1,
        totalPages: 1
      }
    }
    mockPaginatedApiCall.mockResolvedValueOnce(mockResponse)

    renderHook(() => 
      usePaginatedApi(mockPaginatedApiCall, 10, { immediate: true })
    )

    await waitFor(() => {
      expect(mockPaginatedApiCall).toHaveBeenCalledWith(1, 10)
    })
  })

  it('calls onSuccess callback when data loads successfully', async () => {
    const mockData = [{ id: 1 }]
    const mockResponse: ApiResponse<{
      data: typeof mockData;
      total: number;
      page: number;
      totalPages: number;
    }> = {
      success: true,
      data: {
        data: mockData,
        total: 1,
        page: 1,
        totalPages: 1
      }
    }
    const onSuccess = vi.fn()
    mockPaginatedApiCall.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => 
      usePaginatedApi(mockPaginatedApiCall, 10, { onSuccess, immediate: false })
    )

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(mockResponse.data)
    })
  })
})