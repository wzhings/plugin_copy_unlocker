// Content script: 移除网页的复制限制

// 移除 JavaScript 限制
function removeJSLimitations() {
    // 禁用 oncontextmenu (右键菜单)
    document.addEventListener('contextmenu', (e) => {
        e.stopPropagation();
    }, true);

    // 禁用 onselectstart (禁止选择)
    document.addEventListener('selectstart', (e) => {
        e.stopPropagation();
    }, true);

    // 禁用 ondragstart (禁止拖拽)
    document.addEventListener('dragstart', (e) => {
        e.stopPropagation();
    }, true);

    // 禁用 oncopy (禁止复制)
    document.addEventListener('copy', (e) => {
        e.stopPropagation();
    }, true);

    // 禁用 oncut (禁止剪切)
    document.addEventListener('cut', (e) => {
        e.stopPropagation();
    }, true);

    // 禁用 onpaste (禁止粘贴)
    document.addEventListener('paste', (e) => {
        e.stopPropagation();
    }, true);

    // 禁用 onmousedown (鼠标按下)
    document.addEventListener('mousedown', (e) => {
        e.stopPropagation();
    }, true);

    // 禁用 onmouseup (鼠标释放)
    document.addEventListener('mouseup', (e) => {
        e.stopPropagation();
    }, true);

    console.log('[Copy Unlocker] JS limitations removed');
}

// 移除 CSS 禁止选择样式
function removeCSSRestrictions() {
    // 创建并注入一个样式表来覆盖禁止选择的样式
    const style = document.createElement('style');
    style.id = 'copy-unlocker-style';

    style.textContent = `
        *, *::before, *::after {
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
            user-select: text !important;
        }

        html, body {
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
            user-select: text !important;
        }

        [oncontextmenu], [onselectstart], [ondragstart] {
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
            user-select: text !important;
        }
    `;

    // 移除已存在的样式（如果有）
    const existingStyle = document.getElementById('copy-unlocker-style');
    if (existingStyle) {
        existingStyle.remove();
    }

    document.head.appendChild(style);
    console.log('[Copy Unlocker] CSS restrictions removed');
}

// 移除元素上的禁止属性
function removeElementRestrictions() {
    // 遍历所有元素，移除禁止属性
    const allElements = document.querySelectorAll('*');
    allElements.forEach(el => {
        // 移除禁止选择的属性
        el.removeAttribute('onselectstart');
        el.removeAttribute('ondragstart');
        el.removeAttribute('oncontextmenu');
        el.removeAttribute('oncopy');
        el.removeAttribute('oncut');
        el.removeAttribute('onpaste');

        // 移除禁止的样式
        const style = window.getComputedStyle(el);
        if (style.webkitUserSelect === 'none' ||
            style.mozUserSelect === 'none' ||
            style.msUserSelect === 'none' ||
            style.userSelect === 'none') {
            el.style.webkitUserSelect = 'text';
            el.style.mozUserSelect = 'text';
            el.style.msUserSelect = 'text';
            el.style.userSelect = 'text';
        }
    });
    console.log('[Copy Unlocker] Element restrictions removed');
}

// 检查网页是否有可复制的文本内容
function hasCopyableContent() {
    const body = document.body;
    if (!body) return false;

    // 检查是否有文本内容
    const text = body.innerText || body.textContent || '';
    const hasText = text.trim().length > 0;

    // 检查是否有可输入的元素
    const hasInputs = document.querySelectorAll('input, textarea, [contenteditable="true"]').length > 0;

    return hasText || hasInputs;
}

// 解锁函数 - 由 background script 调用
function unlock() {
    removeJSLimitations();
    removeCSSRestrictions();
    removeElementRestrictions();
}

// 锁定函数 - 恢复原始状态（可选功能）
function lock() {
    const style = document.getElementById('copy-unlocker-style');
    if (style) {
        style.remove();
    }
    console.log('[Copy Unlocker] Locked');
}

// 监听来自 background script 的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'unlock') {
        // 检查是否有可复制内容
        if (!hasCopyableContent()) {
            sendResponse({ success: false, reason: 'no_content' });
            return;
        }
        unlock();
        sendResponse({ success: true });
    } else if (message.action === 'lock') {
        lock();
        sendResponse({ success: true });
    } else if (message.action === 'getStatus') {
        sendResponse({ unlocked: true });
    } else if (message.action === 'checkContent') {
        // 检查网页是否有可复制内容
        sendResponse({ hasContent: hasCopyableContent() });
    }
    return true;
});

// 导出函数供测试使用
window.CopyUnlocker = {
    unlock,
    lock
};
