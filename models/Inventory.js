const { db } = require('../db/database');

const Inventory = {
  getAll: () =>
    db.get('inventory').sortBy('material_name').value(),

  getLowStock: () =>
    db.get('inventory').filter(i => i.quantity_tons <= i.min_threshold_tons).value(),

  update: (id, quantity_tons) => {
    db.get('inventory')
      .find({ id: parseInt(id) })
      .assign({ quantity_tons, updated_at: new Date().toISOString() })
      .write();
  },
};

module.exports = Inventory;
