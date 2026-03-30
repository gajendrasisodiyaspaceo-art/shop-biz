import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required'),
});

export const registerStep1Schema = yup.object({
  companyName: yup.string().required('Company name is required').trim(),
  industry: yup.string().required('Industry is required').trim(),
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  contactPhone: yup.string().required('Phone is required').trim(),
  businessAddress: yup.string().required('Business address is required').trim(),
  city: yup.string().trim(),
  country: yup.string().trim(),
  role: yup.string().oneOf(['buyer', 'vendor'], 'Role must be buyer or vendor').required('Account type is required'),
});

export const registerStep2Schema = yup.object({
  // Documents are validated manually since they are file uploads
});

export const registerSchema = yup.object({
  firstName: yup.string().required('First name is required').trim(),
  lastName: yup.string().required('Last name is required').trim(),
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters'),
  role: yup.string().oneOf(['buyer', 'vendor'], 'Role must be buyer or vendor').required('Role is required'),
  companyName: yup.string().required('Company name is required').trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().required('Industry is required').trim(),
  businessAddress: yup.string().required('Business address is required').trim(),
  contactPhone: yup.string().required('Contact phone is required').trim(),
});
