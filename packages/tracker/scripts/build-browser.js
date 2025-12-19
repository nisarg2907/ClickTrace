import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// Read the compiled TypeScript output
const compiledCode = readFileSync(join(rootDir, 'dist', 'tracker.js'), 'utf-8');

// Remove export statement - we don't need it in browser
const cleanedCode = compiledCode.replace(/export\s+default\s+\w+;?\s*$/m, '');

// The code already sets window.TrackFlow, so we just need to wrap it properly
// Use IIFE to avoid polluting global scope, but window.TrackFlow will still be set
const browserCode = `${cleanedCode}

// Auto-initialize if config is provided via data attribute
(function() {
  if (typeof window !== 'undefined' && window.TrackFlow) {
    const script = document.currentScript || document.querySelector('script[data-trackflow-api]');
    if (script && script.getAttribute('data-trackflow-api')) {
      window.TrackFlow.init({
        apiUrl: script.getAttribute('data-trackflow-api')
      });
    }
  }
})();`;

// Write browser bundle
writeFileSync(join(rootDir, 'dist', 'tracker.browser.js'), browserCode);
console.log('✅ Browser bundle created at dist/tracker.browser.js');

