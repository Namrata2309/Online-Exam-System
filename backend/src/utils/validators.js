// src/utils/validators.js
const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('student', 'teacher', 'admin').optional()
});

const examSchema = Joi.object({
  title: Joi.string().min(3).max(255).required(),
  description: Joi.string().optional(),
  time_limit_seconds: Joi.number().min(60).required(),
  start_time: Joi.date().required(),
  end_time: Joi.date().min(Joi.ref('start_time')).required(),
  settings: Joi.object().optional()
});

const questionSchema = Joi.object({
  type: Joi.string().valid('mcq', 'true_false', 'short_answer', 'numeric', 'essay').required(),
  stem: Joi.string().required(),
  options: Joi.array().optional(),
  max_score: Joi.number().min(0).optional(),
  metadata: Joi.object().optional()
});

const responseSchema = Joi.object({
  question_id: Joi.string().uuid().required(),
  response: Joi.any().required()
});

const validate = (schema, data) => {
  const { error, value } = schema.validate(data, { abortEarly: false });
  if (error) {
    const messages = error.details.map(d => d.message).join(', ');
    throw new Error(messages);
  }
  return value;
};

module.exports = {
  registerSchema,
  examSchema,
  questionSchema,
  responseSchema,
  validate
};
