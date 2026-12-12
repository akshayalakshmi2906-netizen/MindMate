
import { useEffect, useState } from "react";
import "./DailyRoutine.css";

const ROUTINE_KEY = "mindmate-daily-routine";
const COMPLETION_KEY = "mindmate-daily-routine-completion";

const defaultActivities = [
  {
    id: 1,
    title: "Wake Up",
    time: "07:00",
    category: "Personal Care",
    icon: "🌅",
    instructions: "Wake up slowly, sit comfortably and get ready for the day."
  },
  {
    id: 2,
    title: "Brush Teeth",
    time: "07:15",
    category: "Personal Care",
    icon: "🪥",
    instructions: "Take your toothbrush, apply toothpaste and brush gently."
  },
  {
    id: 3,
    title: "Breakfast",
    time: "08:00",
    category: "Meals",
    icon: "🍎",
    instructions: "Have your breakfast and drink a glass of water."
  },
  {
    id: 4,
    title: "Morning Walk",
    time: "09:00",
    category: "Exercise",
    icon: "🚶",
    instructions: "Take a gentle walk with a family member or caregiver."
  },
  {
    id: 5,
    title: "Relaxation",
    time: "11:00",
    category: "Wellness",
    icon: "🌻",
    instructions: "Sit comfortably and enjoy some relaxing time."
  },
  {
    id: 6,
    title: "Lunch",
    time: "13:00",
    category: "Meals",
    icon: "🍽️",
    instructions: "Have your lunch and take sufficient water."
  },
  {
    id: 7,
    title: "Evening Activity",
    time: "17:00",
    category: "Leisure",
    icon: "🎨",
    instructions: "Spend some time drawing, listening to music or talking with family."
  },
  {
    id: 8,
    title: "Dinner",
    time: "19:30",
    category: "Meals",
    icon: "🥗",
    instructions: "Have your dinner comfortably."
  }
];

const categories = [
  "Personal Care",
  "Meals",
  "Exercise",
  "Wellness",
  "Medication",
  "Leisure",
  "Other"
];

function readData(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved ?? fallback;
  } catch {
    return fallback;
  }
}

function DailyRoutine({ onBack }) {
  const [activities, setActivities] = useState(() =>
    readData(ROUTINE_KEY, defaultActivities)
  );

  const [completion, setCompletion] = useState(() =>
    readData(COMPLETION_KEY, {})
  );

  const [view, setView] = useState("patient");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);

  const [form, setForm] = useState({
    title: "",
    time: "",
    category: "Personal Care",
    icon: "🌻",
    instructions: ""
  });

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    localStorage.setItem(ROUTINE_KEY, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(COMPLETION_KEY, JSON.stringify(completion));
  }, [completion]);

  const todayCompleted = completion[today] || [];

  const completedCount = activities.filter((activity) =>
    todayCompleted.includes(activity.id)
  ).length;

  const progress = activities.length
    ? Math.round((completedCount / activities.length) * 100)
    : 0;

  const sortedActivities = [...activities].sort((a, b) =>
    a.time.localeCompare(b.time)
  );

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm({
      title: "",
      time: "",
      category: "Personal Care",
      icon: "🌻",
      instructions: ""
    });

    setEditingId(null);
    setShowForm(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.time || !form.instructions.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    if (editingId !== null) {
      setActivities((previous) =>
        previous.map((activity) =>
          activity.id === editingId
            ? { ...activity, ...form }
            : activity
        )
      );
    } else {
      const newActivity = {
        ...form,
        id: Date.now()
      };

      setActivities((previous) => [...previous, newActivity]);
    }

    resetForm();
  };

  const handleEdit = (activity) => {
    setForm({
      title: activity.title,
      time: activity.time,
      category: activity.category,
      icon: activity.icon,
      instructions: activity.instructions
    });

    setEditingId(activity.id);
    setShowForm(true);
    setView("caregiver");
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) {
      return;
    }

    setActivities((previous) =>
      previous.filter((activity) => activity.id !== id)
    );

    setCompletion((previous) => ({
      ...previous,
      [today]: (previous[today] || []).filter(
        (activityId) => activityId !== id
      )
    }));
  };

  const toggleComplete = (id) => {
    setCompletion((previous) => {
      const completed = previous[today] || [];

      return {
        ...previous,
        [today]: completed.includes(id)
          ? completed.filter((item) => item !== id)
          : [...completed, id]
      };
    });
  };

  const speakInstructions = (activity) => {
    if (!("speechSynthesis" in window)) {
      alert("Voice guidance is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const message = new SpeechSynthesisUtterance(
      `${activity.title}. ${activity.instructions}`
    );

    message.lang = "en-IN";
    message.rate = 0.85;
    message.pitch = 1;

    window.speechSynthesis.speak(message);
  };

  const openDetails = (activity) => {
    setSelectedActivity(activity);
  };

  return (
    <div className="routine-page">

      <header className="routine-header">
        <button className="routine-back" onClick={onBack}>
          ← Back to Dashboard
        </button>

        <div>
          <h1>🌻 Daily Routine & Activity Guidance</h1>
          <p>Helping you follow your daily activities with confidence.</p>
        </div>
      </header>

      <main className="routine-container">

        <section className="routine-welcome">
          <div>
            <span className="routine-eyebrow">YOUR DAILY COMPANION</span>
            <h2>One step at a time! 💚</h2>
            <p>Follow your routine and complete each activity at your own pace.</p>
          </div>

          <div className="routine-date">
            <span>Today's Date</span>
            <strong>
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric"
              })}
            </strong>
          </div>
        </section>

        <div className="routine-tabs">
          <button
            className={view === "patient" ? "active" : ""}
            onClick={() => {
              setView("patient");
              setSelectedActivity(null);
            }}
          >
            👤 Patient View
          </button>

          <button
            className={view === "caregiver" ? "active" : ""}
            onClick={() => {
              setView("caregiver");
              setSelectedActivity(null);
            }}
          >
            🤝 Caregiver View
          </button>
        </div>

        {view === "patient" && (
          <>
            <section className="routine-progress-card">
              <div className="routine-progress-heading">
                <div>
                  <h2>Today's Progress</h2>
                  <p>Keep going. Every activity matters!</p>
                </div>

                <strong>{progress}%</strong>
              </div>

              <div className="routine-progress-track">
                <div
                  className="routine-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="routine-progress-footer">
                <span>{completedCount} completed</span>
                <span>{activities.length - completedCount} remaining</span>
              </div>
            </section>

            <section className="routine-activities">
              <h2>Your Daily Activities</h2>

              {sortedActivities.length === 0 && (
                <p className="routine-empty">
                  No activities are available. Ask your caregiver to add activities.
                </p>
              )}

              {sortedActivities.map((activity) => {
                const isCompleted = todayCompleted.includes(activity.id);

                return (
                  <article
                    className={`routine-activity-card ${
                      isCompleted ? "routine-completed" : ""
                    }`}
                    key={activity.id}
                  >
                    <div className="routine-activity-time">
                      {new Date(`2000-01-01T${activity.time}`).toLocaleTimeString(
                        "en-IN",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true
                        }
                      )}
                    </div>

                    <div className="routine-activity-icon">
                      {activity.icon}
                    </div>

                    <div className="routine-activity-info">
                      <span>{activity.category}</span>
                      <h3>{activity.title}</h3>
                      <p>{activity.instructions}</p>
                    </div>

                    <div className="routine-activity-actions">
                      <button
                        className="routine-voice-btn"
                        onClick={() => speakInstructions(activity)}
                        title="Listen to instructions"
                      >
                        🔊 Listen
                      </button>

                      <button
                        className="routine-detail-btn"
                        onClick={() => openDetails(activity)}
                      >
                        Details
                      </button>

                      <button
                        className={`routine-done-btn ${
                          isCompleted ? "done" : ""
                        }`}
                        onClick={() => toggleComplete(activity.id)}
                      >
                        {isCompleted ? "✓ Done" : "Mark Done"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {view === "caregiver" && (
          <section className="routine-caregiver">

            <div className="routine-caregiver-heading">
              <div>
                <h2>Manage Daily Schedule</h2>
                <p>Create a simple routine for the patient.</p>
              </div>

              <button
                className="routine-add-btn"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
              >
                + Add Activity
              </button>
            </div>

            {showForm && (
              <form className="routine-form" onSubmit={handleSave}>
                <h3>
                  {editingId !== null ? "Edit Activity" : "Add New Activity"}
                </h3>

                <label>Activity Name</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="Example: Morning Walk"
                  required
                />

                <label>Activity Time</label>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleFormChange}
                  required
                />

                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>

                <label>Activity Icon (Emoji)</label>
                <input
                  name="icon"
                  value={form.icon}
                  onChange={handleFormChange}
                  placeholder="🌻"
                />

                <label>Instructions for Patient</label>
                <textarea
                  name="instructions"
                  value={form.instructions}
                  onChange={handleFormChange}
                  placeholder="Write simple instructions..."
                  rows="4"
                  required
                />

                <div className="routine-form-actions">
                  <button type="submit" className="routine-save-btn">
                    {editingId !== null ? "Update Activity" : "Save Activity"}
                  </button>

                  <button
                    type="button"
                    className="routine-cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="routine-caregiver-stats">
              <div>
                <span>📋</span>
                <h3>{activities.length}</h3>
                <p>Total Activities</p>
              </div>

              <div>
                <span>✅</span>
                <h3>{completedCount}</h3>
                <p>Completed Today</p>
              </div>

              <div>
                <span>⏳</span>
                <h3>{activities.length - completedCount}</h3>
                <p>Pending Today</p>
              </div>
            </div>

            <h3 className="routine-list-title">Manage Activities</h3>

            {sortedActivities.map((activity) => (
              <article className="routine-manage-card" key={activity.id}>
                <span className="routine-manage-icon">
                  {activity.icon}
                </span>

                <div>
                  <h3>{activity.title}</h3>
                  <p>{activity.time} • {activity.category}</p>
                </div>

                <div className="routine-manage-actions">
                  <button onClick={() => handleEdit(activity)}>
                    ✏️ Edit
                  </button>

                  <button onClick={() => handleDelete(activity.id)}>
                    🗑️ Delete
                  </button>
                </div>
              </article>
            ))}

          </section>
        )}

      </main>

      {selectedActivity && (
        <div
          className="routine-modal-overlay"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="routine-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="routine-modal-close"
              onClick={() => setSelectedActivity(null)}
            >
              ✕
            </button>

            <span>{selectedActivity.icon}</span>
            <h2>{selectedActivity.title}</h2>
            <p>{selectedActivity.instructions}</p>

            <button
              className="routine-voice-btn"
              onClick={() => speakInstructions(selectedActivity)}
            >
              🔊 Listen to Instructions
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default DailyRoutine;
