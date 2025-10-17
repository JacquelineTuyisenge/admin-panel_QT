const validateUpdateUser = require('../validations/updateUserValid');

function updateUserValidationMiddleware(req, res, next) {
  const { error } = validateUpdateUser(req.body);

  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  next();
}

module.exports = updateUserValidationMiddleware;
