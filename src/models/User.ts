import mongoose, { Schema, Document, Model } from 'mongoose';
import Joi from 'joi';

// -------------------
// Mongoose User Model
// -------------------
export interface IUser extends Document {
  email: string;
  first_name?: string;
  last_name?: string;
  password: string;
  role: 'USER' | 'ADMIN' | 'DEV';
  created_at: Date;
  updated_at: Date;
}

// Define Mongoose Schema
const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    first_name: { type: String },
    last_name: { type: String },
    password: { type: String, required: true },
    role: { type: String, enum: ['USER', 'ADMIN', 'DEV'], default: 'USER' },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Export Mongoose model as a named export
export const User: Model<IUser> = mongoose.model<IUser>('User', UserSchema);

// -------------------
// Joi Validation Schemas
// -------------------

// Signup request body validation
export const signupSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  first_name: Joi.string().optional(),
  last_name: Joi.string().optional(),
});

// Login request body validation
export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});
