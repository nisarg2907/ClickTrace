import { Router, Request, Response } from 'express';
import { Event } from '../models/Event.js';
import { HeatmapPoint } from '../types/event.js';

export const heatmapRoutes = Router();

/**
 * GET /api/heatmap/urls
 * Return list of URLs that have click data
 */
heatmapRoutes.get('/urls', async (req: Request, res: Response) => {
  try {
    const urls = await Event.distinct('pageUrl', {
      type: 'click',
      'metadata.x': { $exists: true, $ne: null },
      'metadata.y': { $exists: true, $ne: null },
    });

    res.json({
      success: true,
      urls,
      count: urls.length,
    });
  } catch (error) {
    console.error('Error fetching URLs:', error);
    res.status(500).json({
      error: 'Failed to fetch URLs',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/heatmap?url=<pageUrl>
 * Return click coordinates for a specific page URL
 * Groups clicks by x/y coordinates and returns counts
 */
heatmapRoutes.get('/', async (req: Request, res: Response) => {
  try {
    const { url } = req.query;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({
        error: 'Missing or invalid "url" query parameter',
      });
    }

    // Aggregate click events for the given URL
    // Group by x/y coordinates and count occurrences
    const heatmapData: HeatmapPoint[] = await Event.aggregate([
      {
        $match: {
          pageUrl: url,
          type: 'click',
          'metadata.x': { $exists: true, $ne: null },
          'metadata.y': { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: {
            x: '$metadata.x',
            y: '$metadata.y',
          },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          x: '$_id.x',
          y: '$_id.y',
          count: 1,
        },
      },
      {
        $sort: { count: -1 }, // Most clicked areas first
      },
    ]);

    const totalClicks = heatmapData.reduce((sum, point) => sum + point.count, 0);

    console.log(`🗺️ Heatmap requested for URL: ${url}, found ${heatmapData.length} unique positions, ${totalClicks} total clicks`);

    res.json({
      success: true,
      pageUrl: url,
      points: heatmapData,
      totalClicks,
    });
  } catch (error) {
    console.error('Error fetching heatmap data:', error);
    res.status(500).json({
      error: 'Failed to fetch heatmap data',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

