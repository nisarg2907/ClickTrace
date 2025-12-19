import mongoose, { Schema, Model } from 'mongoose';
import { EventDocument, EventType } from '../types/event.js';

/**
 * Event Schema
 * Stores user interaction events (page views and clicks)
 */
const eventSchema = new Schema<EventDocument>(
  {
    sessionId: {
      type: String,
      required: true,
      index: true, // Indexed for fast session queries
    },
    type: {
      type: String,
      required: true,
      enum: ['page_view', 'click'] as EventType[],
    },
    pageUrl: {
      type: String,
      required: true,
      index: true, // Indexed for heatmap queries
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
      index: true, // Indexed for time-based queries
    },
    metadata: {
      x: {
        type: Number,
        required: function (this: EventDocument) {
          return this.type === 'click';
        },
      },
      y: {
        type: Number,
        required: function (this: EventDocument) {
          return this.type === 'click';
        },
      },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Compound indexes for common query patterns
eventSchema.index({ sessionId: 1, timestamp: 1 }); // Session events ordered by time
eventSchema.index({ pageUrl: 1, type: 1 }); // Heatmap queries

export const Event: Model<EventDocument> = mongoose.model<EventDocument>('Event', eventSchema);

