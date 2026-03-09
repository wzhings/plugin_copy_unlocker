// Popup script: Handle popup interactions

document.addEventListener('DOMContentLoaded', async () => {
    const toggle = document.getElementById('toggle');
    const iconBox = document.getElementById('icon-box');
    const iconSvg = document.getElementById('icon-svg');
    const labelOff = document.getElementById('label-off');
    const labelOn = document.getElementById('label-on');
    const hint = document.querySelector('.hint');

    // Lock icon SVG
    const lockIcon = `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`;

    // Unlock icon SVG (checkmark)
    const unlockIcon = `<path d="M20 6L9 17l-5-5"/>`;

    // Warning icon SVG (triangle)
    const warningIcon = `<polygon points="12,2 2,22 22,22"/>`;

    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab) {
        return;
    }

    // Check if the tab is a supported page (not chrome://, about:, etc.)
    const isSupportedPage = tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('about:') && !tab.url.startsWith('devtools://');

    if (!isSupportedPage) {
        // Show error message for unsupported pages
        iconBox.classList.remove('locked', 'unlocked');
        iconBox.classList.add('warning');
        iconBox.style.background = '#ff9800';
        iconSvg.innerHTML = warningIcon;
        iconSvg.setAttribute('stroke', '#fff');
        document.querySelector('.title').textContent = 'Not Supported';
        document.querySelector('.subtitle').textContent = 'This page cannot be modified';
        toggle.disabled = true;
        hint.textContent = 'Open a regular webpage to use';
        return;
    }

    // 检查网页是否有可复制内容
    let hasContent = true;
    let checkContentSuccess = false;
    try {
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'checkContent' });
        hasContent = response && response.hasContent;
        checkContentSuccess = true;
    } catch (e) {
        // Content script may not be loaded yet
        console.log('checkContent failed:', e);
    }

    // 获取该标签页之前的状态
    let tabState = { unlocked: false, hasContent: true };
    try {
        const stateResponse = await chrome.runtime.sendMessage({
            action: 'getTabState',
            tabId: tab.id
        });
        if (stateResponse) {
            tabState = stateResponse;
        }
    } catch (e) {
        console.log('Failed to get tab state:', e);
    }

    // 如果 content script 成功检测了内容，更新 hasContent
    if (checkContentSuccess) {
        tabState.hasContent = hasContent;
    }

    // 根据是否有内容决定状态
    const isWarning = !tabState.hasContent;
    const isUnlocked = tabState.hasContent ? tabState.unlocked : false;

    // 更新 UI
    updateUI(isUnlocked, isWarning);

    function updateUI(unlocked, isWarning = false) {
        toggle.checked = unlocked;

        if (isWarning) {
            // 警告状态 - 橘色三角形
            iconBox.classList.remove('locked', 'unlocked');
            iconBox.classList.add('warning');
            iconBox.style.background = '#ff9800';
            iconSvg.innerHTML = warningIcon;
            iconSvg.setAttribute('stroke', '#fff');
            labelOff.classList.remove('active');
            labelOn.classList.remove('active');
            toggle.disabled = true;
            document.querySelector('.title').textContent = 'No Content';
            document.querySelector('.subtitle').textContent = 'Nothing to copy here';
            hint.textContent = 'This page has no selectable text';
        } else if (unlocked) {
            iconBox.classList.remove('locked', 'warning');
            iconBox.classList.add('unlocked');
            iconBox.style.background = '';
            iconSvg.innerHTML = unlockIcon;
            iconSvg.setAttribute('stroke', '#fff');
            iconBox.style.background = '#4CAF50';
            labelOn.classList.add('active');
            labelOff.classList.remove('active');
            toggle.disabled = false;
        } else {
            iconBox.classList.remove('unlocked', 'warning');
            iconBox.classList.add('locked');
            iconBox.style.background = '';
            iconSvg.innerHTML = lockIcon;
            iconSvg.setAttribute('stroke', '#666');
            iconBox.style.background = '#e0e0e0';
            labelOff.classList.add('active');
            labelOn.classList.remove('active');
            toggle.disabled = false;
        }
    }

    // Handle toggle change
    toggle.addEventListener('change', async () => {
        if (!isSupportedPage) {
            toggle.checked = !toggle.checked;
            return;
        }

        const newState = toggle.checked;
        const [currentTab] = await chrome.tabs.query({ active: true, currentWindow: true });

        try {
            // 发送消息给 content script
            await chrome.tabs.sendMessage(currentTab.id, {
                action: newState ? 'unlock' : 'lock'
            });

            // 获取当前实际的 hasContent 状态
            let currentHasContent = tabState.hasContent;
            try {
                const response = await chrome.tabs.sendMessage(currentTab.id, { action: 'checkContent' });
                currentHasContent = response && response.hasContent;
            } catch (e) {
                // Use existing value
            }

            // 保存状态
            await chrome.runtime.sendMessage({
                action: 'setTabState',
                tabId: currentTab.id,
                unlocked: newState,
                hasContent: currentHasContent
            });

            // 更新本地状态
            tabState.unlocked = newState;
            tabState.hasContent = currentHasContent;

            updateUI(newState, false);
        } catch (e) {
            console.error('Failed to toggle:', e);
            // Revert toggle if failed
            toggle.checked = !newState;
        }
    });
});
