# Messenger Widget Desktop

A lightweight desktop application for Windows that provides a floating Facebook Messenger widget.

## Features

- Floating circular icon on screen's right edge
- Draggable and snappable to screen edges
- Expandable chat panel with smooth animations
- Lazy-loaded Messenger webview
- Dark/light mode support
- Unread message badge
- Position persistence across restarts

## Development

### Prerequisites

- Node.js 16+
- npm or yarn

### Setup

```bash
npm install
```

### Development Server

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Testing

```bash
npm run test:run
```

## Project Structure

```
src/
├── components/
│   ├── FloatingIcon.tsx
│   ├── ChatPanel.tsx
│   └── MessengerWebview.tsx
├── stores/
│   ├── uiStore.ts
│   └── windowStore.ts
├── types/
│   └── index.ts
├── test/
│   └── setup.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Architecture

- **React 18**: UI framework
- **Zustand**: State management
- **Tailwind CSS**: Styling
- **Vite**: Build tool
- **Vitest**: Testing framework

## Requirements

See `.kiro/specs/messenger-widget-desktop/requirements.md` for detailed requirements.

## Design

See `.kiro/specs/messenger-widget-desktop/design.md` for architecture and design details.
