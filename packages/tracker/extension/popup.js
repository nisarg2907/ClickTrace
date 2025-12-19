// Popup script to show tracker status
document.addEventListener('DOMContentLoaded', function() {
  const statusDiv = document.getElementById('status');
  const urlDiv = document.getElementById('currentUrl');
  
  // Get current tab
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    if (tabs[0]) {
      const url = tabs[0].url;
      urlDiv.textContent = url;
      
      // Check if tracker is loaded
      chrome.tabs.sendMessage(tabs[0].id, { action: 'checkStatus' }, function(response) {
        if (chrome.runtime.lastError) {
          statusDiv.className = 'status inactive';
          statusDiv.textContent = '❌ Tracker not active';
          return;
        }
        
        if (response && response.trackerLoaded) {
          statusDiv.className = 'status active';
          statusDiv.textContent = '✅ Tracker Active';
        } else {
          statusDiv.className = 'status inactive';
          statusDiv.textContent = '⏳ Loading tracker...';
        }
      });
    }
  });
});

