// ===========================================
// Organization Model
// ===========================================

import mongoose, { Document, Schema, Model } from 'mongoose';
import { IOrganization } from '../../types';

// ===========================================
// Organization Interface
// ===========================================

export interface OrganizationDocument extends IOrganization, Document {
  _id: string;
}

// ===========================================
// Organization Schema
// ===========================================

const OrganizationSchema: Schema<OrganizationDocument> = new Schema({
  name: {
    type: String,
    required: [true, 'Organization name is required'],
    trim: true,
    minlength: [2, 'Organization name must be at least 2 characters'],
    maxlength: [100, 'Organization name must be at most 100 characters'],
  },
  slug: {
    type: String,
    required: [true, 'Organization slug is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'],
    minlength: [2, 'Organization slug must be at least 2 characters'],
    maxlength: [50, 'Organization slug must be at most 50 characters'],
  },
  ownerUserId: {
    type: String,
    required: [true, 'Owner user ID is required'],
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: { createdAt: true, updatedAt: true },
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ===========================================
// Indexes
// ===========================================

OrganizationSchema.index({ slug: 1 }, { unique: true });
OrganizationSchema.index({ ownerUserId: 1 });

// ===========================================
// Pre-save Hooks
// ===========================================

OrganizationSchema.pre<OrganizationDocument>('save', function (next) {
  if (this.isModified('name') && !this.isModified('slug')) {
    // Generate slug from name if not provided
    this.slug = this.name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }
  next();
});

// ===========================================
// Static Methods
// ===========================================

OrganizationSchema.statics.findBySlug = async function (slug: string) {
  return this.findOne({ slug });
};

OrganizationSchema.statics.findByOwner = async function (ownerUserId: string) {
  return this.find({ ownerUserId });
};

// ===========================================
// Instance Methods
// ===========================================

OrganizationSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return {
    ...obj,
    id: obj._id,
  };
};

// ===========================================
// Model
// ===========================================

const Organization: Model<OrganizationDocument> = mongoose.model<OrganizationDocument>(
  'Organization',
  OrganizationSchema
);

export default Organization;
