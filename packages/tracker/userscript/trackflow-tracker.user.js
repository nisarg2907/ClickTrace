// ==UserScript==
// @name         TrackFlow Tracker
// @namespace    http://trackflow.local/
// @version      1.0.0
// @description  Track user interactions on any website including YouTube
// @author       You
// @match        *://*/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';
    
    // Configuration - change this to your backend URL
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
            console.log('✅ TrackFlow tracker initialized for:', window.location.href);
        } else {
            console.error('❌ TrackFlow object not found after script load');
        }
    };
    
    script.onerror = function() {
        console.error('❌ Failed to load TrackFlow tracker script. Make sure the backend is running at', API_URL);
    };
    
    // Insert script into the page
    (document.head || document.documentElement).appendChild(script);
    
    console.log('📡 TrackFlow tracker injected via userscript');
})();

