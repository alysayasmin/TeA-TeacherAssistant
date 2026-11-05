import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  clearAuthStatus,
  registerStudent,
  registerStudentWithGoogle,
} from "../../features/auth/authSlice";
import LoginShell from "./LoginShell";
import { ErrorBox } from "../../components/UI";
import GoogleAuthButton from "../../components/GoogleAuthButton";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [validationError, setValidationError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, registered } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthStatus());
  }, [dispatch]);

  useEffect(() => {
    if (registered)
      navigate("/login", {
        replace: true,
        state: { success: "Akun berhasil dibuat. Silakan masuk." },
      });
  }, [registered, navigate]);

  const googleRegister = useCallback(
    (credential) => dispatch(registerStudentWithGoogle(credential)),
    [dispatch],
  );

  return (
    <LoginShell
      heading="Create your account"
      subheading="Join TeA and start your learning journey."
    >
      <form className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (form.password !== form.confirmPassword) {
            setValidationError("Passwords do not match.");
            return;
          }
          setValidationError("");
          dispatch(registerStudent({
            name: form.name,
            email: form.email,
            password: form.password,
          }));
        }}
      >
        <ErrorBox message={validationError || error} />
        <label className="grid gap-2 text-sm font-medium">
          Full Name
          <input
            value={form.name}
            className="min-h-12 w-full rounded-2xl border border-tea-border px-4"
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Email Address
          <input
            type="email"
            className="min-h-12 w-full rounded-2xl border border-tea-border px-4"
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Password
          <input
            type="password"
            className="min-h-12 w-full rounded-2xl border border-tea-border px-4"
            minLength="6"
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Confirm Password
          <input
            type="password"
            className="min-h-12 w-full rounded-2xl border border-tea-border px-4"
            minLength="6"
            value={form.confirmPassword}
            onChange={(event) => {
              setValidationError("");
              setForm({ ...form, confirmPassword: event.target.value });
            }}
            required
          />
        </label>
        <button className="btn primary full" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>
        <div className="divider">
          <span>atau</span>
        </div>
        <GoogleAuthButton
          mode="register"
          loading={loading}
          onCredential={googleRegister}
        />
        <p className="auth-link">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </LoginShell>
  );
}
