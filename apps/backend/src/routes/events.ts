import { Router, Request, Response } from 'express';
import { Event } from '../models/Event.js';
import { CreateEventRequest } from '../types/event.js';

export const eventRoutes = Router();

/**
 * POST /api/events
 * Store a new event
 */
eventRoutes.post('/', async (req: Request<{}, {}, CreateEventRequest>, res: Response) => {
  try {
    // Log that a request arrived
    console.log('📥 POST /api/events - Request received');
    console.log('📥 Content-Type:', req.headers['content-type']);
    console.log('📥 Body type:', typeof req.body, Buffer.isBuffer(req.body) ? '(Buffer)' : '');
    
    // Parse body - could be Buffer (from sendBeacon) or already parsed JSON
    let body: CreateEventRequest;
    if (Buffer.isBuffer(req.body)) {
      // sendBeacon sends as blob/buffer
      try {
        const bodyString = req.body.toString();
        console.log('📥 Buffer content:', bodyString.substring(0, 200));
        body = JSON.parse(bodyString);
      } catch (e) {
        console.error('❌ Failed to parse Buffer:', e);
        return res.status(400).json({ error: 'Invalid JSON in request body' });
      }
    } else if (typeof req.body === 'object' && req.body !== null) {
      // Already parsed by express.json()
      body = req.body;
      console.log('📥 Parsed object:', JSON.stringify(body).substring(0, 200));
    } else if (typeof req.body === 'string') {
      // String body
      try {
        body = JSON.parse(req.body);
      } catch (e) {
        console.error('❌ Failed to parse string:', e);
        return res.status(400).json({ error: 'Invalid JSON string' });
      }
    } else {
      console.error('❌ Unknown body format:', typeof req.body);
      return res.status(400).json({ error: 'Invalid request body format' });
    }
    
    const { sessionId, type, pageUrl, timestamp, metadata } = body;

    // Log incoming event
    console.log(`📊 Event received: ${type} from session ${sessionId?.substring(0, 8)}... on ${pageUrl}`);

    // Validation
    if (!sessionId || !type || !pageUrl) {
      return res.status(400).json({
        error: 'Missing required fields: sessionId, type, pageUrl',
      });
    }

    if (type !== 'page_view' && type !== 'click') {
      return res.status(400).json({
        error: 'Invalid event type. Must be "page_view" or "click"',
      });
    }

    // For click events, require x and y coordinates
    if (type === 'click' && (metadata?.x === undefined || metadata?.y === undefined)) {
      return res.status(400).json({
        error: 'Click events require x and y coordinates in metadata',
      });
    }

    // Create event
    const event = new Event({
      sessionId,
      type,
      pageUrl,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      metadata: metadata || {},
    });

    await event.save();

    res.status(201).json({
      success: true,
      event: {
        id: event._id,
        sessionId: event.sessionId,
        type: event.type,
        pageUrl: event.pageUrl,
        timestamp: event.timestamp,
        metadata: event.metadata,
      },
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({
      error: 'Failed to create event',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

