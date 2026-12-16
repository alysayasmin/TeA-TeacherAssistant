import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCourses } from '../../features/courses/courseSlice'
import { Empty, Loader } from '../../components/UI'
import { courseGlyph, toneFor } from '../../components/tone'
import HeroBanner from '../../components/HeroBanner'
import Icon from '../../components/Icon'
import PixelIcon from '../../components/PixelIcon'

export default function TeacherDashboard() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { data, loading } = useSelector((state) => state.courses)

  useEffect(() => { dispatch(fetchCourses()) }, [dispatch])

  const firstName = user?.name?.split(' ')[0]
  const withMeeting = data.filter((course) => course.meetingLink).length

  return <>
    <HeroBanner
      hi={`Hai, ${firstName}!`}
      title={data.length ? <>Kamu mengajar {data.length} kelas.<br />Siap menyiapkan materi hari ini?</> : <>Mari buat kelas<br />pertamamu.</>}
      action={{ to: '/teacher/courses', label: data.length ? 'Lihat semua kelas' : 'Buat kelas' }}
      courses={data}
      linkFor={(course) => `/teacher/courses/${course.id}`}
      cardMeta={(course) => course.courseCode ? `Kode ${course.courseCode}` : course.subject}
      emptyText="Kelas yang kamu buat akan muncul di sini."
    />

    <div className="dash-grid">
      <div>
        <h2 className="section-heading" style={{ fontSize: 19, fontWeight: 700, marginBottom: 16 }}>Statistik</h2>
        <section className="stats-row" aria-label="Ringkasan pembelajaran">
          <article className="stat-card"><span className="stat-icon"><PixelIcon name="book" size={30} /></span><div><strong>{loading ? '…' : data.length}</strong><p>Kelas aktif</p></div></article>
          <article className="stat-card"><span className="stat-icon"><PixelIcon name="mic" size={30} /></span><div><strong>{loading ? '…' : withMeeting}</strong><p>Kelas dengan link pertemuan</p></div></article>
        </section>

        <section className="panel dash-section">
          <div className="module-head"><h2>Kelas terbaru</h2><Link to="/teacher/courses">Lihat semua</Link></div>
          {loading ? <Loader text="Memuat kelas..." /> : data.length ? <div className="row-list">
            {data.slice(0, 4).map((course) => <Link key={course.id} className="list-row" to={`/teacher/courses/${course.id}`}>
              <span className={`tile tone-${toneFor(course.id)}`}><PixelIcon name={courseGlyph[toneFor(course.id)]} size={32} /></span>
              <div><h3>{course.name}</h3><p>{course.subject || 'Kelas'}{course.grade ? ` · Kelas ${course.grade}` : ''}</p></div>
              <span className="meta">{course.courseCode}</span>
            </Link>)}
          </div> : <Empty title="Belum ada kelas" text="Buat kelas pertama Anda dan mulai menambahkan materi." />}
        </section>
      </div>

      <aside className="ai-panel">
        <span className="ai-symbol"><PixelIcon name="ai" size={34} /></span>
        <p className="eyebrow" style={{ marginBottom: 0 }}>TeA AI</p>
        <h2>Buat materi dengan TeA</h2>
        <p>Susun draft materi dengan bantuan AI, tinjau, lalu simpan ke kelas Anda.</p>
        <Link className="btn primary" to={data[0] ? `/teacher/courses/${data[0].id}` : '/teacher/courses'}>Mulai membuat <Icon name="arrowRight" size={16} /></Link>
      </aside>
    </div>
  </>
}
