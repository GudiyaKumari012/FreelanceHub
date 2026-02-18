const mongoose = require('mongoose');

const gigSchema = new mongoose.Schema(
  {
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Web Development',
        'Mobile Development',
        'Design & Creative',
        'Writing & Translation',
        'Digital Marketing',
        'Video & Animation',
        'Music & Audio',
        'Data & Analytics',
        'Business',
        'Other',
      ],
    },
    price: { type: Number, required: true, min: 5 },
    deliveryTime: { type: Number, required: true, min: 1 }, // in days
    revisions: { type: Number, default: 1 },
    features: [{ type: String }],
    images: [{ type: String }],
    tags: [{ type: String }],
    totalStars: { type: Number, default: 0 },
    starNumber: { type: Number, default: 0 },
    sales: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Virtual for average rating
gigSchema.virtual('avgRating').get(function () {
  if (this.starNumber === 0) return 0;
  return (this.totalStars / this.starNumber).toFixed(1);
});

gigSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Gig', gigSchema);
