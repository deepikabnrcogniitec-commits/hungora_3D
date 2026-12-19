const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const router = express.Router();

const PartnerApplication = require('../models/PartnerApplication');
const { protect, authorize } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validation.middleware');
const { successResponse, paginatedResponse } = require('../utils/response');
const logger = require('../utils/logger');

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { success: false, message: 'Too many applications. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const applicationValidator = [
  body('restaurantName').trim().notEmpty().withMessage('Restaurant name is required')
    .isLength({ max: 120 }).withMessage('Restaurant name is too long'),
  body('ownerName').trim().notEmpty().withMessage('Owner / contact person is required')
    .isLength({ max: 80 }).withMessage('Name is too long'),
  body('phone').notEmpty().withMessage('Mobile number is required')
    .customSanitizer((v) => String(v).replace(/[\s-]+/g, ''))
    .matches(/^(\+?91|0)?[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('email').optional({ checkFalsy: true }).trim()
    .isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('address').trim().notEmpty().withMessage('Restaurant address is required')
    .isLength({ max: 300 }).withMessage('Address is too long'),
  body('restaurantType').optional({ checkFalsy: true })
    .isIn(['veg', 'non-veg', 'both']).withMessage('Restaurant type must be Veg, Non-Veg or Both'),
  body('outlets').optional({ checkFalsy: true }).isInt({ min: 1, max: 1000 })
    .withMessage('Number of outlets must be between 1 and 1000').toInt(),
  body('additionalInfo').optional({ checkFalsy: true }).trim().isLength({ max: 1000 }),
];

// Public — landing site "Become a partner" form
router.post('/', submitLimiter, applicationValidator, validate, async (req, res, next) => {
  try {
    // Only whitelisted fields are stored; status always starts as 'new'.
    const { restaurantName, ownerName, phone, email, address, restaurantType, outlets, additionalInfo } = req.body;
    const application = await PartnerApplication.create({
      restaurantName, ownerName, phone, email, address, restaurantType, outlets, additionalInfo,
    });
    logger.info(`New partner application: ${application._id}`);
    return successResponse(res, 201, 'Thanks! Our team will contact you shortly.', { id: application._id });
  } catch (err) {
    next(err);
  }
});

const demoLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { success: false, message: 'Too many demo requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const demoValidator = [
  body('name').trim().notEmpty().withMessage('Your name is required')
    .isLength({ max: 80 }).withMessage('Name is too long'),
  body('restaurant').trim().notEmpty().withMessage('Restaurant name is required')
    .isLength({ max: 120 }).withMessage('Restaurant name is too long'),
  body('city').trim().notEmpty().withMessage('City is required')
    .isLength({ max: 80 }).withMessage('City is too long'),
  body('phone').notEmpty().withMessage('Phone number is required')
    .customSanitizer((v) => String(v).replace(/[\s-]+/g, ''))
    .matches(/^(\+?91|0)?[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('outlets').optional({ checkFalsy: true })
    .isIn(['1', '2-5', '6+']).withMessage('Choose the number of outlets'),
  body('notes').optional({ checkFalsy: true }).trim()
    .isLength({ max: 2000 }).withMessage('Please keep your notes under 2000 characters'),
];

// Public — Business page "Book a demo" form. Stored with the partner applications so the team sees every lead in one place.
router.post('/demo', demoLimiter, demoValidator, validate, async (req, res, next) => {
  try {
    const { name, restaurant, city, phone, outlets, notes } = req.body;
    const request = await PartnerApplication.create({
      source: 'demo-request',
      ownerName: name,
      restaurantName: restaurant,
      city,
      phone,
      outletsRange: outlets || undefined,
      notes: notes || undefined,
    });
    logger.info(`New demo request: ${request._id}`);
    return successResponse(res, 201, 'Thanks! Our team will call you to schedule your demo.', { id: request._id });
  } catch (err) {
    next(err);
  }
});

// Admin — list applications (?status=new&source=demo-request&page=1&limit=20)
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const filter = {};
    if (['new', 'contacted', 'onboarded', 'rejected'].includes(req.query.status)) filter.status = req.query.status;
    if (['partner-form', 'demo-request'].includes(req.query.source)) filter.source = req.query.source;
    const [items, total] = await Promise.all([
      PartnerApplication.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      PartnerApplication.countDocuments(filter),
    ]);
    return paginatedResponse(res, items, page, limit, total);
  } catch (err) {
    next(err);
  }
});

// Admin — update status
router.patch('/:id', protect, authorize('admin'),
  body('status').isIn(['new', 'contacted', 'onboarded', 'rejected']).withMessage('Invalid status'), validate,
  async (req, res, next) => {
    try {
      const application = await PartnerApplication.findByIdAndUpdate(
        req.params.id, { status: req.body.status }, { new: true, runValidators: true }
      );
      if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
      return successResponse(res, 200, 'Status updated', application);
    } catch (err) {
      next(err);
    }
  });

module.exports = router;
