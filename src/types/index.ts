// Core type definitions for FEDO Agencies application

import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

// ============================================================================
// COMMON TYPES
// ============================================================================

export type IconType = LucideIcon;

export interface BaseEntity {
  id?: string;
  name: string;
  description: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  address?: string;
}

export interface WorkingHours {
  weekdays: string;
  saturday: string;
  sunday?: string;
}

// ============================================================================
// COMPANY INFORMATION TYPES
// ============================================================================

export interface CompanyLocation extends ContactInfo {
  address: string;
  fax?: string;
  workingHours: WorkingHours;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  welcomeMessage: string;
  description: string;
  mission: string;
  vision: string;
  closingMessage?: string;
  location: CompanyLocation;
}

export interface CoreValue {
  letter: string;
  title: string;
  description: string;
  icon: IconType;
  color: string;
}

export type CertificationCategory = 'regulatory' | 'quality' | 'workplace' | 'environmental';

export interface Certification extends BaseEntity {
  fullName: string;
  category: CertificationCategory;
  icon: IconType;
}

export interface Regulator extends BaseEntity {
  fullName: string;
  icon: IconType;
}

export type PartnershipCategory = 'industry' | 'strategic';

export interface Partnership extends BaseEntity {
  fullName?: string;
  category: PartnershipCategory;
}

export interface Partnerships {
  industry: Partnership[];
  strategic: Partnership[];
}

// ============================================================================
// FORM TYPES
// ============================================================================

export type InquiryType = 'general' | 'product' | 'technical' | 'partnership' | 'complaint';

export interface ContactFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  location: string;
  subject: string;
  message: string;
  inquiryType: InquiryType;
}

export interface FormValidationError {
  field: keyof ContactFormData;
  message: string;
}

export interface FormState {
  data: ContactFormData;
  errors: FormValidationError[];
  isSubmitting: boolean;
  isSubmitted: boolean;
}

// ============================================================================
// CONTACT TYPES
// ============================================================================

export interface ContactMethod extends ContactInfo {
  name: string;
  description: string;
}

export interface Department extends ContactInfo {
  name: string;
  description: string;
}

// ============================================================================
// PRODUCT & SERVICE TYPES
// ============================================================================

export interface ProductFeature {
  name: string;
  description?: string;
}

export interface Product extends BaseEntity {
  category: string;
  features: ProductFeature[];
  price?: string;
  image?: string;
  inStock?: boolean;
}

export interface Service extends BaseEntity {
  icon: IconType;
  features: string[];
  price: string;
}

// ============================================================================
// COMPONENT PROP TYPES
// ============================================================================

export interface HeroSectionProps {
  eyebrowText?: string;
  mainHeading?: string;
  descriptionText?: string;
  buttonText?: string;
  buttonLink?: string;
  primaryColor?: string;
  accentColor?: string;
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export interface ImageGridItem {
  key: string;
  src: string;
  alt: string;
  className: string;
}

export interface StatisticItem {
  value: string;
  label: string;
}

// ============================================================================
// FAQ TYPES
// ============================================================================

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface FAQCategory {
  id: string;
  name: string;
  count: number;
}

// ============================================================================
// NAVIGATION TYPES
// ============================================================================

export interface NavigationLink {
  name: string;
  href: string;
  external?: boolean;
}

export interface NavigationSection {
  title: string;
  links: NavigationLink[];
}

// ============================================================================
// API TYPES
// ============================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface ApiError {
  message: string;
  code?: string | number;
  details?: any;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T = any> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export type Theme = 'light' | 'dark';

export type Size = 'sm' | 'md' | 'lg' | 'xl';

export type Variant = 'primary' | 'secondary' | 'success' | 'warning' | 'error';

// ============================================================================
// EVENT TYPES
// ============================================================================

export interface FormEvent<T = HTMLFormElement> extends React.FormEvent<T> {}

export interface ChangeEvent<T = HTMLInputElement> extends React.ChangeEvent<T> {}

export interface ClickEvent<T = HTMLButtonElement> extends React.MouseEvent<T> {}

// ============================================================================
// METADATA TYPES
// ============================================================================

export interface PageMetadata {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
}

// ============================================================================
// EXPORT ALL TYPES
// ============================================================================

export * from './api';
export * from './components';
export * from './data';