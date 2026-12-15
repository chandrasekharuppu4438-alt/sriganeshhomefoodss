const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 40, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    teluguName: { type: String, default: '' },
    category: { type: String, required: true, index: true },
    description: { type: String, required: true },
    story: { type: String, default: '' },
    ingredients: [{ type: String }],
    shelfLife: { type: String, default: '6 months' },
    spiceLevel: {
      type: String,
      enum: ['Mild', 'Medium', 'Spicy', 'Fiery'],
      default: 'Medium',
    },
    image: { type: String, required: true },
    variants: { type: [variantSchema], required: true },
    isNonVeg: { type: Boolean, default: false },
    isBestseller: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    batchNote: { type: String, default: 'Fresh small batch crafted in Koppuravuru' },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', teluguName: 'text' });

module.exports = mongoose.model('Product', productSchema);
