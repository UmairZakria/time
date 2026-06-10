# 🌍 World Time & Weather App

A modern web application built with **Next.js 16** and **Tailwind CSS** that displays the current time and weather for different countries and their states worldwide. Defaults to the United States with support for 50 US states plus major international locations.

## Features

✨ **Real-time Clock Display**
- Live time updates for selected locations
- Timezone-aware time display
- Full date and day information

🌤️ **Weather Integration**
- Current temperature and weather conditions
- Wind speed and humidity information
- Visual weather indicators with emojis
- Real-time data via Open-Meteo API (no authentication required)

🗺️ **Global Location Support**
- All 50 US states as default locations
- Support for international countries (UK, Canada, Australia, Japan, India, Germany, France, Brazil, and more)
- Easy country and state/region selector
- Geographic coordinates display (latitude/longitude)

## Tech Stack

- **Framework:** Next.js 16.2.6
- **UI Framework:** React 19
- **Styling:** Tailwind CSS 3.4
- **Language:** TypeScript
- **Weather API:** Open-Meteo (free, no API key required)
- **Timezone Handling:** JavaScript Intl API

## Getting Started

### Prerequisites
- Node.js 18.17 or later
- npm or yarn

### Installation

1. Clone or navigate to the project directory:
```bash
cd time
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
app/
├── components/
│   ├── LocationSelector.tsx    # Country/state selector
│   ├── TimeDisplay.tsx         # Live time display component
│   └── WeatherDisplay.tsx      # Weather information display
├── utils/
│   └── locations.ts            # Location data and helper functions
├── layout.tsx                  # Root layout with metadata
├── page.tsx                    # Main page component
└── globals.css                 # Global Tailwind styles
```

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## How to Use

1. **Select a Location:** Use the dropdown selectors to choose a country and state/region
2. **View Time:** The current time displays automatically with timezone information
3. **Check Weather:** Real-time weather data loads from the Open-Meteo API
4. **Location Details:** View timezone, coordinates, and geographic information

## API Integration

### Open-Meteo Weather API
- Provides weather data for any geographic location
- Free tier with no authentication needed
- Updates every 10 minutes in the app
- Returns: temperature, weather conditions, wind speed, humidity

## Customization

### Adding New Locations
Edit `app/utils/locations.ts` and add entries to the `locations` array:

```typescript
{
  country: 'Your Country',
  state: 'Your Region',
  timezone: 'Timezone/Name',
  latitude: 0.0,
  longitude: 0.0,
  abbreviation: 'AB' // optional
}
```

### Styling
- All styling uses Tailwind CSS utility classes
- Customize colors and layout in component files
- Modify `tailwind.config.ts` for theme changes

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Performance

- Built with Next.js 16 using Turbopack for fast builds
- Client-side components with 'use client' directive
- Optimized API calls with 10-minute intervals
- Minimal bundle size

## Deployment

This app can be deployed to:
- **Vercel** (recommended for Next.js)
- AWS, Google Cloud, Azure, or any Node.js hosting
- Docker containers

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

## Contributing

Contributions are welcome! Feel free to:
- Add more countries/locations
- Improve UI/UX
- Add additional weather metrics
- Optimize performance

## License

This project is open source and available under the MIT License.

## Support

For issues or feature requests, please open an issue in the project repository.

---

Built with ❤️ using Next.js and Tailwind CSS

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
