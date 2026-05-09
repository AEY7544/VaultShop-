const csrf = require('csurf');

const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    sameSite: true
  }
});

// Attach a second frontend-readable token cookie for JavaScript clients.
const attachCsrfToken = (req, res, next) => {
  try {
    const token = req.csrfToken();
    res.cookie('XSRF-TOKEN', token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });
    res.locals.csrfToken = token;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { csrfProtection, attachCsrfToken };