
import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import AuthBrandPanel from "../components/AuthBrandPanel";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [registrationSuccess, setRegistrationSuccess] =
    useState(location.state?.registered === true);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setRegistrationSuccess(false);
    setSubmitting(true);

    try {
      await login({
        email: email.trim(),
        password,
      });

      navigate("/dashboard", { replace: true });

    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response?.status === 400) {
        setError("Please check your email and password.");
      } else if (!err.response) {
        setError(
          "Unable to connect to the server. Please try again."
        );
      } else {
        setError("Unable to sign in. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">

      <AuthBrandPanel />

      <section className="auth-form-panel">

        <div className="auth-form-container">

          <div className="auth-form-heading">

            <span className="auth-form-eyebrow">
              WORKSPACE ACCESS
            </span>

            <h2>Welcome back.</h2>

            <p>
              Sign in to your monitoring workspace.
            </p>

          </div>

          {registrationSuccess && (
            <div className="auth-success" role="status">

              <CheckCircle2 size={22} />

              <div className="auth-success-content">

                <strong>
                  Account created successfully!
                </strong>

                <span>
                  You can now sign in using your credentials.
                </span>

              </div>

            </div>
          )}

          {error && (
            <div className="auth-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >

            <div className="form-group">

              <label htmlFor="email">
                Email address
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                maxLength={150}
                disabled={submitting}
                required
              />

            </div>

            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="password-input-wrapper">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  autoComplete="current-password"
                  maxLength={72}
                  disabled={submitting}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={19}
                    className="spin"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="auth-switch">
            New to Log Intelligence?{" "}
            <Link to="/register">
              Create an account
            </Link>
          </p>

          <div className="auth-security-note">
            <ShieldCheck size={17} />
            <span>
              Secure, role-based workspace access
            </span>
          </div>

        </div>

      </section>

    </div>
  );
}
