import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useForm } from './useForm'
import { FormValidator } from '@/lib/utils/validation'

// Mock validation schema
const mockSchema = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 50,
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  age: {
    custom: (value: number) => value >= 18 || 'Must be at least 18 years old',
  },
}

const mockValidator = new FormValidator(mockSchema)

describe('useForm', () => {
  const initialValues = {
    name: '',
    email: '',
    age: 0,
  }

  const mockOnSubmit = vi.fn()

  beforeEach(() => {
    mockOnSubmit.mockClear()
  })

  it('initializes with correct default state', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    expect(result.current.values).toEqual(initialValues)
    expect(result.current.errors).toEqual({})
    expect(result.current.touched).toEqual({})
    expect(result.current.isSubmitting).toBe(false)
    expect(result.current.isValid).toBe(true)
  })

  it('handles field changes correctly', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    act(() => {
      result.current.handleChange('name', 'John Doe')
    })

    expect(result.current.values.name).toBe('John Doe')
  })

  it('handles field blur and validates field', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    act(() => {
      result.current.handleBlur('name')
    })

    expect(result.current.touched.name).toBe(true)
    expect(result.current.errors.name).toBe('name is required')
  })

  it('validates individual fields correctly', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    // Test required field validation
    act(() => {
      result.current.validateField('name', '')
    })
    expect(result.current.errors.name).toBe('name is required')

    // Test valid field
    act(() => {
      result.current.validateField('name', 'John')
    })
    expect(result.current.errors.name).toBeUndefined()

    // Test pattern validation
    act(() => {
      result.current.validateField('email', 'invalid-email')
    })
    expect(result.current.errors.email).toBe('email format is invalid')

    // Test custom validation
    act(() => {
      result.current.validateField('age', 16)
    })
    expect(result.current.errors.age).toBe('Must be at least 18 years old')
  })

  it('validates entire form correctly', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    // Validate empty form
    act(() => {
      result.current.validateForm()
    })

    expect(result.current.errors.name).toBe('name is required')
    expect(result.current.errors.email).toBe('email is required')
    expect(result.current.isValid).toBe(false)

    // Set valid values
    act(() => {
      result.current.handleChange('name', 'John Doe')
      result.current.handleChange('email', 'john@example.com')
      result.current.handleChange('age', 25)
    })

    act(() => {
      result.current.validateForm()
    })

    expect(Object.keys(result.current.errors)).toHaveLength(0)
    expect(result.current.isValid).toBe(true)
  })

  it('handles form submission with valid data', async () => {
    mockOnSubmit.mockResolvedValueOnce(undefined)

    const { result } = renderHook(() =>
      useForm({
        initialValues: {
          name: 'John Doe',
          email: 'john@example.com',
          age: 25,
        },
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(mockOnSubmit).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
      age: 25,
    })
    expect(result.current.isSubmitting).toBe(false)
  })

  it('prevents submission with invalid data', async () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(mockOnSubmit).not.toHaveBeenCalled()
    expect(result.current.isSubmitting).toBe(false)
    expect(result.current.errors.name).toBe('name is required')
    expect(result.current.errors.email).toBe('email is required')
  })

  it('handles submission errors correctly', async () => {
    const submissionError = new Error('Submission failed')
    mockOnSubmit.mockRejectedValueOnce(submissionError)

    const { result } = renderHook(() =>
      useForm({
        initialValues: {
          name: 'John Doe',
          email: 'john@example.com',
          age: 25,
        },
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(result.current.isSubmitting).toBe(false)
    // The hook should handle the error gracefully
  })

  it('resets form correctly', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    // Make some changes
    act(() => {
      result.current.handleChange('name', 'John Doe')
      result.current.handleBlur('name')
      result.current.validateField('email', 'invalid')
    })

    expect(result.current.values.name).toBe('John Doe')
    expect(result.current.touched.name).toBe(true)
    expect(result.current.errors.email).toBe('email format is invalid')

    // Reset form
    act(() => {
      result.current.resetForm()
    })

    expect(result.current.values).toEqual(initialValues)
    expect(result.current.errors).toEqual({})
    expect(result.current.touched).toEqual({})
    expect(result.current.isSubmitting).toBe(false)
  })

  it('resets form with new values', () => {
    const newValues = {
      name: 'Jane Doe',
      email: 'jane@example.com',
      age: 30,
    }

    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    act(() => {
      result.current.resetForm()
      result.current.setValues(newValues)
    })

    expect(result.current.values).toEqual(newValues)
    expect(result.current.errors).toEqual({})
    expect(result.current.touched).toEqual({})
  })

  it('sets field values correctly', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    act(() => {
      result.current.setFieldValue('name', 'John Doe')
    })

    expect(result.current.values.name).toBe('John Doe')
  })

  it('sets field errors correctly', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
      })
    )

    act(() => {
      result.current.setFieldError('name', 'Custom error message')
    })

    expect(result.current.errors.name).toBe('Custom error message')
    expect(result.current.isValid).toBe(false)
  })

  it('works without validator', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        onSubmit: mockOnSubmit,
      })
    )

    expect(result.current.isValid).toBe(true)

    act(() => {
      result.current.handleChange('name', 'John Doe')
    })

    expect(result.current.values.name).toBe('John Doe')

    act(() => {
      result.current.validateForm()
    })

    expect(result.current.isValid).toBe(true)
    expect(Object.keys(result.current.errors)).toHaveLength(0)
  })

  it('handles validateOnChange option', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
        validateOnChange: true,
      })
    )

    act(() => {
      result.current.handleChange('name', '')
    })

    expect(result.current.errors.name).toBe('name is required')
  })

  it('handles validateOnBlur option', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
        validateOnBlur: false,
      })
    )

    act(() => {
      result.current.handleBlur('name')
    })

    expect(result.current.touched.name).toBe(true)
    expect(result.current.errors.name).toBeUndefined()
  })

  it('calls onValidationChange callback', () => {
    const onValidationChange = vi.fn()

    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validator: mockValidator,
        onSubmit: mockOnSubmit,
        onValidationChange,
      })
    )

    act(() => {
      result.current.validateForm()
    })

    expect(onValidationChange).toHaveBeenCalledWith(false)

    // Update values first
    act(() => {
      result.current.handleChange('name', 'John Doe')
      result.current.handleChange('email', 'john@example.com')
      result.current.handleChange('age', 25)
    })

    // Then validate in a separate act block to ensure state updates are applied
    act(() => {
      result.current.validateForm()
    })

    expect(onValidationChange).toHaveBeenCalledWith(true)
  })
})