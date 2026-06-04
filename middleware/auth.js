function requireWorker(req, res, next) {
  if (req.session && req.session.role === 'worker') return next();
  res.redirect('/login');
}

function requireAdmin(req, res, next) {
  if (req.session && req.session.role === 'admin') return next();
  res.redirect('/admin/login');
}

module.exports = { requireWorker, requireAdmin };
