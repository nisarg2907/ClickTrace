import { Router, Request, Response } from 'express';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const trackerRoutes = Router();

/**
 * GET /tracker.browser.js
 * Serve the compiled tracking script
 */
trackerRoutes.get('/tracker.browser.js', (req: Request, res: Response) => {
  try {
    // Path from apps/backend/src/routes to packages/tracker/dist
    const trackerPath = join(__dirname, '../../../../packages/tracker/dist/tracker.browser.js');
    
    try {
      const trackerCode = readFileSync(trackerPath, 'utf-8');
      res.setHeader('Content-Type', 'application/javascript');
      console.log('✅ Serving tracker script from:', trackerPath);
      res.send(trackerCode);
    } catch (error) {
      // If file doesn't exist, return a helpful message
      console.warn('⚠️ Tracker script not found at:', trackerPath);
      console.warn('💡 Build it with: turbo run build --filter=tracker');
      res.status(404).send(`
        // Tracker script not found. Please build it first:
        // turbo run build --filter=tracker
        // or
        // pnpm --filter tracker build
        console.warn('TrackFlow tracker not built. Run: turbo run build --filter=tracker');
      `);
    }
  } catch (error) {
    console.error('Error serving tracker script:', error);
    res.status(500).send('// Error loading tracker script');
  }
});

