"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";

type HistoryRate = {
  date: string;
  session: string;
  rupees: number;
  perGram: number;
};

type HistoryResponse = {
  data: {
    metal: string;
    purity: string;
    rates: HistoryRate[];
    unit: string;
  };
  meta: {
    total: number;
    note: string;
    source: {
      attribution: string;
    };
  };
};

const ranges = [
  { label: "7D", days: 7 },
  { label: "1M", days: 30 },
  { label: "3M", days: 90 },
  { label: "1Y", days: 365 },
];

export default function PriceHistoryChart() {
  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [days, setDays] = useState(30);
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchHistory() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/bullion/history?metal=${metal}&purity=999&days=${days}`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch price history");
        }

        const result: HistoryResponse = await response.json();

        if (active) {
          setHistory(result);
        }
      } catch {
        if (active) {
          setError("Price history is temporarily unavailable.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => {
      active = false;
    };
  }, [metal, days]);

  const chartData = useMemo(() => {
    if (!history) return [];

    const latestByDate = new Map<string, HistoryRate>();

    history.data.rates.forEach((rate) => {
      const existing = latestByDate.get(rate.date);

      if (!existing || rate.session === "PM") {
        latestByDate.set(rate.date, rate);
      }
    });

    return Array.from(latestByDate.values()).sort(
      (a, b) => a.date.localeCompare(b.date)
    );
  }, [history]);

  const values = chartData.map((item) => item.rupees);

  const minValue = values.length ? Math.min(...values) : 0;
  const maxValue = values.length ? Math.max(...values) : 0;

  const difference =
    values.length >= 2 ? values[values.length - 1] - values[0] : 0;

  const percentage =
    values.length >= 2 && values[0] !== 0
      ? (difference / values[0]) * 100
      : 0;

  const width = 720;
  const height = 250;
  const padding = 24;

  const range = maxValue - minValue || 1;

  const points = values.map((value, index) => {
    const x =
      padding +
      (index / Math.max(values.length - 1, 1)) *
        (width - padding * 2);

    const y =
      height -
      padding -
      ((value - minValue) / range) *
        (height - padding * 2);

    return { x, y };
  });

  const linePath = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : "";

  const formatPrice = (value: number) =>
    `₹${value.toLocaleString("en-IN")}`;

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });

  return (
    <motion.section
      className="history-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="history-header">
        <div>
          <span className="section-eyebrow">MARKET PERFORMANCE</span>
          <h2>Price History</h2>
          <p>Track precious metal prices over time</p>
        </div>

        <div className="history-metal-toggle">
          <button
            className={metal === "gold" ? "active" : ""}
            onClick={() => setMetal("gold")}
          >
            Gold
          </button>
          <button
            className={metal === "silver" ? "active" : ""}
            onClick={() => setMetal("silver")}
          >
            Silver
          </button>
        </div>
      </div>

      <div className="history-range">
        {ranges.map((range) => (
          <button
            key={range.days}
            className={days === range.days ? "active" : ""}
            onClick={() => setDays(range.days)}
          >
            {range.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="history-message">
          <RefreshCw className="spin" size={20} />
          Loading price history...
        </div>
      ) : error ? (
        <div className="history-message error">{error}</div>
      ) : chartData.length === 0 ? (
        <div className="history-message">
          No historical records available for this period.
        </div>
      ) : (
        <>
          <div className="history-summary">
            <div>
              <span>Latest price</span>
              <strong>
                {formatPrice(chartData[chartData.length - 1].rupees)}
              </strong>
              <small>{history?.data.unit}</small>
            </div>

            <div className={difference >= 0 ? "positive" : "negative"}>
              {difference >= 0 ? (
                <TrendingUp size={17} />
              ) : (
                <TrendingDown size={17} />
              )}
              <strong>
                {difference >= 0 ? "+" : ""}
                {formatPrice(difference)}
              </strong>
              <small>
                {percentage >= 0 ? "+" : ""}
                {percentage.toFixed(2)}%
              </small>
            </div>
          </div>

          <div className="history-chart">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={`${metal} price history chart`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient
                  id="historyGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#c49b45"
                    stopOpacity="0.3"
                  />
                  <stop
                    offset="100%"
                    stopColor="#c49b45"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {[0, 1, 2, 3].map((line) => {
                const y =
                  padding +
                  (line / 3) * (height - padding * 2);

                return (
                  <line
                    key={line}
                    x1={padding}
                    x2={width - padding}
                    y1={y}
                    y2={y}
                    stroke="#e8ede7"
                    strokeDasharray="4 5"
                  />
                );
              })}

              <path d={areaPath} fill="url(#historyGradient)" />

              <path
                d={linePath}
                fill="none"
                stroke="#bd9442"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {points.length > 0 && (
                <circle
                  cx={points[points.length - 1].x}
                  cy={points[points.length - 1].y}
                  r="5"
                  fill="#bd9442"
                  stroke="white"
                  strokeWidth="3"
                />
              )}
            </svg>
          </div>

          <div className="history-chart-labels">
            <span>{formatDate(chartData[0].date)}</span>
            <span>
              {formatDate(chartData[chartData.length - 1].date)}
            </span>
          </div>

          <p className="history-disclaimer">
            {history?.meta.note}
          </p>
        </>
      )}
    </motion.section>
  );
}
