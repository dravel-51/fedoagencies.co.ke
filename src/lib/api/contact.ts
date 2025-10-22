// Contact API service functions

import { apiClient } from './client'
import { 
  ApiResponse, 
  ContactSubmissionRequest, 
  ContactSubmissionResponse,
  NewsletterSubscriptionRequest,
  NewsletterSubscriptionResponse 
} from '@/types/api'

export class ContactApi {
  static async submitContactForm(data: ContactSubmissionRequest): Promise<ApiResponse<ContactSubmissionResponse>> {
    return apiClient.post('/contact', { data })
  }

  static async subscribeNewsletter(email: string): Promise<ApiResponse<NewsletterSubscriptionResponse>> {
    return apiClient.post('/newsletter/subscribe', { data: { email } })
  }

  static async unsubscribeNewsletter(email: string): Promise<ApiResponse<NewsletterSubscriptionResponse>> {
    return apiClient.post('/newsletter/unsubscribe', { data: { email } })
  }

  static async getContactInfo(): Promise<ApiResponse<any>> {
    return apiClient.get('/contact/info')
  }

  static async requestCallback(data: any): Promise<ApiResponse<any>> {
    return apiClient.post('/contact/callback', { data })
  }

  static async submitSupportTicket(data: { attachments?: File[] } & Record<string, any>): Promise<ApiResponse<any>> {
    // Handle file uploads
    const formData = new FormData()
    
    // Add text fields
    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'attachments' && value !== undefined) {
        formData.append(key, String(value))
      }
    })
    
    // Add file attachments
    if (data.attachments) {
      data.attachments.forEach((file, index) => {
        formData.append(`attachment_${index}`, file)
      })
    }
    
    return apiClient.post('/support/tickets', { data: formData })
  }
}

export default ContactApi