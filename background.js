// Background script: 管理插件状态和处理图标点击

// 存储每个标签页的解锁状态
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
    chrome.action.setIcon({
        tabId: tabId,
        path: getIconPath(iconType)
    });
}

// 切换指定标签页的解锁状态
function toggleTab(tabId) {
    const currentState = tabStates[tabId] || false;
    const newState = !currentState;
    tabStates[tabId] = newState;

    // 更新图标 - 根据状态显示锁定或解锁图标
    const iconType = newState ? IconType.UNLOCKED : IconType.LOCKED;
    updateIcon(tabId, iconType);

    // 发送消息给 content script
    chrome.tabs.sendMessage(tabId, {
        action: newState ? 'unlock' : 'lock'
    }, (response) => {
        if (chrome.runtime.lastError) {
            // 可能 content script 还没有加载，忽略错误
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

// 监听标签页更新 - 恢复状态
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        // 检查是否应该自动解锁（可选功能）
        // 目前新标签页默认是锁定状态
    }
});

// 监听标签页关闭 - 清理状态
chrome.tabs.onRemoved.addListener((tabId) => {
    delete tabStates[tabId];
});

// 监听标签页激活 - 始终显示锁定状态（需要手动 toggle）
chrome.tabs.onActivated.addListener((activeInfo) => {
    const tabId = activeInfo.tabId;
    // 始终显示锁定状态，用户需要手动 toggle
    updateIcon(tabId, IconType.LOCKED);
});

console.log('[Copy Unlocker] Background script loaded');
