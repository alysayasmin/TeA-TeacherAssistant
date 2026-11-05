import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { askTea, clearConversation } from '../../features/ai/aiSlice'
import { fetchCourses } from '../../features/courses/courseSlice'
import { fetchMaterials } from '../../features/materials/materialSlice'
import { ErrorBox, SpeechButton } from '../../components/UI'
import MarkdownContent from '../../components/MarkdownContent'
import TeaLogo from '../../components/TeaLogo'

const quick = [
  ['explain', 'Jelaskan lebih sederhana'],
  ['example', 'Berikan contoh'],
  ['quiz', 'Buat latihan soal']
]

export default function AskTea() {
  const dispatch = useDispatch()
  const [params] = useSearchParams()
  const courses = useSelector((state) => state.courses.data)
  const materials = useSelector((state) => state.materials.data)
  const { messages, loading, error } = useSelector((state) => state.ai)
  const [courseId, setCourse] = useState(params.get('courseId') || '')
  const [materialId, setMaterial] = useState(params.get('materialId') || '')
  const [question, setQuestion] = useState('')
  const [action, setAction] = useState()

  useEffect(() => {
    dispatch(fetchCourses())
    return () => {
      window.speechSynthesis?.cancel()
      dispatch(clearConversation())
    }
  }, [dispatch])

  useEffect(() => {
    if (courseId) dispatch(fetchMaterials(courseId))
  }, [courseId, dispatch])

  const send = (event) => {
    event?.preventDefault()
    if (!question.trim() || !courseId) return
    dispatch(askTea({
      courseId: Number(courseId),
      materialId: materialId ? Number(materialId) : undefined,
      question: question.trim(),
      action
    }))
    setQuestion('')
  }

  return (
    <div className="chat-page mx-auto max-w-[900px]">
      <header className="chat-head mb-4 flex flex-col items-start justify-between gap-4 border-b border-tea-border pb-4 sm:flex-row">
        <div>
          <p className="eyebrow">Asisten belajar TeA</p>
          <h1>Ask TeA <span>✦</span></h1>
          <p>Tanyakan sesuatu yang berkaitan dengan materi kelasmu.</p>
        </div>
        <div className="online">● TeA siap membantu</div>
      </header>

      <div className="context-bar grid grid-cols-1 gap-2.5 rounded-2xl border border-tea-border bg-white p-3 sm:grid-cols-2">
        <select value={courseId} onChange={(event) => { setCourse(event.target.value); setMaterial('') }}>
          <option value="">Pilih kelas</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
        </select>
        <select value={materialId} onChange={(event) => setMaterial(event.target.value)} disabled={!courseId}>
          <option value="">Semua materi</option>
          {materials.map((material) => <option key={material.id} value={material.id}>{material.title}</option>)}
        </select>
      </div>

      <p className="chat-guidance">✦ TeA menjawab berdasarkan materi yang sedang kamu pelajari.</p>

      <section className="chat-window grid min-h-[420px] content-start gap-3 rounded-t-[20px] border border-tea-border bg-white p-4 sm:p-5" aria-live="polite">
        {!messages.length && (
          <div className="chat-empty">
            <TeaLogo className="tea-face" size={64} />
            <h2>Halo! Aku TeA.</h2>
            <p>Pilih kelas dan materi, lalu tanyakan hal yang ingin kamu pahami.</p>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`bubble-row flex max-w-[88%] items-end gap-2.5 sm:max-w-[78%] ${message.role === 'tea' ? 'tea' : 'student'}`}>
            {message.role === 'tea'
              ? <TeaLogo className="bubble-avatar tea-avatar" size={34} />
              : <span className="bubble-avatar">K</span>}
            <div>
              <div className="bubble">
                {message.role === 'tea'
                  ? <MarkdownContent>{message.text}</MarkdownContent>
                  : message.text}
              </div>
              {message.role === 'tea' && <SpeechButton text={message.text} />}
            </div>
          </div>
        ))}

        {loading && <div className="thinking"><span aria-hidden="true">✦</span> TeA sedang berpikir...</div>}
        <ErrorBox message={error} />
      </section>

      <form className="chat-composer sticky bottom-17 z-10 rounded-b-[20px] border border-t-0 border-tea-border bg-white p-3.5 lg:bottom-0" onSubmit={send}>
        <div className="quick-actions">
          {quick.map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={action === value ? 'selected' : ''}
              onClick={() => setAction(action === value ? undefined : value)}
            >
              ✦ {label}
            </button>
          ))}
        </div>
        <div className="composer-row">
          <textarea
            aria-label="Pertanyaan untuk TeA"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Tanyakan sesuatu tentang materi ini..."
            rows="2"
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                send()
              }
            }}
          />
          <button className="send" aria-label="Kirim pertanyaan" disabled={loading || !courseId || !question.trim()}>
            →
          </button>
        </div>
      </form>
    </div>
  )
}
