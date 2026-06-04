const { db } = require('../db/database');

const Inventory = {
  getAll: () =>
    db.get('inventory').sortBy('material_name').value(),

  getLowStock: () =>
    db.get('inventory').filter(i => i.quantity_tons <= i.min_threshold_tons).value(),

  findByName: (material_name) =>
    db.get('inventory').find({ material_name }).value(),

  update: (id, quantity_tons) => {
    db.get('inventory')
      .find({ id: parseInt(id) })
      .assign({ quantity_tons, updated_at: new Date().toISOString() })
      .write();
  },

  // Add scrap back as Recycled Material
  addRecycled: (amount_tons) => {
    const name = 'Recycled Material';
    const existing = db.get('inventory').find({ material_name: name }).value();
    if (existing) {
      const newQty = parseFloat((existing.quantity_tons + amount_tons).toFixed(3));
      db.get('inventory').find({ material_name: name })
        .assign({ quantity_tons: newQty, updated_at: new Date().toISOString() }).write();
    } else {
      const { nextId } = require('../db/database');
      const id = nextId('inventory');
      db.get('inventory').push({
        id, material_name: name,
        quantity_tons: parseFloat(amount_tons.toFixed(3)),
        min_threshold_tons: 0,
        updated_at: new Date().toISOString()
      }).write();
    }
  },

  // Deduct material by name, returns { success, isLow, item }
  deduct: (material_name, amount_tons) => {
    const item = db.get('inventory').find({ material_name }).value();
    if (!item) return { success: false };
    const newQty = Math.max(0, parseFloat((item.quantity_tons - amount_tons).toFixed(3)));
    db.get('inventory').find({ material_name })
      .assign({ quantity_tons: newQty, updated_at: new Date().toISOString() })
      .write();
    const updated = db.get('inventory').find({ material_name }).value();
    return { success: true, isLow: updated.quantity_tons <= updated.min_threshold_tons, item: updated };
  },
};

module.exports = Inventory;
