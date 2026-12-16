import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCourses } from '../../features/courses/courseSlice'
import { fetchChats } from '../../features/chat/chatSlice'
import { Empty, Loader } from '../../components/UI'
import { courseGlyph, toneFor } from '../../components/tone'
import HeroBanner from '../../components/HeroBanner'
import Icon from '../../components/Icon'
import PixelIcon from '../../components/PixelIcon'

export default function StudentDashboard() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { data, loading } = useSelector((state) => state.courses)
  const chats = useSelector((state) => state.chat)

  useEffect(() => { dispatch(fetchCourses()); dispatch(fetchChats()) }, [dispatch])

  const firstName = user?.name?.split(' ')[0]

  return <>
    <HeroBanner
      hi={`Hai, ${firstName}!`}
      title={data.length ? <>Kamu mengikuti {data.length} kelas.<br />Mau belajar apa hari ini?</> : <>Gabung kelas pertamamu<br />untuk mulai belajar.</>}
      action={data.length ? { to: '/student/ask-tea', label: 'Tanya TeA' } : { to: '/student/courses', label: 'Gabung kelas' }}
      courses={data}
      linkFor={(course) => `/student/courses/${course.id}`}
      emptyText="Minta kode kelas ke gurumu."
    />

    <div className="dash-grid">
      <div>
        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 16 }}>Statistik</h2>
        <section className="stats-row" aria-label="Ringkasan belajar">
          <article className="stat-card"><span className="stat-icon"><PixelIcon name="book" size={30} /></span><div><strong>{loading ? '…' : data.length}</strong><p>Kelas diikuti</p></div></article>
          <article className="stat-card"><span className="stat-icon"><PixelIcon name="ai" size={30} /></span><div><strong>{chats.loading ? '…' : chats.data.length}</strong><p>Pertanyaan ke TeA</p></div></article>
        </section>

        <section className="panel dash-section">
          <div className="module-head"><h2>Kelas saya</h2><Link to="/student/courses">Lihat semua</Link></div>
          {loading ? <Loader text="Memuat kelas..." /> : data.length ? <div className="row-list">
            {data.slice(0, 4).map((course) => <Link key={course.id} className="list-row" to={`/student/courses/${course.id}`}>
              <span className={`tile tone-${toneFor(course.id)}`}><PixelIcon name={courseGlyph[toneFor(course.id)]} size={32} /></span>
              <div><h3>{course.name}</h3><p>{course.subject || 'Kelas'}{course.grade ? ` · Kelas ${course.grade}` : ''}</p></div>
              <Icon className="arrow" name="arrowRight" size={18} />
            </Link>)}
          </div> : <Empty art="book" title="Belum ada kelas" text="Gabung kelas dengan kode kelas yang diberikan guru." />}
        </section>
      </div>

      <aside className="panel">
        <div className="module-head"><h2>Pertanyaan terakhir</h2><Link to="/student/chats">Lihat semua</Link></div>
        {chats.loading ? <Loader /> : chats.data.length ? <div className="row-list">
          {chats.data.slice(0, 4).map((chat) => <Link key={chat.id} className="list-row" to="/student/chats" style={{ gridTemplateColumns: 'auto 1fr' }}>
            <span className="tile tone-0"><PixelIcon name="ai" size={30} /></span>
            <div style={{ minWidth: 0 }}><h3 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{chat.question}</h3><p>{chat.Course?.name || 'Kelas'}</p></div>
          </Link>)}
        </div> : <Empty art="ai" title="Belum ada pertanyaan" text="Tanyakan materi yang belum kamu pahami ke TeA."><Link className="btn sparkle small" to="/student/ask-tea" style={{ marginTop: 10 }}>Tanya TeA</Link></Empty>}
      </aside>
    </div>
  </>
}
