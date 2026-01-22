// Validation utility functions

// Email validation with a standard regex pattern
export const isValidEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Phone number validation (basic international format)
export const isValidPhoneNumber = (phone: string): boolean => {
  // Basic validation for international phone numbers
  // Allows optional + at start, followed by digits and optional spaces/dashes/parentheses
  const re = /^\+?[\d\s\-\(\)]{8,20}$/;
  return re.test(phone);
};

// Alias for backward compatibility
export const validateEmail = isValidEmail;

// Password validation
export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

// Flat input validation
export const validateFlatInput = (input: any): void => {
  const { title, description, price } = input;
  
  const errors: Record<string, string> = {};
  
  if (!title || title.trim() === '') {
    errors.title = 'Title is required';
  }
  
  if (!description || description.trim() === '') {
    errors.description = 'Description is required';
  }
  
  if (!price || price <= 0) {
    errors.price = 'Price must be greater than 0';
  }
  
  if (Object.keys(errors).length > 0) {
    throw new Error(JSON.stringify({ errors }));
  }
};
