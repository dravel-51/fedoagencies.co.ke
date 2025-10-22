// Data model type definitions

// ============================================================================
// COMPANY INFORMATION TYPES
// ============================================================================

export interface CompanyInfo {
  name: string;
  description: string;
  tagline?: string;
  logo?: string;
  founded?: string;
  headquarters?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: Address;
  socialMedia?: SocialMediaLinks;
}

export interface Address {
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface SocialMediaLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  youtube?: string;
  github?: string;
}

// ============================================================================
// CORE VALUES & CERTIFICATIONS
// ============================================================================

export interface CoreValue {
  id: string;
  title: string;
  description: string;
  icon?: string;
  order?: number;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  dateIssued: string;
  expiryDate?: string;
  certificateNumber?: string;
  description?: string;
  logo?: string;
  verificationUrl?: string;
}

export interface Regulator {
  id: string;
  name: string;
  acronym?: string;
  description?: string;
  website?: string;
  logo?: string;
  registrationNumber?: string;
  status: 'active' | 'pending' | 'expired';
}

export interface Partnership {
  id: string;
  partnerName: string;
  partnerType: 'strategic' | 'technology' | 'channel' | 'supplier';
  description?: string;
  website?: string;
  logo?: string;
  startDate: string;
  endDate?: string;
  status: 'active' | 'inactive' | 'pending';
}

// ============================================================================
// SERVICES & PRODUCTS
// ============================================================================

export interface Service {
  id: string;
  name: string;
  description: string;
  shortDescription?: string;
  category: string;
  subcategory?: string;
  features: string[];
  benefits?: string[];
  pricing?: ServicePricing;
  duration?: string;
  requirements?: string[];
  deliverables?: string[];
  image?: string;
  gallery?: string[];
  status: 'active' | 'inactive' | 'coming-soon';
  popular?: boolean;
  featured?: boolean;
  order?: number;
}

export interface ServicePricing {
  type: 'fixed' | 'hourly' | 'project-based' | 'subscription';
  amount?: number;
  currency: string;
  billingCycle?: 'monthly' | 'quarterly' | 'annually' | 'one-time';
  tiers?: PricingTier[];
}

export interface PricingTier {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  billingCycle: 'monthly' | 'quarterly' | 'annually' | 'one-time';
  features: string[];
  limitations?: string[];
  popular?: boolean;
  recommended?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription?: string;
  category: string;
  subcategory?: string;
  sku?: string;
  price: number;
  originalPrice?: number;
  currency: string;
  inStock: boolean;
  stockQuantity?: number;
  images: string[];
  specifications?: ProductSpecification[];
  features: string[];
  benefits?: string[];
  dimensions?: ProductDimensions;
  weight?: number;
  warranty?: string;
  manufacturer?: string;
  model?: string;
  tags?: string[];
  rating?: ProductRating;
  reviews?: ProductReview[];
  status: 'active' | 'inactive' | 'discontinued';
  featured?: boolean;
  order?: number;
}

export interface ProductSpecification {
  name: string;
  value: string;
  unit?: string;
}

export interface ProductDimensions {
  length: number;
  width: number;
  height: number;
  unit: 'cm' | 'in' | 'm' | 'ft';
}

export interface ProductRating {
  average: number;
  count: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title?: string;
  comment: string;
  date: string;
  verified?: boolean;
  helpful?: number;
}

// ============================================================================
// TEAM & PERSONNEL
// ============================================================================

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  title: string;
  department: string;
  bio?: string;
  avatar?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  twitter?: string;
  specialties?: string[];
  certifications?: string[];
  yearsOfExperience?: number;
  joinDate: string;
  status: 'active' | 'inactive' | 'on-leave';
  featured?: boolean;
  order?: number;
}

// ============================================================================
// CONTENT & MEDIA
// ============================================================================

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
    bio?: string;
  };
  category: string;
  tags: string[];
  featuredImage?: string;
  gallery?: string[];
  publishedAt: string;
  updatedAt?: string;
  status: 'draft' | 'published' | 'archived';
  featured?: boolean;
  readingTime?: number;
  views?: number;
  likes?: number;
  comments?: BlogComment[];
}

export interface BlogComment {
  id: string;
  author: {
    name: string;
    email: string;
    avatar?: string;
  };
  content: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  replies?: BlogComment[];
}

export interface CaseStudy {
  id: string;
  title: string;
  slug: string;
  client: {
    name: string;
    industry: string;
    logo?: string;
    website?: string;
  };
  challenge: string;
  solution: string;
  results: string[];
  metrics?: CaseStudyMetric[];
  technologies?: string[];
  services?: string[];
  duration: string;
  teamSize?: number;
  featuredImage?: string;
  gallery?: string[];
  testimonial?: {
    quote: string;
    author: string;
    title: string;
    avatar?: string;
  };
  publishedAt: string;
  status: 'draft' | 'published' | 'archived';
  featured?: boolean;
}

export interface CaseStudyMetric {
  label: string;
  value: string;
  improvement?: string;
  icon?: string;
}

// ============================================================================
// FAQ & SUPPORT
// ============================================================================

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags?: string[];
  order?: number;
  helpful?: number;
  notHelpful?: number;
  lastUpdated?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  customer: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  tags?: string[];
  attachments?: FileAttachment[];
  messages?: TicketMessage[];
}

export interface TicketMessage {
  id: string;
  content: string;
  author: {
    id: string;
    name: string;
    type: 'customer' | 'agent' | 'system';
  };
  createdAt: string;
  attachments?: FileAttachment[];
}

export interface FileAttachment {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

// ============================================================================
// ANALYTICS & METRICS
// ============================================================================

export interface AnalyticsData {
  pageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  averageSessionDuration: number;
  conversionRate: number;
  topPages: PageMetric[];
  trafficSources: TrafficSource[];
  deviceBreakdown: DeviceMetric[];
  geographicData: GeographicMetric[];
  timeRange: {
    start: string;
    end: string;
  };
}

export interface PageMetric {
  path: string;
  title: string;
  views: number;
  uniqueViews: number;
  averageTimeOnPage: number;
  bounceRate: number;
}

export interface TrafficSource {
  source: string;
  medium: string;
  sessions: number;
  percentage: number;
  conversionRate: number;
}

export interface DeviceMetric {
  category: 'desktop' | 'mobile' | 'tablet';
  sessions: number;
  percentage: number;
  bounceRate: number;
}

export interface GeographicMetric {
  country: string;
  countryCode: string;
  sessions: number;
  percentage: number;
  averageSessionDuration: number;
}

// ============================================================================
// SETTINGS & CONFIGURATION
// ============================================================================

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  logo?: string;
  favicon?: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  currency: string;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
  };
  seo: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
    defaultKeywords: string[];
    ogImage?: string;
    twitterHandle?: string;
  };
  analytics: {
    googleAnalyticsId?: string;
    googleTagManagerId?: string;
    facebookPixelId?: string;
    hotjarId?: string;
  };
  integrations: {
    emailProvider?: string;
    crmProvider?: string;
    paymentProvider?: string;
    chatProvider?: string;
  };
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  marketingEmails: boolean;
  newsletter: boolean;
  accessibility: {
    reducedMotion: boolean;
    highContrast: boolean;
    fontSize: 'small' | 'medium' | 'large';
  };
}