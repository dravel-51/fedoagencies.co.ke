import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ContactForm from './ContactForm'
import { render } from '@/test/react-utils'
import { createMockApiResponse, createMockApiError, mockFetchSuccess, mockFetchError } from '@/test/utils'
import { ContactApi } from '@/lib/api/contact'

// Mock the ContactApi
vi.mock('@/lib/api/contact', () => ({
  ContactApi: {
    submitContactForm: vi.fn(),
  },
}))

describe('ContactForm', () => {
  const user = userEvent.setup()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all form fields correctly', () => {
    render(<ContactForm />)

    // Check for form fields
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/company\/farm name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/location/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/type of inquiry/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/subject/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/message/i)).toBeInTheDocument()

    // Check for submit button
    expect(screen.getByRole('button', { name: /send message/i })).toBeInTheDocument()
  })

  it('displays validation errors for required fields', async () => {
    render(<ContactForm />)

    const submitButton = screen.getByRole('button', { name: /send message/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/first name is required/i)).toBeInTheDocument()
      expect(screen.getByText(/last name is required/i)).toBeInTheDocument()
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      expect(screen.getByText(/subject is required/i)).toBeInTheDocument()
      expect(screen.getByText(/message is required/i)).toBeInTheDocument()
    })
  })

  it('validates email format', async () => {
    render(<ContactForm />)

    const emailField = screen.getByLabelText(/email address/i)
    await user.type(emailField, 'invalid-email')
    await user.tab() // Trigger blur event

    await waitFor(() => {
      expect(screen.getByText(/email format is invalid/i)).toBeInTheDocument()
    })
  })

  it('validates phone number format', async () => {
    render(<ContactForm />)

    const phoneField = screen.getByLabelText(/phone number/i)
    await user.type(phoneField, '123')
    await user.tab() // Trigger blur event

    await waitFor(() => {
      expect(screen.getByText(/phone format is invalid/i)).toBeInTheDocument()
    })
  })

  it('validates minimum length for text fields', async () => {
    render(<ContactForm />)

    const firstNameField = screen.getByLabelText(/first name/i)
    await user.type(firstNameField, 'A')
    await user.tab()

    await waitFor(() => {
      expect(screen.getByText(/first name must be at least 2 characters long/i)).toBeInTheDocument()
    })
  })

  it('submits form successfully with valid data', async () => {
    const mockSubmit = vi.mocked(ContactApi.submitContactForm)
    const mockResponseData = {
      id: 'contact-123',
      submittedAt: new Date().toISOString(),
      status: 'pending' as const
    }
    mockSubmit.mockResolvedValue(createMockApiResponse(mockResponseData))

    render(<ContactForm />)

    // Fill out the form
    await user.type(screen.getByLabelText(/first name/i), 'John')
    await user.type(screen.getByLabelText(/last name/i), 'Doe')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByLabelText(/phone number/i), '+254712345678')
    await user.selectOptions(screen.getByLabelText(/type of inquiry/i), 'general')
    await user.type(screen.getByLabelText(/subject/i), 'Test inquiry')
    await user.type(screen.getByLabelText(/message/i), 'This is a test message for the contact form.')

    const submitButton = screen.getByRole('button', { name: /send message/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+254712345678',
        company: '',
        location: '',
        inquiryType: 'general',
        subject: 'Test inquiry',
        message: 'This is a test message for the contact form.',
      })
    })

    // Check for success message
    await waitFor(() => {
      expect(screen.getByText(/thank you for your message/i)).toBeInTheDocument()
    })
  })

  it('displays error message on submission failure', async () => {
    const mockSubmit = vi.mocked(ContactApi.submitContactForm)
    mockSubmit.mockResolvedValue(createMockApiError('Submission failed'))

    render(<ContactForm />)

    // Fill out required fields
    await user.type(screen.getByLabelText(/first name/i), 'John')
    await user.type(screen.getByLabelText(/last name/i), 'Doe')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.selectOptions(screen.getByLabelText(/type of inquiry/i), 'general')
    await user.type(screen.getByLabelText(/subject/i), 'Test inquiry')
    await user.type(screen.getByLabelText(/message/i), 'This is a test message.')

    const submitButton = screen.getByRole('button', { name: /send message/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/sorry, there was an error/i)).toBeInTheDocument()
    })
  })

  it('shows loading state during submission', async () => {
    const mockSubmit = vi.mocked(ContactApi.submitContactForm)
    const mockResponseData = {
      id: 'contact-123',
      submittedAt: new Date().toISOString(),
      status: 'pending' as const
    }
    mockSubmit.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve(createMockApiResponse(mockResponseData)), 1000)))

    render(<ContactForm />)

    // Fill out required fields
    await user.type(screen.getByLabelText(/first name/i), 'John')
    await user.type(screen.getByLabelText(/last name/i), 'Doe')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.selectOptions(screen.getByLabelText(/type of inquiry/i), 'general')
    await user.type(screen.getByLabelText(/subject/i), 'Test inquiry')
    await user.type(screen.getByLabelText(/message/i), 'This is a test message.')

    const submitButton = screen.getByRole('button', { name: /send message/i })
    await user.click(submitButton)

    // Check for loading state
    expect(screen.getByText(/sending/i)).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
  })

  it('resets form after successful submission', async () => {
    const mockSubmit = vi.mocked(ContactApi.submitContactForm)
    const mockResponseData = {
      id: 'contact-123',
      submittedAt: new Date().toISOString(),
      status: 'pending' as const
    }
    mockSubmit.mockResolvedValue(createMockApiResponse(mockResponseData))

    render(<ContactForm />)

    const firstNameField = screen.getByLabelText(/first name/i) as HTMLInputElement
    const emailField = screen.getByLabelText(/email address/i) as HTMLInputElement

    // Fill out the form
    await user.type(firstNameField, 'John')
    await user.type(screen.getByLabelText(/last name/i), 'Doe')
    await user.type(emailField, 'john.doe@example.com')
    await user.selectOptions(screen.getByLabelText(/type of inquiry/i), 'general')
    await user.type(screen.getByLabelText(/subject/i), 'Test inquiry')
    await user.type(screen.getByLabelText(/message/i), 'This is a test message.')

    const submitButton = screen.getByRole('button', { name: /send message/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(firstNameField.value).toBe('')
      expect(emailField.value).toBe('')
    })
  })

  it('handles all inquiry types correctly', async () => {
    render(<ContactForm />)

    const inquirySelect = screen.getByLabelText(/type of inquiry/i)
    
    // Check that all inquiry types are available
    expect(screen.getByRole('option', { name: /general inquiry/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /partnership opportunity/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /technical support/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /sales inquiry/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /media & press/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /career opportunities/i })).toBeInTheDocument()

    // Test selecting different inquiry types
    await user.selectOptions(inquirySelect, 'partnership')
    expect((inquirySelect as HTMLSelectElement).value).toBe('partnership')
  })
})