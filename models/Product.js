const { db, nextId } = require('../db/database');

const Product = {
  findByQR: (qr_code) =>
    db.get('products').find({ qr_code }).value(),

  findById: (id) =>
    db.get('products').find({ id: parseInt(id) }).value(),

  getAll: () =>
    db.get('products').sortBy('name').value(),

  getStages: (product_id) =>
    db.get('process_stages').filter({ product_id: parseInt(product_id) }).sortBy('stage_order').value(),

  create: ({ name, metal_type, weight_kg, dimensions, qr_code, material_recipe }) => {
    const id = nextId('products');
    db.get('products').push({
      id, name, metal_type,
      weight_kg: parseFloat(weight_kg),
      dimensions, qr_code,
      material_recipe: material_recipe || [],
      created_at: new Date().toISOString()
    }).write();
    return id;
  },

  update: (id, { name, metal_type, weight_kg, dimensions, material_recipe }) => {
    db.get('products').find({ id: parseInt(id) })
      .assign({ name, metal_type, weight_kg: parseFloat(weight_kg), dimensions, material_recipe: material_recipe || [] })
      .write();
  },

  delete: (id) => {
    db.get('products').remove({ id: parseInt(id) }).write();
    db.get('process_stages').remove({ product_id: parseInt(id) }).write();
  },

  replaceStages: (product_id, stages) => {
    db.get('process_stages').remove({ product_id: parseInt(product_id) }).write();
    stages.forEach((s, i) => {
      const sid = nextId('process_stages');
      db.get('process_stages').push({
        id: sid,
        product_id: parseInt(product_id),
        stage_order: i + 1,
        stage_name: s.stage_name,
        instruction: s.instruction,
        icon: s.icon || '🔧',
        min_temp_c: s.min_temp_c ? parseFloat(s.min_temp_c) : null,
        max_temp_c: s.max_temp_c ? parseFloat(s.max_temp_c) : null,
        duration_min: s.duration_min ? parseInt(s.duration_min) : null,
      }).write();
    });
  },
};

module.exports = Product;
