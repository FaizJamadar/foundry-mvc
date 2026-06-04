const express = require('express');
const router = express.Router();
const productCtrl = require('../controllers/productController');
const adminCtrl = require('../controllers/adminController');
const { requireWorker, requireAdmin } = require('../middleware/auth');

router.get('/', (req, res) => res.redirect('/login'));

// ── Worker Auth ──────────────────────────────────────────────────
router.get('/login', productCtrl.loginPage);
router.post('/login', productCtrl.loginPost);
router.get('/logout', productCtrl.logout);

// ── Worker Routes ────────────────────────────────────────────────
router.get('/worker',                        requireWorker, productCtrl.workerHome);
router.get('/worker/sessions',               requireWorker, productCtrl.workerSessions);
router.get('/worker/inventory',              requireWorker, productCtrl.workerInventory);
router.get('/worker/product/:id',            requireWorker, productCtrl.productDetail);
router.get('/scan/:qr_code',                 requireWorker, productCtrl.scanQR);
router.get('/worker/session/:id',            requireWorker, productCtrl.getSession);
router.post('/worker/session/complete-stage',requireWorker, productCtrl.completeStage);

// ── Admin Auth ───────────────────────────────────────────────────
router.get('/admin/login',  adminCtrl.loginPage);
router.post('/admin/login', adminCtrl.loginPost);
router.get('/admin/logout', adminCtrl.logout);

// ── API (heartbeat + offline sync) ──────────────────────────────
router.post('/api/heartbeat',   requireWorker, productCtrl.heartbeat);
router.post('/api/offline-sync',requireWorker, productCtrl.offlineSync);

// ── Admin Routes ─────────────────────────────────────────────────
router.get('/admin',                    requireAdmin, adminCtrl.dashboard);
router.get('/admin/sessions',           requireAdmin, adminCtrl.sessionsPage);
router.get('/admin/inventory',          requireAdmin, adminCtrl.inventoryPage);
router.post('/admin/inventory/update',  requireAdmin, adminCtrl.inventoryUpdate);
router.get('/admin/parts',              requireAdmin, adminCtrl.partsPage);
router.get('/admin/parts/new',          requireAdmin, adminCtrl.newPartForm);
router.post('/admin/parts/new',         requireAdmin, adminCtrl.createPart);
router.get('/admin/parts/:id/edit',     requireAdmin, adminCtrl.editPartForm);
router.post('/admin/parts/:id/edit',    requireAdmin, adminCtrl.updatePart);
router.post('/admin/parts/:id/delete',  requireAdmin, adminCtrl.deletePart);
router.get('/admin/alerts',              requireAdmin, adminCtrl.alertsPage);
router.post('/admin/alerts/:id/resolve', requireAdmin, adminCtrl.resolveAlert);
router.get('/admin/sustainability',     requireAdmin, adminCtrl.sustainabilityPage);
router.get('/admin/reports',            requireAdmin, adminCtrl.reportsPage);
router.get('/admin/qrcodes',            requireAdmin, adminCtrl.qrPage);

module.exports = router;
