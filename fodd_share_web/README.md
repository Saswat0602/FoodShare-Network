# FoodShare Network Web App

A modern web application for the FoodShare Network platform, built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

- 🌙 **Dark/Light Theme Support** - Automatic theme switching with system preference detection
- 🎨 **Component-Based Architecture** - Reusable UI components with consistent styling
- 📱 **Responsive Design** - Mobile-first approach with Tailwind CSS
- ⚡ **Server-Side Rendering** - Built with Next.js for optimal performance
- 🔄 **State Management** - Redux Toolkit for global state management
- 🎯 **TypeScript** - Full type safety throughout the application

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Redux Toolkit + React Redux
- **Theme**: next-themes for dark/light mode
- **UI Components**: Custom components with Radix UI primitives
- **Icons**: Lucide React
- **Utilities**: clsx, tailwind-merge, class-variance-authority

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository and navigate to the web app directory:
```bash
cd fodd_share_web
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
fodd_share_web/
├── app/                    # Next.js App Router pages
│   ├── globals.css        # Global styles and theme variables
│   ├── layout.tsx         # Root layout with providers
│   └── page.tsx           # Home page
├── components/            # Reusable components
│   ├── layout/           # Layout components (Navigation, etc.)
│   ├── providers/        # Context providers (Theme, Redux)
│   └── ui/              # Base UI components (Button, Card, etc.)
├── hooks/               # Custom React hooks
├── lib/                 # Utility functions and configurations
│   ├── colors.ts        # Color definitions
│   ├── theme.ts         # Theme configuration
│   └── utils.ts         # Utility functions
├── redux/               # Redux store and slices
├── services/            # API services
└── types/               # TypeScript type definitions
```

## Theme System

The app uses a comprehensive theme system with:

- **CSS Variables**: All colors are defined as CSS custom properties
- **Dark/Light Modes**: Automatic switching based on system preference
- **Consistent Colors**: Same color palette as the React Native app
- **Component Variants**: Pre-built component variants for different themes

### Color Palette

- **Primary**: Green shades (#2E7D32, #4CAF50, #1B5E20)
- **Secondary**: Orange shades (#FF6F00, #FFB74D)
- **Status Colors**: Success, Warning, Error, Info
- **Food Categories**: Specific colors for different food types

## Component Library

### Base Components

- `Button` - Multiple variants (default, outline, ghost, etc.)
- `Card` - Flexible card component with header, content, footer
- `Input` - Styled input field with focus states
- `Loading` - Loading spinners and skeleton components
- `ThemeToggle` - Dark/light mode toggle

### Layout Components

- `Navigation` - Main navigation bar with responsive design
- `ErrorBoundary` - Error handling component

## Development

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Adding New Components

1. Create the component in the appropriate directory
2. Use the `cn()` utility for class merging
3. Follow the existing component patterns
4. Add proper TypeScript types
5. Include theme-aware styling

### Styling Guidelines

- Use Tailwind CSS classes for styling
- Leverage CSS variables for theme colors
- Follow the established color naming conventions
- Use the `cn()` utility for conditional classes
- Maintain responsive design principles

## Deployment

The app is ready for deployment on platforms like:

- Vercel (recommended for Next.js)
- Netlify
- AWS Amplify
- Any platform supporting Node.js

## Contributing

1. Follow the existing code structure and patterns
2. Use TypeScript for all new code
3. Ensure components are theme-aware
4. Test in both light and dark modes
5. Maintain responsive design

## License

This project is part of the FoodShare Network platform.
