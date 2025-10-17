const validateUser = require('../validations/userValid');

function userValidationMiddleware(req, res, next) {
  const { error } = validateUser(req.body);

  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  next();
}

module.exports = userValidationMiddleware;
