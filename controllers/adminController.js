const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const WorkSession = require('../models/WorkSession');
const Worker = require('../models/Worker');
const Alert = require('../models/Alert');
const { db } = require('../db/database');
const QRCode = require('qrcode');

exports.loginPage = (req, res) => res.render('admin/login');

exports.loginPost = (req, res) => {
  if (req.body.pin === '0000') {
    req.session.role = 'admin';
    return res.redirect('/admin');
  }
  res.render('admin/login', { error: 'Wrong PIN. Try again.' });
};

exports.logout = (req, res) => { req.session.destroy(); res.redirect('/admin/login'); };

function enrichSessions(sessions) {
  return sessions.map(s => ({
    ...s,
    product: Product.findById(s.product_id),
    totalStages: Product.getStages(s.product_id).length,
  }));
}

exports.dashboard = (req, res) => {
  const products = Product.getAll();
  const inventory = Inventory.getAll();
  const lowStock = Inventory.getLowStock();
  const sessions = enrichSessions(WorkSession.getAll(20));
  const inactiveSessions = enrichSessions(WorkSession.getInactive(5));
  const unresolvedAlerts = Alert.getUnresolved();
  res.render('admin/dashboard', { products, inventory, lowStock, sessions, inactiveSessions, unresolvedAlerts, page: 'dashboard' });
};

exports.sessionsPage = (req, res) => {
  const sessions = enrichSessions(WorkSession.getAll(100));
  res.render('admin/sessions', { sessions, page: 'sessions' });
};

exports.inventoryPage = (req, res) => {
  const inventory = Inventory.getAll();
  const lowStock = Inventory.getLowStock();
  res.render('admin/inventory', { inventory, lowStock, page: 'inventory' });
};

exports.inventoryUpdate = (req, res) => {
  const { id, quantity_tons } = req.body;
  Inventory.update(id, parseFloat(quantity_tons));
  res.redirect('/admin/inventory');
};

exports.partsPage = (req, res) => {
  const products = Product.getAll().map(p => ({ ...p, stages: Product.getStages(p.id) }));
  res.render('admin/parts', { products, page: 'parts' });
};

exports.newPartForm = (req, res) => {
  res.render('admin/part-form', { product: null, stages: [], page: 'parts', error: null });
};

exports.createPart = (req, res) => {
  const { name, metal_type, weight_kg, dimensions, qr_code, stages } = req.body;
  if (Product.findByQR(qr_code)) {
    const stagesArr = parseStages(stages);
    return res.render('admin/part-form', { product: { name, metal_type, weight_kg, dimensions, qr_code }, stages: stagesArr, page: 'parts', error: 'QR code already exists. Use a unique code.' });
  }
  const id = Product.create({ name, metal_type, weight_kg, dimensions, qr_code });
  Product.replaceStages(id, parseStages(stages));
  res.redirect('/admin/parts');
};

exports.editPartForm = (req, res) => {
  const product = Product.findById(req.params.id);
  if (!product) return res.redirect('/admin/parts');
  const stages = Product.getStages(product.id);
  res.render('admin/part-form', { product, stages, page: 'parts', error: null });
};

exports.updatePart = (req, res) => {
  const { name, metal_type, weight_kg, dimensions, stages } = req.body;
  const id = req.params.id;
  Product.update(id, { name, metal_type, weight_kg, dimensions });
  Product.replaceStages(id, parseStages(stages));
  res.redirect('/admin/parts');
};

exports.deletePart = (req, res) => {
  Product.delete(req.params.id);
  res.redirect('/admin/parts');
};

function parseStages(raw) {
  if (!raw) return [];
  // Express gives arrays when multiple fields share same name
  const names = [].concat(raw.stage_name || []);
  return names.map((_, i) => ({
    stage_name:  [].concat(raw.stage_name)[i]  || '',
    instruction: [].concat(raw.instruction)[i] || '',
    icon:        [].concat(raw.icon)[i]        || '🔧',
    min_temp_c:  [].concat(raw.min_temp_c)[i]  || null,
    max_temp_c:  [].concat(raw.max_temp_c)[i]  || null,
    duration_min:[].concat(raw.duration_min)[i]|| null,
  })).filter(s => s.stage_name.trim());
}

exports.alertsPage = (req, res) => {
  const alerts = Alert.getAll().map(a => ({
    ...a,
    product: Product.findById(a.product_id),
  }));
  res.render('admin/alerts', { alerts, page: 'alerts' });
};

exports.resolveAlert = (req, res) => {
  Alert.resolve(req.params.id);
  res.redirect('/admin/alerts');
};

exports.sustainabilityPage = (req, res) => {
  const allSessions = WorkSession.getAll(500)
    .filter(s => s.status === 'completed' && s.finished_weight != null)
    .map(s => ({
      ...s,
      product: Product.findById(s.product_id),
    }));

  // Overall yield
  const totalFinished = allSessions.reduce((a, s) => a + (s.finished_weight || 0), 0);
  const totalScrap    = allSessions.reduce((a, s) => a + (s.scrap_weight    || 0), 0);
  const totalInput    = totalFinished + totalScrap;
  const overallYield  = totalInput > 0 ? parseFloat(((totalFinished / totalInput) * 100).toFixed(1)) : null;
  const recycledTons  = parseFloat((totalScrap / 1000).toFixed(3));

  // Per-part yield
  const products = Product.getAll();
  const partYield = products.map(p => {
    const ps = allSessions.filter(s => s.product_id === p.id);
    const fin  = ps.reduce((a, s) => a + (s.finished_weight || 0), 0);
    const scr  = ps.reduce((a, s) => a + (s.scrap_weight    || 0), 0);
    const inp  = fin + scr;
    return {
      ...p,
      runs: ps.length,
      avg_yield: inp > 0 ? parseFloat(((fin / inp) * 100).toFixed(1)) : null,
      total_scrap_kg: parseFloat(scr.toFixed(2)),
    };
  }).filter(p => p.runs > 0);

  // Per-worker yield
  const workers = Worker.getAll();
  const workerYield = workers.map(w => {
    const ws = allSessions.filter(s => s.worker_id === w.id);
    const fin = ws.reduce((a, s) => a + (s.finished_weight || 0), 0);
    const scr = ws.reduce((a, s) => a + (s.scrap_weight    || 0), 0);
    const inp = fin + scr;
    return {
      ...w,
      runs: ws.length,
      avg_yield: inp > 0 ? parseFloat(((fin / inp) * 100).toFixed(1)) : null,
    };
  }).filter(w => w.runs > 0);

  // Top sessions (green leaf eligible: yield >= 90%)
  const topSessions = allSessions
    .filter(s => s.yield_pct != null)
    .sort((a, b) => b.yield_pct - a.yield_pct)
    .slice(0, 20);

  res.render('admin/sustainability', {
    overallYield, totalFinished, totalScrap, recycledTons,
    partYield, workerYield, topSessions,
    totalSessions: allSessions.length,
    page: 'sustainability'
  });
};

exports.reportsPage = (req, res) => {
  const allSessions = enrichSessions(WorkSession.getAll(200));
  const workers = Worker.getAll();

  // Per-worker stats
  const workerStats = workers.map(w => {
    const ws = allSessions.filter(s => s.worker_id === w.id);
    return {
      ...w,
      total: ws.length,
      completed: ws.filter(s => s.status === 'completed').length,
      active: ws.filter(s => s.status === 'in_progress').length,
    };
  });

  // Per-part stats
  const products = Product.getAll();
  const partStats = products.map(p => {
    const ps = allSessions.filter(s => s.product_id === p.id);
    return {
      ...p,
      total: ps.length,
      completed: ps.filter(s => s.status === 'completed').length,
    };
  });

  const totalCompleted = allSessions.filter(s => s.status === 'completed').length;
  const totalActive = allSessions.filter(s => s.status === 'in_progress').length;

  res.render('admin/reports', { workerStats, partStats, totalCompleted, totalActive, page: 'reports' });
};

exports.qrPage = async (req, res) => {
  const products = Product.getAll();
  const qrCodes = await Promise.all(products.map(async p => {
    const url = `${req.protocol}://${req.get('host')}/scan/${p.qr_code}`;
    const qrDataUrl = await QRCode.toDataURL(url, { width: 200, margin: 1 });
    return { ...p, qrDataUrl, url };
  }));
  res.render('admin/qrcodes', { qrCodes, page: 'qrcodes' });
};
