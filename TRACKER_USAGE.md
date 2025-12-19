# How to Embed the TrackFlow Tracker

The tracker script can be embedded on any website to track user interactions.

## Method 1: Manual Initialization (Recommended)

Add the script tag before the closing `</body>` tag and initialize it manually:

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Website</title>
</head>
<body>
  <!-- Your website content -->
  
  <!-- TrackFlow Tracker -->
  <script src="http://localhost:3001/tracker.browser.js"></script>
  <script>
    // Initialize tracker after the script loads
    if (window.TrackFlow) {
      window.TrackFlow.init({
        apiUrl: 'http://localhost:3001'
      });
    }
  </script>
</body>
</html>
```

## Method 2: Auto-Initialization with Data Attribute

Add a `data-trackflow-api` attribute to the script tag for automatic initialization:

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Website</title>
</head>
<body>
  <!-- Your website content -->
  
  <!-- TrackFlow Tracker (auto-initializes) -->
  <script 
    src="http://localhost:3001/tracker.browser.js"
    data-trackflow-api="http://localhost:3001">
  </script>
</body>
</html>
```

## What Gets Tracked?

Once embedded, the tracker automatically tracks:

1. **Page Views**: Every time a user loads or navigates to a page
2. **Click Events**: Every click with X/Y coordinates for heatmap visualization

## Production Setup

For production, replace `localhost:3001` with your actual backend URL:

```html
<script src="https://your-backend-domain.com/tracker.browser.js"></script>
<script>
  window.TrackFlow.init({
    apiUrl: 'https://your-backend-domain.com'
  });
</script>
```

## Example: Adding to a React App

For React apps, add to your `public/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>React App</title>
  </head>
  <body>
    <div id="root"></div>
    
    <!-- TrackFlow Tracker -->
    <script src="http://localhost:3001/tracker.browser.js"></script>
    <script>
      if (window.TrackFlow) {
        window.TrackFlow.init({
          apiUrl: 'http://localhost:3001'
        });
      }
    </script>
  </body>
</html>
```

## Example: Adding to a Next.js App

For Next.js, add to `pages/_document.js` or `app/layout.js`:

```jsx
// pages/_document.js
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head />
      <body>
        <Main />
        <NextScript />
        <script src="http://localhost:3001/tracker.browser.js"></script>
        <script dangerouslySetInnerHTML={{
          __html: `
            if (window.TrackFlow) {
              window.TrackFlow.init({
                apiUrl: 'http://localhost:3001'
              });
            }
          `
        }} />
      </body>
    </Html>
  )
}
```

## Example: Adding to a WordPress Site

Add to your theme's `footer.php` file, before `</body>`:

```php
<script src="http://localhost:3001/tracker.browser.js"></script>
<script>
  if (window.TrackFlow) {
    window.TrackFlow.init({
      apiUrl: 'http://localhost:3001'
    });
  }
</script>
```

## Testing

1. Embed the script on any page
2. Load the page in your browser
3. Click around the page
4. Check your dashboard at `http://localhost:5173` to see:
   - New sessions appearing
   - Click events being recorded
   - Heatmap data for each page URL

## Browser Console

Open your browser's developer console (F12) to see tracking logs:
- `📤 TrackFlow: Sending event page_view...`
- `✅ TrackFlow: Event sent successfully`

## Notes

- The tracker automatically generates a unique session ID stored in localStorage
- The same session ID persists across page navigations on the same domain
- All events are sent asynchronously and won't block page load
- The tracker respects CORS settings on your backend
