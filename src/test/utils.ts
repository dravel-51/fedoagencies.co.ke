import { vi, expect } from 'vitest'
import { ApiResponse } from '@/types/api'

// Re-export testing library functions
export * from '@testing-library/react'

// Test utilities for API mocking
export const createMockApiResponse = <T>(
  data: T,
  success: boolean = true,
  error?: string
): ApiResponse<T> => ({
  success,
  data: success ? data : undefined,
  error: success ? undefined : error || 'Mock error',
  message: success ? 'Success' : error || 'Mock error',
})

export const createMockApiError = (error: string = 'Mock error'): ApiResponse<any> => ({
  success: false,
  error,
  message: error,
})

// Mock data generators
export const createMockContactFormData = () => ({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '+254712345678',
  company: 'Test Farm',
  location: 'Nairobi',
  inquiryType: 'general',
  subject: 'Test inquiry',
  message: 'This is a test message for the contact form.',
})

export const createMockProduct = () => ({
  id: '1',
  name: 'Test Fertilizer',
  description: 'A test fertilizer product',
  category: 'fertilizers',
  price: 1500,
  currency: 'KES',
  image: 'https://example.com/test-image.jpg',
  inStock: true,
  features: ['High quality', 'Organic'],
  specifications: {
    weight: '50kg',
    composition: 'NPK 20-10-10',
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

export const createMockBlogPost = () => ({
  id: '1',
  title: 'Test Blog Post',
  slug: 'test-blog-post',
  excerpt: 'This is a test blog post excerpt',
  content: 'This is the full content of the test blog post.',
  author: 'Test Author',
  category: 'farming-tips',
  tags: ['test', 'farming'],
  image: 'https://example.com/test-blog-image.jpg',
  publishedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  featured: false,
  readTime: 5,
})

export const createMockFAQ = () => ({
  id: '1',
  question: 'What is the best fertilizer for maize?',
  answer: 'The best fertilizer for maize depends on soil conditions and growth stage.',
  category: 'fertilizers',
  tags: ['maize', 'fertilizer'],
  helpful: 15,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

// Form validation test helpers
export const fillFormField = async (
  getByLabelText: any,
  userEvent: any,
  label: string,
  value: string
) => {
  const field = getByLabelText(label)
  await userEvent.clear(field)
  await userEvent.type(field, value)
  return field
}

export const submitForm = async (
  getByRole: any,
  userEvent: any,
  buttonText: string = 'Submit'
) => {
  const submitButton = getByRole('button', { name: buttonText })
  await userEvent.click(submitButton)
  return submitButton
}

// Wait for async operations
export const waitForApiCall = () => new Promise(resolve => setTimeout(resolve, 0))

// Mock fetch responses
export const mockFetchSuccess = <T>(data: T) => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => createMockApiResponse(data),
  } as Response)
}

export const mockFetchError = (error: string = 'Network error') => {
  global.fetch = vi.fn().mockRejectedValue(new Error(error))
}

export const mockFetchApiError = (error: string = 'API error') => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: false,
    status: 400,
    json: async () => createMockApiError(error),
  } as Response)
}

// Component testing helpers
export const expectElementToBeVisible = (element: HTMLElement) => {
  expect(element).toBeInTheDocument()
  expect(element).toBeVisible()
}

export const expectElementToHaveText = (element: HTMLElement, text: string) => {
  expect(element).toBeInTheDocument()
  expect(element).toHaveTextContent(text)
}

export const expectFormFieldToHaveError = (
  container: HTMLElement,
  fieldName: string,
  errorMessage: string
) => {
  const errorElement = container.querySelector(`[data-testid="${fieldName}-error"]`) ||
                      container.querySelector(`#${fieldName}-error`) ||
                      container.querySelector(`.${fieldName}-error`)
  
  if (errorElement) {
    expect(errorElement).toHaveTextContent(errorMessage)
  } else {
    // Fallback: look for error text anywhere in the container
    expect(container).toHaveTextContent(errorMessage)
  }
}