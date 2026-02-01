const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

export const getWeatherData = async (city) => {
    try {
        // First get coordinates for the city
        const geoUrl = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }

        const location = geoData.results[0];
        
        // Then get weather data using coordinates
        const weatherUrl = `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        // Format the response to match our app's structure
        return {
            name: location.name,
            sys: { country: location.country },
            main: {
                temp: weatherData.current.temperature_2m,
                humidity: weatherData.current.relative_humidity_2m,
                feels_like: weatherData.current.temperature_2m
            },
            wind: {
                speed: weatherData.current.wind_speed_10m
            },
            weather: [{
                description: getWeatherDescription(weatherData.current.weather_code),
                icon: getWeatherIcon(weatherData.current.weather_code)
            }]
        };
    } catch (error) {
        console.error('Failed to fetch weather:', error);
        throw error;
    }
};

export const getForecastData = async (city) => {
    try {
        // Get coordinates for the city
        const geoUrl = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }

        const location = geoData.results[0];
        
        // Get 7-day forecast
        const forecastUrl = `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}&daily=temperature_2m_max,weather_code&timezone=auto`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();

        // Format the response to match our app's structure
        return {
            list: forecastData.daily.time.map((time, index) => ({
                dt: new Date(time).getTime() / 1000,
                main: {
                    temp: forecastData.daily.temperature_2m_max[index]
                },
                weather: [{
                    description: getWeatherDescription(forecastData.daily.weather_code[index]),
                    icon: getWeatherIcon(forecastData.daily.weather_code[index])
                }]
            }))
        };
    } catch (error) {
        console.error('Failed to fetch forecast:', error);
        throw error;
    }
};

// Helper function to convert weather codes to descriptions
function getWeatherDescription(code) {
    const weatherCodes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        71: 'Slight snow',
        73: 'Moderate snow',
        75: 'Heavy snow',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail'
    };
    return weatherCodes[code] || 'Unknown';
}

// Helper function to convert weather codes to icons
function getWeatherIcon(code) {
    if (code === 0) return '01d'; // Clear sky
    if (code === 1) return '02d'; // Mainly clear
    if (code === 2) return '03d'; // Partly cloudy
    if (code === 3) return '04d'; // Overcast
    if (code >= 45 && code <= 48) return '50d'; // Fog
    if (code >= 51 && code <= 55) return '09d'; // Drizzle
    if (code >= 61 && code <= 65) return '10d'; // Rain
    if (code >= 71 && code <= 77) return '13d'; // Snow
    if (code >= 80 && code <= 82) return '09d'; // Rain showers
    if (code >= 85 && code <= 86) return '13d'; // Snow showers
    if (code >= 95) return '11d'; // Thunderstorm
    return '01d'; // Default
} 