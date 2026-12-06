/** react-hook-form rules mirroring the backend zod validators (validation runs on both sides). */
export const RULES = {
  name: { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' } },
  email: {
    required: 'Email is required',
    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
  },
  phone: {
    required: 'Phone is required',
    pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit Indian mobile number' },
  },
  optionalPhone: {
    validate: (v) => !v || /^[6-9]\d{9}$/.test(v) || 'Enter a valid 10-digit Indian mobile number',
  },
  password: {
    required: 'Password is required',
    minLength: { value: 6, message: 'At least 6 characters' },
    validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Use at least one letter and one number',
  },
  nonNegative: (label) => ({
    required: `${label} is required`,
    min: { value: 0, message: `${label} cannot be negative` },
    valueAsNumber: true,
  }),
};
