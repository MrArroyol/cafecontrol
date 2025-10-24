import mongoose from 'mongoose';

const OrderedProductSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  // Guarda una copia del precio al momento de la orden
  priceAtOrder: Number,
  // Guarda las personalizaciones elegidas por el cliente
  selectedCustomizations: mongoose.Schema.Types.Mixed, 
});

const OrderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [OrderedProductSchema],
  totalPrice: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['recibido', 'en preparación', 'entregado', 'cancelado'],
    default: 'recibido',
  },
  specialInstructions: {
    type: String,
    trim: true,
  },
  stripePaymentIntentId: {
    type: String,
  },
  mercadoPagoPaymentId: {
    type: String,
  },
  paymentMethod: {
    type: String,
    enum: ['stripe', 'mercado_pago', 'cash', 'terminal'],
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending',
  },
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
