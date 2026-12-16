import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchTeachers } from "../../features/admin/adminSlice";
import { Empty, ErrorBox, Loader } from "../../components/UI";
import HeroBanner from "../../components/HeroBanner";
import PixelIcon from "../../components/PixelIcon";
import { personArt } from "../../components/tone";

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { teachers, loading, error } = useSelector((s) => s.admin);
  useEffect(() => {
    dispatch(fetchTeachers());
  }, [dispatch]);

  const newest = [...teachers].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <>
      <ErrorBox message={error} />
      <HeroBanner
        hi={`Hai, ${user?.name?.split(" ")[0] || "Admin"}!`}
        title={<>Kelola akun guru dan<br />akses pengajar TeA.</>}
        action={{ to: "/admin/teachers", label: "Kelola guru" }}
        courses={null}
      />

      <div className="dash-grid">
        <div>
          <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 16 }}>Statistik</h2>
          <section className="stats-row" aria-label="Ringkasan admin">
            <article className="stat-card">
              <span className="stat-icon"><PixelIcon name="boy" size={30} /></span>
              <div><strong aria-live="polite">{loading ? "…" : teachers.length}</strong><p>Total guru</p></div>
            </article>
          </section>
        </div>

        <aside className="panel">
          <div className="module-head"><h2>Guru terbaru</h2><Link to="/admin/teachers">Lihat semua</Link></div>
          {loading && !teachers.length ? <Loader /> : newest.length ? (
            <div className="row-list">
              {newest.slice(0, 5).map((t) => (
                <div key={t.id} className="list-row" style={{ gridTemplateColumns: "auto 1fr" }}>
                  <span className="avatar pixel-avatar"><PixelIcon name={personArt(t.id)} size={34} /></span>
                  <div style={{ minWidth: 0 }}><h3>{t.name}</h3><p style={{ overflowWrap: "anywhere" }}>{t.email}</p></div>
                </div>
              ))}
            </div>
          ) : <Empty title="Belum ada guru" text="Tambahkan akun guru pertama." />}
        </aside>
      </div>
    </>
  );
}
