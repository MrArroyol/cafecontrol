import mongoose from 'mongoose';

const CustomizationChoiceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  priceModifier: { type: Number, default: 0 }
});

const CustomizationGroupTemplateSchema = new mongoose.Schema({
  templateName: { // A name for the template itself, e.g., "Salsas Comunes"
    type: String,
    required: true,
    unique: true
  },
  groupName: { // The name that will be displayed to the customer, e.g., "Elige tu Salsa"
    type: String, 
    required: true 
  },
  selectionType: { 
    type: String, 
    enum: ['checkbox', 'radio'], 
    required: true 
  },
  choices: [CustomizationChoiceSchema]
}, { timestamps: true });

export default mongoose.models.CustomizationGroupTemplate || mongoose.model('CustomizationGroupTemplate', CustomizationGroupTemplateSchema);
