import mongoose from 'mongoose';

const InventorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  // Almacena el nombre de la variante (ej. "Carne", "Pollo") para facilitar la gestión.
  // Para productos sin variantes, se puede usar un valor por defecto como "default".
  variantName: {
    type: String,
    required: true,
    default: 'default'
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
  },
  // La fecha para la cual este inventario es válido (sin la hora).
  date: {
    type: String, // Formato YYYY-MM-DD
    required: true,
  },
});

// Asegura que una variante de producto solo pueda tener una entrada de inventario por día.
InventorySchema.index({ product: 1, variantName: 1, date: 1 }, { unique: true });

export default mongoose.models.Inventory || mongoose.model('Inventory', InventorySchema);
