const Product = require('../models/Product');
const WorkSession = require('../models/WorkSession');
const Worker = require('../models/Worker');
const Inventory = require('../models/Inventory');
const Alert = require('../models/Alert');

exports.loginPage = (req, res) => {
  const workers = Worker.getAll();
  res.render('worker/login', { workers });
};

exports.loginPost = (req, res) => {
  const { worker_id, pin } = req.body;
  const worker = Worker.findById(worker_id);
  if (!worker || worker.pin !== pin) {
    return res.render('worker/login', { workers: Worker.getAll(), error: 'Wrong PIN. Please try again.' });
  }
  req.session.role = 'worker';
  req.session.worker_id = worker.id;
  req.session.worker_name = worker.name;
  res.redirect('/worker');
};

exports.logout = (req, res) => { req.session.destroy(); res.redirect('/login'); };

exports.workerHome = (req, res) => {
  const products = Product.getAll();
  res.render('worker/home', { products, workerName: req.session.worker_name });
};

exports.workerSessions = (req, res) => {
  const sessions = WorkSession.getByWorker(req.session.worker_id).map(s => ({
    ...s,
    product: Product.findById(s.product_id),
    totalStages: Product.getStages(s.product_id).length,
  }));
  res.render('worker/sessions', { sessions, workerName: req.session.worker_name });
};

exports.workerInventory = (req, res) => {
  const inventory = Inventory.getAll();
  const lowStock = Inventory.getLowStock();
  res.render('worker/inventory', { inventory, lowStock, workerName: req.session.worker_name });
};

exports.scanQR = (req, res) => {
  const product = Product.findByQR(req.params.qr_code);
  if (!product) return res.status(404).render('error', { message: 'Part not found. Check QR code.' });
  const session = WorkSession.create(product.id, req.session.worker_id, req.session.worker_name);
  res.redirect(`/worker/session/${session.lastInsertRowid}`);
};

exports.getSession = (req, res) => {
  const session = WorkSession.getById(req.params.id);
  if (!session) return res.status(404).render('error', { message: 'Session not found.' });
  const product = Product.findById(session.product_id);
  const stages = Product.getStages(product.id);
  const completedIds = WorkSession.getCompletedStages(session.id);
  const currentStage = stages[session.current_stage - 1] || null;
  res.render('worker/session', { session, product, stages, currentStage, completedIds, workerName: req.session.worker_name });
};

exports.completeStage = (req, res) => {
  const { session_id, stage_id, reported_temp, finished_weight, scrap_weight } = req.body;
  const session = WorkSession.getById(session_id);
  const product = Product.findById(session.product_id);
  const stages = Product.getStages(product.id);
  const stage = stages.find(s => s.id === parseInt(stage_id));

  // High-temp alert
  if (reported_temp && stage && stage.max_temp_c) {
    const temp = parseFloat(reported_temp);
    if (temp > stage.max_temp_c) {
      Alert.create({
        type: 'HIGH_TEMP',
        session_id: parseInt(session_id),
        worker_id: session.worker_id,
        worker_name: session.worker_name,
        product_id: session.product_id,
        message: `High temp alert: ${temp}°C at "${stage.stage_name}" (max: ${stage.max_temp_c}°C) on ${product.name}`
      });
    }
  }

  WorkSession.completeStage(session_id, stage_id);
  const updated = WorkSession.getById(session_id);

  if (updated.current_stage > stages.length) {
    // Complete session with weight data
    WorkSession.complete(session_id, { finished_weight, scrap_weight });

    // Recycle scrap back into inventory
    const sw = parseFloat(scrap_weight);
    if (!isNaN(sw) && sw > 0) {
      Inventory.addRecycled(sw / 1000); // convert kg → tons
    }

    // Auto-deduct inventory based on material recipe
    const recipe = product.material_recipe || [];
    recipe.forEach(({ material_name, amount_tons }) => {
      const result = Inventory.deduct(material_name, amount_tons);
      if (result.success && result.isLow) {
        Alert.create({
          type: 'LOW_STOCK',
          session_id: parseInt(session_id),
          worker_id: session.worker_id,
          worker_name: session.worker_name,
          product_id: session.product_id,
          message: `Low stock: "${result.item.material_name}" dropped to ${result.item.quantity_tons.toFixed(2)}t after completing ${product.name}`
        });
      }
    });
  }

  res.redirect(`/worker/session/${session_id}`);
};

exports.productDetail = (req, res) => {
  const product = Product.findById(req.params.id);
  if (!product) return res.status(404).render('error', { message: 'Product not found.' });
  const stages = Product.getStages(product.id);
  res.render('worker/product', { product, stages, workerName: req.session.worker_name });
};

// ── API Endpoints ─────────────────────────────────────────────────

// Heartbeat — called every 30s from session page
exports.heartbeat = (req, res) => {
  const { session_id } = req.body;
  if (session_id) WorkSession.heartbeat(session_id);
  res.json({ ok: true });
};

// Offline sync — receives queued stage completions from IndexedDB
exports.offlineSync = (req, res) => {
  const { completions } = req.body; // [{ session_id, stage_id, reported_temp }]
  if (!Array.isArray(completions)) return res.status(400).json({ error: 'Invalid payload' });

  const results = [];
  completions.forEach(c => {
    try {
      const session = WorkSession.getById(c.session_id);
      if (!session || session.status === 'completed') return;
      const product = Product.findById(session.product_id);
      const stages = Product.getStages(product.id);
      const alreadyDone = WorkSession.getCompletedStages(c.session_id);
      if (alreadyDone.includes(parseInt(c.stage_id))) return;

      WorkSession.completeStage(c.session_id, c.stage_id);
      const updated = WorkSession.getById(c.session_id);
      if (updated.current_stage > stages.length) {
        WorkSession.complete(c.session_id);
        const recipe = product.material_recipe || [];
        recipe.forEach(({ material_name, amount_tons }) => {
          const result = Inventory.deduct(material_name, amount_tons);
          if (result.success && result.isLow) {
            Alert.create({
              type: 'LOW_STOCK', session_id: c.session_id,
              worker_id: session.worker_id, worker_name: session.worker_name,
              product_id: session.product_id,
              message: `Low stock: "${result.item.material_name}" at ${result.item.quantity_tons.toFixed(2)}t after syncing ${product.name}`
            });
          }
        });
      }
      results.push({ stage_id: c.stage_id, synced: true });
    } catch (e) {
      results.push({ stage_id: c.stage_id, synced: false, error: e.message });
    }
  });

  res.json({ ok: true, results });
};
