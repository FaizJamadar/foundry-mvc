const express = require('express');
const router = express.Router();
const productCtrl = require('../controllers/productController');
const inventoryCtrl = require('../controllers/inventoryController');

router.get('/', productCtrl.home);
router.get('/scan/:qr_code', productCtrl.scanQR);
router.get('/session/:id', productCtrl.getSession);
router.post('/session/complete-stage', productCtrl.completeStage);
router.get('/product/:id', productCtrl.productDetail);
router.get('/qr/:qr_code', productCtrl.generateQR);
router.get('/inventory', inventoryCtrl.dashboard);
router.post('/inventory/update', inventoryCtrl.update);

module.exports = router;
