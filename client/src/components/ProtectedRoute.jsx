import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
const homeFor = (role) =>
  ({ Admin: "/admin", Teacher: "/teacher", Student: "/student" })[role] ||
  "/login";
export default function ProtectedRoute({ role }) {
  const { user, initialized } = useSelector((s) => s.auth);
  const loc = useLocation();
  if (!initialized)
    return (
      <div className="page-loader">
        <span className="spinner" />
        Menyiapkan ruang belajar...
      </div>
    );
  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  if (role && user.role !== role)
    return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
