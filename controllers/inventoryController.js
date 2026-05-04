const Inventory = require('../models/Inventory');

exports.dashboard = (req, res) => {
  const inventory = Inventory.getAll();
  const lowStock = Inventory.getLowStock();
  res.render('inventory', { inventory, lowStock });
};

exports.update = (req, res) => {
  const { id, quantity_tons } = req.body;
  Inventory.update(id, parseFloat(quantity_tons));
  res.redirect('/inventory');
};
