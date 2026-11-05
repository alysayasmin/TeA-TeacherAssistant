import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCourses } from '../../features/courses/courseSlice'
import { CourseCard, Empty, Loader } from '../../components/UI'

export default function TeacherDashboard() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { data, loading } = useSelector((state) => state.courses)

  useEffect(() => { dispatch(fetchCourses()) }, [dispatch])

  return <>
    <header className="dash-welcome mb-6 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
      <div><p className="eyebrow">Ruang guru</p><h1>Selamat datang kembali, {user?.name?.split(' ')[0]} 👋</h1><p>Kelola kelas dan materi pembelajaranmu.</p></div>
      <Link className="btn primary" to="/teacher/courses">+ Buat Kelas →</Link>
    </header>

    <section className="stats-row stats-real mb-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(180px,220px)]" aria-label="Ringkasan pembelajaran">
      <article className="stat-card stat-green flex min-h-22 items-center gap-3 rounded-[18px] bg-tea-soft p-4"><span className="stat-icon">▤</span><div><strong>{data.length}</strong><p>Kelas Aktif</p></div></article>
    </section>

    <section className="dashboard-columns real-dashboard-columns grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.75fr)]">
      <div className="dashboard-module rounded-[20px] border border-tea-border bg-white p-5">
        <div className="module-head"><div><h2>Kelas terbaru</h2><p>Akses cepat ke kelas yang baru Anda kelola.</p></div><Link to="/teacher/courses">Lihat semua →</Link></div>
        {loading ? <Loader text="Memuat kelas..." /> : data.length ? <div className="compact-course-list">{data.slice(0, 3).map((course) => <CourseCard key={course.id} course={course} actions={{ detail: `/teacher/courses/${course.id}` }} />)}</div> : <Empty title="Belum ada kelas" text="Buat kelas pertama Anda dan mulai menambahkan materi." />}
      </div>
      <aside className="dashboard-module ai-dashboard-card rounded-[20px] border border-orange-200 bg-orange-50 p-5">
        <span className="ai-symbol">✦</span>
        <p className="eyebrow">TeA AI</p>
        <h2>Buat Materi dengan TeA</h2>
        <p>Susun draft materi dengan bantuan AI, tinjau, lalu simpan ke kelas Anda.</p>
        <Link className="btn sparkle" to={data[0] ? `/teacher/courses/${data[0].id}` : '/teacher/courses'}>Mulai membuat →</Link>
      </aside>
    </section>
  </>
}
