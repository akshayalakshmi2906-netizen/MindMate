
import React, { useMemo } from "react";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import "./PerformanceCharts.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const MODULES = [
  { id: "memory", label: "Memory Training" },
  { id: "attention", label: "Attention Training" },
  { id: "recognition", label: "Recognition Training" },
  { id: "language", label: "Language & Recall" }
];

const COLORS = ["#6485f5", "#29b8a6", "#f3a64a", "#a47be8"];

const getModuleId = (value = "") => {
  const name = String(value).toLowerCase();

  if (name.includes("memory")) return "memory";
  if (name.includes("attention")) return "attention";
  if (name.includes("recognition")) return "recognition";
  if (
    name.includes("language") ||
    name.includes("recall")
  ) return "language";

  return name;
};

const getValidHistory = (history = []) => {
  return history
    .filter((item) => {
      const score = Number(item.score);
      const total = Number(item.total);

      return (
        item &&
        item.completed !== false &&
        Number.isFinite(score) &&
        Number.isFinite(total) &&
        total > 0 &&
        score >= 0 &&
        score <= total &&
        item.date
      );
    })
    .sort(
      (a, b) =>
        new Date(a.date).getTime() -
        new Date(b.date).getTime()
    );
};

const calculateMovingAverage = (values) => {
  return values.map((value, index) => {
    const start = Math.max(0, index - 2);
    const recentValues = values.slice(start, index + 1);

    const average =
      recentValues.reduce((sum, number) => sum + number, 0) /
      recentValues.length;

    return Number(average.toFixed(1));
  });
};

const chartTooltip = {
  backgroundColor: "#17243b",
  titleColor: "#ffffff",
  bodyColor: "#e8eef8",
  padding: 12,
  cornerRadius: 10,
  displayColors: true
};

function ChartCard({ eyebrow, title, description, children, className = "" }) {
  return (
    <section className={`analytics-chart-card ${className}`}>
      <div className="analytics-chart-heading">
        <div>
          <span className="analytics-eyebrow">{eyebrow}</span>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="analytics-empty">
      <span className="analytics-empty-icon">📊</span>
      <strong>No activity data yet</strong>
      <p>{message}</p>
    </div>
  );
}

export default function PerformanceCharts({ history = [] }) {
  const validHistory = useMemo(
    () => getValidHistory(history),
    [history]
  );

  const performance = useMemo(() => {
    const labels = validHistory.map((item, index) => {
      const date = new Date(item.date);
      const dateLabel = date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      });

      return `${dateLabel} · ${index + 1}`;
    });

    const accuracies = validHistory.map((item) =>
      Number(
        ((Number(item.score) / Number(item.total)) * 100).toFixed(1)
      )
    );

    return {
      labels,
      accuracies,
      movingAverage: calculateMovingAverage(accuracies)
    };
  }, [validHistory]);

  const modulePerformance = useMemo(() => {
    return MODULES.map((module) => {
      const records = validHistory.filter(
        (item) => getModuleId(item.module) === module.id
      );

      const correct = records.reduce(
        (sum, item) => sum + Number(item.score),
        0
      );

      const total = records.reduce(
        (sum, item) => sum + Number(item.total),
        0
      );

      return {
        ...module,
        accuracy: total
          ? Number(((correct / total) * 100).toFixed(1))
          : 0,
        activities: records.length,
        hasData: total > 0
      };
    });
  }, [validHistory]);

  const activityDistribution = useMemo(() => {
    return MODULES.map((module) => ({
      ...module,
      count: validHistory.filter(
        (item) => getModuleId(item.module) === module.id
      ).length
    }));
  }, [validHistory]);

  const progressData = {
    labels: performance.labels,
    datasets: [
      {
        label: "Actual accuracy",
        data: performance.accuracies,
        borderColor: "#6485f5",
        backgroundColor: "rgba(100, 133, 245, 0.12)",
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#6485f5",
        pointBorderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 7,
        borderWidth: 3,
        tension: 0.38,
        fill: true
      },
      {
        label: "Recent average",
        data: performance.movingAverage,
        borderColor: "#29b8a6",
        backgroundColor: "transparent",
        pointRadius: 0,
        pointHoverRadius: 5,
        borderWidth: 2,
        borderDash: [6, 5],
        tension: 0.35,
        fill: false
      }
    ]
  };

  const progressOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false
    },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
          color: "#8290a5",
          font: { size: 11, weight: "600" }
        }
      },
      tooltip: {
        ...chartTooltip,
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${context.parsed.y}%`
        }
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          callback: (value) => `${value}%`,
          color: "#8290a5"
        },
        grid: {
          color: "rgba(130, 144, 165, 0.13)"
        },
        border: { display: false }
      },
      x: {
        ticks: {
          color: "#8290a5",
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8
        },
        grid: { display: false },
        border: { display: false }
      }
    }
  };

  const moduleData = {
    labels: modulePerformance.map((item) => item.label),
    datasets: [
      {
        label: "Accuracy",
        data: modulePerformance.map((item) =>
          item.hasData ? item.accuracy : null
        ),
        backgroundColor: COLORS,
        borderRadius: 9,
        borderSkipped: false,
        barThickness: 19
      }
    ]
  };

  const moduleOptions = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        ...chartTooltip,
        callbacks: {
          label: (context) =>
            context.raw === null
              ? "No activities completed"
              : `Accuracy: ${context.raw}%`
        }
      }
    },
    scales: {
      x: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          callback: (value) => `${value}%`,
          color: "#8290a5"
        },
        grid: {
          color: "rgba(130, 144, 165, 0.13)"
        },
        border: { display: false }
      },
      y: {
        ticks: {
          color: "#8290a5",
          font: { size: 11, weight: "600" }
        },
        grid: { display: false },
        border: { display: false }
      }
    }
  };

  const distributionData = {
    labels: activityDistribution.map((item) => item.label),
    datasets: [
      {
        data: activityDistribution.map((item) => item.count),
        backgroundColor: COLORS,
        borderColor: "transparent",
        borderWidth: 3,
        hoverOffset: 9
      }
    ]
  };

  const distributionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 15,
          color: "#8290a5",
          font: { size: 10, weight: "600" }
        }
      },
      tooltip: chartTooltip
    }
  };

  const totalActivities = validHistory.length;

  return (
    <div className="mindmate-analytics">
      <div className="analytics-section-title">
        <div>
          <span className="analytics-eyebrow">MINDMATE ANALYTICS</span>
          <h2>Your Cognitive Training Overview</h2>
          <p>Visualise your completed training activities and performance.</p>
        </div>

        <div className="analytics-total">
          <span>Activities analysed</span>
          <strong>{totalActivities}</strong>
        </div>
      </div>

      <div className="analytics-main-grid">
        <ChartCard
          eyebrow="01 · PROGRESS"
          title="Cognitive Progress Timeline"
          description="Actual accuracy compared with the recent three-activity average."
          className="analytics-timeline"
        >
          {totalActivities > 0 ? (
            <div className="analytics-line-area">
              <Line data={progressData} options={progressOptions} />
            </div>
          ) : (
            <EmptyChart message="Complete a training activity to start your progress timeline." />
          )}
        </ChartCard>

        <ChartCard
          eyebrow="02 · COMPARISON"
          title="Module Performance"
          description="Compare your accuracy across the four training modules."
          className="analytics-module-chart"
        >
          {modulePerformance.some((item) => item.hasData) ? (
            <>
              <div className="analytics-module-area">
                <Bar data={moduleData} options={moduleOptions} />
              </div>

              <div className="analytics-module-values">
                {modulePerformance.map((item) => (
                  <div className="analytics-module-value" key={item.id}>
                    <span>{item.label}</span>
                    <strong>
                      {item.hasData ? `${item.accuracy}%` : "--"}
                    </strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyChart message="Module comparisons will appear after you complete activities." />
          )}
        </ChartCard>

        <ChartCard
          eyebrow="03 · TRAINING HABITS"
          title="Activity Distribution"
          description="See how your completed activities are spread across modules."
          className="analytics-distribution"
        >
          {totalActivities > 0 ? (
            <>
              <div className="analytics-doughnut-area">
                <Doughnut data={distributionData} options={distributionOptions} />
                <div className="analytics-doughnut-center">
                  <strong>{totalActivities}</strong>
                  <span>Activities</span>
                </div>
              </div>
              <div className="analytics-distribution-note">
                Counts are based on completed activity records.
              </div>
            </>
          ) : (
            <EmptyChart message="Your training distribution will appear here." />
          )}
        </ChartCard>
      </div>
    </div>
  );
}
