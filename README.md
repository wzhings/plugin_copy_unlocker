# Copy Unlocker

A Chrome/Edge browser extension that unlocks copy restrictions on web pages, allowing you to freely copy any web content.

## Features

- One-click unlock: Click the icon to remove copy restrictions on any webpage
- Status display: Icon color changes to show current status (gray=locked, green=unlocked)
- ON/OFF toggle: Easy to understand switch in popup
- Lightweight: No complex configuration needed, just open and use

## How It Works

The extension removes copy restrictions by:

1. **Removing JavaScript restrictions** - Disables events like `oncontextmenu`, `onselectstart`, `ondragstart` that prevent copying
2. **Removing CSS user-select restrictions** - Overrides styles like `-webkit-user-select: none`

## Installation

### Chrome

1. Open Chrome browser and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the `copy-unlocker` folder

### Microsoft Edge

1. Open Edge browser and go to `edge://extensions/`
2. Enable "Developer mode" in the left sidebar
3. Click "Load unpacked"
4. Select the `copy-unlocker` folder

## Usage

1. Visit a webpage where copying is blocked
2. Click the extension icon next to the address bar
3. Click the ON/OFF toggle in the popup, or click the icon directly
4. The icon changes from gray to green, indicating the page is unlocked
5. Now you can freely copy content from the webpage

## Project Structure

```
copy-unlocker/
├── manifest.json          # Extension manifest
├── background.js          # Background script
├── content.js             # Content script (injected into web pages)
├── popup/                 # Popup UI
│   ├── popup.html
│   └── popup.js
└── icons/                 # Icon files
```

## Publishing

### Chrome Web Store

1. Create a Google Developer account at https://developer.chrome.com/
2. Pay the one-time registration fee ($5)
3. Zip the extension files (exclude .git, README.md, etc.)
4. Upload to Chrome Web Store Developer Dashboard
5. Submit for review

### Edge Add-ons

1. Create a Microsoft account
2. Go to https://partner.microsoft.com/
3. Register as a Edge extensions developer
4. Submit your extension for review

## License

MIT
