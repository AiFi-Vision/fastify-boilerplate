// src/models/Outbox.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IOutbox extends Document {
  journalId: string;
  payload: any;             // JSON object to send
  status: 'pending' | 'success' | 'failed';
  retries: number;
  lastAttempt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const OutboxSchema = new Schema<IOutbox>(
  {
    journalId: { type: String, required: true, unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    retries: { type: Number, default: 0 },
    lastAttempt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Outbox = mongoose.model<IOutbox>('Outbox', OutboxSchema);
