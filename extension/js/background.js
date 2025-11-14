// Enable the side panel
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

// Auto-enable the side panel on LinkedIn tabs only
const LINKEDIN_REGEX = /^https?:\/\/([a-z0-9-]+\.)*linkedin\.com\//i;

async function updateSidePanelForTab(tabId, url) {
  try {
    const isLinkedIn = !!url && LINKEDIN_REGEX.test(url);
    await chrome.sidePanel.setOptions({ tabId, path: 'sidepanel.html', enabled: isLinkedIn });
    if (isLinkedIn) {
      try { await chrome.sidePanel.open({ tabId }); } catch (e) {}
    }
  } catch (e) {}
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' || changeInfo.status === 'complete' || changeInfo.url) {
    const url = changeInfo.url || tab?.url || '';
    updateSidePanelForTab(tabId, url);
  }
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    updateSidePanelForTab(activeInfo.tabId, tab?.url || '');
  } catch (e) {}
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, windowId });
    if (tab) updateSidePanelForTab(tab.id, tab.url || '');
  } catch (e) {}
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'POST_CONTENT') {
    // Store the post content for the side panel
    chrome.storage.local.set({ 
      currentPost: {
        content: message.content,
        timestamp: new Date().toISOString(),
        url: sender.tab?.url || ''
      }
    });
  }
  // Open side panel on demand (e.g., to prompt for API key)
  else if (message.type === 'OPEN_SIDE_PANEL') {
    try {
      if (sender && sender.tab && sender.tab.id) {
        chrome.sidePanel.open({ tabId: sender.tab.id });
      } else {
        // If no sender, try to find active LinkedIn tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const tab = tabs && tabs[0];
          if (tab && tab.url && /linkedin\.com/.test(tab.url)) {
            chrome.sidePanel.open({ tabId: tab.id });
          }
        });
      }
    } catch (e) {}
  }
  // Handle request for current post
  else if (message.type === 'GET_CURRENT_POST') {
    chrome.storage.local.get('currentPost', (result) => {
      sendResponse(result.currentPost || null);
    });
    return true; // Required for async response
  }
}); 