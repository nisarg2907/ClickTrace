/**
 * TrackFlow Tracking Script
 * Framework-agnostic vanilla JavaScript tracking library
 * 
 * Usage:
 * <script src="tracker.js"></script>
 * <script>
 *   TrackFlow.init({ apiUrl: 'http://localhost:3001' });
 * </script>
 */

interface TrackerConfig {
  apiUrl: string;
  sessionKey?: string;
}

interface EventData {
  sessionId: string;
  type: 'page_view' | 'click';
  pageUrl: string;
  timestamp: string;
  metadata?: {
    x?: number;
    y?: number;
  };
}

class TrackFlowTracker {
  private apiUrl: string;
  private sessionKey: string;
  private sessionId: string | null = null;

  constructor(config: TrackerConfig) {
    this.apiUrl = config.apiUrl.replace(/\/$/, ''); // Remove trailing slash
    this.sessionKey = config.sessionKey || 'trackflow_session_id';
    this.init();
  }

  /**
   * Generate UUID v4
   */
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Get or create session ID
   */
  private getSessionId(): string {
    if (this.sessionId) {
      return this.sessionId;
    }

    // Try to get from localStorage
    try {
      const stored = localStorage.getItem(this.sessionKey);
      if (stored) {
        this.sessionId = stored;
        return stored;
      }
    } catch (e) {
      console.warn('TrackFlow: localStorage not available', e);
    }

    // Generate new session ID
    this.sessionId = this.generateUUID();

    // Store in localStorage
    try {
      localStorage.setItem(this.sessionKey, this.sessionId);
    } catch (e) {
      console.warn('TrackFlow: Failed to store session ID', e);
    }

    return this.sessionId;
  }

  /**
   * Send event to backend
   */
  private async sendEvent(eventData: EventData): Promise<void> {
    try {
      console.log('📤 TrackFlow: Sending event', eventData.type, 'to', `${this.apiUrl}/api/events`);
      
      // Use fetch instead of sendBeacon for better debugging and compatibility
      const response = await fetch(`${this.apiUrl}/api/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
        keepalive: true, // Keep request alive even if page unloads
      });

      if (!response.ok) {
        console.error('TrackFlow: Event failed', response.status, await response.text());
      } else {
        console.log('✅ TrackFlow: Event sent successfully', eventData.type);
      }
    } catch (error) {
      console.error('❌ TrackFlow: Failed to send event', error);
    }
  }

  /**
   * Track page view
   */
  private trackPageView(): void {
    const eventData: EventData = {
      sessionId: this.getSessionId(),
      type: 'page_view',
      pageUrl: window.location.href,
      timestamp: new Date().toISOString(),
    };

    this.sendEvent(eventData);
  }

  /**
   * Track click event
   */
  private trackClick(event: MouseEvent): void {
    const eventData: EventData = {
      sessionId: this.getSessionId(),
      type: 'click',
      pageUrl: window.location.href,
      timestamp: new Date().toISOString(),
      metadata: {
        x: event.clientX,
        y: event.clientY,
      },
    };

    this.sendEvent(eventData);
  }

  /**
   * Initialize tracking
   */
  private init(): void {
    // Track page view on load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.trackPageView();
      });
    } else {
      this.trackPageView();
    }

    // Track clicks
    document.addEventListener('click', (event: MouseEvent) => {
      this.trackClick(event);
    });

    // Track page view on navigation (for SPAs)
    let lastUrl = window.location.href;
    new MutationObserver(() => {
      const currentUrl = window.location.href;
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        this.trackPageView();
      }
    }).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
}

// Global interface
interface TrackFlowGlobal {
  init: (config: TrackerConfig) => void;
}

// Export for browser
declare global {
  interface Window {
    TrackFlow: TrackFlowGlobal;
  }
}

// Initialize when script loads
if (typeof window !== 'undefined') {
  (window as any).TrackFlow = {
    init: (config: TrackerConfig) => {
      new TrackFlowTracker(config);
    },
  };
}

export default TrackFlowTracker;

