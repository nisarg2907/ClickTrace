/**
 * Event type definitions
 */

export type EventType = 'page_view' | 'click';

export interface EventMetadata {
  x?: number;
  y?: number;
}

export interface EventDocument {
  _id?: string;
  sessionId: string;
  type: EventType;
  pageUrl: string;
  timestamp: Date;
  metadata: EventMetadata;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateEventRequest {
  sessionId: string;
  type: EventType;
  pageUrl: string;
  timestamp?: string | Date;
  metadata?: EventMetadata;
}

export interface SessionSummary {
  sessionId: string;
  totalEvents: number;
  lastActivity: Date;
}

export interface HeatmapPoint {
  x: number;
  y: number;
  count: number;
}

