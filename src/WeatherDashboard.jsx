import React, { useState } from "react";
import "./WeatherDashboard.css";

const WeatherDashboard = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [weatherCache, setWeatherCache] = useState({});
  const [lastCity, setLastCity] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const key = import.meta.env.VITE_API_KEY;
  

  const apiKey = key;

  const normalizeCity = (name) => name.trim().toLowerCase();

  const getWeather = async (selectedCity = city) => {
    const normalizedCity = normalizeCity(selectedCity);

    if (!normalizedCity) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    const isRepeatedCity = normalizedCity === lastCity;

    if (isRepeatedCity && weatherCache[normalizedCity]) {
      setError("");
      setWeather(weatherCache[normalizedCity]);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);
    setShowDropdown(false);

    const delay = isRepeatedCity ? 0 : 1500;

    setTimeout(async () => {
      try {
        if (weatherCache[normalizedCity]) {
          setWeather(weatherCache[normalizedCity]);
        } else {
          const url = `${import.meta.env.VITE_API_URL}?q=${selectedCity.trim()}&appid=${apiKey}&units=metric`;
          const response = await fetch(url);

          if (!response.ok) {
            if (response.status === 401) throw new Error("Server Error.");
            else if (response.status === 404)
              throw new Error("City not found.");
            else throw new Error("Error fetching weather data.");
          }

          const data = await response.json();
          const newWeather = {
            name: data.name,
            temp: data.main.temp,
            humidity: data.main.humidity,
            condition: data.weather[0].description,
            wind: data.wind.speed,
          };

          setWeatherCache((prev) => {
            const updated = { ...prev, [normalizedCity]: newWeather };
            const keys = Object.keys(updated);
            if (keys.length > 10) {
              delete updated[keys[0]];
            }
            return updated;
          });

          setWeather(newWeather);
        }

        setLastCity(normalizedCity);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, delay);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      getWeather();
    }
  };

  const handleDropdownSelect = (selectedCity) => {
    setCity(selectedCity);
    getWeather(selectedCity);
    setShowDropdown(false);
  };

  return (
    <div className="container">
      <h1>Weather Dashboard</h1>
      <div className="search">
        <div
          className="input-container"
          onMouseLeave={() => setShowDropdown(false)}
        >
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ backgroundColor: "transparent", color: "#fff8f8" }}
          />
          <i
            className="fas fa-chevron-down dropdown-icon"
            onClick={() => setShowDropdown((prev) => !prev)}
            onMouseEnter={() => setShowDropdown(true)}
          ></i>

          {showDropdown && Object.keys(weatherCache).length > 0 && (
            <ul className="dropdown">
              {Object.keys(weatherCache)
                .slice(-10)
                .reverse()
                .map((c) => (
                  <li key={c} onClick={() => handleDropdownSelect(c)}>
                    {weatherCache[c].name}
                  </li>
                ))}
            </ul>
          )}
        </div>

        <button onClick={() => getWeather()}>Get Weather</button>
      </div>

      <div className="weather-info" id="weatherResult">
        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
            <p className="loading-text">Loading...</p>
          </div>
        ) : error ? (
          <p style={{ color: "red" }}>Error: {error}</p>
        ) : weather ? (
          <>
            <h2>Weather in {weather.name}</h2>
            <p>
              <strong>Temperature:</strong> {weather.temp} °C
            </p>
            <p>
              <strong>Humidity:</strong> {weather.humidity}%
            </p>
            <p>
              <strong>Condition:</strong> {weather.condition}
            </p>
            <p>
              <strong>Wind Speed:</strong> {weather.wind} m/s
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default WeatherDashboard;
