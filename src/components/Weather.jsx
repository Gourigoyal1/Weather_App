import React, { useState } from 'react';
import './Weather.css';
import { getWeatherData, getForecastData } from '../services/weatherService';

// Weather condition icons
const WEATHER_ICONS = {
    '01d': '☀️',
    '01n': '🌙',
    '02d': '⛅',
    '02n': '☁️',
    '03d': '☁️',
    '03n': '☁️',
    '04d': '☁️',
    '04n': '☁️',
    '09d': '🌧️',
    '09n': '🌧️',
    '10d': '🌦️',
    '10n': '🌧️',
    '11d': '⛈️',
    '11n': '⛈️',
    '13d': '🌨️',
    '13n': '🌨️',
    '50d': '🌫️',
    '50n': '🌫️'
};

const Weather = () => {
    const [searchInput, setSearchInput] = useState('');
    const [weatherData, setWeatherData] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchWeatherData = async (searchCity) => {
        if (!searchCity.trim()) {
            setError('Please enter a city name');
            return;
        }
        
        try {
            setLoading(true);
            setError(null);
            console.log('Searching for city:', searchCity);
            
            const weather = await getWeatherData(searchCity);
            console.log('Weather data:', weather);
            setWeatherData(weather);
            
            const forecastData = await getForecastData(searchCity);
            console.log('Forecast data:', forecastData);
            setForecast(forecastData);
            
        } catch (err) {
            console.error('Error fetching weather:', err);
            setError(err.message || 'City not found. Please try again.');
            setWeatherData(null);
            setForecast(null);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        if (e.key === 'Enter') {
            await fetchWeatherData(searchInput);
        }
    };

    const handleSearchButton = async () => {
        await fetchWeatherData(searchInput);
    };

    const handleInputChange = (e) => {
        setSearchInput(e.target.value);
        setError(null); // Clear error when input changes
    };

    const formatDate = (dt) => {
        return new Date(dt * 1000).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="weather-container">
            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Enter city name..."
                    value={searchInput}
                    onChange={handleInputChange}
                    onKeyPress={handleSearch}
                />
                <button onClick={handleSearchButton}>Search</button>
            </div>

            {loading && <div className="loading">Loading weather data...</div>}
            {error && <div className="error">{error}</div>}

            {weatherData && (
                <div className="weather-info">
                    <div className="current-weather">
                        <h2>{weatherData.name}, {weatherData.sys.country}</h2>
                        <div className="weather-icon">
                            {WEATHER_ICONS[weatherData.weather[0].icon] || '🌡️'}
                        </div>
                        <div className="temperature">
                            {Math.round(weatherData.main.temp)}°C
                        </div>
                        <div className="description">
                            {weatherData.weather[0].description}
                        </div>
                        <div className="details">
                            <div>
                                Feels like: {Math.round(weatherData.main.feels_like)}°C
                            </div>
                            <div>
                                Humidity: {weatherData.main.humidity}%
                            </div>
                            <div>
                                Wind: {Math.round(weatherData.wind.speed)} m/s
                            </div>
                        </div>
                    </div>

                    {forecast && (
                        <div className="forecast">
                            <h3>5-Day Forecast</h3>
                            <div className="forecast-items">
                                {forecast.list
                                    .filter((item, index) => index % 8 === 0)
                                    .slice(0, 5)
                                    .map((item, index) => (
                                        <div key={index} className="forecast-item">
                                            <div className="date">{formatDate(item.dt)}</div>
                                            <div className="icon">
                                                {WEATHER_ICONS[item.weather[0].icon] || '🌡️'}
                                            </div>
                                            <div className="temp">
                                                {Math.round(item.main.temp)}°C
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Weather;
