const yup = require('yup');
const { ROLES } = require('./constants');

const registerSchema = yup.object({
  firstName: yup.string().required('First name is required').trim(),
  lastName: yup.string().required('Last name is required').trim(),
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters'),
  role: yup.string().oneOf([ROLES.BUYER, ROLES.VENDOR], 'Role must be buyer or vendor').required('Role is required'),
  companyName: yup.string().required('Company name is required').trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().required('Industry is required').trim(),
  businessAddress: yup.string().required('Business address is required').trim(),
  contactPhone: yup.string().required('Contact phone is required').trim(),
});

const loginSchema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required'),
});

const categorySchema = yup.object({
  name: yup.string().required('Category name is required').trim(),
  nameAr: yup.string().required('Arabic name is required').trim(),
  parentId: yup.string().uuid().nullable(),
});

const updateUserStatusSchema = yup.object({
  status: yup.string().oneOf(['approved', 'rejected', 'suspended']).required('Status is required'),
  rejectionReason: yup.string().when('status', {
    is: 'rejected',
    then: (schema) => schema.required('Rejection reason is required'),
  }),
});

const productSchema = yup.object({
  name: yup.string().required('Product name is required').trim(),
  nameAr: yup.string().trim(),
  description: yup.string().trim(),
  descriptionAr: yup.string().trim(),
  basePrice: yup.number().required('Base price is required').positive('Price must be positive'),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1').default(1),
  categoryId: yup.string().uuid().nullable(),
  status: yup.string().oneOf(['draft', 'active', 'inactive']),
  specifications: yup.mixed(),
});

const productUpdateSchema = yup.object({
  name: yup.string().trim(),
  nameAr: yup.string().trim(),
  description: yup.string().trim(),
  descriptionAr: yup.string().trim(),
  basePrice: yup.number().positive('Price must be positive'),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1'),
  categoryId: yup.string().uuid().nullable(),
  status: yup.string().oneOf(['draft', 'active', 'inactive']),
  specifications: yup.mixed(),
});

const variantSchema = yup.object({
  sku: yup.string().required('SKU is required').trim(),
  attributes: yup.mixed(),
  price: yup.number().required('Price is required').positive('Price must be positive'),
  stock: yup.number().integer().min(0, 'Stock cannot be negative').default(0),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1').default(1),
});

const variantUpdateSchema = yup.object({
  sku: yup.string().trim(),
  attributes: yup.mixed(),
  price: yup.number().positive('Price must be positive'),
  stock: yup.number().integer().min(0, 'Stock cannot be negative'),
  minOrderQty: yup.number().integer().min(1, 'Minimum order quantity must be at least 1'),
});

const bulkPricingSchema = yup.object({
  tiers: yup.array().of(
    yup.object({
      minQty: yup.number().integer().min(1).required('Minimum quantity is required'),
      maxQty: yup.number().integer().min(1).nullable(),
      price: yup.number().positive('Price must be positive').required('Price is required'),
    })
  ).required('Tiers are required'),
});

const vendorProfileUpdateSchema = yup.object({
  companyName: yup.string().trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().trim(),
  businessAddress: yup.string().trim(),
  contactPhone: yup.string().trim(),
});

const deliveryAddressSchema = yup.object({
  label: yup.string().required('Label is required').trim(),
  address: yup.string().required('Address is required').trim(),
  city: yup.string().required('City is required').trim(),
  country: yup.string().required('Country is required').trim(),
  isDefault: yup.boolean(),
});

const deliveryAddressUpdateSchema = yup.object({
  label: yup.string().trim(),
  address: yup.string().trim(),
  city: yup.string().trim(),
  country: yup.string().trim(),
  isDefault: yup.boolean(),
});

const quoteRequestSchema = yup.object({
  vendorId: yup.string().uuid('Invalid vendor ID').required('Vendor ID is required'),
  notes: yup.string(),
  items: yup.array().of(
    yup.object({
      productId: yup.string().uuid().required('Product ID is required'),
      variantId: yup.string().uuid().nullable(),
      quantity: yup.number().integer().min(1).required('Quantity is required'),
    })
  ).min(1, 'At least one item is required').required('Items are required'),
});

const quoteResponseSchema = yup.object({
  totalAmount: yup.number().positive('Total amount must be positive').required('Total amount is required'),
  validUntil: yup.date().required('Valid until date is required'),
  items: yup.array().of(
    yup.object({
      quoteItemId: yup.string().uuid().required('Quote item ID is required'),
      unitPrice: yup.number().positive('Unit price must be positive').required('Unit price is required'),
    })
  ).required('Items are required'),
});

const orderSchema = yup.object({
  vendorId: yup.string().uuid().required('Vendor ID is required'),
  deliveryAddressId: yup.string().uuid().required('Delivery address is required'),
  paymentTerms: yup.string(),
  notes: yup.string(),
  quoteId: yup.string().uuid().nullable(),
  items: yup.array().of(
    yup.object({
      productId: yup.string().uuid().required('Product ID is required'),
      variantId: yup.string().uuid().nullable(),
      quantity: yup.number().integer().min(1).required('Quantity is required'),
      unitPrice: yup.number().positive('Unit price must be positive').required('Unit price is required'),
    })
  ).min(1, 'At least one item is required').required('Items are required'),
});

const buyerProfileUpdateSchema = yup.object({
  companyName: yup.string().trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().trim(),
  businessAddress: yup.string().trim(),
  contactPhone: yup.string().trim(),
  preferredPaymentTerms: yup.string().oneOf(['net_15', 'net_30', 'net_60', 'net_90', 'immediate']).nullable(),
});

const invoiceSchema = yup.object({
  orderId: yup.string().uuid('Invalid order ID').required('Order ID is required'),
  dueDate: yup.date().required('Due date is required'),
  subtotal: yup.number().positive('Subtotal must be positive'),
  taxAmount: yup.number().min(0, 'Tax amount cannot be negative'),
  totalAmount: yup.number().positive('Total amount must be positive'),
});

const invoiceUpdateSchema = yup.object({
  status: yup.string().oneOf(['draft', 'sent', 'paid', 'overdue']).required('Status is required'),
});

const commissionConfigSchema = yup.object({
  commissionRate: yup.number().required('Commission rate is required').min(0, 'Rate cannot be negative').max(100, 'Rate cannot exceed 100'),
});

const messageSchema = yup.object({
  receiverId: yup.string().uuid('Invalid receiver ID').required('Receiver ID is required'),
  content: yup.string().required('Message content is required'),
  orderId: yup.string().uuid('Invalid order ID').nullable(),
});

const disputeSchema = yup.object({
  reason: yup.string().required('Reason is required'),
});

const paymentInitSchema = yup.object({
  orderId: yup.string().uuid('Invalid order ID').required('Order ID is required'),
  paymentMethod: yup.string().oneOf(['stripe_card', 'stripe_bank_transfer', 'tamara_installments']).required('Payment method is required'),
});

const refundRequestSchema = yup.object({
  paymentId: yup.string().uuid('Invalid payment ID').required('Payment ID is required'),
  amount: yup.number().positive('Amount must be positive').required('Amount is required'),
  reason: yup.string().required('Reason is required'),
});

const receiptConfirmSchema = yup.object({
  qualityVerified: yup.boolean().required('Quality verification is required'),
  notes: yup.string(),
});

const reviewSchema = yup.object({
  rating: yup.number().integer().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5').required('Rating is required'),
  comment: yup.string(),
});

const vendorTermsSchema = yup.object({
  paymentTerms: yup.array().of(yup.string()),
  deliveryOptions: yup.array().of(
    yup.object({
      name: yup.string().required('Option name is required'),
      description: yup.string(),
      estimatedDays: yup.number().integer().min(0),
    })
  ),
  warrantyTerms: yup.string(),
  businessPolicies: yup.string(),
});

const platformContentSchema = yup.object({
  key: yup.string().required('Key is required').trim(),
  title: yup.string().required('Title is required').trim(),
  titleAr: yup.string().trim(),
  content: yup.string().required('Content is required'),
  contentAr: yup.string(),
  type: yup.string().oneOf(['page', 'policy', 'faq']),
  isPublished: yup.boolean(),
});

const platformContentUpdateSchema = yup.object({
  title: yup.string().trim(),
  titleAr: yup.string().trim(),
  content: yup.string(),
  contentAr: yup.string(),
  type: yup.string().oneOf(['page', 'policy', 'faq']),
  isPublished: yup.boolean(),
});

const orderStatusUpdateSchema = yup.object({
  status: yup.string().oneOf(['confirmed', 'processing', 'shipped', 'delivered', 'cancelled']).required('Status is required'),
  trackingNumber: yup.string().when('status', {
    is: 'shipped',
    then: (schema) => schema.trim(),
  }),
  carrier: yup.string().when('status', {
    is: 'shipped',
    then: (schema) => schema.trim(),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  categorySchema,
  updateUserStatusSchema,
  productSchema,
  productUpdateSchema,
  variantSchema,
  variantUpdateSchema,
  bulkPricingSchema,
  vendorProfileUpdateSchema,
  deliveryAddressSchema,
  deliveryAddressUpdateSchema,
  quoteRequestSchema,
  quoteResponseSchema,
  orderSchema,
  buyerProfileUpdateSchema,
  invoiceSchema,
  invoiceUpdateSchema,
  commissionConfigSchema,
  messageSchema,
  disputeSchema,
  paymentInitSchema,
  refundRequestSchema,
  receiptConfirmSchema,
  reviewSchema,
  vendorTermsSchema,
  platformContentSchema,
  platformContentUpdateSchema,
  orderStatusUpdateSchema,
};
