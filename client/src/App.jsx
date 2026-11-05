import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { fetchProfile } from "./features/auth/authSlice";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherCourses from "./pages/teacher/TeacherCourses";
import TeacherCourseDetail from "./pages/teacher/TeacherCourseDetail";
import EditMaterial from "./pages/teacher/EditMaterial";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentCourses from "./pages/student/StudentCourses";
import StudentCourseDetail from "./pages/student/StudentCourseDetail";
import StudentMaterialDetail from "./pages/student/StudentMaterialDetail";
import AskTea from "./pages/student/AskTea";
import ChatHistory from "./pages/student/ChatHistory";
import "./App.css";
import "./neo.css";
import AdminDashboard from "./pages/admin/AdminDashboard";
import TeacherManagement from "./pages/admin/TeacherManagement";
const homeFor = (role) =>
  ({ Admin: "/admin", Teacher: "/teacher", Student: "/student" })[role] ||
  "/login";
function Home() {
  const { user, initialized } = useSelector((s) => s.auth);
  if (!initialized)
    return (
      <div className="page-loader">
        <span className="spinner" />
        Menyiapkan ruang belajar...
      </div>
    );
  return <Navigate to={user ? homeFor(user.role) : "/login"} replace />;
}
export default function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    if (localStorage.getItem("access_token")) dispatch(fetchProfile());
  }, [dispatch]);
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute role="Admin" />}>
        <Route element={<AppLayout role="Admin" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/teachers" element={<TeacherManagement />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="Teacher" />}>
        <Route element={<AppLayout role="Teacher" />}>
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/courses" element={<TeacherCourses />} />
          <Route
            path="/teacher/courses/:id"
            element={<TeacherCourseDetail />}
          />
          <Route
            path="/teacher/materials/:id/edit"
            element={<EditMaterial />}
          />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="Student" />}>
        <Route element={<AppLayout role="Student" />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/courses" element={<StudentCourses />} />
          <Route
            path="/student/courses/:id"
            element={<StudentCourseDetail />}
          />
          <Route
            path="/student/materials/:id"
            element={<StudentMaterialDetail />}
          />
          <Route path="/student/ask-tea" element={<AskTea />} />
          <Route path="/student/chats" element={<ChatHistory />} />
        </Route>
      </Route>
      <Route
        path="*"
        element={
          <main className="not-found">
            <span>404</span>
            <h1>Halaman tidak ditemukan</h1>
            <p>Sepertinya kamu tersesat dari ruang belajar.</p>
            <a className="btn primary" href="/">
              Kembali ke beranda
            </a>
          </main>
        }
      />
    </Routes>
  );
}
