"use client";

import { useState, useEffect, useCallback } from "react";
import styles from "./WeatherWidget.module.css";

interface WeatherData {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  icon: string;
  city: string;
  country: string;
}

// Map wttr.in weather codes to emoji icons
function getWeatherIcon(code: number): string {
  if (code === 113) return "☀️";
  if (code === 116) return "⛅";
  if (code === 119 || code === 122) return "☁️";
  if (code >= 143 && code <= 248) return "🌫️";
  if (code >= 263 && code <= 281) return "🌦️";
  if (code >= 293 && code <= 321) return "🌧️";
  if (code >= 323 && code <= 395) return "❄️";
  if (code >= 386 && code <= 395) return "⛈️";
  return "🌡️";
}

async function fetchWeather(city: string): Promise<WeatherData> {
  const res = await fetch(
    `https://wttr.in/${encodeURIComponent(city)}?format=j1`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Weather fetch failed");
  const data = await res.json();

  const current = data.current_condition[0];
  const area = data.nearest_area[0];
  const weatherCode = Number(current.weatherCode);

  return {
    temp: Number(current.temp_C),
    feelsLike: Number(current.FeelsLikeC),
    humidity: Number(current.humidity),
    windSpeed: Number(current.windspeedKmph),
    condition: current.weatherDesc[0].value,
    icon: getWeatherIcon(weatherCode),
    city: area.areaName[0].value,
    country: area.country[0].value,
  };
}

function getCityFromGeolocation(): Promise<string> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve("Mumbai");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve(`${pos.coords.latitude},${pos.coords.longitude}`);
      },
      () => resolve("Mumbai"),
      { timeout: 5000 }
    );
  });
}

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const city = await getCityFromGeolocation();
      const data = await fetchWeather(city);
      setWeather(data);
    } catch {
      setError("Unable to fetch weather");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    // Refresh every 10 minutes
    const interval = setInterval(load, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [load]);

  if (loading) {
    return (
      <div className={styles.skeleton}>
        <div className={styles["skel-line"]} />
        <div className={styles["skel-line"]} />
        <div className={styles["skel-line"]} />
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className={styles.error}>
        <span className={styles["error-icon"]}>🌐</span>
        <span>{error ?? "No data"}</span>
        <button className={styles["retry-btn"]} onClick={load}>Retry</button>
      </div>
    );
  }

  return (
    <div className={styles.weather}>
      <div className={styles.header}>
        <span className={styles.location}>
          <span className={styles["location-dot"]} />
          {weather.city}, {weather.country}
        </span>
      </div>

      <div className={styles.main}>
        <span className={styles.icon} aria-hidden="true">{weather.icon}</span>
        <div className={styles["temp-block"]}>
          <span className={styles.temp}>{weather.temp}°C</span>
          <span className={styles.feels}>Feels like {weather.feelsLike}°C</span>
          <span className={styles.description}>{weather.condition}</span>
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles["stat-label"]}>Humidity</span>
          <span className={styles["stat-value"]}>{weather.humidity}%</span>
        </div>
        <div className={styles.stat}>
          <span className={styles["stat-label"]}>Wind</span>
          <span className={styles["stat-value"]}>{weather.windSpeed} km/h</span>
        </div>
      </div>
    </div>
  );
}
