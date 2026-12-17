import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../../features/courses/courseSlice'
import { enrollCourse } from '../../features/enrollment/enrollmentSlice'
import { CourseCard, Empty, ErrorBox, Loader } from '../../components/UI'
import Icon from '../../components/Icon'

export default function StudentCourses() {
  const dispatch = useDispatch(); const { data, loading, error } = useSelector(s => s.courses); const enrollment = useSelector(s => s.enrollment)
  const [open, setOpen] = useState(false); const [courseId, setCourseId] = useState(''); const [success, setSuccess] = useState('')
  useEffect(() => { dispatch(fetchCourses()) }, [dispatch])
  const join = async e => { e.preventDefault(); setSuccess(''); const result = await dispatch(enrollCourse(courseId.trim())); if (!result.error) { await dispatch(fetchCourses()); setOpen(false); setCourseId(''); setSuccess('Berhasil bergabung ke kelas.') } }
  return <><header className="page-head"><div><p className="eyebrow">Koleksi pembelajaran</p><h1>Kelas Saya</h1><p>Semua kelas yang sedang kamu ikuti.</p></div><button className="btn primary" onClick={() => { setSuccess(''); setOpen(true) }}><Icon name="plus" size={18} /> Gabung kelas</button></header>{success && <div className="alert success">{success}</div>}<ErrorBox message={error} />{loading ? <Loader /> : data.length ? <div className="course-grid student-course-grid">{data.map(c => <CourseCard key={c.id} course={c} actions={{ detail: `/student/courses/${c.id}` }} />)}</div> : <Empty art="book" title="Belum ada kelas" text="Masukkan kode kelas dari guru untuk mulai belajar." />}{open && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setOpen(false)}><form className="modal enrollment-modal" onSubmit={join}><div className="modal-head"><div><p className="eyebrow">Akses kelas</p><h2>Gabung Kelas</h2></div><button type="button" className="close" aria-label="Tutup" onClick={() => setOpen(false)}><Icon name="close" size={18} /></button></div><p className="modal-copy">Masukkan kode kelas yang diberikan oleh guru.</p><ErrorBox message={enrollment.error} /><label>Kode Kelas<input type="text" autoCapitalize="characters" value={courseId} onChange={e => setCourseId(e.target.value.toUpperCase())} placeholder="Contoh: MAT10-AB12" required autoFocus /></label><div className="modal-actions"><button type="button" className="btn secondary" onClick={() => setOpen(false)}>Batal</button><button className="btn primary" disabled={enrollment.loading}>{enrollment.loading ? 'Menghubungkan...' : 'Gabung'}</button></div></form></div>}</>
}
