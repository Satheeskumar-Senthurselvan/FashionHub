/**
 * Input Validation and Sanitization Utilities
 */

const { body, param, query, validationResult } = require('express-validator');

/**
 * Normalize Gmail addresses by removing dots from local part
 * Gmail treats user.name@gmail.com and username@gmail.com as the same
 * Also handles googlemail.com (Gmail's alternative domain)
 */
const normalizeGmailAddress = (email) => {
  if (!email || typeof email !== 'string') return email;
  
  const lowerEmail = email.toLowerCase().trim();
  const [localPart, domain] = lowerEmail.split('@');
  
  if (!domain) return lowerEmail;
  
  // Handle Gmail and Googlemail domains
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    // Remove dots from local part (Gmail ignores them)
    const normalizedLocal = localPart.replace(/\./g, '');
    // Remove everything after + (Gmail aliases)
    const withoutAlias = normalizedLocal.split('+')[0];
    return `${withoutAlias}@gmail.com`;
  }
  
  return lowerEmail;
};

/**
 * Validation error handler
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      errors: errors.array(),
      requestId: req.id,
    });
  }
  next();
};

/**
 * Common validation rules
 */
const commonRules = {
  email: body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail()
    .customSanitizer((value) => normalizeGmailAddress(value))
    .isLength({ max: 255 }).withMessage('Email must be less than 255 characters'),

  password: body('password')
    .trim()
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
    .isLength({ max: 128 }).withMessage('Password must be less than 128 characters'),

  name: body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s'-]+$/).withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),

  phone: body('phone')
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]+$/).withMessage('Please provide a valid phone number')
    .isLength({ max: 20 }).withMessage('Phone number must be less than 20 characters'),

  objectId: param('id')
    .isMongoId().withMessage('Invalid ID format'),

  slug: param('slug')
    .trim()
    .notEmpty().withMessage('Slug is required')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).withMessage('Invalid slug format'),

  price: body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

  quantity: body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),

  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  ],
};

/**
 * Registration validation
 */
const validateRegistration = [
  commonRules.name,
  commonRules.email,
  commonRules.password,
  handleValidationErrors,
];

/**
 * Login validation
 */
const validateLogin = [
  commonRules.email,
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

/**
 * Password change validation
 */
const validatePasswordChange = [
  body('currentPassword')
    .trim()
    .notEmpty().withMessage('Current password is required'),
  commonRules.password,
  body('confirmPassword')
    .trim()
    .notEmpty().withMessage('Password confirmation is required')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
  handleValidationErrors,
];

/**
 * Product validation
 */
const validateProduct = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ min: 3, max: 200 }).withMessage('Product name must be between 3 and 200 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  body('slug')
    .trim()
    .notEmpty().withMessage('Slug is required')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).withMessage('Invalid slug format'),
  commonRules.price,
  body('category')
    .notEmpty().withMessage('Category is required')
    .isMongoId().withMessage('Invalid category ID'),
  handleValidationErrors,
];

/**
 * Review validation
 */
const validateReview = [
  body('rating')
    .notEmpty().withMessage('Rating is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Comment must be less than 1000 characters'),
  handleValidationErrors,
];

/**
 * Order validation
 */
const validateOrder = [
  body('items')
    .isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.product')
    .notEmpty().withMessage('Product ID is required')
    .isMongoId().withMessage('Invalid product ID'),
  body('items.*.quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('shippingAddress')
    .notEmpty().withMessage('Shipping address is required')
    .isObject().withMessage('Shipping address must be an object'),
  body('shippingAddress.street')
    .trim()
    .notEmpty().withMessage('Street address is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('shippingAddress.country')
    .trim()
    .notEmpty().withMessage('Country is required'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  normalizeGmailAddress,
  commonRules,
  validateRegistration,
  validateLogin,
  validatePasswordChange,
  validateProduct,
  validateReview,
  validateOrder,
};

