// Custom React hook for form handling with TypeScript

import { useState, useCallback, useEffect, ChangeEvent, FormEvent } from 'react'
import { FormValidator, FormValidationSchema, ValidationResult } from '@/lib/utils/validation'

export interface UseFormOptions<T> {
  initialValues: T;
  validationSchema?: FormValidationSchema;
  validator?: FormValidator;
  onSubmit?: (values: T) => void | Promise<void>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  onValidationChange?: (isValid: boolean) => void;
}

export interface UseFormReturn<T> {
  values: T;
  errors: Record<keyof T, string>;
  touched: Record<keyof T, boolean>;
  isValid: boolean;
  isSubmitting: boolean;
  handleChange: (eventOrField: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | keyof T, value?: any) => void;
  handleBlur: (eventOrField: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | keyof T) => void;
  handleSubmit: (event?: FormEvent<HTMLFormElement>) => Promise<void>;
  setFieldValue: (field: keyof T, value: any) => void;
  setFieldError: (field: keyof T, error: string) => void;
  setFieldTouched: (field: keyof T, touched: boolean) => void;
  validateField: (field: keyof T, value?: any) => void;
  validateForm: () => boolean;
  resetForm: () => void;
  setValues: (values: Partial<T>) => void;
}

/**
 * Custom hook for form handling with validation and TypeScript support
 */
export function useForm<T extends Record<string, any>>(
  options: UseFormOptions<T>
): UseFormReturn<T> {
  const {
    initialValues,
    validationSchema,
    validator: providedValidator,
    onSubmit,
    validateOnChange = false,
    validateOnBlur = true,
    onValidationChange,
  } = options;

  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<keyof T, string>>({} as Record<keyof T, string>);
  const [touched, setTouched] = useState<Record<keyof T, boolean>>({} as Record<keyof T, boolean>);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const validator = providedValidator || (validationSchema ? new FormValidator(validationSchema) : null);

  const validateField = useCallback((field: keyof T, value?: any) => {
    if (!validator) return;

    const fieldValue = value !== undefined ? value : values[field];
    
    // Get the schema from either the provided validationSchema or the validator
    const schema = validationSchema || validator.getSchema();
    const fieldRule = schema[field as string];
    
    if (fieldRule) {
      const fieldErrors = validator.validateField(field as string, fieldValue, fieldRule);
      setErrors(prev => ({
        ...prev,
        [field]: fieldErrors[0] || '',
      }));
    }
  }, [values, validator, validationSchema]);

  const validateForm = useCallback((): boolean => {
    if (!validator) {
      onValidationChange?.(true);
      return true;
    }

    const result: ValidationResult = validator.validate(values);
    
    if (!result.isValid) {
      const newErrors = {} as Record<keyof T, string>;
      result.errors.forEach(error => {
        const [field] = error.split(' ');
        if (field && field in values) {
          newErrors[field as keyof T] = error;
        }
      });
      setErrors(newErrors);
      onValidationChange?.(false);
      return false;
    }

    setErrors({} as Record<keyof T, string>);
    onValidationChange?.(true);
    return true;
  }, [values, validator, onValidationChange]);

  const handleChange = useCallback((
    eventOrField: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | keyof T,
    value?: any
  ) => {
    let fieldName: string;
    let fieldValue: any;

    if (typeof eventOrField === 'string' || typeof eventOrField === 'number' || typeof eventOrField === 'symbol') {
      // Direct field/value call
      fieldName = eventOrField as string;
      fieldValue = value;
    } else {
      // Event object call
      const { name, value: eventValue, type } = eventOrField.target;
      fieldName = name;
      fieldValue = eventValue;
      
      // Handle different input types
      if (type === 'checkbox') {
        fieldValue = (eventOrField.target as HTMLInputElement).checked;
      } else if (type === 'number') {
        fieldValue = eventValue === '' ? '' : Number(eventValue);
      }
    }

    setValues(prev => ({
      ...prev,
      [fieldName]: fieldValue,
    }));

    if (validateOnChange) {
      validateField(fieldName as keyof T, fieldValue);
    }
  }, [validateOnChange, validateField]);

  const handleBlur = useCallback((
    eventOrField: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | keyof T
  ) => {
    let fieldName: string;

    if (typeof eventOrField === 'string' || typeof eventOrField === 'number' || typeof eventOrField === 'symbol') {
      // Direct field call
      fieldName = eventOrField as string;
    } else {
      // Event object call
      fieldName = eventOrField.target.name;
    }
    
    setTouched(prev => ({
      ...prev,
      [fieldName]: true,
    }));

    if (validateOnBlur) {
      validateField(fieldName as keyof T);
    }
  }, [validateOnBlur, validateField]);

  const handleSubmit = useCallback(async (event?: FormEvent<HTMLFormElement>) => {
    if (event) {
      event.preventDefault();
    }
    
    if (!onSubmit) return;

    // Mark all fields as touched
    const allTouched = Object.keys(values).reduce((acc, key) => {
      acc[key as keyof T] = true;
      return acc;
    }, {} as Record<keyof T, boolean>);
    setTouched(allTouched);

    // Validate form
    const isFormValid = validateForm();
    
    if (!isFormValid) return;

    try {
      setIsSubmitting(true);
      await onSubmit(values);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [values, onSubmit, validateForm]);

  const setFieldValue = useCallback((field: keyof T, value: any) => {
    setValues(prev => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const setFieldError = useCallback((field: keyof T, error: string) => {
    setErrors(prev => ({
      ...prev,
      [field]: error,
    }));
  }, []);

  const setFieldTouched = useCallback((field: keyof T, touched: boolean) => {
    setTouched(prev => ({
      ...prev,
      [field]: touched,
    }));
  }, []);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({} as Record<keyof T, string>);
    setTouched({} as Record<keyof T, boolean>);
    setIsSubmitting(false);
  }, [initialValues]);

  const setValuesCallback = useCallback((newValues: Partial<T>) => {
    setValues(prev => ({
      ...prev,
      ...newValues,
    }));
  }, []);

  const isValid = Object.values(errors).every(error => !error);

  return {
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    validateField,
    validateForm,
    resetForm,
    setValues: setValuesCallback,
  };
}

export default useForm;