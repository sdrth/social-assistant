document.addEventListener('DOMContentLoaded', () => {
    const openSettingsLink = document.getElementById('openSettings');
    const currentPostContainer = document.getElementById('currentPostContainer');
    const suggestionsContainer = document.getElementById('suggestionsContainer');
    const suggestionsList = document.getElementById('suggestionsList');
    const activityLog = document.getElementById('activityLog');
    const recommendationsContainer = document.getElementById('recommendationsContainer');

    // Open settings page
    if (openSettingsLink) {
        openSettingsLink.addEventListener('click', (e) => {
            e.preventDefault();
            chrome.runtime.openOptionsPage();
        });
    }

    // Format post content for display
    function formatPostContent(post) {
        if (!post || !post.content) return null;
        
        const date = new Date(post.timestamp);
        const truncated = post.content.length > 200 
            ? post.content.substring(0, 200) + '...' 
            : post.content;

        return `
            <div class="post-metadata">
                <span>${date.toLocaleString()}</span>
                <a href="${post.url}" target="_blank" class="post-link">View Post →</a>
            </div>
            <div class="post-preview">${truncated}</div>
        `;
    }

    // Render suggestions
    function renderSuggestions(suggestions, postUrl) {
        if (!suggestions || suggestions.length === 0) {
            suggestionsContainer.style.display = 'none';
            return;
        }

        suggestionsContainer.style.display = 'block';
        suggestionsList.innerHTML = '';

        suggestions.forEach((suggestion, index) => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.innerHTML = `
                <div class="suggestion-text">${suggestion}</div>
                <div class="suggestion-actions">
                    <button class="button button-primary insert-btn" data-index="${index}">
                        Insert
                    </button>
                    <button class="button button-secondary copy-btn" data-index="${index}">
                        Copy
                    </button>
                    <div class="feedback-buttons">
                        <button class="feedback-btn thumbs-up" data-index="${index}" title="Helpful">👍</button>
                        <button class="feedback-btn thumbs-down" data-index="${index}" title="Not helpful">👎</button>
                    </div>
                </div>
            `;
            suggestionsList.appendChild(item);
        });

        // Attach event listeners
        suggestionsList.querySelectorAll('.insert-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                insertSuggestion(suggestions[index], postUrl);
            });
        });

        suggestionsList.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                copyToClipboard(suggestions[index]);
            });
        });

        suggestionsList.querySelectorAll('.thumbs-up, .thumbs-down').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const isThumbsUp = btn.classList.contains('thumbs-up');
                recordFeedback(index, isThumbsUp, suggestions[index], postUrl);
                btn.classList.add('active');
                btn.parentElement.querySelectorAll('.feedback-btn').forEach(b => {
                    if (b !== btn) b.classList.remove('active');
                });
            });
        });
    }

    // Insert suggestion into LinkedIn
    function insertSuggestion(text, postUrl) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tab = tabs && tabs[0];
            if (tab && tab.url && /linkedin\.com/.test(tab.url)) {
                chrome.tabs.sendMessage(tab.id, {
                    type: 'INSERT_SUGGESTION',
                    text: text,
                    postUrl: postUrl
                });
            }
        });
    }

    // Copy to clipboard
    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('Copied to clipboard!');
        });
    }

    // Record feedback
    function recordFeedback(index, isThumbsUp, suggestion, postUrl) {
        chrome.storage.local.get(['feedbackLog'], (result) => {
            const feedbackLog = result.feedbackLog || [];
            feedbackLog.push({
                timestamp: new Date().toISOString(),
                suggestion: suggestion,
                postUrl: postUrl,
                feedback: isThumbsUp ? 'positive' : 'negative',
                index: index
            });
            chrome.storage.local.set({ feedbackLog: feedbackLog.slice(-100) }); // Keep last 100
        });
    }

    // Show notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #0a66c2;
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            font-size: 14px;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 2000);
    }

    // Render activity log
    function renderActivityLog() {
        chrome.storage.local.get(['activityLog'], (result) => {
            const activities = result.activityLog || [];
            
            if (activities.length === 0) {
                activityLog.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📊</div>
                        <div class="empty-state-text">No activity yet.<br>Your generated comments and posts will appear here.</div>
                    </div>
                `;
                return;
            }

            activityLog.innerHTML = '';
            activities.slice().reverse().forEach(activity => {
                const item = document.createElement('div');
                item.className = 'activity-item';
                const date = new Date(activity.timestamp);
                const tokenUsageHtml = activity.tokenUsage ? `
                    <div class="token-usage">
                        <span>🔤 ${activity.tokenUsage.prompt_tokens || 0}</span>
                        <span>💭 ${activity.tokenUsage.completion_tokens || 0}</span>
                        <span>📊 ${activity.tokenUsage.total_tokens || 0}</span>
                    </div>
                ` : '';
                const contentPreview = activity.content 
                    ? (activity.content.length > 100 ? activity.content.substring(0, 100) + '...' : activity.content)
                    : (activity.suggestion || 'Generated content');
                item.innerHTML = `
                    <div class="activity-time">${date.toLocaleString()}</div>
                    <div class="activity-content">${contentPreview}</div>
                    ${tokenUsageHtml}
                    ${activity.url ? `<a href="${activity.url}" target="_blank" class="post-link" style="font-size: 11px; margin-top: 4px; display: inline-block;">View Post →</a>` : ''}
                `;
                activityLog.appendChild(item);
            });
        });
    }

    // Load current post and suggestions
    function loadCurrentPost() {
        chrome.storage.local.get(['currentPost', 'currentSuggestions'], (result) => {
            const post = result.currentPost;
            const suggestions = result.currentSuggestions || [];

            if (!post) {
                currentPostContainer.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📝</div>
                        <div class="empty-state-text">No post selected.<br>Click on a LinkedIn post to see suggestions.</div>
                    </div>
                `;
                suggestionsContainer.style.display = 'none';
                return;
            }

            const postHtml = formatPostContent(post);
            if (postHtml) {
                currentPostContainer.innerHTML = postHtml;
            }

            if (suggestions.length > 0) {
                renderSuggestions(suggestions, post.url);
            } else {
                suggestionsContainer.style.display = 'none';
            }
        });
    }

    // Handle recommendation buttons
    recommendationsContainer.querySelectorAll('.recommendation-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const angle = btn.dataset.angle;
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                const tab = tabs && tabs[0];
                if (tab && tab.url && /linkedin\.com/.test(tab.url)) {
                    chrome.tabs.sendMessage(tab.id, {
                        type: 'REGENERATE_WITH_ANGLE',
                        angle: angle
                    });
                }
            });
        });
    });

    // Listen for updates
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.currentPost || changes.currentSuggestions) {
            loadCurrentPost();
        }
        if (changes.activityLog) {
            renderActivityLog();
        }
    });

    // Initial load
    loadCurrentPost();
    renderActivityLog();

    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'SUGGESTIONS_GENERATED') {
            chrome.storage.local.set({ currentSuggestions: message.suggestions }, () => {
                loadCurrentPost();
            });
        }
    });
});
