// Every error ends up here and leaves as the same JSON shape:
// { success: false, message, errors: { fieldName: message } }
function errorHandler(error, req, res, next) {
  let status = error.status || 500;
  let message = error.message;
  let errors = error.errors;

  if (error.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.fromEntries(Object.entries(error.errors).map(([field, e]) => [field, e.message]));
  } else if (error.code === 11000) {
    status = 409;
    message = 'Duplicate entry: this defect is already reported at that spot';
    errors = { km: 'An unresolved defect of this category already exists here' };
  } else if (error.type === 'entity.parse.failed') {
    message = 'The request body is not valid JSON';
  } else if (status === 500) {
    console.error(error);
    message = 'Something went wrong on the server';
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
}

module.exports = errorHandler;
