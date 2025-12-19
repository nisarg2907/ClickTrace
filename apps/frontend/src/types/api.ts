export interface Event {
  id?: string;
  sessionId: string;
  type: 'page_view' | 'click';
  pageUrl: string;
  timestamp: string;
  metadata: {
    x?: number;
    y?: number;
  };
}

export interface SessionSummary {
  sessionId: string;
  totalEvents: number;
  lastActivity: string;
}

export interface HeatmapPoint {
  x: number;
  y: number;
  count: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

