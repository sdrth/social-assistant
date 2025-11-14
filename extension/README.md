# Smart Social Chrome Extension

A Chrome extension that provides a convenient sidebar for managing your social media activities and quick actions on LinkedIn.

This is an independent open-source project and is **not affiliated with, sponsored, or endorsed by LinkedIn or Microsoft**.

## Features

- Modern, clean sidebar interface that appears only on LinkedIn
- Quick access to social media tools
- Profile management
- Analytics view
- Quick actions panel
- Customizable settings

## Installation

1. Clone this repository or download the ZIP file
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension directory

## Usage

1. Visit LinkedIn.com
2. The extension icon in your Chrome toolbar will become active
3. Click the icon to open the sidebar
4. Use the navigation menu to access different features
5. Customize your profile and settings as needed

Note: The sidebar is only available when you're on LinkedIn.com. On other websites, clicking the extension icon will show a message indicating that it only works on LinkedIn.

## Disclaimer

- **No automation of prohibited actions**: This extension assists with drafting content (comments and posts) but does not automate posting, following, messaging, or other actions that violate LinkedIn’s terms or policies.
- **You remain responsible**: You are solely responsible for reviewing, editing, and deciding whether to use any AI-generated text, and for ensuring your use of the extension complies with LinkedIn’s Terms of Service and community guidelines.
- **No liability for account actions**: The authors and contributors are not responsible or liable for any actions taken by LinkedIn (including warnings, restrictions, or account enforcement) that may result from how you choose to use this extension.

## Requirements

- Google Chrome version 114 or higher
- Manifest V3 support

## Development

To modify or enhance the extension:

1. Make changes to the source files
2. Reload the extension in `chrome://extensions/`
3. Test your changes on LinkedIn.com

## Directory Structure

```
├── manifest.json
├── sidebar.html
├── styles/
│   └── sidebar.css
├── js/
│   ├── sidebar.js
│   └── background.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## License

This extension is released into the public domain under the terms of the **Unlicense**.  
See the root-level `LICENSE` file for full details.