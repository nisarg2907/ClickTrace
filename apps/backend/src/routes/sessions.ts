import { Router, Request, Response } from 'express';
import { Event } from '../models/Event.js';
import { SessionSummary } from '../types/event.js';

export const sessionRoutes = Router();

/**
 * GET /api/sessions
 * Return list of sessions with total event count and last activity timestamp
 */
sessionRoutes.get('/', async (req: Request, res: Response) => {
  try {
    // Use MongoDB aggregation to get session summaries
    const sessions: SessionSummary[] = await Event.aggregate([
      {
        $group: {
          _id: '$sessionId',
          totalEvents: { $sum: 1 },
          lastActivity: { $max: '$timestamp' },
        },
      },
      {
        $project: {
          _id: 0,
          sessionId: '$_id',
          totalEvents: 1,
          lastActivity: 1,
        },
      },
      {
        $sort: { lastActivity: -1 }, // Most recent first
      },
    ]);

    res.json({
      success: true,
      sessions,
      count: sessions.length,
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({
      error: 'Failed to fetch sessions',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/sessions/:sessionId/events
 * Return ordered event list for a specific session
 */
sessionRoutes.get('/:sessionId/events', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const events = await Event.find({ sessionId })
      .sort({ timestamp: 1 }) // Chronological order
      .select('-_id -__v -createdAt -updatedAt')
      .lean();

    res.json({
      success: true,
      sessionId,
      events,
      count: events.length,
    });
  } catch (error) {
    console.error('Error fetching session events:', error);
    res.status(500).json({
      error: 'Failed to fetch session events',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

