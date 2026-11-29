
import {
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from "react-router";

import { useAuth } from "./context/AuthContext.jsx";

import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";

import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import ListingPage from "./pages/ListingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ReservationsPage from "./pages/ReservationsPage";

import HostDashboardPage from "./pages/HostDashboardPage";
import HostReservationsPage from "./pages/HostReservationsPage";

import AdminDashboardPage from "./pages/AdminDashboardPage";

import "./App.css";

function SimplePage({ title, description }) {
  return (
    <main className="listing-status">
      <h1>{title}</h1>
      <p>{description}</p>

      <Link to="/" className="listing-back-link">
        Back to homepage
      </Link>
    </main>
  );
}


function RequireRole({ allowedRoles, children }) {
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();

  const requestedPath =
    location.pathname + location.search;

  if (!isLoggedIn || !user) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(requestedPath)}`}
        replace
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    let destination = "/";

    if (user.role === "host") {
      destination = "/host";
    } else if (user.role === "admin") {
      destination = "/admin/dashboard";
    }

    return (
      <Navigate
        to={destination}
        replace
      />
    );
  }


  return children;
}

function App() {
  return (
    <div className="app">


      <SiteHeader />

      <Routes>


        <Route
          path="/"
          element={<HomePage />}
        />

        <Route
          path="/search"
          element={<SearchPage />}
        />

        <Route
          path="/listing/:id"
          element={<ListingPage />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />


        <Route
          path="/reservations"
          element={
            <RequireRole allowedRoles={["user"]}>
              <ReservationsPage />
            </RequireRole>
          }
        />

        <Route
          path="/host"
          element={
            <RequireRole allowedRoles={["host"]}>
              <HostDashboardPage />
            </RequireRole>
          }
        />

        <Route
          path="/host/reservations"
          element={
            <RequireRole allowedRoles={["host"]}>
              <HostReservationsPage />
            </RequireRole>
          }
        />

        <Route
          path="/admin"
          element={
            <RequireRole allowedRoles={["admin"]}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <RequireRole allowedRoles={["admin"]}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />

        <Route
          path="*"
          element={
            <SimplePage
              title="Page not found"
              description="Sorry, the page you are looking for could not be found."
            />
          }
        />

      </Routes>


      <SiteFooter />

    </div>
  );
}

export default App;
