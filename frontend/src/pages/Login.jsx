
import "./Login.css";

function Login({ onLogin, onRegister, theme, onThemeChange }) {
  return (
    <div className="login-page">

      {/* Animated background bubbles */}
      <div className="login-bubbles" aria-hidden="true">
        <span className="bubble bubble-1"></span>
        <span className="bubble bubble-2"></span>
        <span className="bubble bubble-3"></span>
        <span className="bubble bubble-4"></span>
        <span className="bubble bubble-5"></span>
        <span className="bubble bubble-6"></span>
        <span className="bubble bubble-7"></span>
      </div>

      <button
        className="theme-toggle"
        type="button"
        onClick={onThemeChange}
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
      >
        <span>{theme === "light" ? "🌙" : "☀️"}</span>
        {theme === "light" ? "Dark Mode" : "Light Mode"}
      </button>

      <div className="login-card">

        <div className="login-logo-icon">🧠</div>

        <h1 className="login-logo">MindMate</h1>

        <div className="login-tagline">
          A little care. A stronger mind.
        </div>

        <h2>Welcome Back!</h2>

        <p className="login-subtitle">
          Your journey to better memory starts here.
        </p>

        <form onSubmit={onLogin}>
          <div className="login-form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              name="email"
              placeholder="Enter your email address"
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="login-submit">
            Login <span>→</span>
          </button>
        </form>

        <div className="login-divider">
          <span>New to MindMate?</span>
        </div>

        <button
          type="button"
          className="login-register-btn"
          onClick={onRegister}
        >
          Create an Account
        </button>

        <p className="login-footer">
          Made with care for healthier minds.
        </p>

      </div>
    </div>
  );
}

export default Login;
