const Joi = require('joi');

const validateScrapeRequest = (req, res, next) => {
  const schema = Joi.object({
    url: Joi.string().uri().required(),
    selector: Joi.string().optional(),
    table_selector: Joi.string().optional(),
    width: Joi.number().integer().min(100).max(4000).optional(),
    height: Joi.number().integer().min(100).max(4000).optional(),
    fullPage: Joi.boolean().optional()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation error',
      details: error.details.map(detail => detail.message)
    });
  }

  next();
};

const validateUserRequest = (req, res, next) => {
  const schema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    password: Joi.string().min(6).max(100).required(),
    plan: Joi.string().valid('basic', 'premium', 'enterprise').optional()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation error',
      details: error.details.map(detail => detail.message)
    });
  }

  next();
};

const validateBulkUserRequest = (req, res, next) => {
  const schema = Joi.object({
    count: Joi.number().integer().min(1).max(1000).required(),
    prefix: Joi.string().alphanum().min(1).max(20).optional(),
    plan: Joi.string().valid('basic', 'premium', 'enterprise').optional()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation error',
      details: error.details.map(detail => detail.message)
    });
  }

  next();
};

module.exports = {
  validateScrapeRequest,
  validateUserRequest,
  validateBulkUserRequest
};
