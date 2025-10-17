const Joi = require('joi');

const updateUserSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.empty": "Email is required",
    "string.email": "Invalid email format"
  })
});

function validateUpdateUser(data) {
  return updateUserSchema.validate(data);
}

module.exports = validateUpdateUser;
