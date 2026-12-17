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
import PasswordInput from "../../components/PasswordInput";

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
      heading="Buat akun siswa"
      subheading="Gabung dengan TeA dan mulai perjalanan belajarmu."
    >
      <form className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (form.password !== form.confirmPassword) {
            setValidationError("Konfirmasi password tidak sama.");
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
        <label>
          Nama lengkap
          <input
            value={form.name}
            placeholder="Nama sesuai data sekolah"
            autoComplete="name"
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            placeholder="nama@sekolah.com"
            autoComplete="email"
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            required
          />
        </label>
        <label>
          Password
          <PasswordInput
            minLength="6"
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
            required
          />
        </label>
        <label>
          Konfirmasi password
          <PasswordInput
            minLength="6"
            placeholder="Ulangi password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(event) => {
              setValidationError("");
              setForm({ ...form, confirmPassword: event.target.value });
            }}
            required
          />
        </label>
        <button className="btn primary full" disabled={loading}>
          {loading ? "Membuat akun..." : "Daftar"}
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
          Sudah punya akun? <Link to="/login">Masuk</Link>
        </p>
      </form>
    </LoginShell>
  );
}
