// Content script to inject TrackFlow tracker into any page
(function() {
  'use strict';
  
  // Configuration - you can change the API URL here
  const API_URL = 'http://localhost:3001';
  
  // Only inject if not already present
  if (window.TrackFlow) {
    console.log('TrackFlow tracker already loaded');
    return;
  }
  
  // Load the tracker script
  const script = document.createElement('script');
  script.src = `${API_URL}/tracker.browser.js`;
  script.async = true;
  
  script.onload = function() {
    console.log('✅ TrackFlow tracker script loaded');
    
    // Initialize tracker after script loads
    if (window.TrackFlow) {
      window.TrackFlow.init({
        apiUrl: API_URL
      });
      console.log('✅ TrackFlow tracker initialized');
    } else {
      console.error('❌ TrackFlow object not found after script load');
    }
  };
  
  script.onerror = function() {
    console.error('❌ Failed to load TrackFlow tracker script. Make sure the backend is running at', API_URL);
  };
  
  // Insert script into the page
  (document.head || document.documentElement).appendChild(script);
  
  console.log('📡 Injecting TrackFlow tracker...');
})();

