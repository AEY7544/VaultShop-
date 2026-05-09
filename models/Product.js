const mongoose = require('mongoose');
const sanitizeHtml = require('sanitize-html');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  imageUrl: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Sanitize fields before saving to prevent XSS
productSchema.pre('save', function(next) {
  if (this.isModified('description')) {
    this.description = sanitizeHtml(this.description, {
      allowedTags: ['b', 'i', 'em', 'strong', 'p', 'br'],
      allowedAttributes: {}
    });
  }

  if (this.isModified('name')) {
    this.name = sanitizeHtml(this.name, {
      allowedTags: [],
      allowedAttributes: {}
    });
  }

  if (this.isModified('category')) {
    this.category = sanitizeHtml(this.category, {
      allowedTags: [],
      allowedAttributes: {}
    });
  }

  next();
});

module.exports = mongoose.model('Product', productSchema);