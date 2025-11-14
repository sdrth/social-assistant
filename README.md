## Smart Social Assistant

**Smart Social Assistant** is a Chrome extension that provides a convenient sidebar for managing your social media activities and quick actions on LinkedIn.

The actual extension source lives in the `extension/` directory of this repository.

Smart Social Assistant is an independent open-source project and is **not affiliated with, sponsored, or endorsed by LinkedIn or Microsoft**.

### Features

- **LinkedIn-only sidebar**: Modern, clean sidebar interface that appears only on LinkedIn.
- **Quick social tools**: Fast access to commonly used social media actions.
- **Profile management**: Shortcuts to view and manage your LinkedIn profile.
- **Analytics view**: Space for showing engagement or activity insights.
- **Quick actions panel**: Buttons for frequent workflows.
- **Customizable settings**: Configure how the sidebar behaves.

### Repository structure

```text
.
├── extension/              # Chrome extension source (load this folder in chrome://extensions)
│   ├── manifest.json
│   ├── popup.html
│   ├── sidepanel.html
│   ├── manage.html
│   ├── js/
│   ├── styles/
│   ├── icons/
│   └── PRIVACY_POLICY.txt
├── LICENSE
└── README.md
```

### Requirements

- Google Chrome version 114 or higher
- Manifest V3 support

### Installation (Chrome)

1. Clone this repository or download the ZIP file.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked**.
5. Select the `extension/` directory from this repository.

### Usage

1. Visit `linkedin.com`.
2. The extension icon in your Chrome toolbar will become active.
3. Click the icon to open the sidebar or side panel.
4. Use the navigation menu to access different features.
5. Customize your profile and settings as needed.

> Note: The sidebar is only available when you're on LinkedIn. On other websites, clicking the extension icon will show a message indicating that it only works on LinkedIn.

### Disclaimer

- **No automation of prohibited actions**: This extension helps you draft content (comments and posts) but does not automate posting, following, messaging, or other actions that violate LinkedIn’s terms or policies.
- **You remain responsible**: You are solely responsible for reviewing, editing, and deciding whether to use any AI-generated text, and for ensuring your use of the extension complies with LinkedIn’s Terms of Service and community guidelines.
- **No liability for account actions**: The authors and contributors are not responsible or liable for any actions taken by LinkedIn (including warnings, restrictions, or account enforcement) that may result from how you choose to use this extension.

### Development

To modify or enhance the extension:

1. Make changes to the source files under the `extension/` directory (HTML, JS, and CSS).
2. In `chrome://extensions/`, click the **Reload** button on the Smart Social Assistant extension.
3. Test your changes on `linkedin.com`.

Key entry points inside `extension/`:

- `manifest.json`: Extension configuration and permissions.
- `popup.html` / `popup.js`: Toolbar popup UI and behavior.
- `sidepanel.html` / `sidepanel.js`: LinkedIn side panel experience.
- `content.js`: Logic injected into LinkedIn pages.
- `background.js`: Background/service worker logic.
- `manage.html` / `manage.js`: Management or settings view.

### Privacy

The extension’s privacy details are documented in `extension/PRIVACY_POLICY.txt`.

### License

This project is released into the public domain under the terms of the **Unlicense**.  
See `LICENSE` for full details.