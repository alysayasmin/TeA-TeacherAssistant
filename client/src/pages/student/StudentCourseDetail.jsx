import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { fetchCourse } from '../../features/courses/courseSlice'
import { fetchMaterials } from '../../features/materials/materialSlice'
import { Empty, Loader } from '../../components/UI'
import TeaLogo from '../../components/TeaLogo'

export default function StudentCourseDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const course = useSelector((state) => state.courses.selected)
  const { data, loading } = useSelector((state) => state.materials)

  useEffect(() => {
    dispatch(fetchCourse(id))
    dispatch(fetchMaterials(id))
  }, [dispatch, id])

  if (!course) return <Loader />

  return <>
    <Link className="back" to="/student/courses">← Kembali ke kelas</Link>
    <section className="course-hero">
      <div className="hero-thumb">
        {course.thumbnailUrl ? <img src={course.thumbnailUrl} alt="" /> : <TeaLogo className="hero-placeholder-logo" size={180} />}
      </div>
      <div>
        <p className="eyebrow">Kelas pembelajaran</p>
        <h1>{course.name}</h1>
        <p>{course.description || 'Belum ada deskripsi.'}</p>
        {course.meetingLink && <a className="btn primary small" href={course.meetingLink} target="_blank" rel="noreferrer">Gabung pertemuan ↗</a>}
      </div>
    </section>
    <div className="section-title"><div><h2>Materi kelas</h2><p>Pelajari materi secara berurutan untuk hasil terbaik.</p></div></div>
    {loading ? <Loader /> : data.length ? <div className="material-list">{data.map((material, index) => <Link to={`/student/materials/${material.id}`} className="material-link" key={material.id}><article><span className="material-no">{String(index + 1).padStart(2, '0')}</span><div><div className="title-row"><h3>{material.title}</h3>{material.isAiGenerated && <span className="ai-tag">✦ AI</span>}</div><p>{material.content.slice(0, 150)}…</p></div><span className="arrow">→</span></article></Link>)}</div> : <Empty title="Belum ada materi" text="Guru belum menambahkan materi untuk kelas ini." />}
  </>
}
