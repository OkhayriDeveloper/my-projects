import { Navigate, Outlet, useLocation } from "react-router-dom";

type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN";
};

type ProtectedRouteProps = {
  adminOnly?: boolean;
};

function ProtectedRoute({ adminOnly = false }: ProtectedRouteProps) {
  const location = useLocation();

  const token = localStorage.getItem("sport-shop-access-token");
  const savedUser = localStorage.getItem("sport-shop-user");

  let user: User | null = null;

  try {
    if (savedUser) {
      user = JSON.parse(savedUser) as User;
    }
  } catch {
    localStorage.removeItem("sport-shop-user");
  }

  // کاربر وارد نشده است
  if (!token || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // فقط مدیران اجازه ورود به پنل مدیریت را دارند
  if (
    adminOnly &&
    user.role !== "ADMIN" &&
    user.role !== "SUPER_ADMIN"
  ) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;