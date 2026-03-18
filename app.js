// WebSocket connection
let socket;
let isConnected = false;

// Connect to server
function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;

    socket = io(window.location.origin, {
        transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
        console.log('Connected to server');
        isConnected = true;
        updateStatus(true);
        loadInitialData();
    });

    socket.on('disconnect', () => {
        console.log('Disconnected from server');
        isConnected = false;
        updateStatus(false);
    });

    socket.on('newQuestion', (data) => {
        handleNewQuestion(data);
    });

    socket.on('aiResponse', (data) => {
        handleAIResponse(data);
    });

    socket.on('metricsUpdate', (data) => {
        updateMetrics(data);
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error);
        showError(error.message);
    });
}

// Update connection status
function updateStatus(connected) {
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');

    if (connected) {
        statusText.textContent = 'Community Intelligence Online';
        statusDot.style.background = 'var(--success-green)';
    } else {
        statusText.textContent = 'Reconnecting...';
        statusDot.style.background = 'var(--warning-amber)';
    }
}

// Load initial data
async function loadInitialData() {
    try {
        // Load metrics
        const metricsRes = await fetch('/api/metrics');
        const metrics = await metricsRes.json();
        updateMetrics(metrics);

        // Load feed
        const feedRes = await fetch('/api/feed?limit=20');
        const feed = await feedRes.json();
        renderFeed(feed);

        // Load insights
        const insightsRes = await fetch('/api/insights');
        const insights = await insightsRes.json();
        updateInsights(insights);

        // Load automation rules
        const rulesRes = await fetch('/api/automation/rules');
        const rules = await rulesRes.json();
        renderAutomationRules(rules);
    } catch (error) {
        console.error('Failed to load initial data:', error);
        showError('Failed to load data. Please refresh the page.');
    }
}

// Update metrics
function updateMetrics(data) {
    document.getElementById('questionsCount').textContent = data.questionsAnswered || 0;
    document.getElementById('questionsChange').textContent =
        `↑ ${data.percentageChange || 0}% from yesterday`;

    document.getElementById('sentimentScore').textContent =
        `${data.sentimentScore || 0}%`;
    document.getElementById('sentimentStatus').textContent =
        data.sentimentStatus || 'Neutral';

    document.getElementById('topQuestion').textContent =
        data.topQuestion?.text || 'No data yet';
    document.getElementById('topQuestionCount').textContent =
        data.topQuestion?.count ? `Asked ${data.topQuestion.count} times` : '';
}

// Update insights
function updateInsights(data) {
    document.getElementById('responseRate').textContent = data.avgResponseTime || '-';
    document.getElementById('autoResolved').textContent = `${data.autoResolvedPercent || 0}%`;
    document.getElementById('knowledgeScore').textContent = `${data.knowledgeScore || 0}/100`;
    document.getElementById('knowledgeDesc').textContent =
        `AI trained on ${data.documentsCount || 0} documents`;
}

// Render feed items
function renderFeed(feedItems) {
    const container = document.getElementById('feedContainer');

    if (!feedItems || feedItems.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center;">No questions yet. Monitoring community...</p>';
        return;
    }

    container.innerHTML = feedItems.map(item => createFeedItemHTML(item)).join('');
    attachFeedEventListeners();
}

// Create feed item HTML
function createFeedItemHTML(item) {
    const confidenceBadgeClass = item.confidence < 70 ? 'low' : '';
    const warningBanner = item.confidence < 70 ?
        '<div class="warning-banner">⚠️ Needs moderator review</div>' : '';

    const responseHTML = item.response ? `
        <div class="ai-response" data-response-id="${item.id}">
            <div>
                <span class="ai-badge">AI RESPONSE</span>
                <span class="confidence-badge ${confidenceBadgeClass}">${item.confidence || 0}% Confidence</span>
            </div>
            ${item.response}
            ${warningBanner}
        </div>
        <div class="action-buttons">
            <button class="btn btn-primary btn-small" onclick="approveResponse('${item.id}')">✓ Approve</button>
            <button class="btn btn-secondary btn-small" onclick="editResponse('${item.id}')">✏️ Edit</button>
            <button class="btn btn-secondary btn-small" onclick="pinAsFAQ('${item.id}')">📌 Pin as FAQ</button>
            <button class="btn btn-secondary btn-small" onclick="turnIntoGuide('${item.id}')">📖 Turn into Guide</button>
        </div>
    ` : `
        <div class="ai-response">
            <div>
                <span class="ai-badge">AI RESPONSE</span>
            </div>
            <div class="typing-indicator" style="margin: 8px 0;">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;

    return `
        <div class="feed-item" data-item-id="${item.id}">
            <div class="user-question">
                <div class="question-meta">
                    <span>👤 @${item.username || 'anonymous'}</span>
                    <span>•</span>
                    <span>${formatTime(item.timestamp)}</span>
                    <span>•</span>
                    <span>${item.platform || 'Discord'}</span>
                </div>
                ${item.question}
            </div>
            ${responseHTML}
        </div>
    `;
}

// Handle new question from WebSocket
function handleNewQuestion(data) {
    const container = document.getElementById('feedContainer');
    const newItem = createFeedItemHTML(data);
    container.insertAdjacentHTML('afterbegin', newItem);

    // Update metrics
    const currentCount = parseInt(document.getElementById('questionsCount').textContent);
    document.getElementById('questionsCount').textContent = currentCount + 1;
}

// Handle AI response from WebSocket
function handleAIResponse(data) {
    const item = document.querySelector(`[data-item-id="${data.questionId}"]`);
    if (item) {
        const responseContainer = item.querySelector('.ai-response');
        const confidenceBadgeClass = data.confidence < 70 ? 'low' : '';
        const warningBanner = data.confidence < 70 ?
            '<div class="warning-banner">⚠️ Needs moderator review</div>' : '';

        responseContainer.innerHTML = `
            <div>
                <span class="ai-badge">AI RESPONSE</span>
                <span class="confidence-badge ${confidenceBadgeClass}">${data.confidence}% Confidence</span>
            </div>
            ${data.response}
            ${warningBanner}
        `;

        // Add action buttons
        const buttons = document.createElement('div');
        buttons.className = 'action-buttons';
        buttons.innerHTML = `
            <button class="btn btn-primary btn-small" onclick="approveResponse('${data.questionId}')">✓ Approve</button>
            <button class="btn btn-secondary btn-small" onclick="editResponse('${data.questionId}')">✏️ Edit</button>
            <button class="btn btn-secondary btn-small" onclick="pinAsFAQ('${data.questionId}')">📌 Pin as FAQ</button>
            <button class="btn btn-secondary btn-small" onclick="turnIntoGuide('${data.questionId}')">📖 Turn into Guide</button>
        `;
        item.appendChild(buttons);
    }
}

// Action functions
async function approveResponse(id) {
    try {
        const res = await fetch(`/api/questions/${id}/approve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (res.ok) {
            showNotification('Response approved and published!', 'success');
        } else {
            throw new Error('Failed to approve');
        }
    } catch (error) {
        showNotification('Failed to approve response', 'error');
    }
}

async function editResponse(id) {
    const item = document.querySelector(`[data-item-id="${id}"]`);
    const responseEl = item.querySelector('.ai-response');
    const currentText = responseEl.textContent.replace('AI RESPONSE', '').replace(/\d+% Confidence/, '').trim();

    const newResponse = prompt('Edit the AI response:', currentText);
    if (newResponse && newResponse !== currentText) {
        try {
            const res = await fetch(`/api/questions/${id}/edit`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ response: newResponse })
            });

            if (res.ok) {
                showNotification('Response updated!', 'success');
                loadInitialData(); // Refresh
            }
        } catch (error) {
            showNotification('Failed to update response', 'error');
        }
    }
}

async function pinAsFAQ(id) {
    try {
        const res = await fetch(`/api/questions/${id}/pin-faq`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (res.ok) {
            showNotification('Added to FAQ!', 'success');
        }
    } catch (error) {
        showNotification('Failed to add to FAQ', 'error');
    }
}

async function turnIntoGuide(id) {
    try {
        const res = await fetch(`/api/questions/${id}/create-guide`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (res.ok) {
            showNotification('Guide created!', 'success');
        }
    } catch (error) {
        showNotification('Failed to create guide', 'error');
    }
}

// Render automation rules
function renderAutomationRules(rules) {
    const container = document.getElementById('automationRules');

    if (!rules || rules.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); font-size: 12px;">No automation rules configured</p>';
        return;
    }

    container.innerHTML = rules.map(rule => `
        <div class="rule-item">
            <div class="rule-header">
                <div class="rule-title">${rule.name}</div>
                <div class="toggle ${rule.enabled ? '' : 'off'}"
                     data-rule-id="${rule.id}"
                     onclick="toggleRule('${rule.id}', ${!rule.enabled})"></div>
            </div>
            <div class="rule-description">${rule.description}</div>
        </div>
    `).join('');
}

// Toggle automation rule
async function toggleRule(ruleId, enabled) {
    try {
        const res = await fetch(`/api/automation/rules/${ruleId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ enabled })
        });

        if (res.ok) {
            const toggle = document.querySelector(`[data-rule-id="${ruleId}"]`);
            if (enabled) {
                toggle.classList.remove('off');
            } else {
                toggle.classList.add('off');
            }
            showNotification(`Rule ${enabled ? 'enabled' : 'disabled'}`, 'success');
        }
    } catch (error) {
        showNotification('Failed to update rule', 'error');
    }
}

// Utility functions
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000 / 60); // minutes

    if (diff < 1) return 'just now';
    if (diff < 60) return `${diff} minutes ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)} hours ago`;
    return date.toLocaleDateString();
}

function showNotification(message, type = 'info') {
    // Simple notification - you can enhance with a proper toast library
    alert(message);
}

function showError(message) {
    const container = document.getElementById('feedContainer');
    const errorHTML = `
        <div class="error-banner">
            <strong>Error:</strong> ${message}
        </div>
    `;
    container.insertAdjacentHTML('afterbegin', errorHTML);
}

function attachFeedEventListeners() {
    // Additional event listeners if needed
}

// Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        // Close mobile menu
        if (window.innerWidth <= 768) {
            document.getElementById('sidebar').classList.remove('open');
        }
    });
});

// Mobile menu toggle
document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
});

// Token search
document.getElementById('tokenSearch').addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
        const query = e.target.value;
        if (query.trim()) {
            try {
                const res = await fetch('/api/token/query', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query })
                });
                const data = await res.json();
                alert(data.answer); // Replace with proper modal
            } catch (error) {
                showNotification('Failed to get answer', 'error');
            }
        }
    }
});

// Prompt chips
document.querySelectorAll('.prompt-chip').forEach(chip => {
    chip.addEventListener('click', function() {
        document.getElementById('tokenSearch').value = this.textContent;
        document.getElementById('tokenSearch').focus();
    });
});

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    connectWebSocket();
});

// Reconnect on visibility change
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !isConnected) {
        connectWebSocket();
    }
});
