
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { isAxiosError } from "axios";

import { getAdminToken, logoutAdmin } from "../services/auth.service";
import { getAdminProfile } from "../services/admin.service";

function ProtectedRoute() {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [serverError, setServerError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function verifyAdmin() {
      const token = getAdminToken();

if (!token || !token.trim()) {
  logoutAdmin();

  if (!cancelled) {
    setAuthorized(false);
    setChecking(false);
  }

  return;
}


      try {
        await getAdminProfile();

        if (!cancelled) {
          setAuthorized(true);
        }
      } catch (error) {
        if (cancelled) return;

        if (
          isAxiosError(error) &&
          (error.response?.status === 401 ||
            error.response?.status === 403)
        ) {
          logoutAdmin();
          setAuthorized(false);
        } else {
          setServerError(true);
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }

    void verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, []);

  if (checking) {
    return (
      <div className="about-content">
        <LoaderCircle className="animate-spin" size={35} />
        <p>در حال بررسی دسترسی...</p>
      </div>
    );
  }

  if (serverError) {
    return (
      <div className="about-content">
        <p>ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  if (!authorized) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
