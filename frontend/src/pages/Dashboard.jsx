
import { useEffect, useMemo, useState } from "react";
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
import "./Dashboard.css";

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

const HISTORY_KEY = "mindmate-activity-history";
const API_URL = "http://localhost:5000/api/cognitive/predict";

const MODULE_COLORS = [
  "#6485f5",
  "#29b8a6",
  "#f3a64a",
  "#a47be8"
];

const modules = [
  {
    id: "memory",
    number: "MODULE 01",
    icon: "🧩",
    title: "Memory Training",
    description: "Practice remembering pictures, objects and sequences."
  },
  {
    id: "attention",
    number: "MODULE 02",
    icon: "🎯",
    title: "Attention Training",
    description: "Improve focus and concentration through interactive activities."
  },
  {
    id: "recognition",
    number: "MODULE 03",
    icon: "🔍",
    title: "Recognition Training",
    description: "Recognize familiar faces, objects, places, sounds and daily activities."
  },
  {
    id: "language",
    number: "MODULE 04",
    icon: "💬",
    title: "Language and Recall",
    description: "Improve vocabulary, word recall, sentence formation and communication skills."
  }
];

const caregiverModule = {
  id: "caregiver",
  number: "MODULE 05",
  icon: "🤝",
  title: "Caregiver Assistant",
  description: "Get AI-powered guidance and helpful suggestions for supporting people with dementia and cognitive impairments."
};

const routineModule = {
  id: "routine",
  number: "MODULE 06",
  icon: "🌻",
  title: "Daily Routine & Activity Guidance",
  description: "Follow personalized daily schedules with visual instructions, voice guidance and activity completion tracking."
};

const defaultSchedule = [
  { day: "Monday", module: "memory", activity: "Picture Memory", icon: "🧩" },
  { day: "Tuesday", module: "attention", activity: "Focus and Concentration", icon: "🎯" },
  { day: "Wednesday", module: "recognition", activity: "Object Recognition", icon: "🔍" },
  { day: "Thursday", module: "language", activity: "Complete the Sentence", icon: "💬" },
  { day: "Friday", module: "memory", activity: "Word Recall", icon: "🧠" },
  { day: "Saturday", module: "attention", activity: "Pattern Recognition", icon: "⭐" },
  { day: "Sunday", module: "recognition", activity: "Weekly Revision", icon: "📅" }
];

function normalizeModule(value) {
  const name = String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z]/g, "");

  if (name.includes("memory")) return "memory";
  if (name.includes("attention")) return "attention";
  if (name.includes("recognition")) return "recognition";
  if (name.includes("language") || name.includes("recall")) return "language";

  return name;
}

function readHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");

    if (!Array.isArray(data)) return [];

    return data
      .filter(item => item && typeof item === "object")
      .map(item => ({
        ...item,
        module: normalizeModule(item.module),
        score: Number(item.score),
        total: Number(item.total),
        completed: item.completed !== false
      }))
      .filter(item =>
        modules.some(module => module.id === item.module) &&
        item.completed &&
        Number.isFinite(item.score) &&
        Number.isFinite(item.total) &&
        item.total > 0 &&
        item.score >= 0 &&
        item.score <= item.total
      );
  } catch (error) {
    console.error("Unable to read activity history:", error);
    return [];
  }
}

function getAccuracy(record) {
  return (record.score / record.total) * 100;
}

function getDateKey(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Dashboard({ userName, onLogout, onOpenModule }) {
  const [history, setHistory] = useState(readHistory);

  const [prediction, setPrediction] = useState(null);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  // Refresh activity history.
  useEffect(() => {
    const updateHistory = () => {
      setHistory(readHistory());
    };

    updateHistory();

    window.addEventListener("mindmate-history-updated", updateHistory);
    window.addEventListener("storage", updateHistory);
    window.addEventListener("focus", updateHistory);

    return () => {
      window.removeEventListener("mindmate-history-updated", updateHistory);
      window.removeEventListener("storage", updateHistory);
      window.removeEventListener("focus", updateHistory);
    };
  }, []);

  // Actual overall accuracy.
  const overallAccuracy = useMemo(() => {
    const totalScore = history.reduce(
      (sum, item) => sum + item.score,
      0
    );

    const totalQuestions = history.reduce(
      (sum, item) => sum + item.total,
      0
    );

    if (totalQuestions === 0) return null;

    return Math.round((totalScore / totalQuestions) * 100);
  }, [history]);

  // Module-wise actual performance.
  const moduleStats = useMemo(() => {
    return modules.map(module => {
      const activities = history.filter(
        item => item.module === module.id
      );

      const totalScore = activities.reduce(
        (sum, item) => sum + item.score,
        0
      );

      const totalQuestions = activities.reduce(
        (sum, item) => sum + item.total,
        0
      );

      const accuracy = totalQuestions > 0
        ? Math.round((totalScore / totalQuestions) * 100)
        : null;

      return {
        ...module,
        completedActivities: activities.length,
        averageAccuracy: accuracy,
        completed: activities.length > 0
      };
    });
  }, [history]);

  const completedModules = moduleStats.filter(
    module => module.completed
  ).length;

  const totalActivities = history.length;

  // ML prediction.
  useEffect(() => {
    let cancelled = false;

    const getPrediction = async () => {
      if (history.length < 5) {
        setPrediction(null);
        setPredictionError("");
        setPredictionLoading(false);
        return;
      }

      setPredictionLoading(true);
      setPredictionError("");

      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            history: [...history].sort(
              (a, b) =>
                new Date(a.date || 0) - new Date(b.date || 0)
            )
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to generate prediction."
          );
        }

        if (!cancelled) {
          setPrediction(result);
        }
      } catch (error) {
        if (!cancelled) {
          setPrediction(null);
          setPredictionError(
            error.message || "Unable to connect to the ML service."
          );
        }
      } finally {
        if (!cancelled) {
          setPredictionLoading(false);
        }
      }
    };

    getPrediction();

    return () => {
      cancelled = true;
    };
  }, [history]);

  // Sort actual history chronologically.
  const sortedHistory = useMemo(() => {
    return [...history].sort(
      (a, b) =>
        new Date(a.date || 0) - new Date(b.date || 0)
    );
  }, [history]);

  // GRAPH 1: Actual performance timeline.
  const performanceChart = useMemo(() => {
    const labels = sortedHistory.map((item, index) => {
      const date = item.date
        ? new Date(item.date)
        : null;

      const dateLabel =
        date && !Number.isNaN(date.getTime())
          ? date.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short"
            })
          : "Unknown date";

      return `#${index + 1} · ${dateLabel}`;
    });

    const accuracyValues = sortedHistory.map(item =>
      Number(getAccuracy(item).toFixed(1))
    );

    const movingAverage = accuracyValues.map((value, index) => {
      const recent = accuracyValues.slice(
        Math.max(0, index - 2),
        index + 1
      );

      return Number(
        (
          recent.reduce((sum, score) => sum + score, 0) /
          recent.length
        ).toFixed(1)
      );
    });

    return {
      labels,
      datasets: [
        {
          label: "Actual accuracy",
          data: accuracyValues,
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
          data: movingAverage,
          borderColor: "#29b8a6",
          backgroundColor: "transparent",
          pointRadius: 0,
          borderWidth: 2,
          borderDash: [6, 5],
          tension: 0.35,
          fill: false
        }
      ]
    };
  }, [sortedHistory]);

  const lineOptions = {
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
          padding: 18,
          color: "#8290a5",
          font: {
            size: 11,
            weight: "600"
          }
        }
      },
      tooltip: {
        backgroundColor: "#17243b",
        titleColor: "#ffffff",
        bodyColor: "#e8eef8",
        padding: 12,
        cornerRadius: 10,
        callbacks: {
          label: context =>
            `${context.dataset.label}: ${context.parsed.y}%`
        },
        filter: tooltipItem => tooltipItem.parsed.y !== null
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          callback: value => `${value}%`,
          color: "#8290a5"
        },
        title: {
          display: true,
          text: "Accuracy (%)",
          color: "#8290a5"
        },
        grid: {
          color: "rgba(130, 144, 165, 0.13)"
        },
        border: {
          display: false
        }
      },
      x: {
        title: {
          display: true,
          text: "Completed activities",
          color: "#8290a5"
        },
        ticks: {
          color: "#8290a5",
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8
        },
        grid: {
          display: false
        },
        border: {
          display: false
        }
      }
    }
  };

  // GRAPH 2: Module-wise accuracy comparison.
  const moduleChartData = {
    labels: moduleStats.map(module => module.title),
    datasets: [
      {
        label: "Accuracy",
        data: moduleStats.map(module =>
          module.averageAccuracy === null
            ? null
            : module.averageAccuracy
        ),
        backgroundColor: MODULE_COLORS,
        borderRadius: 9,
        borderSkipped: false,
        barThickness: 20
      }
    ]
  };

  const moduleChartOptions = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: "#17243b",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        padding: 12,
        callbacks: {
          label: context =>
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
          callback: value => `${value}%`,
          color: "#8290a5"
        },
        grid: {
          color: "rgba(130, 144, 165, 0.13)"
        },
        border: {
          display: false
        }
      },
      y: {
        ticks: {
          color: "#8290a5",
          font: {
            size: 11,
            weight: "600"
          }
        },
        grid: {
          display: false
        },
        border: {
          display: false
        }
      }
    }
  };

  // GRAPH 3: Activity distribution by module.
  const distributionChartData = {
    labels: moduleStats.map(module => module.title),
    datasets: [
      {
        data: moduleStats.map(module => module.completedActivities),
        backgroundColor: MODULE_COLORS,
        borderColor: "transparent",
        borderWidth: 3,
        hoverOffset: 9
      }
    ]
  };

  const distributionChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 13,
          color: "#8290a5",
          font: {
            size: 10,
            weight: "600"
          }
        }
      },
      tooltip: {
        backgroundColor: "#17243b",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        padding: 12,
        callbacks: {
          label: context =>
            `${context.label}: ${context.parsed} activities`
        }
      }
    }
  };

  // GRAPH 4: Daily activity completion for the last seven days.
  const dailyActivityData = useMemo(() => {
    const days = [];

    for (let index = 6; index >= 0; index--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - index);

      const key = getDateKey(date);

      days.push({
        key,
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "2-digit"
        }),
        count: 0
      });
    }

    sortedHistory.forEach(item => {
      const key = getDateKey(item.date);

      const day = days.find(entry => entry.key === key);

      if (day) {
        day.count += 1;
      }
    });

    return {
      labels: days.map(day => day.label),
      counts: days.map(day => day.count)
    };
  }, [sortedHistory]);

  const dailyChartData = {
    labels: dailyActivityData.labels,
    datasets: [
      {
        label: "Completed activities",
        data: dailyActivityData.counts,
        backgroundColor: [
          "#a47be8",
          "#6485f5",
          "#29b8a6",
          "#f3a64a",
          "#6485f5",
          "#29b8a6",
          "#a47be8"
        ],
        borderRadius: 9,
        borderSkipped: false,
        barThickness: 25
      }
    ]
  };

  const dailyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: "#17243b",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        padding: 12,
        callbacks: {
          label: context =>
            `${context.parsed.y} activities completed`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          stepSize: 1,
          color: "#8290a5"
        },
        grid: {
          color: "rgba(130, 144, 165, 0.13)"
        },
        border: {
          display: false
        }
      },
      x: {
        ticks: {
          color: "#8290a5"
        },
        grid: {
          display: false
        },
        border: {
          display: false
        }
      }
    }
  };

  // Personalized weekly schedule.
  const personalizedSchedule = useMemo(() => {
    const sortedModules = [...moduleStats].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      return (a.averageAccuracy ?? 0) - (b.averageAccuracy ?? 0);
    });

    if (totalActivities === 0) {
      return defaultSchedule;
    }

    const activityNames = {
      memory: ["Picture Memory", "Word Recall", "Sequence Recall"],
      attention: ["Focus and Concentration", "Pattern Recognition", "Find the Difference"],
      recognition: ["Object Recognition", "Family Recognition", "Place Recognition"],
      language: ["Complete the Sentence", "Word Association", "Vocabulary Recall"]
    };

    return defaultSchedule.map((item, index) => {
      const selectedModule = sortedModules[index % sortedModules.length];
      const activities = activityNames[selectedModule.id];

      return {
        ...item,
        module: selectedModule.id,
        activity: activities[index % activities.length],
        icon: selectedModule.icon,
        reason: !selectedModule.completed
          ? "New practice"
          : selectedModule.averageAccuracy < 60
          ? "Needs more practice"
          : selectedModule.averageAccuracy < 80
          ? "Improve your score"
          : "Maintain your progress"
      };
    });
  }, [moduleStats, totalActivities]);

  // Practice recommendation.
  const recommendation = useMemo(() => {
    const practicedModules = moduleStats.filter(
      module => module.completed && module.averageAccuracy !== null
    );

    if (practicedModules.length === 0) {
      return "Complete a few training activities to receive recommendations based on your actual results.";
    }

    const weakestModule = [...practicedModules].sort(
      (a, b) => a.averageAccuracy - b.averageAccuracy
    )[0];

    return `Your next recommended practice is ${weakestModule.title}. Its current activity accuracy is ${weakestModule.averageAccuracy}%.`;
  }, [moduleStats]);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long"
  });

  return (
    <div className="dashboard-page">
      <header className="dashboard-navbar">
        <h1>🧠 MindMate</h1>
        <button onClick={onLogout}>Logout</button>
      </header>

      <main className="dashboard-content">

        {/* WELCOME */}
        <section className="dashboard-welcome">
          <p className="dashboard-eyebrow">
            YOUR COGNITIVE WELLNESS SPACE
          </p>
          <h2>Hello, {userName}! 👋</h2>
          <p>
            Welcome to MindMate. Let's make today a great day for your mind.
          </p>
        </section>

        {/* MACHINE LEARNING PERFORMANCE */}
        <section className="cognitive-prediction">
          <div className="dashboard-section-heading">
            <div>
              <h2>📊 Cognitive Performance Analytics</h2>
              <p>
                Your actual activity results and machine learning-based performance prediction.
              </p>
            </div>
          </div>

          {/* SUMMARY CARDS */}
          <div className="prediction-results">

            <article className="prediction-card">
              <span>🎯</span>
              <h3>Actual Overall Accuracy</h3>
              <strong>
                {overallAccuracy === null
                  ? "--"
                  : `${overallAccuracy}%`}
              </strong>
              <p>Calculated from your completed activities</p>
            </article>

            <article className="prediction-card">
              <span>🤖</span>
              <h3>Predicted Next Accuracy</h3>
              <strong>
                {prediction?.status === "success"
                  ? `${prediction.predicted_accuracy}%`
                  : "--"}
              </strong>
              <p>Linear Regression ML prediction</p>
            </article>

            <article className="prediction-card">
              <span>📚</span>
              <h3>Activities Analysed</h3>
              <strong>{totalActivities}</strong>
              <p>Actual completed activities</p>
            </article>

            <article className="prediction-card">
              <span>📈</span>
              <h3>Performance Trend</h3>
              <strong>
                {prediction?.status === "success"
                  ? prediction.trend
                  : "--"}
              </strong>
              <p>Based on previous activity scores</p>
            </article>

          </div>

          {/* GRAPH 1: PERFORMANCE TIMELINE */}
          <div className="prediction-chart">
            <div className="analytics-chart-heading">
              <div>
                <span className="analytics-eyebrow">01 · PROGRESS</span>
                <h3>Cognitive Progress Timeline</h3>
                <p>
                  Actual accuracy for each activity compared with the recent three-activity average.
                </p>
              </div>
            </div>

            {history.length > 0 ? (
              <div className="prediction-chart-container analytics-line-area">
                <Line
                  data={performanceChart}
                  options={lineOptions}
                />
              </div>
            ) : (
              <p className="prediction-empty">
                Complete a training activity to display your actual performance graph.
              </p>
            )}
          </div>

          {/* GRAPH 2 AND GRAPH 3 */}
          <div className="analytics-graph-grid">

            <div className="prediction-chart analytics-graph-card">
              <div className="analytics-chart-heading">
                <span className="analytics-eyebrow">02 · COMPARISON</span>
                <h3>Module Performance Comparison</h3>
                <p>
                  Compare accuracy across all four cognitive training modules.
                </p>
              </div>

              {moduleStats.some(
                module => module.averageAccuracy !== null
              ) ? (
                <>
                  <div className="analytics-module-chart-area">
                    <Bar
                      data={moduleChartData}
                      options={moduleChartOptions}
                    />
                  </div>

                  <div className="analytics-module-values">
                    {moduleStats.map(module => (
                      <div
                        className="analytics-module-value"
                        key={module.id}
                      >
                        <span>{module.title}</span>
                        <strong>
                          {module.averageAccuracy === null
                            ? "--"
                            : `${module.averageAccuracy}%`}
                        </strong>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="prediction-empty">
                  Complete activities to compare module performance.
                </p>
              )}
            </div>

            <div className="prediction-chart analytics-graph-card">
              <div className="analytics-chart-heading">
                <span className="analytics-eyebrow">03 · TRAINING HABITS</span>
                <h3>Activity Distribution</h3>
                <p>
                  See how your completed activities are distributed across modules.
                </p>
              </div>

              {totalActivities > 0 ? (
                <>
                  <div className="analytics-doughnut-area">
                    <Doughnut
                      data={distributionChartData}
                      options={distributionChartOptions}
                    />
                    <div className="analytics-doughnut-center">
                      <strong>{totalActivities}</strong>
                      <span>Activities</span>
                    </div>
                  </div>

                  <p className="analytics-chart-note">
                    Distribution is calculated from completed activity records.
                  </p>
                </>
              ) : (
                <p className="prediction-empty">
                  Your training distribution will appear here.
                </p>
              )}
            </div>

          </div>

          {/* GRAPH 4: DAILY ACTIVITY */}
          <div className="prediction-chart analytics-daily-chart">
            <div className="analytics-chart-heading">
              <span className="analytics-eyebrow">04 · CONSISTENCY</span>
              <h3>Last 7 Days of Practice</h3>
              <p>
                Number of activities completed on each day.
              </p>
            </div>

            <div className="analytics-daily-chart-area">
              <Bar
                data={dailyChartData}
                options={dailyChartOptions}
              />
            </div>
          </div>

          {/* MODULE-WISE PERFORMANCE DETAILS */}
          <div className="prediction-module-section">
            <h3>Module-wise Performance</h3>
            <p>
              Actual accuracy and completed activities for each training module.
            </p>

            <div className="prediction-module-grid">
              {moduleStats.map(module => (
                <article
                  className="prediction-module-card"
                  key={module.id}
                >
                  <div className="prediction-module-heading">
                    <span>{module.icon} {module.title}</span>
                    <strong>
                      {module.averageAccuracy === null
                        ? "--"
                        : `${module.averageAccuracy}%`}
                    </strong>
                  </div>

                  <div className="prediction-module-track">
                    <div
                      className="prediction-module-fill"
                      style={{
                        width: `${module.averageAccuracy ?? 0}%`
                      }}
                    />
                  </div>

                  <p>
                    {module.completedActivities} activities completed
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* ML INSIGHTS */}
          <div className="prediction-insights">
            <h3>🤖 Machine Learning Insights</h3>

            {predictionLoading && (
              <p>Analysing your actual activity results...</p>
            )}

            {!predictionLoading && predictionError && (
              <p className="prediction-error">
                {predictionError}
                <br />
                Check whether the Python ML service and Node.js backend are running.
              </p>
            )}

            {!predictionLoading && !predictionError && history.length < 5 && (
              <p>
                Complete at least 5 valid activities to generate a preliminary
                ML prediction. You currently have {history.length}.
              </p>
            )}

            {!predictionLoading &&
              !predictionError &&
              prediction?.status === "insufficient_data" && (
                <p>{prediction.message}</p>
              )}

            {!predictionLoading &&
              !predictionError &&
              prediction?.status === "success" && (
                <div>
                  <p>
                    <strong>Prediction:</strong> Your next activity accuracy
                    is estimated at {prediction.predicted_accuracy}%.
                  </p>
                  <p>
                    <strong>Historical average:</strong>{" "}
                    {prediction.historical_average}%
                  </p>
                  <p>
                    <strong>Trend:</strong> {prediction.trend}
                  </p>
                  <p>
                    <strong>Activities analysed:</strong>{" "}
                    {prediction.activities_analysed}
                  </p>
                </div>
              )}

            <div className="prediction-recommendation">
              <strong>💡 Practice Recommendation</strong>
              <p>{recommendation}</p>
            </div>
          </div>

          <p className="prediction-disclaimer">
            Note: This is an experimental activity-performance prediction,
            not a medical assessment or dementia diagnosis.
          </p>
        </section>

        {/* OVERVIEW */}
        <section className="dashboard-overview">
          <h2>Your Overview</h2>

          <div className="dashboard-stats">
            <div className="dashboard-stat-card">
              <span>🧠</span>
              <h3>4</h3>
              <p>Training Modules</p>
            </div>

            <div className="dashboard-stat-card">
              <span>🏆</span>
              <h3>{completedModules}/4</h3>
              <p>Modules Completed</p>
            </div>

            <div className="dashboard-stat-card">
              <span>⭐</span>
              <h3>{totalActivities}</h3>
              <p>Activities Completed</p>
            </div>
          </div>
        </section>

        {/* MODULE COMPLETION TRACKER */}
        <section className="dashboard-progress">
          <div className="dashboard-section-heading">
            <div>
              <h2>Activities Completed</h2>
              <p>Track your progress across all four training modules.</p>
            </div>
            <span className="dashboard-progress-count">
              {completedModules} / 4 Modules
            </span>
          </div>

          <div className="dashboard-progress-grid">
            {moduleStats.map(module => (
              <article className="dashboard-progress-card" key={module.id}>
                <div className="dashboard-progress-top">
                  <span className="dashboard-progress-icon">
                    {module.icon}
                  </span>
                  <span className={
                    module.completed
                      ? "dashboard-status completed"
                      : "dashboard-status pending"
                  }>
                    {module.completed ? "Practiced" : "Not Started"}
                  </span>
                </div>

                <h3>{module.title}</h3>
                <p>{module.completedActivities} activities completed</p>

                <div className="dashboard-progress-track">
                  <div
                    className="dashboard-progress-fill"
                    style={{
                      width: module.completed ? "100%" : "0%"
                    }}
                  />
                </div>

                <div className="dashboard-progress-bottom">
                  <span>Average Accuracy</span>
                  <strong>
                    {module.averageAccuracy === null
                      ? "--"
                      : `${module.averageAccuracy}%`}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* WEEKLY SCHEDULE */}
        <section className="dashboard-schedule">
          <div className="dashboard-section-heading">
            <div>
              <h2>📅 Your Weekly Training Schedule</h2>
              <p>
                Your training plan is adjusted using your previous activity results.
              </p>
            </div>
          </div>

          <div className="dashboard-schedule-list">
            {personalizedSchedule.map(item => (
              <article
                className={`dashboard-schedule-card ${
                  item.day === today ? "today-schedule" : ""
                }`}
                key={item.day}
              >
                <div className="dashboard-schedule-day">
                  <span>{item.day.slice(0, 3)}</span>
                  <small>{item.day}</small>
                </div>

                <div className="dashboard-schedule-icon">
                  {item.icon}
                </div>

                <div className="dashboard-schedule-info">
                  <h3>
                    {modules.find(m => m.id === item.module)?.title}
                  </h3>
                  <p>{item.activity}</p>
                  <small>{item.reason || "Recommended training"}</small>
                </div>

                {item.day === today && (
                  <span className="dashboard-today-badge">Today</span>
                )}

                <button
                  className="dashboard-schedule-btn"
                  onClick={() => onOpenModule(item.module)}
                >
                  Start
                </button>
              </article>
            ))}
          </div>

          <p className="dashboard-schedule-note">
            💡 Your schedule recommends additional practice for activities
            with lower previous accuracy.
          </p>
        </section>

        {/* FOUR TRAINING MODULES */}
        <section className="dashboard-modules">
          <h2>Cognitive Training Modules</h2>
          <p className="dashboard-description">
            Choose an activity and exercise your cognitive skills.
          </p>

          <div className="dashboard-module-grid">
            {modules.map(module => (
              <article className="dashboard-module-card" key={module.id}>
                <span className="dashboard-module-icon">{module.icon}</span>
                <p className="dashboard-module-number">{module.number}</p>
                <h3>{module.title}</h3>
                <p className="dashboard-module-description">
                  {module.description}
                </p>
                <button
                  onClick={() => onOpenModule(module.id)}
                  className="dashboard-start-btn"
                >
                  Start Activity
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* CAREGIVER AND ROUTINE MODULES */}
        <section className="dashboard-modules support-section">
          <h2>Daily Living & Caregiver Support</h2>
          <p className="dashboard-description">
            Personalized assistance and daily activity guidance
            for individuals and caregivers.
          </p>

          <div
            className="dashboard-module-grid support-module-grid"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
              gap: "24px",
              alignItems: "stretch"
            }}
          >
            <article className="dashboard-module-card caregiver-card">
              <span className="dashboard-module-icon">
                {caregiverModule.icon}
              </span>
              <p className="dashboard-module-number">
                {caregiverModule.number}
              </p>
              <h3>{caregiverModule.title}</h3>
              <p className="dashboard-module-description">
                {caregiverModule.description}
              </p>
              <button
                onClick={() => onOpenModule(caregiverModule.id)}
                className="dashboard-start-btn"
              >
                Open Caregiver Assistant
              </button>
            </article>

            <article className="dashboard-module-card routine-dashboard-card">
              <span className="dashboard-module-icon">
                {routineModule.icon}
              </span>
              <p className="dashboard-module-number">
                {routineModule.number}
              </p>
              <h3>{routineModule.title}</h3>
              <p className="dashboard-module-description">
                {routineModule.description}
              </p>
              <button
                onClick={() => onOpenModule(routineModule.id)}
                className="dashboard-start-btn"
              >
                Open Daily Routine
              </button>
            </article>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          MindMate – Supporting memory, one day at a time.
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
