// Component-specific type definitions

import { ReactNode, ComponentProps } from 'react';
import { LucideIcon } from 'lucide-react';

// ============================================================================
// COMMON COMPONENT TYPES
// ============================================================================

export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type Variant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
export type Theme = 'light' | 'dark';

export interface BaseComponentProps {
  className?: string;
  children?: ReactNode;
  id?: string;
}

// ============================================================================
// BUTTON COMPONENT TYPES
// ============================================================================

export interface ButtonProps extends BaseComponentProps {
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

// ============================================================================
// FORM COMPONENT TYPES
// ============================================================================

export interface InputProps extends BaseComponentProps {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'number';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
}

export interface TextareaProps extends BaseComponentProps {
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  rows?: number;
  maxLength?: number;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends BaseComponentProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
}

// ============================================================================
// LAYOUT COMPONENT TYPES
// ============================================================================

export interface HeaderProps extends BaseComponentProps {
  logo?: string;
  logoAlt?: string;
  navigation?: NavigationItem[];
  showMobileMenu?: boolean;
  onMobileMenuToggle?: () => void;
}

export interface FooterProps extends BaseComponentProps {
  companyInfo?: {
    name: string;
    description: string;
    logo?: string;
  };
  navigation?: FooterSection[];
  socialLinks?: SocialLink[];
  showBackToTop?: boolean;
}

export interface NavigationItem {
  label: string;
  href: string;
  external?: boolean;
  children?: NavigationItem[];
}

export interface FooterSection {
  title: string;
  links: NavigationItem[];
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: LucideIcon;
}

// ============================================================================
// HERO SECTION TYPES
// ============================================================================

export interface HeroSectionProps extends BaseComponentProps {
  eyebrowText?: string;
  mainHeading?: string;
  descriptionText?: string;
  buttonText?: string;
  buttonLink?: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  backgroundImage?: string;
  backgroundVideo?: string;
  primaryColor?: string;
  accentColor?: string;
  showStatistics?: boolean;
  statistics?: StatisticItem[];
}

export interface StatisticItem {
  value: string;
  label: string;
  icon?: LucideIcon;
}

// ============================================================================
// CARD COMPONENT TYPES
// ============================================================================

export interface CardProps extends BaseComponentProps {
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  href?: string;
  external?: boolean;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: Size;
}

export interface ProductCardProps extends CardProps {
  price?: string;
  originalPrice?: string;
  discount?: string;
  inStock?: boolean;
  features?: string[];
  onAddToCart?: () => void;
  onViewDetails?: () => void;
}

export interface ServiceCardProps extends CardProps {
  icon?: LucideIcon;
  features?: string[];
  price?: string;
  popular?: boolean;
  onSelect?: () => void;
}

// ============================================================================
// MODAL COMPONENT TYPES
// ============================================================================

export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: Size;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
}

export interface ConfirmModalProps extends ModalProps {
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: Variant;
  onConfirm: () => void;
  onCancel?: () => void;
}

// ============================================================================
// NOTIFICATION COMPONENT TYPES
// ============================================================================

export interface NotificationProps extends BaseComponentProps {
  type: Variant;
  title?: string;
  message: string;
  duration?: number;
  showCloseButton?: boolean;
  onClose?: () => void;
}

export interface ToastProps extends NotificationProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
}

// ============================================================================
// LOADING COMPONENT TYPES
// ============================================================================

export interface LoadingSpinnerProps extends BaseComponentProps {
  size?: Size;
  color?: string;
  thickness?: number;
}

export interface SkeletonProps extends BaseComponentProps {
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'rectangular' | 'circular';
  animation?: 'pulse' | 'wave' | 'none';
}

// ============================================================================
// ERROR BOUNDARY TYPES
// ============================================================================

export interface ErrorBoundaryProps extends BaseComponentProps {
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

// ============================================================================
// IMAGE COMPONENT TYPES
// ============================================================================

export interface ImageProps extends BaseComponentProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
  sizes?: string;
  quality?: number;
  onLoad?: () => void;
  onError?: () => void;
}

export interface ImageGridProps extends BaseComponentProps {
  images: ImageGridItem[];
  columns?: number;
  gap?: Size;
  aspectRatio?: string;
}

export interface ImageGridItem {
  id: string;
  src: string;
  alt: string;
  title?: string;
  description?: string;
  href?: string;
}

// ============================================================================
// ACCORDION COMPONENT TYPES
// ============================================================================

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps extends BaseComponentProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpenItems?: string[];
  variant?: 'default' | 'bordered' | 'separated';
}

// ============================================================================
// TABS COMPONENT TYPES
// ============================================================================

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
  icon?: LucideIcon;
}

export interface TabsProps extends BaseComponentProps {
  items: TabItem[];
  defaultActiveTab?: string;
  variant?: 'default' | 'pills' | 'underlined';
  orientation?: 'horizontal' | 'vertical';
  onTabChange?: (tabId: string) => void;
}

// ============================================================================
// BREADCRUMB COMPONENT TYPES
// ============================================================================

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface BreadcrumbProps extends BaseComponentProps {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  maxItems?: number;
}