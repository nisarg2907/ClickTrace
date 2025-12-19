# Tracking External Sites (Like YouTube)

You can't directly modify sites you don't own (like YouTube), but you can inject the tracker using browser extensions or userscripts.

## Method 1: Browser Extension (Recommended)

### Setup Instructions:

1. **Navigate to Extension Folder:**
   ```bash
   cd packages/tracker/extension
   ```

2. **Load Extension in Chrome/Edge:**
   - Open Chrome/Edge
   - Go to `chrome://extensions/` (or `edge://extensions/`)
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `packages/tracker/extension` folder
   - The extension icon should appear in your toolbar

3. **Load Extension in Firefox:**
   - Open Firefox
   - Go to `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on"
   - Select the `manifest.json` file in the extension folder

4. **Usage:**
   - Visit any website (including YouTube)
   - The tracker will automatically inject
   - Check browser console (F12) to see tracking logs
   - View analytics at `http://localhost:5173`

### Customizing the Extension:

Edit `extension/tracker-injector.js` to change the API URL:

```javascript
const API_URL = 'http://localhost:3001'; // Change this to your backend URL
```

## Method 2: Userscript (Easier Setup)

### Setup Instructions:

1. **Install a Userscript Manager:**
   - **Tampermonkey**: [Chrome](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) | [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/) | [Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)
   - **Violentmonkey**: Available for Chrome, Firefox, Edge

2. **Install the Userscript:**
   - Click the userscript manager icon in your browser
   - Select "Create a new script"
   - Copy the contents of `packages/tracker/userscript/trackflow-tracker.user.js`
   - Paste it into the editor
   - Save (Ctrl+S or Cmd+S)

3. **Usage:**
   - Visit any website (including YouTube)
   - The tracker will automatically inject
   - Check browser console (F12) to see tracking logs
   - View analytics at `http://localhost:5173`

### Customizing the Userscript:

Edit the userscript file to change the API URL:

```javascript
const API_URL = 'http://localhost:3001'; // Change this to your backend URL
```

## Testing on YouTube

1. Make sure your backend is running (`pnpm dev:backend`)
2. Install the extension or userscript (choose one method above)
3. Visit `https://www.youtube.com`
4. Open browser console (F12) - you should see:
   ```
   📡 TrackFlow tracker injected...
   ✅ TrackFlow tracker script loaded
   ✅ TrackFlow tracker initialized
   ```
5. Click around on YouTube
6. Check your dashboard at `http://localhost:5173` to see:
   - Sessions from YouTube
   - Click events on YouTube pages
   - Heatmap of where you clicked

## What Gets Tracked?

- **Page Views**: Every YouTube page you visit
- **Clicks**: Every click on YouTube with coordinates
- **Navigation**: When you navigate between YouTube pages

## Important Notes

⚠️ **CORS**: For production, you'll need to configure CORS on your backend to allow requests from external domains.

⚠️ **Privacy**: This tracks your own interactions for testing. For production tracking of other users, you need proper consent and privacy policies.

⚠️ **API URL**: For tracking sites other than localhost, you'll need a publicly accessible backend (not `localhost:3001`).

## Production Setup

For production tracking on external sites:

1. Deploy your backend to a public URL (e.g., `https://api.yourdomain.com`)
2. Update the extension/userscript with your production API URL
3. Configure CORS on your backend to allow requests from tracked domains
4. Update the tracker to use HTTPS

## Troubleshooting

**Extension not working?**
- Check browser console for errors
- Make sure backend is running
- Verify API URL is correct

**No events showing in dashboard?**
- Check browser console for tracking logs
- Verify CORS is configured correctly
- Make sure events are being sent (check Network tab)

