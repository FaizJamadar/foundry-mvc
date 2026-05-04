const { db } = require('../db/database');

const Product = {
  findByQR: (qr_code) =>
    db.get('products').find({ qr_code }).value(),

  findById: (id) =>
    db.get('products').find({ id: parseInt(id) }).value(),

  getAll: () =>
    db.get('products').sortBy('name').value(),

  getStages: (product_id) =>
    db.get('process_stages').filter({ product_id: parseInt(product_id) }).sortBy('stage_order').value(),

  getStageById: (stage_id) =>
    db.get('process_stages').find({ id: parseInt(stage_id) }).value(),
};

module.exports = Product;
