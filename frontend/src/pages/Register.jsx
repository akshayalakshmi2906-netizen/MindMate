
import "./Register.css";

function Register({ onRegister, onLogin }) {
  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-brand-icon">🧠</div>

        <h1 className="register-logo">MindMate</h1>
        <h2>Create Your Account</h2>

        <p className="register-subtitle">
          Join MindMate and begin your cognitive wellness journey.
        </p>

        <form onSubmit={onRegister}>
          <div className="register-form-group">
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              name="password"
              placeholder="Create a password"
              minLength="6"
              required
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="register-confirm">Confirm Password</label>
            <input
              id="register-confirm"
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              minLength="6"
              required
            />
          </div>

          <button type="submit" className="register-submit">
            Create Account
          </button>
        </form>

        <p className="register-switch">
          Already have an account?
          <button type="button" onClick={onLogin}>
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;
