export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';
export type WeatherCategory = 'clear' | 'clouds' | 'rain' | 'snow' | 'fog';

// Map WMO codes (Open-Meteo) to WeatherCategory
export function getWeatherCategory(code: number): WeatherCategory {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'clouds';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 55) || (code >= 61 && code <= 65) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99)) {
    return 'rain';
  }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return 'snow';
  }
  return 'clear';
}

// Map an OpenWeather condition id to a WeatherCategory. Kept here so the
// rest of the app does not need to import the full weatherApi module just
// to bucket a single id. The single source of truth for this mapping is
// `owIdToCategory` in weatherApi.ts - keep the two in sync.
export function getWeatherCategoryFromOpenWeatherId(id: number): WeatherCategory {
  if (id >= 200 && id < 300) return 'rain'; // Thunderstorm
  if (id >= 300 && id < 400) return 'rain'; // Drizzle
  if (id >= 500 && id < 600) return 'rain'; // Rain
  if (id >= 600 && id < 700) return 'snow'; // Snow
  if (id >= 700 && id < 800) {
    if (id === 781) return 'rain'; // Tornado
    return 'fog';
  }
  if (id === 800) return 'clear';
  if (id >= 801 && id <= 802) return 'clouds';
  if (id >= 803 && id <= 804) return 'clouds';
  return 'clear';
}

// Map hours to TimeOfDay
export function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

// Major city mapping for each state
const stateCityMap: Record<string, string> = {
  'Alabama': 'Birmingham',
  'Alaska': 'Anchorage',
  'Arizona': 'Phoenix',
  'Arkansas': 'Little Rock',
  'California': 'Los Angeles',
  'Colorado': 'Denver',
  'Connecticut': 'Hartford',
  'Delaware': 'Wilmington',
  'Florida': 'Miami',
  'Georgia': 'Atlanta',
  'Hawaii': 'Honolulu',
  'Idaho': 'Boise',
  'Illinois': 'Chicago',
  'Indiana': 'Indianapolis',
  'Iowa': 'Des Moines',
  'Kansas': 'Kansas City',
  'Kentucky': 'Louisville',
  'Louisiana': 'New Orleans',
  'Maine': 'Portland',
  'Maryland': 'Baltimore',
  'Massachusetts': 'Boston',
  'Michigan': 'Detroit',
  'Minnesota': 'Minneapolis',
  'Mississippi': 'Jackson',
  'Missouri': 'Saint Louis',
  'Montana': 'Billings',
  'Nebraska': 'Omaha',
  'Nevada': 'Las Vegas',
  'New Hampshire': 'Manchester',
  'New Jersey': 'Newark',
  'New Mexico': 'Albuquerque',
  'New York': 'New York City',
  'North Carolina': 'Charlotte',
  'North Dakota': 'Bismarck',
  'Ohio': 'Columbus',
  'Oklahoma': 'Oklahoma City',
  'Oregon': 'Portland',
  'Pennsylvania': 'Philadelphia',
  'Rhode Island': 'Providence',
  'South Carolina': 'Charleston',
  'South Dakota': 'Sioux Falls',
  'Tennessee': 'Nashville',
  'Texas': 'Houston',
  'Utah': 'Salt Lake City',
  'Vermont': 'Burlington',
  'Virginia': 'Richmond',
  'Washington': 'Seattle',
  'West Virginia': 'Charleston',
  'Wisconsin': 'Milwaukee',
  'Wyoming': 'Cheyenne',
};


// Generates search query based on state, time, weather and city
function buildImageSearchQuery(state: string, timeOfDay: TimeOfDay, weather: WeatherCategory): string {
  const city = stateCityMap[state] || state;
  
  // Build search terms with priority: city name + weather conditions
  const weatherTerms: Record<WeatherCategory, string> = {
    'clear': 'sunny',
    'clouds': 'cloudy',
    'rain': 'rain',
    'snow': 'snow',
    'fog': 'fog'
  };

  const timeTerms: Record<TimeOfDay, string> = {
    'morning': 'sunrise',
    'afternoon': 'afternoon',
    'evening': 'sunset',
    'night': 'night'
  };

  // For special weather, prioritize weather over time
  if (weather === 'rain' || weather === 'snow') {
    return `${city} ${weatherTerms[weather]}`;
  }

  // Otherwise combine city + weather + time
  return `${city} ${weatherTerms[weather]} ${timeTerms[timeOfDay]}`;
}

// Generates tag search keywords for dynamic image fetching
export function getFlickrSearchTags(state: string, timeOfDay: TimeOfDay, weather: WeatherCategory): string[] {
  const city = stateCityMap[state] || state;
  
  const weatherTags: Record<WeatherCategory, string> = {
    'clear': timeOfDay === 'night' ? 'starry' : 'sunny',
    'clouds': 'cloudy',
    'rain': 'rainy',
    'snow': 'snowy',
    'fog': 'foggy'
  };

  const timeTags: Record<TimeOfDay, string> = {
    'morning': 'sunrise',
    'afternoon': 'noon',
    'evening': 'sunset',
    'night': 'night'
  };

  return [city.toLowerCase().replace(/ /g, ''), timeTags[timeOfDay], weatherTags[weather]];
}

// Build search query for Pixabay
function buildPixabayQuery(state: string, timeOfDay: TimeOfDay, weather: WeatherCategory): string {
  const city = stateCityMap[state] || state;
  
  const weatherTerms: Record<WeatherCategory, string> = {
    'clear': 'sunny',
    'clouds': 'cloudy',
    'rain': 'rainy',
    'snow': 'snow',
    'fog': 'foggy'
  };

  const timeTerms: Record<TimeOfDay, string> = {
    'morning': 'sunrise',
    'afternoon': 'daytime',
    'evening': 'sunset',
    'night': 'night city'
  };

  // For special weather, prioritize weather
  if (weather === 'rain' || weather === 'snow') {
    return `${city} ${weatherTerms[weather]}`;
  }

  // Combine city + time + weather for more specific results
  return `${city} ${timeTerms[timeOfDay]}`;
}

// Fetch image from Pixabay API
export async function fetchPixabayImage(
  state: string,
  timeOfDay: TimeOfDay,
  weather: WeatherCategory,
  seed: number,
  depth = 0
): Promise<string> {
  const apiKey = '56211491-b68eb2daf045e4b1a9d8a5db8';
  
  // Prevent infinite loop recursion
  if (depth > 3) {
    return getDefaultImage(state, seed);
  }

  // Choose a query with decreasing specificity based on recursion depth
  let query = '';
  const city = stateCityMap[state] || state;
  
  if (depth === 0) {
    query = buildPixabayQuery(state, timeOfDay, weather);
  } else if (depth === 1) {
    query = city;
  } else if (depth === 2) {
    query = `${state} landscape`;
  } else {
    query = 'nature landscape';
  }

  try {
    const randomPage = Math.floor((seed % 10) + 1);
    const url = `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&per_page=3&page=${randomPage}&min_width=960&min_height=540&order=popular`;

    const response = await fetch(url, {
      cache: 'force-cache',
    });

    if (!response.ok) {
      console.error('Pixabay API error:', response.statusText);
      return await fetchPixabayImage(state, timeOfDay, weather, seed, depth + 1);
    }

    const data = await response.json();

    if (data.hits && data.hits.length > 0) {
      const imageIndex = seed % data.hits.length;
      const hit = data.hits[imageIndex];
      return hit.webformatURL || hit.largeImageURL;
    } else if (data.totalHits > 0 && randomPage > 1) {
      // The query has results, but our random page number was out of bounds.
      // Re-fetch page 1 for this exact query to get the actual results.
      const fallbackUrl = `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&per_page=3&page=1&min_width=960&min_height=540&order=popular`;
      const fallbackResponse = await fetch(fallbackUrl, { cache: 'force-cache' });
      if (fallbackResponse.ok) {
        const fallbackData = await fallbackResponse.json();
        if (fallbackData.hits && fallbackData.hits.length > 0) {
          const imageIndex = seed % fallbackData.hits.length;
          const hit = fallbackData.hits[imageIndex];
          return hit.webformatURL || hit.largeImageURL;
        }
      }
      return await fetchPixabayImage(state, timeOfDay, weather, seed, depth + 1);
    } else {
      // Query returned 0 results, broaden the search
      console.log(`No images found for: "${query}" (depth ${depth}), trying broader query...`);
      return await fetchPixabayImage(state, timeOfDay, weather, seed, depth + 1);
    }
  } catch (error) {
    console.error('Error fetching from Pixabay:', error);
    return await fetchPixabayImage(state, timeOfDay, weather, seed, depth + 1);
  }
}

// Get default fallback image for a state. Returns a real, directly-loadable
// image URL (not a Pixabay API endpoint, which returns JSON).
function getDefaultImage(state: string, seed: number): string {
  // A larger palette of 18 unique, curated landscape Unsplash photos.
  // We pick a deterministic one based on the state name to ensure each column
  // has a consistent, beautiful, and unique fallback image.
  const fallbacks = [
    'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=75', // Golden Gate Bridge
    'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1200&q=75', // City skyline
    'https://images.unsplash.com/photo-1444723121867-7a241cacace9?auto=format&fit=crop&w=1200&q=75', // Field / house
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=75', // Mountains / lake
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=75', // Yosemite Valley
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=75', // Foggy forest
    'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=75', // Forest bridge
    'https://images.unsplash.com/photo-1472214222541-d510753a4707?auto=format&fit=crop&w=1200&q=75', // Sunset meadow
    'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=1200&q=75', // Mountain wildflowers
    'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=75', // Pine trees / sky
    'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?auto=format&fit=crop&w=1200&q=75', // Sunrise beach
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=75', // Lake / mountain road
    'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=1200&q=75', // Spring field
    'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=75', // Sunlight woods
    'https://images.unsplash.com/photo-1426604966848-d7adac402bff?auto=format&fit=crop&w=1200&q=75', // Mountain reflection
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=75', // Starry night sky
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=75', // Sandy beach
    'https://images.unsplash.com/photo-1433832597046-4f10e10ac764?auto=format&fit=crop&w=1200&q=75', // Desert landscape
  ];
  // Combine state name with seed to diversify fallback selection
  let hash = 0;
  const combined = `${state}-${seed}`;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 31 + combined.charCodeAt(i)) | 0;
  }
  return fallbacks[Math.abs(hash) % fallbacks.length];
}

// Main Image Resolver - Returns Pixabay API call URL
export function getDashboardImage(
  state: string,
  timeOfDay: TimeOfDay,
  weather: WeatherCategory,
  mode: 'curated' | 'dynamic',
  seed: number
): string {
  const apiKey = '56211491-b68eb2daf045e4b1a9d8a5db8';
  const query = buildPixabayQuery(state, timeOfDay, weather);
  
  // Use different pages based on seed for variety
  const randomPage = Math.floor((seed % 10) + 1);
  
  return `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&per_page=3&page=${randomPage}&min_width=1200&min_height=600&order=popular`;
}
