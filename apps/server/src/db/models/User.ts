// ===========================================
// User Model
// ===========================================

import mongoose, { Document, Schema, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser, UserRole } from '../../types';

// ===========================================
// User Interface
// ===========================================

export interface UserDocument extends IUser, Document {
  _id: string;
  comparePassword: (password: string) => Promise<boolean>;
}

// ===========================================
// User Schema
// ===========================================

const UserSchema: Schema<UserDocument> = new Schema({
  organizationId: {
    type: String,
    required: [true, 'Organization ID is required'],
    ref: 'Organization',
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name must be at most 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required'],
    select: false, // Never return password hash in queries
  },
  role: {
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.admin,
  },
  isActive: {
    type: Boolean,
    default: true,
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

UserSchema.index({ organizationId: 1 });
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ organizationId: 1, email: 1 }, { unique: true });

// ===========================================
// Pre-save Hooks
// ===========================================

UserSchema.pre<UserDocument>('save', async function (next) {
  // Only hash password if it's modified
  if (this.isModified('passwordHash')) {
    try {
      const salt = await bcrypt.genSalt(12);
      this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    } catch (error) {
      next(error as Error);
    }
  }
  next();
});

// ===========================================
// Instance Methods
// ===========================================

UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return bcrypt.compare(password, this.passwordHash);
};

UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  delete obj.passwordHash;
  return {
    ...obj,
    id: obj._id,
  };
};

// ===========================================
// Static Methods
// ===========================================

UserSchema.statics.findByEmail = async function (email: string) {
  return this.findOne({ email }).select('+passwordHash');
};

UserSchema.statics.findByOrganization = async function (organizationId: string) {
  return this.find({ organizationId });
};

UserSchema.statics.findByEmailAndOrganization = async function (email: string, organizationId: string) {
  return this.findOne({ email, organizationId }).select('+passwordHash');
};

// ===========================================
// Model
// ===========================================

const User: Model<UserDocument> = mongoose.model<UserDocument>('User', UserSchema);

export default User;
