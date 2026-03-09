// Background script: 管理插件状态和处理图标点击

// 存储每个标签页的状态
// tabStates[tabId] = { unlocked: boolean, hasContent: boolean }
// unlocked: 用户手动打开的开关状态
// hasContent: 网页是否有可复制内容
const tabStates = {};

// 图标类型
const IconType = {
    LOCKED: 'locked',       // 锁定状态（关闭）
    UNLOCKED: 'unlocked',  // 解锁状态（开启）
    WARNING: 'warning'      // 不适用（橘色三角形）
};

// 获取图标路径
function getIconPath(iconType) {
    if (iconType === IconType.WARNING) {
        return {
            16: 'icons/icon16_warning.png',
            48: 'icons/icon48_warning.png',
            128: 'icons/icon128_warning.png'
        };
    }
    return {
        16: `icons/icon16${iconType === IconType.UNLOCKED ? '_unlocked' : ''}.png`,
        48: `icons/icon48${iconType === IconType.UNLOCKED ? '_unlocked' : ''}.png`,
        128: `icons/icon128${iconType === IconType.UNLOCKED ? '_unlocked' : ''}.png`
    };
}

// 更新图标显示
function updateIcon(tabId, iconType) {
    try {
        chrome.action.setIcon({
            tabId: tabId,
            path: getIconPath(iconType)
        }, () => {
            if (chrome.runtime.lastError) {
                console.log('[Copy Unlocker] Icon update error:', chrome.runtime.lastError.message);
            }
        });
    } catch (e) {
        console.log('[Copy Unlocker] Icon update exception:', e);
    }
}

// 根据标签页状态确定显示哪个图标
function getIconForTab(tabId) {
    const state = tabStates[tabId];
    if (!state || state.hasContent === false) {
        return IconType.WARNING; // 无内容显示警告
    }
    return state.unlocked ? IconType.UNLOCKED : IconType.LOCKED;
}

// 切换指定标签页的解锁状态
function toggleTab(tabId) {
    const state = tabStates[tabId] || { unlocked: false, hasContent: true };
    const newState = !state.unlocked;

    // 更新状态
    tabStates[tabId] = { ...state, unlocked: newState };

    // 如果没有内容，保持警告状态
    if (state.hasContent === false) {
        updateIcon(tabId, IconType.WARNING);
        return false;
    }

    // 更新图标
    const iconType = newState ? IconType.UNLOCKED : IconType.LOCKED;
    updateIcon(tabId, iconType);

    // 发送消息给 content script
    chrome.tabs.sendMessage(tabId, {
        action: newState ? 'unlock' : 'lock'
    }, (response) => {
        if (chrome.runtime.lastError) {
            console.log('[Copy Unlocker] Content script not ready yet');
        }
    });

    console.log(`[Copy Unlocker] Tab ${tabId}: ${newState ? 'unlocked' : 'locked'}`);
    return newState;
}

// 监听插件图标点击
chrome.action.onClicked.addListener((tab) => {
    toggleTab(tab.id);
});

// 监听标签页更新 - 检查内容（但不覆盖用户已解锁的状态）
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        // 检查是否有可复制内容
        chrome.tabs.sendMessage(tabId, { action: 'checkContent' }, (response) => {
            const hasContent = response && response.hasContent;
            const state = tabStates[tabId] || { unlocked: false, hasContent: true };

            // 只更新 hasContent，保留用户的 unlocked 状态
            tabStates[tabId] = { unlocked: state.unlocked, hasContent };

            // 更新图标
            updateIcon(tabId, getIconForTab(tabId));
        });
    }
});

// 监听标签页关闭 - 清理状态
chrome.tabs.onRemoved.addListener((tabId) => {
    delete tabStates[tabId];
});

// 监听标签页激活 - 显示该标签页对应的图标状态
chrome.tabs.onActivated.addListener((activeInfo) => {
    const tabId = activeInfo.tabId;
    // 显示该标签页的当前状态（锁定、解锁或警告）
    updateIcon(tabId, getIconForTab(tabId));
});

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'setTabState' && message.tabId) {
        // 设置标签页状态（由 popup 调用）
        tabStates[message.tabId] = {
            unlocked: message.unlocked,
            hasContent: message.hasContent
        };
        updateIcon(message.tabId, getIconForTab(message.tabId));
    } else if (message.action === 'getTabState' && message.tabId) {
        // 获取标签页状态（由 popup 调用）
        sendResponse(tabStates[message.tabId] || { unlocked: false, hasContent: true });
    }
    return true;
});

console.log('[Copy Unlocker] Background script loaded');
