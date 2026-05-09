const morgan = require('morgan');

// Custom Morgan format for security logging
const securityLogger = morgan((tokens, req, res) => {
  return [
    tokens.method(req, res),
    tokens.url(req, res),
    tokens.status(req, res),
    tokens.res(req, res, 'content-length'), '-',
    tokens['response-time'](req, res), 'ms',
    '- User:', req.user ? req.user.id : 'Anonymous',
    '- IP:', tokens['remote-addr'](req, res)
  ].join(' ');
}, {
  stream: process.stdout,
  skip: (req, res) => {
    const url = req.originalUrl || req.url;
    return url.match(/\.(css|js|png|jpg|jpeg|gif|svg|ico)$/i);
  }
});

module.exports = securityLogger;