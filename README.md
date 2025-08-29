# Join Us Page - S.C.E.A.R.

A standalone Next.js application featuring the "Join Us" page extracted from the S.C.E.A.R. (Sodalitas Consultique Equitum Auxiliorum Romanorum) website.

## Overview

This project contains the join-us page functionality from the main S.C.E.A.R. website, packaged as a standalone application. It showcases the organization's offerings and provides information for potential members interested in joining the Roman auxiliary forces reenactment group.

## Features

- **Hero Section** with compelling Roman legionaries imagery
- **Feature Cards** showcasing activities like Training, Craft Skills, Performances, Workshops, and Visits to Rome
- **Interactive Map** displaying training locations and events
- **Modern Calendar** for viewing upcoming events and activities
- **Membership Process** with step-by-step guidance
- **Contact Form** for potential members to express interest
- **FAQ Section** addressing common membership questions

## Tech Stack

- **Framework**: Next.js 15.2.4
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **Maps**: OpenStreetMap integration
- **Date Handling**: date-fns
- **Mapping**: React Leaflet

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/minothegreat881/join-us.git
   cd join-us
   ```

2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── join-us/
│   │   ├── JoinUsClientPage.tsx    # Main join-us page component
│   │   └── page.tsx                # Next.js page wrapper
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Home page (redirects to join-us)
│   └── globals.css                 # Global styles
├── components/
│   ├── ui/                         # Reusable UI components
│   ├── modern-calendar.tsx         # Calendar component
│   ├── scrolling-feature-cards.tsx # Feature cards carousel
│   └── simple-map.tsx             # Map component
├── lib/
│   ├── events-data.ts             # Sample events data
│   ├── strapi-api.ts              # API integration helpers
│   └── utils.ts                   # Utility functions
└── public/                        # Static assets
```

## Key Components

### JoinUsClientPage
The main page component that orchestrates all sections and manages state for event selection, form handling, and calendar interactions.

### ScrollingFeatureCards
Auto-scrolling carousel showcasing the organization's key activities with responsive design and navigation controls.

### SimpleMap
OpenStreetMap integration displaying training locations with interactive markers and location selection.

### ModernCalendar
Full-featured calendar component with event display, admin functionality, and Slovak localization.

## Configuration

The application uses several configuration files:
- `tailwind.config.ts` - Tailwind CSS configuration
- `next.config.mjs` - Next.js configuration
- `tsconfig.json` - TypeScript configuration
- `components.json` - UI components configuration

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Contributing

This is a specialized extraction from the main S.C.E.A.R. website. For contributions to the main project, please refer to the primary repository.

## License

This project is part of the S.C.E.A.R. organization's web presence.

## About S.C.E.A.R.

S.C.E.A.R. (Sodalitas Consultique Equitum Auxiliorum Romanorum) is a Roman auxiliary forces reenactment group dedicated to historical accuracy in Roman military technology, strategy, culture, and society.