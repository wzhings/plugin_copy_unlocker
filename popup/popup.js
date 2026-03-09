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
    try {
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'checkContent' });
        hasContent = response && response.hasContent;
    } catch (e) {
        // Content script may not be loaded yet
    }

    // 如果没有可复制内容，显示警告状态
    if (!hasContent) {
        updateUI(false, true);
        document.querySelector('.title').textContent = 'No Content';
        document.querySelector('.subtitle').textContent = 'Nothing to copy here';
        hint.textContent = 'This page has no selectable text';
        return;
    }

    // 默认状态为锁定（关闭）- 需要手动 toggle 打开
    const isUnlocked = false;
    updateUI(isUnlocked);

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
            await chrome.tabs.sendMessage(currentTab.id, {
                action: newState ? 'unlock' : 'lock'
            });
            updateUI(newState);
        } catch (e) {
            console.error('Failed to toggle:', e);
            // Revert toggle if failed
            toggle.checked = !newState;
        }
    });
});
