document.addEventListener('DOMContentLoaded', () => {
    const openSettingsBtn = document.getElementById('openSettings');
    const openSidepanelBtn = document.getElementById('openSidepanel');

    // Open settings page
    if (openSettingsBtn) {
        openSettingsBtn.addEventListener('click', () => {
            chrome.runtime.openOptionsPage();
        });
    }

    // Open sidepanel
    if (openSidepanelBtn) {
        openSidepanelBtn.addEventListener('click', async () => {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab && tab.id) {
                chrome.sidePanel.open({ tabId: tab.id });
            }
        });
    }
}); 