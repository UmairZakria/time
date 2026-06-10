export interface Location {
  country: string;
  state: string;
  timezone: string;
  latitude: number;
  longitude: number;
  abbreviation?: string;
}

export const locations: Location[] = [
  // USA States
  { country: 'United States', state: 'Alabama', timezone: 'America/Chicago', latitude: 32.8067, longitude: -86.7113, abbreviation: 'AL' },
  { country: 'United States', state: 'Alaska', timezone: 'America/Anchorage', latitude: 64.2008, longitude: -152.2782, abbreviation: 'AK' },
  { country: 'United States', state: 'Arizona', timezone: 'America/Phoenix', latitude: 33.7298, longitude: -111.4312, abbreviation: 'AZ' },
  { country: 'United States', state: 'Arkansas', timezone: 'America/Chicago', latitude: 34.9697, longitude: -92.3731, abbreviation: 'AR' },
  { country: 'United States', state: 'California', timezone: 'America/Los_Angeles', latitude: 34.0522, longitude: -118.2437, abbreviation: 'CA' },
  { country: 'United States', state: 'Colorado', timezone: 'America/Denver', latitude: 39.0598, longitude: -105.3111, abbreviation: 'CO' },
  { country: 'United States', state: 'Connecticut', timezone: 'America/New_York', latitude: 41.5978, longitude: -72.7554, abbreviation: 'CT' },
  { country: 'United States', state: 'Delaware', timezone: 'America/New_York', latitude: 39.3185, longitude: -75.4769, abbreviation: 'DE' },
  { country: 'United States', state: 'Florida', timezone: 'America/New_York', latitude: 25.7617, longitude: -80.1918, abbreviation: 'FL' },
  { country: 'United States', state: 'Georgia', timezone: 'America/New_York', latitude: 33.7490, longitude: -84.3880, abbreviation: 'GA' },
  { country: 'United States', state: 'Hawaii', timezone: 'Pacific/Honolulu', latitude: 21.0943, longitude: -157.5, abbreviation: 'HI' },
  { country: 'United States', state: 'Idaho', timezone: 'America/Boise', latitude: 44.2405, longitude: -114.4788, abbreviation: 'ID' },
  { country: 'United States', state: 'Illinois', timezone: 'America/Chicago', latitude: 40.3495, longitude: -88.9861, abbreviation: 'IL' },
  { country: 'United States', state: 'Indiana', timezone: 'America/Indiana/Indianapolis', latitude: 39.8494, longitude: -86.2604, abbreviation: 'IN' },
  { country: 'United States', state: 'Iowa', timezone: 'America/Chicago', latitude: 42.0115, longitude: -93.2105, abbreviation: 'IA' },
  { country: 'United States', state: 'Kansas', timezone: 'America/Chicago', latitude: 38.5266, longitude: -96.7265, abbreviation: 'KS' },
  { country: 'United States', state: 'Kentucky', timezone: 'America/Kentucky/Louisville', latitude: 37.6681, longitude: -84.6701, abbreviation: 'KY' },
  { country: 'United States', state: 'Louisiana', timezone: 'America/Chicago', latitude: 31.1695, longitude: -91.8749, abbreviation: 'LA' },
  { country: 'United States', state: 'Maine', timezone: 'America/New_York', latitude: 45.2538, longitude: -69.4455, abbreviation: 'ME' },
  { country: 'United States', state: 'Maryland', timezone: 'America/New_York', latitude: 39.0639, longitude: -76.8021, abbreviation: 'MD' },
  { country: 'United States', state: 'Massachusetts', timezone: 'America/New_York', latitude: 42.2352, longitude: -71.0275, abbreviation: 'MA' },
  { country: 'United States', state: 'Michigan', timezone: 'America/Detroit', latitude: 43.3266, longitude: -84.5361, abbreviation: 'MI' },
  { country: 'United States', state: 'Minnesota', timezone: 'America/Chicago', latitude: 45.6945, longitude: -93.9196, abbreviation: 'MN' },
  { country: 'United States', state: 'Mississippi', timezone: 'America/Chicago', latitude: 32.7416, longitude: -89.6787, abbreviation: 'MS' },
  { country: 'United States', state: 'Missouri', timezone: 'America/Chicago', latitude: 38.4561, longitude: -92.2884, abbreviation: 'MO' },
  { country: 'United States', state: 'Montana', timezone: 'America/Denver', latitude: 47.0527, longitude: -109.6333, abbreviation: 'MT' },
  { country: 'United States', state: 'Nebraska', timezone: 'America/Chicago', latitude: 41.4925, longitude: -99.9018, abbreviation: 'NE' },
  { country: 'United States', state: 'Nevada', timezone: 'America/Los_Angeles', latitude: 38.8026, longitude: -117.0554, abbreviation: 'NV' },
  { country: 'United States', state: 'New Hampshire', timezone: 'America/New_York', latitude: 43.4525, longitude: -71.3127, abbreviation: 'NH' },
  { country: 'United States', state: 'New Jersey', timezone: 'America/New_York', latitude: 40.2989, longitude: -74.521, abbreviation: 'NJ' },
  { country: 'United States', state: 'New Mexico', timezone: 'America/Denver', latitude: 34.8405, longitude: -106.2371, abbreviation: 'NM' },
  { country: 'United States', state: 'New York', timezone: 'America/New_York', latitude: 40.7128, longitude: -74.0060, abbreviation: 'NY' },
  { country: 'United States', state: 'North Carolina', timezone: 'America/New_York', latitude: 35.6301, longitude: -79.8064, abbreviation: 'NC' },
  { country: 'United States', state: 'North Dakota', timezone: 'America/Chicago', latitude: 47.5289, longitude: -99.784, abbreviation: 'ND' },
  { country: 'United States', state: 'Ohio', timezone: 'America/New_York', latitude: 40.3888, longitude: -82.7649, abbreviation: 'OH' },
  { country: 'United States', state: 'Oklahoma', timezone: 'America/Chicago', latitude: 35.5653, longitude: -96.9289, abbreviation: 'OK' },
  { country: 'United States', state: 'Oregon', timezone: 'America/Los_Angeles', latitude: 43.8041, longitude: -120.5542, abbreviation: 'OR' },
  { country: 'United States', state: 'Pennsylvania', timezone: 'America/New_York', latitude: 40.5908, longitude: -77.2098, abbreviation: 'PA' },
  { country: 'United States', state: 'Rhode Island', timezone: 'America/New_York', latitude: 41.6809, longitude: -71.5118, abbreviation: 'RI' },
  { country: 'United States', state: 'South Carolina', timezone: 'America/New_York', latitude: 34.0007, longitude: -81.1637, abbreviation: 'SC' },
  { country: 'United States', state: 'South Dakota', timezone: 'America/Chicago', latitude: 44.2998, longitude: -99.4388, abbreviation: 'SD' },
  { country: 'United States', state: 'Tennessee', timezone: 'America/Chicago', latitude: 35.7478, longitude: -86.6923, abbreviation: 'TN' },
  { country: 'United States', state: 'Texas', timezone: 'America/Chicago', latitude: 29.7604, longitude: -95.3698, abbreviation: 'TX' },
  { country: 'United States', state: 'Utah', timezone: 'America/Denver', latitude: 39.3210, longitude: -111.0937, abbreviation: 'UT' },
  { country: 'United States', state: 'Vermont', timezone: 'America/New_York', latitude: 44.0459, longitude: -72.7107, abbreviation: 'VT' },
  { country: 'United States', state: 'Virginia', timezone: 'America/New_York', latitude: 37.7693, longitude: -78.17, abbreviation: 'VA' },
  { country: 'United States', state: 'Washington', timezone: 'America/Los_Angeles', latitude: 47.7511, longitude: -120.7401, abbreviation: 'WA' },
  { country: 'United States', state: 'West Virginia', timezone: 'America/New_York', latitude: 38.4912, longitude: -82.9006, abbreviation: 'WV' },
  { country: 'United States', state: 'Wisconsin', timezone: 'America/Chicago', latitude: 44.2685, longitude: -89.6165, abbreviation: 'WI' },
  { country: 'United States', state: 'Wyoming', timezone: 'America/Denver', latitude: 42.7559, longitude: -107.3025, abbreviation: 'WY' },
  
  // Other Countries
  { country: 'United Kingdom', state: 'England', timezone: 'Europe/London', latitude: 52.3555, longitude: -1.1743 },
  { country: 'Canada', state: 'Ontario', timezone: 'America/Toronto', latitude: 51.2538, longitude: -85.3232 },
  { country: 'Canada', state: 'British Columbia', timezone: 'America/Vancouver', latitude: 53.7267, longitude: -127.6476 },
  { country: 'Australia', state: 'New South Wales', timezone: 'Australia/Sydney', latitude: -33.8688, longitude: 151.2093 },
  { country: 'Australia', state: 'Victoria', timezone: 'Australia/Melbourne', latitude: -37.8136, longitude: 144.9631 },
  { country: 'Japan', state: 'Tokyo', timezone: 'Asia/Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { country: 'India', state: 'Delhi', timezone: 'Asia/Kolkata', latitude: 28.7041, longitude: 77.1025 },
  { country: 'Germany', state: 'Berlin', timezone: 'Europe/Berlin', latitude: 52.5200, longitude: 13.4050 },
  { country: 'France', state: 'Paris', timezone: 'Europe/Paris', latitude: 48.8566, longitude: 2.3522 },
  { country: 'Brazil', state: 'São Paulo', timezone: 'America/Sao_Paulo', latitude: -23.5505, longitude: -46.6333 },
];

export const getLocationsByCountry = (country: string) => {
  return locations.filter(loc => loc.country === country);
};

export const getCountries = () => {
  const countries = [...new Set(locations.map(loc => loc.country))];
  return countries.sort();
};

export const getLocationByStateAndCountry = (country: string, state: string) => {
  return locations.find(loc => loc.country === country && loc.state === state);
};
