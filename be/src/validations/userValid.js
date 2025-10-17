const Joi = require('joi');

const userSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.empty": "Email is required",
    "string.email": "Invalid email format"
  }),
  role: Joi.string().valid('admin', 'user', 'guest').required().messages({
    "any.only": "Role must be either 'admin', 'guest' 'user'",
    "string.empty": "Role is required"
  }),
  status: Joi.string().valid('active', 'inactive').required().messages({
    "any.only": "Status must be 'active' or 'inactive'",
    "string.empty": "Status is required"
  })
});

function validateUser(data) {
  return userSchema.validate(data);
}

module.exports = validateUser;
