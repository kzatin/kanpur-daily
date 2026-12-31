
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import PriceHistoryChart from "./components/PriceHistoryChart";
import type { LucideIcon } from "lucide-react";
import {
  Coins,
  CloudSun,
  Sun,
  Cloud,
  CloudRain,
  MapPin,
  TrendingUp,
  RefreshCw,
  Droplets,
  Wind,
} from "lucide-react";

const API_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=26.4499&longitude=80.3319&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=3";

type WeatherResponse = {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
};

type BullionRate = {
  metal: string;
  purity: string;
  karat?: string;
  session: string;
  rupees: number;
  unit: string;
  perGram: number;
  change: number;
  previousDate: string;
};

type BullionResponse = {
  data: {
    date: string;
    rates: BullionRate[];
  };
  meta: {
    source: {
      name: string;
      url: string;
      attribution: string;
      retrieved: string;
    };
    note: string;
  };
};

function formatINR(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function formatChange(value: number) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${formatINR(value)}`;
}

type ForecastItem = {
  day: string;
  date: string;
  icon: LucideIcon;
  condition: string;
  high: number;
  low: number;
  rain: number;
};

function getWeatherInfo(code: number): {
  label: string;
  icon: LucideIcon;
} {
  if (code === 0) return { label: "Clear sky", icon: Sun };
  if (code <= 2) return { label: "Partly cloudy", icon: CloudSun };
  if (code === 3) return { label: "Overcast", icon: Cloud };
  if (code === 45 || code === 48)
    return { label: "Foggy", icon: Cloud };
  if (code >= 51 && code <= 57)
    return { label: "Drizzle", icon: CloudRain };
  if (code >= 61 && code <= 67)
    return { label: "Rain", icon: CloudRain };
  if (code >= 71 && code <= 77)
    return { label: "Snow", icon: Cloud };
  if (code >= 80 && code <= 82)
    return { label: "Rain showers", icon: CloudRain };
  if (code >= 85 && code <= 86)
    return { label: "Snow showers", icon: Cloud };
  if (code >= 95)
    return { label: "Thunderstorm", icon: CloudRain };

  return { label: "Variable weather", icon: CloudSun };
}

function formatDay(date: string, index: number) {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";

  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
  });
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Home() {
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [bullion, setBullion] = useState<BullionResponse | null>(null);
  const [bullionLoading, setBullionLoading] = useState(true);
  const [bullionError, setBullionError] = useState("");
  const [bullionUpdatedAt, setBullionUpdatedAt] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchWeather() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to fetch weather information.");
        }

        const data: WeatherResponse = await response.json();

        setWeather(data);
        setLastUpdated(
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          "Weather information is temporarily unavailable. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchWeather();

    return () => controller.abort();
  }, [refreshKey]);

  useEffect(() => {
    let active = true;

    async function fetchBullion() {
      try {
        const response = await fetch("/api/bullion");

        if (!response.ok) {
          throw new Error("Unable to fetch bullion rates");
        }

        const result: BullionResponse = await response.json();

        if (active) {
          setBullion(result);
          setBullionError("");
          setBullionUpdatedAt(
            new Date().toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            })
          );
        }
      } catch {
        if (active) {
          setBullionError("Rates temporarily unavailable.");
        }
      } finally {
        if (active) {
          setBullionLoading(false);
        }
      }
    }

    fetchBullion();

    const interval = setInterval(fetchBullion, 15 * 60 * 1000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => {
          console.log("Kanpur Daily service worker registered");
        })
        .catch((error) => {
          console.error("Service worker registration failed:", error);
        });
    }
  }, []);

  const current = weather?.current;
  const currentInfo = current
    ? getWeatherInfo(current.weather_code)
    : { label: "Loading weather", icon: CloudSun };

  const CurrentIcon = currentInfo.icon;

  const forecast: ForecastItem[] = weather
    ? weather.daily.time.map((date, index) => {
        const info = getWeatherInfo(weather.daily.weather_code[index]);

        return {
          day: formatDay(date, index),
          date: formatDate(date),
          icon: info.icon,
          condition: info.label,
          high: Math.round(weather.daily.temperature_2m_max[index]),
          low: Math.round(weather.daily.temperature_2m_min[index]),
          rain: weather.daily.precipitation_probability_max[index] ?? 0,
        };
      })
    : [];

  const gold24 = bullion?.data.rates.find(
    (rate) => rate.karat === "24K"
  );

  const gold22 = bullion?.data.rates.find(
    (rate) => rate.karat === "22K"
  );

  const gold18 = bullion?.data.rates.find(
    (rate) => rate.karat === "18K"
  );

  const silver = bullion?.data.rates.find(
    (rate) => rate.metal === "silver"
  );

  return (
    <main className="dashboard">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <div className="container">
        <motion.header
          className="header"
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <div className="brand">
              <span className="brand-icon">K</span>
              <span>Kanpur Daily</span>
            </div>
            <p className="subtitle">Your city. Your daily update.</p>
          </div>

          <div className="location">
            <MapPin size={16} />
            <span>Kanpur, UP</span>
          </div>
        </motion.header>

        <section className="welcome">
          <div>
            <p className="eyebrow">YOUR DAILY CITY UPDATE</p>
            <h1>Good morning, <span>Kanpur.</span></h1>
            <p className="welcome-text">
              Everything important about your city, in one place.
            </p>
          </div>
          <motion.div
            className="sun-decoration"
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          >
            ☀
          </motion.div>
        </section>

        <div className="section-heading">
          <div>
            <p className="eyebrow">PRECIOUS METALS</p>
            <h2>Today's market</h2>
          </div>
          <div className="market-actions">
            <span className="demo-label">IBJA BENCHMARK</span>
            <button
              className="refresh-button"
              onClick={async () => {
                setBullionLoading(true);

                try {
                  const response = await fetch("/api/bullion");

                  if (!response.ok) {
                    throw new Error("Unable to fetch rates");
                  }

                  const result: BullionResponse = await response.json();

                  setBullion(result);
                  setBullionError("");
                  setBullionUpdatedAt(
                    new Date().toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  );
                } catch {
                  setBullionError("Unable to refresh prices.");
                } finally {
                  setBullionLoading(false);
                }
              }}
              disabled={bullionLoading}
            >
              <RefreshCw size={14} />
              {bullionLoading ? "Updating..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="market-grid">
          <motion.article
            className="gold-card"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            whileHover={{ y: -5 }}
          >
            <div className="card-top">
              <div className="metal-icon"><Coins size={23} /></div>
              <span className="card-tag">GOLD</span>
            </div>
            <p className="card-description">24 Carat Gold</p>
            <h3>
              {gold24 ? formatINR(gold24.rupees) : bullionLoading ? "Loading..." : "--"}
            </h3>
            <p className="unit">Per 10 grams</p>
            <div className="metal-divider" />
            <div className="gold-details">
              <span>
                22 Carat
                <strong>{gold22 ? formatINR(gold22.rupees) : "--"}</strong>
              </span>

              <span>
                18 Carat
                <strong>{gold18 ? formatINR(gold18.rupees) : "--"}</strong>
              </span>
            </div>

            {gold24 && (
              <p className="price-change">
                {formatChange(gold24.change)} since previous date
              </p>
            )}
          </motion.article>

          <motion.article
            className="silver-card"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ y: -5 }}
          >
            <div className="card-top">
              <div className="silver-icon"><Coins size={23} /></div>
              <span className="card-tag">SILVER</span>
            </div>
            <p className="card-description">Pure Silver</p>
            <h3>
              {silver ? formatINR(silver.rupees) : bullionLoading ? "Loading..." : "--"}
            </h3>
            <p className="unit">Per kilogram</p>
            <div className="silver-note">
              <TrendingUp size={16} />
              <span>
                {silver
                  ? `${formatChange(silver.change)} since previous date`
                  : bullionError || "Loading silver rates..."}
              </span>
            </div>
          </motion.article>
        </div>

        {bullion && (
          <p className="market-attribution">
            Rates for {bullion.data.date} · {bullion.meta.source.attribution}
          </p>
        )}

        {bullionUpdatedAt && (
          <p className="market-attribution">
            Last checked at {bullionUpdatedAt}
            {" · "}
            Source: IBJA
          </p>
        )}

        <PriceHistoryChart />

        <div className="section-heading weather-heading">
          <div>
            <p className="eyebrow">WEATHER REPORT</p>
            <h2>Weather in Kanpur</h2>
          </div>

          <button
            className="refresh-button"
            onClick={() => setRefreshKey((key) => key + 1)}
            disabled={loading}
            aria-label="Refresh weather"
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            <span>{loading ? "Updating" : "Refresh"}</span>
          </button>
        </div>

        <motion.section
          className="weather-card"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {error ? (
            <div className="weather-message">
              <CloudSun size={36} />
              <p>{error}</p>
              <button
                className="retry-button"
                onClick={() => setRefreshKey((key) => key + 1)}
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className="current-weather">
                <div>
                  <p className="weather-label">CURRENT WEATHER</p>

                  <h3>
                    {loading || !current
                      ? "--"
                      : Math.round(current.temperature_2m)}
                    <span>°C</span>
                  </h3>

                  <p className="weather-condition">
                    {currentInfo.label}
                  </p>

                  <p className="weather-location">
                    <MapPin size={14} /> Kanpur, Uttar Pradesh
                  </p>

                  {current && (
                    <p className="weather-updated">
                      Updated at {lastUpdated}
                    </p>
                  )}
                </div>

                <motion.div
                  className="weather-illustration"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <CurrentIcon size={100} strokeWidth={1.2} />
                </motion.div>
              </div>

              <div className="weather-stats">
                <div>
                  <Droplets size={19} />
                  <span>Humidity</span>
                  <strong>
                    {current
                      ? `${current.relative_humidity_2m}%`
                      : "--"}
                  </strong>
                </div>

                <div>
                  <Wind size={19} />
                  <span>Wind speed</span>
                  <strong>
                    {current
                      ? `${Math.round(current.wind_speed_10m)} km/h`
                      : "--"}
                  </strong>
                </div>

                <div>
                  <Sun size={19} />
                  <span>Feels like</span>
                  <strong>
                    {current
                      ? `${Math.round(current.apparent_temperature)}°C`
                      : "--"}
                  </strong>
                </div>
              </div>
            </>
          )}
        </motion.section>

        <section className="forecast-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">PLAN AHEAD</p>
              <h2>3-day forecast</h2>
            </div>
          </div>

          {loading && !weather ? (
            <p className="forecast-message">Loading forecast...</p>
          ) : forecast.length > 0 ? (
            <div className="forecast-grid">
              {forecast.map((item, index) => {
                const WeatherIcon = item.icon;

                return (
                  <motion.article
                    key={item.date}
                    className="forecast-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.12 }}
                    whileHover={{ y: -4 }}
                  >
                    <p>{item.day}</p>
                    <span className="forecast-date">{item.date}</span>
                    <WeatherIcon size={30} />
                    <strong>{item.high}° / {item.low}°</strong>
                    <span>{item.condition}</span>
                    <span className="rain-chance">
                      <Droplets size={13} /> {item.rain}% rain chance
                    </span>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <p className="forecast-message">
              Forecast is currently unavailable.
            </p>
          )}
        </section>

        <footer className="footer">
          <span>Kanpur Daily</span>
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
          >
            Weather data by Open-Meteo
          </a>
        </footer>
      </div>
    </main>
  );
}
