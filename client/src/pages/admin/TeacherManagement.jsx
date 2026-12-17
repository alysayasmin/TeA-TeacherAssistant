import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createTeacher, deleteTeacher, fetchTeachers, updateTeacher } from '../../features/admin/adminSlice'
import { Empty, ErrorBox, Loader } from '../../components/UI'
import Icon from '../../components/Icon'
import PasswordInput from '../../components/PasswordInput'
import PixelIcon from '../../components/PixelIcon'
import { personArt } from '../../components/tone'

const empty = { name: '', email: '', password: '' }

export default function TeacherManagement() {
  const dispatch = useDispatch()
  const { teachers, loading, error } = useSelector((s) => s.admin)
  const [form, setForm] = useState(null)

  useEffect(() => { dispatch(fetchTeachers()) }, [dispatch])

  const submit = (e) => {
    e.preventDefault()
    const data = { name: form.name, email: form.email, ...(form.password ? { password: form.password } : {}) }
    dispatch(form.id ? updateTeacher({ id: form.id, data }) : createTeacher(data)).unwrap().then(() => setForm(null)).catch(() => {})
  }

  return <>
    <div className="page-head">
      <div><span className="eyebrow">Admin</span><h1>Kelola Guru</h1><p>Buat dan kelola akun guru TeA.</p></div>
      <button className="btn primary" onClick={() => setForm({ ...empty })}><Icon name="plus" size={18} /> Tambah guru</button>
    </div>
    <ErrorBox message={error} />
    {loading && !teachers.length ? <Loader text="Memuat guru..." /> : teachers.length === 0
      ? <Empty art="boy" title="Belum ada akun guru" text="Tambahkan guru pertama untuk mulai mengelola kelas TeA." />
      : <div className="teacher-table">
        <div className="teacher-row header"><span>Nama</span><span>Email</span><span>Aksi</span></div>
        {teachers.map((item) => <div className="teacher-row" key={item.id}>
          <span className="person"><span className="avatar pixel-avatar"><PixelIcon name={personArt(item.id)} size={32} /></span>{item.name}</span>
          <span className="email">{item.email}</span>
          <span className="row-actions">
            <button className="icon-btn" title="Edit" aria-label={`Edit ${item.name}`} onClick={() => setForm({ ...item, password: '' })}><Icon name="edit" size={18} /></button>
            <button className="icon-btn danger" title="Hapus" aria-label={`Hapus ${item.name}`} disabled={loading} onClick={() => { if (window.confirm(`Hapus akun ${item.name}?`)) dispatch(deleteTeacher(item.id)) }}><Icon name="trash" size={18} /></button>
          </span>
        </div>)}
      </div>}
    {form && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setForm(null)}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head"><div><p className="eyebrow">{form.id ? 'Perbarui akun' : 'Akun baru'}</p><h2>{form.id ? 'Edit guru' : 'Tambah guru'}</h2></div><button className="close" type="button" aria-label="Tutup" onClick={() => setForm(null)}><Icon name="close" size={18} /></button></div>
        <label>Nama lengkap<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>{form.id ? 'Password baru (opsional)' : 'Password sementara'}<PasswordInput minLength="6" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!form.id} /></label>
        <div className="modal-actions"><button type="button" className="btn secondary" onClick={() => setForm(null)}>Batal</button><button className="btn primary" disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan'}</button></div>
      </form>
    </div>}
  </>
}
