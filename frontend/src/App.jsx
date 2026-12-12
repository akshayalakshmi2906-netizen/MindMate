
import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

import MemoryTraining from "./modules/MemoryTraining";
import AttentionTraining from "./modules/AttentionTraining";
import RecognitionTraining from "./modules/RecognitionTraining";
import LanguageRecall from "./modules/LanguageRecall";
import CaregiverAssistant from "./modules/CaregiverAssistant";
import DailyRoutine from "./modules/DailyRoutine";

import "./App.css";

function App() {
  const [page, setPage] = useState("login");

  const [theme, setTheme] = useState(
    () => localStorage.getItem("mindmate-theme") || "light"
  );

  const [userName, setUserName] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("mindmate-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  const handleRegister = (e) => {
    e.preventDefault();

    const data = new FormData(e.currentTarget);

    const password = data.get("password");
    const confirmPassword = data.get("confirmPassword");

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    alert("Registration submitted! Please log in.");
    setPage("login");
  };

  const handleLogin = (e) => {
    e.preventDefault();

    const data = new FormData(e.currentTarget);
    const email = data.get("email");

    setUserName(email.split("@")[0]);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setUserName("");
    setPage("login");
  };

  const handleOpenModule = (module) => {
    const availableModules = [
      "memory",
      "attention",
      "recognition",
      "language",
      "caregiver",
      "routine"
    ];

    if (availableModules.includes(module)) {
      setPage(module);
    }
  };

  return (
    <div className="app-shell">

      {page === "login" && (
        <Login
          onLogin={handleLogin}
          onRegister={() => setPage("register")}
          theme={theme}
          onThemeChange={toggleTheme}
        />
      )}

      {page === "register" && (
        <Register
          onRegister={handleRegister}
          onLogin={() => setPage("login")}
        />
      )}

      {page === "dashboard" && (
        <Dashboard
          userName={userName}
          onLogout={handleLogout}
          onOpenModule={handleOpenModule}
        />
      )}

      {page === "memory" && (
        <MemoryTraining
          onBack={() => setPage("dashboard")}
        />
      )}

      {page === "attention" && (
        <AttentionTraining
          onBack={() => setPage("dashboard")}
        />
      )}

      {page === "recognition" && (
        <RecognitionTraining
          onBack={() => setPage("dashboard")}
        />
      )}

      {page === "language" && (
        <LanguageRecall
          onBack={() => setPage("dashboard")}
        />
      )}

      {page === "caregiver" && (
        <CaregiverAssistant
          onBack={() => setPage("dashboard")}
        />
      )}

      {page === "routine" && (
        <DailyRoutine
          onBack={() => setPage("dashboard")}
        />
      )}

    </div>
  );
}

export default App;
