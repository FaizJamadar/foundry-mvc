const Product = require('../models/Product');
const WorkSession = require('../models/WorkSession');
const QRCode = require('qrcode');

exports.home = (req, res) => {
  const products = Product.getAll();
  res.render('home', { products });
};

exports.scanQR = (req, res) => {
  const { qr_code } = req.params;
  const product = Product.findByQR(qr_code);
  if (!product) return res.status(404).render('error', { message: 'Part not found. Check QR code.' });

  const stages = Product.getStages(product.id);
  const worker_id = req.query.worker || 'W-' + Date.now();
  const session = WorkSession.create(product.id, worker_id);

  res.redirect(`/session/${session.lastInsertRowid}`);
};

exports.getSession = (req, res) => {
  const session = WorkSession.getById(req.params.id);
  if (!session) return res.status(404).render('error', { message: 'Session not found.' });

  const product = Product.findById(session.product_id);
  const stages = Product.getStages(product.id);
  const completedIds = WorkSession.getCompletedStages(session.id);
  const currentStage = stages[session.current_stage - 1] || null;

  res.render('session', { session, product, stages, currentStage, completedIds });
};

exports.completeStage = (req, res) => {
  const { session_id, stage_id } = req.body;
  const session = WorkSession.getById(session_id);
  const product = Product.findById(session.product_id);
  const stages = Product.getStages(product.id);

  WorkSession.completeStage(session_id, stage_id);

  const updatedSession = WorkSession.getById(session_id);
  if (updatedSession.current_stage > stages.length) {
    WorkSession.complete(session_id);
  }

  res.redirect(`/session/${session_id}`);
};

exports.productDetail = (req, res) => {
  const product = Product.findById(req.params.id);
  if (!product) return res.status(404).render('error', { message: 'Product not found.' });
  const stages = Product.getStages(product.id);
  res.render('product', { product, stages });
};

exports.generateQR = async (req, res) => {
  const { qr_code } = req.params;
  const url = `${req.protocol}://${req.get('host')}/scan/${qr_code}`;
  const qrDataUrl = await QRCode.toDataURL(url, { width: 300, margin: 2 });
  res.render('qr', { qr_code, qrDataUrl, url });
};
