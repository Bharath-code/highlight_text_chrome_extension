# Highlight Saver - Chrome Extension

A powerful Chrome extension built with Svelte 5 that allows you to save, organize, and summarize text highlights from any webpage using AI-powered insights.

## Features

### 🎯 Core Functionality
- **Text Selection & Highlighting**: Select any text on a webpage and save it with a single click
- **Smart Tooltip**: Non-intrusive Shadow DOM tooltip appears on text selection
- **Instant Save**: Highlights are saved locally with metadata (URL, title, timestamp, favicon)

### 🔍 Organization & Search
- **Search Highlights**: Find saved highlights quickly with real-time search
- **Filter by Website**: Organize highlights by source website
- **Date-based Sorting**: View highlights chronologically
- **Bulk Operations**: Select and manage multiple highlights at once

### 🤖 AI-Powered Summarization
- **Individual Summaries**: Get AI-generated summaries of single highlights
- **Bulk Summarization**: Summarize multiple highlights to find common themes
- **OpenAI Integration**: Powered by GPT-3.5 Turbo for intelligent insights
- **Token Management**: Smart token estimation and usage tracking

### ⚙️ Configuration
- **Options Page**: Dedicated settings page for API key management
- **Secure Storage**: API keys stored locally in browser storage
- **API Key Validation**: Built-in validation and testing of OpenAI keys

## Technology Stack

- **Frontend**: Svelte 5 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Build Tool**: Vite with custom Chrome extension configuration
- **Extension API**: Chrome Manifest V3
- **AI Integration**: OpenAI GPT-3.5 Turbo API
- **Storage**: Chrome Storage API

## Project Structure

```
highlight_text/
├── extension/
│   ├── background/
│   │   └── service-worker.ts      # Background service worker
│   ├── common/
│   │   ├── types.ts               # TypeScript interfaces
│   │   ├── storage.ts             # Storage utilities
│   │   └── summarization.ts       # AI summarization service
│   ├── content/
│   │   └── content.ts             # Content script with tooltip
│   ├── popup/
│   │   ├── App.svelte             # Main popup component
│   │   ├── SearchBar.svelte       # Search functionality
│   │   ├── HighlightList.svelte   # Highlight management
│   │   ├── HighlightItem.svelte   # Individual highlight display
│   │   ├── SummaryModal.svelte    # AI summary interface
│   │   ├── LoadingSpinner.svelte  # Loading states
│   │   ├── EmptyState.svelte      # Empty state handling
│   │   ├── index.html             # Popup HTML
│   │   ├── main.ts                # Popup entry point
│   │   └── styles.css             # Popup styles
│   ├── options/
│   │   ├── App.svelte             # Options page component
│   │   ├── index.html             # Options HTML
│   │   ├── main.ts                # Options entry point
│   │   └── styles.css             # Options styles
│   ├── icons/
│   │   ├── icon-16.svg            # Extension icons
│   │   ├── icon-32.svg
│   │   ├── icon-48.svg
│   │   └── icon-128.svg
│   └── manifest.json              # Extension manifest
├── vite.config.ts                 # Vite configuration
├── tailwind.config.cjs            # Tailwind configuration
├── tsconfig.json                  # TypeScript configuration
├── tsconfig.node.json             # Node TypeScript config
└── package.json                   # Dependencies
```

## Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Chrome browser
- OpenAI API key (for summarization features)

### Development Setup

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd highlight_text
   npm install
   ```

2. **Build the Extension**
   ```bash
   npm run build
   ```

3. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the `dist` folder

4. **Configure API Key**
   - Right-click the extension icon → Options
   - Enter your OpenAI API key
   - Save and test the connection

### Development Commands

```bash
# Development build with watch mode
npm run dev

# Production build
npm run build

# Create distribution zip
npm run zip

# Clean build artifacts
npm run clean
```

## Usage Guide

### Saving Highlights
1. Navigate to any webpage
2. Select text you want to highlight
3. Click the "Save Highlight" button in the tooltip
4. The highlight is saved automatically

### Managing Highlights
1. Click the extension icon to open the popup
2. Browse, search, or filter your saved highlights
3. Click on any highlight to visit its source page
4. Use the delete button to remove unwanted highlights

### AI Summarization
1. Ensure your OpenAI API key is configured
2. Select one or more highlights in the popup
3. Click "Summarize Selected" or use individual summary buttons
4. View the AI-generated summary in the modal

## Configuration

### OpenAI API Setup
1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Copy the key (starts with `sk-`)
4. Open extension options and paste the key
5. Test the connection

### Customization
The extension uses a design system based on Tailwind CSS with custom brand colors and components. You can modify the styling in the respective `.css` files.

## Security & Privacy

- **Local Storage**: All highlights are stored locally in your browser
- **API Key Security**: OpenAI keys are stored securely in Chrome's local storage
- **No Data Collection**: The extension doesn't collect or transmit personal data
- **Minimal Permissions**: Only requests necessary Chrome permissions

## Browser Compatibility

- Chrome 88+ (Manifest V3 support)
- Chromium-based browsers (Edge, Brave, etc.)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, feature requests, or questions:
- Open an issue on GitHub
- Check the troubleshooting section below

## Troubleshooting

### Common Issues

**Extension not loading highlights**
- Check if the content script is injected properly
- Verify the extension has necessary permissions
- Try refreshing the webpage

**AI summarization not working**
- Verify your OpenAI API key is valid
- Check your OpenAI account has sufficient credits
- Ensure you have internet connectivity

**Tooltip not appearing**
- Check if the page allows content scripts
- Try disabling other extensions that might conflict
- Refresh the page and try again

**Build errors**
- Ensure Node.js version is 18+
- Delete `node_modules` and run `npm install` again
- Check for TypeScript errors in the console

---

**Built with ❤️ using Svelte 5, TypeScript, and modern web technologies**