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
import BrandWordmark from "../../components/BrandWordmark";
import EduDecor from "../../components/EduDecor";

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
        <label className="grid gap-2 text-sm font-medium">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@sekolah.com"
            className="min-h-12 w-full rounded-2xl border border-tea-border px-4"
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="min-h-12 w-full rounded-2xl border border-tea-border px-4"
            required
          />
        </label>
        <button className="btn primary full" disabled={loading}>
          {loading ? "Memproses..." : "Masuk →"}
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

export function AuthShell({
  title,
  subtitle,
  children,
  headline = (
    <>
      Hai, aku TeA.
      <br />
      Asisten belajar
      <br />
      untuk masa depanmu.
    </>
  ),
  heroText = "Aku bantu guru menyiapkan materi dan menemani siswa memahami pelajaran dengan lebih mudah.",
}) {
  return (
    <div className="auth-page tea-auth min-h-screen bg-tea-cream lg:grid lg:grid-cols-[1.12fr_.88fr]">
      <section className="auth-hero relative hidden overflow-hidden bg-tea-deep p-10 text-white lg:block">
        <div className="auth-hero-glow" aria-hidden="true" />
        <BrandWordmark light size="lg" className="auth-hero-brand" />
        <div className="auth-hero-copy">
          <h1>{headline}</h1>
          <p>{heroText}</p>
        </div>
        <EduDecor variant="hero" />
      </section>

      <section className="auth-mobile-art relative min-h-[40vh] overflow-hidden bg-tea-cream p-6 lg:hidden" aria-hidden="true">
        <BrandWordmark size="md" />
        <EduDecor variant="mobile" />
      </section>

      <section className="auth-sheet flex items-center justify-center bg-white lg:p-8">
        <div className="auth-box w-full max-w-md rounded-t-[34px] bg-tea-medium p-6 text-white shadow-tea lg:rounded-3xl lg:border lg:border-tea-border lg:bg-white lg:p-9 lg:text-tea-text">
          <BrandWordmark className="auth-sheet-brand" size="sm" />
          <h2>{title}</h2>
          <p className="subtle">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
