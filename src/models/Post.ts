import mongoose, { Schema, Document, Model } from 'mongoose';
import Joi from 'joi';
import { IUser } from './User';

// -------------------
// Mongoose Post Model
// -------------------
export interface IPost extends Document {
  content: string;
  created_by: IUser['_id']; // Reference to User
  view_count: number;
  created_at: Date;
  updated_at: Date;
}

// Define Mongoose Schema
const PostSchema = new Schema<IPost>(
  {
    content: { type: String, required: true },
    created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    view_count: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Export Mongoose model as named export
export const Post: Model<IPost> = mongoose.model<IPost>('Post', PostSchema);

// -------------------
// Joi Validation Schemas
// -------------------
export const postCreateSchema = Joi.object({
  content: Joi.string().required(),
});
