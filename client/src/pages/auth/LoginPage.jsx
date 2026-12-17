import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  googleLogin,
  login,
  clearAuthStatus,
} from "../../features/auth/authSlice";
import { ErrorBox } from "../../components/UI";
import GoogleAuthButton from "../../components/GoogleAuthButton";
import LoginShell from "./LoginShell";
import PasswordInput from "../../components/PasswordInput";
import Icon from "../../components/Icon";

const homeFor = (role) =>
  ({ Admin: "/admin", Teacher: "/teacher", Student: "/student" })[role] ||
  "/login";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const nav = useNavigate();
  const location = useLocation();
  const { user, loading, error } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(clearAuthStatus());
  }, [dispatch]);

  useEffect(() => {
    if (user) nav(homeFor(user.role), { replace: true });
  }, [user, nav]);

  const google = useCallback(
    (credential) => dispatch(googleLogin(credential)),
    [dispatch],
  );

  return (
    <LoginShell>
      <form className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          dispatch(login({ email, password }));
        }}
      >
        {location.state?.success && (
          <div className="alert success">{location.state.success}</div>
        )}
        <ErrorBox message={error} />
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@sekolah.com"
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            autoComplete="current-password"
            required
          />
        </label>
        <button className="btn primary full" disabled={loading}>
          {loading ? "Memproses..." : <>Masuk <Icon name="arrowRight" size={18} /></>}
        </button>
        <div className="divider">
          <span>atau</span>
        </div>
        <GoogleAuthButton
          mode="login"
          loading={loading}
          onCredential={google}
        />
        <p className="auth-link">
          Belum punya akun siswa? <Link to="/register">Daftar</Link>
        </p>
      </form>
    </LoginShell>
  );
}
