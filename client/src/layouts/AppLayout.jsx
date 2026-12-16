import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import BrandWordmark from "../components/BrandWordmark";
import Icon from "../components/Icon";
import PixelIcon from "../components/PixelIcon";
import { personArt } from "../components/tone";

const teacher = [
  ["/teacher", "computer", "Dashboard"],
  ["/teacher/courses", "book", "Kelas"],
];

const student = [
  ["/student", "computer", "Dashboard"],
  ["/student/courses", "book", "Kelas"],
  ["/student/ask-tea", "ai", "Tanya TeA"],
  ["/student/chats", "notes", "Riwayat"],
];

const admin = [
  ["/admin", "computer", "Dashboard"],
  ["/admin/teachers", "boy", "Kelola Guru"],
];

const labels = { Admin: "Admin", Teacher: "Guru", Student: "Siswa" };

export default function AppLayout({ role }) {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const location = useLocation();
  const links = role === "Admin" ? admin : role === "Teacher" ? teacher : student;
  const currentLabel =
    [...links]
      .sort((a, b) => b[0].length - a[0].length)
      .find(([path]) => location.pathname.startsWith(path))?.[2] || "Dashboard";
  const avatarArt = role === "Student" ? "profile" : personArt(user?.id);

  const exit = () => {
    dispatch(logout());
    nav("/login");
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandWordmark size="sm" />
        </div>

        <nav className="side-nav" aria-label={`Navigasi ${labels[role]}`}>
          {links.map(([to, icon, label]) => (
            <NavLink key={to} end={to.split("/").length === 2} to={to}>
              <PixelIcon name={icon} size={26} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="user-chip">
            <span className="avatar pixel-avatar"><PixelIcon name={avatarArt} size={34} /></span>
            <div>
              <b>{user?.name}</b>
              <small>{labels[role]}</small>
            </div>
          </div>
          <button type="button" className="nav-logout" onClick={exit}>
            <span className="logout-icon"><Icon name="logout" size={17} /></span>
            Keluar
          </button>
        </div>
      </aside>

      <header className="mobile-header">
        <BrandWordmark tagline="" size="sm" />
        <button type="button" className="icon-btn" onClick={exit} aria-label="Keluar" title="Keluar">
          <Icon name="logout" size={18} />
        </button>
      </header>

      <main className="content">
        <header className="content-topbar">
          <h1 className="topbar-title">{currentLabel}</h1>
          <div className="topbar-user" aria-label={`Pengguna aktif: ${user?.name || labels[role]}`}>
            <div style={{ textAlign: "right" }}><b>{user?.name}</b><small>{labels[role]}</small></div>
            <span className="avatar pixel-avatar"><PixelIcon name={avatarArt} size={34} /></span>
          </div>
        </header>
        <div className="page-container">
          <Outlet />
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Navigasi mobile">
        {links.map(([to, icon, label]) => (
          <NavLink key={to} end={to.split("/").length === 2} to={to}>
            <PixelIcon name={icon} size={26} />
            <small>{label}</small>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
