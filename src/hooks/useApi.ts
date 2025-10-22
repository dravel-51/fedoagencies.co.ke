// Custom React hooks for API calls with TypeScript

import { useState, useEffect, useCallback } from 'react'
import { ApiResponse } from '@/types/api'

export interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  reset: () => void;
}

export interface UseApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

/**
 * Custom hook for handling API calls with loading states and error handling
 */
export function useApi<T>(
  apiCall: () => Promise<ApiResponse<T>>,
  options: UseApiOptions = {}
): UseApiState<T> {
  const { immediate = true, onSuccess, onError } = options;
  
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(immediate);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiCall();
      
      if (response.success && response.data) {
        setData(response.data);
        onSuccess?.(response.data);
      } else {
        const errorMessage = response.error || 'An unknown error occurred';
        setError(errorMessage);
        onError?.(errorMessage);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiCall, onSuccess, onError]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [fetchData, immediate]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    reset,
  };
}

/**
 * Custom hook for handling form submissions with API calls
 */
export function useApiSubmit<TRequest, TResponse>(
  apiCall: (data: TRequest) => Promise<ApiResponse<TResponse>>,
  options: UseApiOptions = {}
) {
  const { onSuccess, onError } = options;
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const submit = useCallback(async (data: TRequest): Promise<TResponse | null> => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      
      const response = await apiCall(data);
      
      if (response.success && response.data) {
        setSuccess(true);
        onSuccess?.(response.data);
        return response.data;
      } else {
        const errorMessage = response.error || 'An unknown error occurred';
        setError(errorMessage);
        onError?.(errorMessage);
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [apiCall, onSuccess, onError]);

  const reset = useCallback(() => {
    setError(null);
    setSuccess(false);
    setLoading(false);
  }, []);

  return {
    submit,
    loading,
    error,
    success,
    reset,
  };
}

/**
 * Custom hook for paginated API calls
 */
export function usePaginatedApi<T>(
  apiCall: (page: number, limit: number) => Promise<ApiResponse<{
    data: T[];
    total: number;
    page: number;
    totalPages: number;
  }>>,
  initialLimit: number = 10,
  options: UseApiOptions = {}
) {
  const { immediate = true, onSuccess, onError } = options;
  
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(immediate);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [limit] = useState<number>(initialLimit);

  const fetchData = useCallback(async (pageNum: number = page) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiCall(pageNum, limit);
      
      if (response.success && response.data) {
        setData(response.data.data);
        setPage(response.data.page);
        setTotalPages(response.data.totalPages);
        setTotal(response.data.total);
        onSuccess?.(response.data);
      } else {
        const errorMessage = response.error || 'An unknown error occurred';
        setError(errorMessage);
        onError?.(errorMessage);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiCall, page, limit, onSuccess, onError]);

  const goToPage = useCallback((newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      fetchData(newPage);
    }
  }, [totalPages, fetchData]);

  const nextPage = useCallback(() => {
    if (page < totalPages) {
      goToPage(page + 1);
    }
  }, [page, totalPages, goToPage]);

  const prevPage = useCallback(() => {
    if (page > 1) {
      goToPage(page - 1);
    }
  }, [page, goToPage]);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [fetchData, immediate]);

  return {
    data,
    loading,
    error,
    page,
    totalPages,
    total,
    limit,
    goToPage,
    nextPage,
    prevPage,
    refetch: () => fetchData(page),
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

export default useApi;