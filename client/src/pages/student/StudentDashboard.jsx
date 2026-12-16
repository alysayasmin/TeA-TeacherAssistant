import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCourses } from '../../features/courses/courseSlice'
import { CourseCard, Empty, Loader } from '../../components/UI'
import './student.css'

export default function StudentDashboard() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { data, loading } = useSelector((state) => state.courses)

  useEffect(() => { dispatch(fetchCourses()) }, [dispatch])

  return <>
    <header className="dash-welcome student-welcome mb-5 flex flex-col items-start justify-between gap-5 rounded-[20px] border border-green-100 bg-tea-soft p-6 sm:flex-row sm:items-center">
      <div><p className="eyebrow">Ruang belajar</p><h1>Halo, {user?.name?.split(' ')[0]} 👋</h1><p>Mau belajar apa hari ini?</p></div>
      <Link className="btn secondary" to="/student/ask-tea">✦ Tanya TeA →</Link>
    </header>

    <section className="stats-row stats-real mb-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(180px,220px)]" aria-label="Ringkasan belajar">
      <article className="stat-card stat-green"><span className="stat-icon">▤</span><div><strong>{data.length}</strong><p>Kelas Diikuti</p></div></article>
    </section>

    <section className="dashboard-module student-course-module rounded-[20px] border border-tea-border bg-white p-5">
      <div className="module-head"><div><h2>Kelas terbaru</h2><p>Lanjutkan perjalanan belajar dari kelas yang kamu ikuti.</p></div><Link to="/student/courses">Lihat semua →</Link></div>
      {loading ? <Loader text="Memuat kelas..." /> : data.length ? <div className="course-grid student-course-grid">{data.slice(0, 3).map((course) => <CourseCard key={course.id} course={course} actions={{ detail: `/student/courses/${course.id}` }} />)}</div> : <Empty title="Belum ada kelas" text="Gabung kelas dengan kode kelas yang diberikan guru." />}
    </section>
  </>
}
