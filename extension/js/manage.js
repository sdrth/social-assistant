document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const apiKeyInput = document.getElementById('apiKey');
    const saveApiKeyBtn = document.getElementById('saveApiKey');
    const apiStatus = document.getElementById('apiStatus');
    const modelSelect = document.getElementById('model');
    const useWebSearchCheckbox = document.getElementById('useWebSearch');
    const saveModelBtn = document.getElementById('saveModel');
    const presetCards = document.querySelectorAll('.preset-card');
    const personaNameInput = document.getElementById('personaName');
    const personaDescriptionInput = document.getElementById('personaDescription');
    const personaTopicsInput = document.getElementById('personaTopics');
    const savePersonaBtn = document.getElementById('savePersona');
    const commentToneControls = document.getElementById('commentToneControls');
    const postToneControls = document.getElementById('postToneControls');
    const saveToneBtn = document.getElementById('saveTone');
    const enableCommentsCheckbox = document.getElementById('enableComments');
    const enablePostsCheckbox = document.getElementById('enablePosts');
    const enableQuickRepliesCheckbox = document.getElementById('enableQuickReplies');
    const autoGenerateComposerCheckbox = document.getElementById('autoGenerateComposer');
    const saveBehaviorBtn = document.getElementById('saveBehavior');
    const systemPromptInput = document.getElementById('systemPrompt');
    const customPromptInput = document.getElementById('customPrompt');
    const postSystemPromptInput = document.getElementById('postSystemPrompt');
    const postPromptInput = document.getElementById('postPrompt');
    const savePromptsBtn = document.getElementById('savePrompts');
    const useCloudflareGatewayCheckbox = document.getElementById('useCloudflareGateway');
    const cfAccountIdInput = document.getElementById('cfAccountId');
    const cfGatewayIdInput = document.getElementById('cfGatewayId');
    const saveCloudflareBtn = document.getElementById('saveCloudflare');
    const cloudflareCard = document.getElementById('cloudflareCard');
    const saveIndicator = document.getElementById('saveIndicator');

    // Show save indicator
    function showSaveIndicator() {
        saveIndicator.classList.add('show');
        setTimeout(() => {
            saveIndicator.classList.remove('show');
        }, 2000);
    }

    // Load all settings
    chrome.storage.sync.get([
        'apiKey', 'model', 'useWebSearch', 'preset', 'persona', 'commentTone', 'postTone',
        'enableComments', 'enablePosts', 'enableQuickReplies', 'autoGenerateComposer',
        'systemPrompt', 'customPrompt', 'postSystemPrompt', 'postPrompt',
        'useCloudflareGateway', 'cfAccountId', 'cfGatewayId'
    ], (result) => {
        // API Key
        if (result.apiKey) {
            apiKeyInput.value = '********';
            apiStatus.innerHTML = '<span class="status success">✓ Configured</span>';
        }

        // Model
        if (result.model) {
            modelSelect.value = result.model;
        }
        useWebSearchCheckbox.checked = result.useWebSearch !== false; // Default true

        // Preset
        if (result.preset) {
            presetCards.forEach(card => {
                if (card.dataset.preset === result.preset) {
                    card.classList.add('active');
                }
            });
        }

        // Persona
        if (result.persona) {
            personaNameInput.value = result.persona.name || '';
            personaDescriptionInput.value = result.persona.description || '';
            personaTopicsInput.value = result.persona.topics || '';
        }

        // Tones
        if (result.commentTone) {
            commentToneControls.querySelectorAll('.tone-tag').forEach(tag => {
                if (tag.dataset.tone === result.commentTone) {
                    tag.classList.add('active');
                }
            });
        }
        if (result.postTone) {
            postToneControls.querySelectorAll('.tone-tag').forEach(tag => {
                if (tag.dataset.tone === result.postTone) {
                    tag.classList.add('active');
                }
            });
        }

        // Behavior
        enableCommentsCheckbox.checked = result.enableComments !== false; // Default true
        enablePostsCheckbox.checked = result.enablePosts !== false; // Default true
        enableQuickRepliesCheckbox.checked = result.enableQuickReplies !== false; // Default true
        autoGenerateComposerCheckbox.checked = result.autoGenerateComposer === true;

        // Prompts
        if (result.systemPrompt) {
            systemPromptInput.value = result.systemPrompt;
        } else {
            systemPromptInput.value = 'You are an AI Social Media Assistant helping users write comments for LinkedIn posts. Generate engaging, professional comments that show genuine interest in the post content, and when helpful, incorporate up-to-date insights or examples from recent news or industry trends.';
        }
        if (result.customPrompt) {
            customPromptInput.value = result.customPrompt;
        } else {
            customPromptInput.value = 'Generate professional and engaging comments that show genuine interest in the post content while maintaining a positive and constructive tone. When appropriate, bring in up-to-date insights, examples, or statistics from recent news or industry trends.';
        }
        if (result.postSystemPrompt) {
            postSystemPromptInput.value = result.postSystemPrompt;
        } else {
            postSystemPromptInput.value = 'You are an expert LinkedIn ghostwriter. Write engaging, credible, human-sounding LinkedIn posts that start with a strong hook, provide concrete value with specifics, and end with a natural call-to-action. Avoid cliches and emoji overuse. When helpful, pull in fresh statistics, examples, or news so the post references recent, real-world context.';
        }
        if (result.postPrompt) {
            postPromptInput.value = result.postPrompt;
        } else {
            postPromptInput.value = 'Write a concise, insightful LinkedIn post for my audience. Use a clear hook, 2-4 short sentences with specifics, and a soft CTA.';
        }

        // Cloudflare
        useCloudflareGatewayCheckbox.checked = result.useCloudflareGateway === true;
        cfAccountIdInput.value = result.cfAccountId || '';
        cfGatewayIdInput.value = result.cfGatewayId || '';
    });

    // Preset selection
    presetCards.forEach(card => {
        card.addEventListener('click', () => {
            presetCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            const preset = card.dataset.preset;
            chrome.storage.sync.set({ preset }, () => {
                showSaveIndicator();
                notifyContentScript({ type: 'PRESET_UPDATED', preset });
            });
        });
    });

    // Tone selection
    function setupToneControls(container, storageKey) {
        container.querySelectorAll('.tone-tag').forEach(tag => {
            tag.addEventListener('click', () => {
                container.querySelectorAll('.tone-tag').forEach(t => t.classList.remove('active'));
                tag.classList.add('active');
                const tone = tag.dataset.tone;
                chrome.storage.sync.set({ [storageKey]: tone }, () => {
                    showSaveIndicator();
                    notifyContentScript({ type: 'TONE_UPDATED', tone, key: storageKey });
                });
            });
        });
    }
    setupToneControls(commentToneControls, 'commentTone');
    setupToneControls(postToneControls, 'postTone');

    // Save API Key
    saveApiKeyBtn.addEventListener('click', async () => {
        const key = apiKeyInput.value;
        if (key && key !== '********') {
            // Test API key
            const isValid = await testApiKey(key);
            if (isValid) {
                chrome.storage.sync.set({ apiKey: key }, () => {
                    apiKeyInput.value = '********';
                    apiStatus.innerHTML = '<span class="status success">✓ Saved</span>';
                    showSaveIndicator();
                });
            } else {
                apiStatus.innerHTML = '<span class="status error">✗ Invalid API key</span>';
            }
        }
    });

    // Test API key
    async function testApiKey(key) {
        try {
            const response = await fetch('https://api.openai.com/v1/models', {
                headers: { 'Authorization': `Bearer ${key}` }
            });
            return response.ok;
        } catch {
            return false;
        }
    }

    // Save Model
    saveModelBtn.addEventListener('click', () => {
        const model = modelSelect.value;
        const useWebSearch = useWebSearchCheckbox.checked;
        chrome.storage.sync.set({ model, useWebSearch }, () => {
            showSaveIndicator();
            notifyContentScript({ type: 'MODEL_UPDATED', model, useWebSearch });
        });
    });

    // Save Persona
    savePersonaBtn.addEventListener('click', () => {
        const persona = {
            name: personaNameInput.value.trim(),
            description: personaDescriptionInput.value.trim(),
            topics: personaTopicsInput.value.trim()
        };
        chrome.storage.sync.set({ persona }, () => {
            showSaveIndicator();
            notifyContentScript({ type: 'PERSONA_UPDATED', persona });
        });
    });

    // Save Tone
    saveToneBtn.addEventListener('click', () => {
        const commentTone = commentToneControls.querySelector('.tone-tag.active')?.dataset.tone || 'concise';
        const postTone = postToneControls.querySelector('.tone-tag.active')?.dataset.tone || 'concise';
        chrome.storage.sync.set({ commentTone, postTone }, () => {
            showSaveIndicator();
            notifyContentScript({ type: 'TONE_UPDATED', commentTone, postTone });
        });
    });

    // Save Behavior
    saveBehaviorBtn.addEventListener('click', () => {
        const behavior = {
            enableComments: enableCommentsCheckbox.checked,
            enablePosts: enablePostsCheckbox.checked,
            enableQuickReplies: enableQuickRepliesCheckbox.checked,
            autoGenerateComposer: autoGenerateComposerCheckbox.checked
        };
        chrome.storage.sync.set(behavior, () => {
            showSaveIndicator();
            notifyContentScript({ type: 'BEHAVIOR_UPDATED', ...behavior });
        });
    });

    // Save Prompts
    savePromptsBtn.addEventListener('click', () => {
        const prompts = {
            systemPrompt: systemPromptInput.value.trim(),
            customPrompt: customPromptInput.value.trim(),
            postSystemPrompt: postSystemPromptInput.value.trim(),
            postPrompt: postPromptInput.value.trim()
        };
        chrome.storage.sync.set(prompts, () => {
            showSaveIndicator();
            notifyContentScript({ type: 'PROMPTS_UPDATED', ...prompts });
        });
    });

    // Save Cloudflare
    if (saveCloudflareBtn) {
        saveCloudflareBtn.addEventListener('click', () => {
            const useCloudflareGateway = useCloudflareGatewayCheckbox.checked;
            const cfAccountId = cfAccountIdInput.value.trim();
            const cfGatewayId = cfGatewayIdInput.value.trim();
            chrome.storage.sync.set({ useCloudflareGateway, cfAccountId, cfGatewayId }, () => {
                showSaveIndicator();
                notifyContentScript({ type: 'CLOUDFLARE_GATEWAY_UPDATED', useCloudflareGateway, cfAccountId, cfGatewayId });
            });
        });
    }

    // Notify content script
    function notifyContentScript(message) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tab = tabs && tabs[0];
            if (tab && tab.url && /linkedin\.com/.test(tab.url)) {
                chrome.tabs.sendMessage(tab.id, message, () => {
                    if (chrome.runtime.lastError) {
                        console.debug('No receiver:', chrome.runtime.lastError.message);
                    }
                });
            }
        });
    }
});

