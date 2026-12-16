import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { askTea, clearConversation } from '../../features/ai/aiSlice'
import { fetchCourses } from '../../features/courses/courseSlice'
import { fetchMaterials } from '../../features/materials/materialSlice'
import { ErrorBox, SpeechButton } from '../../components/UI'
import MarkdownContent from '../../components/MarkdownContent'
import TeaLogo from '../../components/TeaLogo'
import Icon from '../../components/Icon'
import PixelIcon from '../../components/PixelIcon'

const quick = [
  ['explain', 'Jelaskan lebih sederhana', 'book'],
  ['example', 'Berikan contoh', 'notes'],
  ['quiz', 'Buat latihan soal', 'quiz']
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
      courseId,
      materialId: materialId || undefined,
      question: question.trim(),
      action
    }))
    setQuestion('')
  }

  return (
    <div className={`chat-page${messages.length ? ' has-messages' : ''}`}>
      <header className="chat-head">
        <div>
          <p className="eyebrow">Asisten belajar TeA</p>
          <h1>Tanya TeA <PixelIcon name="ai" size={34} /></h1>
          <p>Tanyakan sesuatu yang berkaitan dengan materi kelasmu.</p>
        </div>
        <div className="online">TeA siap membantu</div>
      </header>

      <div className="context-bar">
        <select value={courseId} onChange={(event) => { setCourse(event.target.value); setMaterial('') }}>
          <option value="">Pilih kelas</option>
          {courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
        </select>
        <select value={materialId} onChange={(event) => setMaterial(event.target.value)} disabled={!courseId}>
          <option value="">Semua materi</option>
          {materials.map((material) => <option key={material.id} value={material.id}>{material.title}</option>)}
        </select>
      </div>

      <p className="chat-guidance"><PixelIcon name="ai" size={20} /> TeA menjawab berdasarkan materi yang sedang kamu pelajari.</p>

      <section className="chat-window" aria-live="polite">
        {!messages.length && (
          <div className="chat-empty">
            <TeaLogo className="tea-face" size={64} />
            <h2>Halo! Aku TeA.</h2>
            <p>Pilih kelas dan materi, lalu tanyakan hal yang ingin kamu pahami.</p>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`bubble-row ${message.role === 'tea' ? 'tea' : 'student'}`}>
            {message.role === 'tea'
              ? <TeaLogo className="bubble-avatar tea-avatar" size={34} />
              : <span className="bubble-avatar pixel-avatar"><PixelIcon name="profile" size={30} /></span>}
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

        {loading && <div className="thinking"><PixelIcon name="ai" size={20} /> TeA sedang berpikir...</div>}
        <ErrorBox message={error} />
      </section>

      <form className="chat-composer" onSubmit={send}>
        <div className="quick-actions">
          {quick.map(([value, label, art]) => (
            <button
              type="button"
              key={value}
              className={action === value ? 'selected' : ''}
              onClick={() => setAction(action === value ? undefined : value)}
            >
              <PixelIcon name={art} size={20} /> {label}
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
            <Icon name="send" size={20} />
          </button>
        </div>
      </form>
    </div>
  )
}
