import mongoose from 'mongoose';

// Para opciones como "pastor", "asada", o extras como "queso extra"
const CustomizationChoiceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  priceModifier: { type: Number, default: 0 } // Costo extra por esta opción
});

// Agrupa las opciones, ej: "Elige tu carne" o "Agrega extras"
const CustomizationGroupSchema = new mongoose.Schema({
  groupName: { type: String, required: true },
  selectionType: { type: String, enum: ['checkbox', 'radio'], required: true },
  choices: [CustomizationChoiceSchema]
});

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  imageUrls: [{ type: String }],
  isAvailable: { type: Boolean, default: true },
  availability: {
    type: [String],
    enum: ['morning', 'afternoon']
  },
  category: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  
  // --- TU SUGERENCIA IMPLEMENTADA AQUÍ ---
  // Ingredientes que el producto siempre lleva pero se pueden quitar
  standardIngredients: [{
    name: { type: String, required: true }, // ej: "Lechuga", "Jitomate"
    isDynamic: { type: Boolean, default: true }, // true si el cliente puede quitarlo
    description: { type: String } // Descripción breve para ingredientes estáticos
  }],
  
  // Para personalizaciones más complejas
  customizationGroups: [CustomizationGroupSchema]

}, { timestamps: true });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
