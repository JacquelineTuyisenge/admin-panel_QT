const forge = require('node-forge');

//  verify a signature before returning users
function verifySignature(req, res, next) {
  // Placeholder: logic will go here when serving protobuf
  next();
}

module.exports = verifySignature;
