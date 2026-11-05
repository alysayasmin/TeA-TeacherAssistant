import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import BrandWordmark from "../components/BrandWordmark";

const teacher = [
  ["/teacher", "⌂", "Dashboard"],
  ["/teacher/courses", "▤", "Kelas"],
];

const student = [
  ["/student", "⌂", "Dashboard"],
  ["/student/courses", "▤", "Kelas"],
  ["/student/ask-tea", "✦", "Ask TeA"],
  ["/student/chats", "◷", "Riwayat"],
];

const admin = [
  ["/admin", "⌂", "Dashboard"],
  ["/admin/teachers", "♙", "Kelola Guru"],
];

export default function AppLayout({ role }) {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const location = useLocation();
  const links =
    role === "Admin" ? admin : role === "Teacher" ? teacher : student;
  const labels = { Admin: "Admin", Teacher: "Guru", Student: "Siswa" };
  const currentLabel =
    [...links]
      .sort((a, b) => b[0].length - a[0].length)
      .find(([path]) => location.pathname.startsWith(path))?.[2] || "Dashboard";

  const exit = () => {
    dispatch(logout());
    nav("/login");
  };

  return (
    <div className="shell min-h-screen bg-tea-cream text-tea-text">
      <aside className="sidebar fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-tea-deep px-4 py-6 text-white lg:flex">
        <div className="brand border-b border-white/10 px-1 pb-5">
          <BrandWordmark light size="sm" />
        </div>

        <nav className="mt-5 grid flex-1 gap-1.5" aria-label={`Navigasi ${labels[role]}`}>
          {links.map(([to, icon, label]) => (
            <NavLink key={to} end to={to} className="min-h-11 rounded-xl px-3 text-sm font-medium">
              <span aria-hidden="true">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="side-bottom mt-auto border-t border-white/10 pt-4">
          <div className="user-chip flex items-center gap-2.5 px-1 py-2">
            <span className="avatar">{user?.name?.[0]}</span>
            <div>
              <b>{user?.name}</b>
              <small>{labels[role]}</small>
            </div>
          </div>
          <button className="nav-logout min-h-11 w-full rounded-xl" onClick={exit}>
            ↪ Keluar
          </button>
        </div>
      </aside>

      <header className="mobile-header fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between bg-tea-deep px-4 text-white lg:hidden">
        <div className="brand">
          <BrandWordmark light tagline="" size="sm" />
        </div>
        <span className="avatar">{user?.name?.[0]}</span>
      </header>

      <main className="content min-h-screen bg-tea-cream lg:ml-60">
        <header className="content-topbar sticky top-0 z-20 hidden h-[72px] items-center justify-between border-b border-tea-border bg-tea-cream/95 px-8 backdrop-blur-sm lg:flex">
          <h1 className="topbar-title text-2xl font-bold tracking-tight text-tea-forest">{currentLabel}</h1>
          <div className="topbar-tools">
            <div
              className="topbar-user"
              aria-label={`Pengguna aktif: ${user?.name || labels[role]}`}
            >
              <span className="avatar">{user?.name?.[0]}</span>
              <div><b>{user?.name}</b><small>{labels[role]}</small></div>
            </div>
          </div>
        </header>
        <div className="page-container mx-auto w-full max-w-[1360px] px-4 pt-22 pb-24 sm:px-6 lg:px-10 lg:pt-7 lg:pb-14">
          <Outlet />
        </div>
      </main>

      <nav className="mobile-nav fixed inset-x-0 bottom-0 z-30 flex min-h-17 items-center justify-around bg-tea-deep px-1 py-2 text-white shadow-[0_-8px_24px_rgba(8,35,22,.16)] lg:hidden" aria-label="Navigasi mobile">
        {links.slice(0, 4).map(([to, icon, label]) => (
          <NavLink key={to} end to={to}>
            <span>{icon}</span>
            <small>{label}</small>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
