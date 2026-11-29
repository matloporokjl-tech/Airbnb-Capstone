
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import "./AuthPages.css";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get the originally requested destination.
  const requestedDestination = searchParams.get("redirect") || "/";

  // Only allow safe, internal paths.
  const redirectTo =
    requestedDestination.startsWith("/") &&
    !requestedDestination.startsWith("//")
      ? requestedDestination
      : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Authenticate the user through the backend.
      const data = await login(email, password);

      // Read the role returned by the backend.
      const loggedInUser = data.user || data.data?.user;
      const role = loggedInUser?.role;

      let destination = "/";

      // Automatically redirect according to the user's role.
      if (role === "admin") {
        destination = "/admin/dashboard";
      } else if (role === "host") {
        destination = "/host";
      } else if (role === "user") {
        // Guests cannot be redirected into management pages.
        const isHostPage =
          redirectTo === "/host" ||
          redirectTo.startsWith("/host/");

        const isAdminPage =
          redirectTo === "/admin" ||
          redirectTo.startsWith("/admin/");

        destination =
          !isHostPage && !isAdminPage
            ? redirectTo
            : "/";
      }

      navigate(destination, { replace: true });

    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Welcome back</h1>
        <p>Log in to your Airbnb account.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">
            Email address
          </label>

          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">
            Password
          </label>

          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          {error && (
            <p className="auth-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link
            to={`/register?redirect=${encodeURIComponent(redirectTo)}`}
          >
            Sign up
          </Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
