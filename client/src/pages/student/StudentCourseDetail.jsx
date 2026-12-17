import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { fetchCourse } from '../../features/courses/courseSlice'
import { fetchMaterials } from '../../features/materials/materialSlice'
import { Empty, Loader } from '../../components/UI'
import { courseGlyph, toneFor } from '../../components/tone'
import Icon from '../../components/Icon'
import PixelIcon from '../../components/PixelIcon'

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
    <Link className="back" to="/student/courses"><Icon name="arrowLeft" size={16} /> Kembali ke kelas</Link>
    <section className="course-hero">
      <div className={`hero-thumb tone-${toneFor(course.id)}`}>
        {course.thumbnailUrl ? <img src={course.thumbnailUrl} alt="" /> : <PixelIcon name={courseGlyph[toneFor(course.id)]} size={110} />}
      </div>
      <div>
        <p className="eyebrow">Kelas pembelajaran</p>
        <h1>{course.name}</h1>
        <p>{course.description || 'Belum ada deskripsi.'}</p>
        {course.meetingLink && <div><a className="btn sparkle small" href={course.meetingLink} target="_blank" rel="noreferrer"><PixelIcon name="mic" size={20} /> Gabung pertemuan</a></div>}
      </div>
    </section>
    <div className="section-title"><div><h2>Materi kelas</h2><p>Pelajari materi secara berurutan untuk hasil terbaik.</p></div></div>
    {loading ? <Loader /> : data.length ? <div className="material-list">{data.map((material, index) => <Link to={`/student/materials/${material.id}`} className="material-link" key={material.id}><article><span className="material-no">{String(index + 1).padStart(2, '0')}</span><div><div className="title-row"><h3>{material.title}</h3>{material.isAiGenerated && <span className="ai-tag"><PixelIcon name="ai" size={14} /> AI</span>}</div><p>{material.content.slice(0, 150)}…</p></div><Icon className="arrow" name="arrowRight" size={18} /></article></Link>)}</div> : <Empty art="notes" title="Belum ada materi" text="Guru belum menambahkan materi untuk kelas ini." />}
  </>
}
