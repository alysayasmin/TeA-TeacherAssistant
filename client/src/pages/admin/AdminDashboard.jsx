import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchTeachers } from "../../features/admin/adminSlice";
import { ErrorBox } from "../../components/UI";
export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { teachers, loading, error } = useSelector((s) => s.admin);
  useEffect(() => {
    dispatch(fetchTeachers());
  }, [dispatch]);
  return (<>
    <ErrorBox message={error} />
    <header className="page-head dashboard-head"><div><span className="eyebrow">Administrasi TeA</span><h1>Selamat datang, Admin</h1><p>Kelola akun guru dan akses pengajar TeA.</p></div><Link className="btn primary" to="/admin/teachers">Kelola Guru</Link></header>
    <section className="stats-row" aria-label="Ringkasan admin">
      <article className="stat-card stat-orange"><span className="stat-icon">♙</span><div><strong aria-live="polite">{loading ? "…" : teachers.length}</strong><p>Total Guru</p></div></article>
    </section>
  </>);
}
