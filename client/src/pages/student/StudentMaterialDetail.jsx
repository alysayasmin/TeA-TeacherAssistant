import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchMaterial } from '../../features/materials/materialSlice'
import { Loader } from '../../components/UI'
import useTextToSpeech from '../../hooks/useTextToSpeech'
import MarkdownContent from '../../components/MarkdownContent'

const speechRates = [0.75, 1, 1.25, 1.5]

export default function StudentMaterialDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const material = useSelector((state) => state.materials.selected)
  const { speak, pause, resume, stop, isSpeaking, isPaused, rate, setRate, isSupported } = useTextToSpeech()

  useEffect(() => { dispatch(fetchMaterial(id)) }, [dispatch, id])

  if (!material || material.id !== Number(id)) return <Loader />
  const speechText = `${material.title}. ${material.content}`

  return <article className="reading mx-auto max-w-[850px] rounded-3xl border border-tea-border bg-white p-5 shadow-tea sm:p-9 lg:p-12">
    <button type="button" className="back back-button" onClick={() => navigate(-1)}>← Kembali</button>
    <p className="eyebrow">Materi pembelajaran</p>
    <div className="title-row"><h1>{material.title}</h1>{material.isAiGenerated && <span className="ai-tag">✦ Dibantu AI</span>}</div>
    <section className="tts-panel my-7 rounded-[20px] border border-green-100 bg-tea-soft p-5" aria-labelledby="material-audio-title">
      <div className="tts-panel-head">
        <div><h2 id="material-audio-title">Dengarkan materi</h2><p>Gunakan pembaca suara untuk mengikuti materi dalam Bahasa Indonesia.</p></div>
        <div className="tts-playback flex flex-wrap gap-2">
          {!isSpeaking && <button type="button" className="btn secondary small" aria-label="Dengarkan materi" onClick={() => speak(speechText)} disabled={!isSupported}>PLAY</button>}
          {isSpeaking && !isPaused && <button type="button" className="btn secondary small" aria-label="Jeda pembacaan materi" onClick={pause}>PAUSE</button>}
          {isSpeaking && isPaused && <button type="button" className="btn secondary small" aria-label="Lanjutkan pembacaan materi" onClick={resume}>PLAY</button>}
          {isSpeaking && <button type="button" className="btn secondary small" aria-label="Berhenti membaca materi" onClick={stop}>STOP</button>}
        </div>
      </div>
      {isSupported ? <fieldset className="tts-rate"><legend>Kecepatan membaca</legend>{speechRates.map((value) => <button type="button" key={value} className={rate === value ? 'active' : ''} aria-pressed={rate === value} aria-label={`Atur kecepatan membaca ${value} kali`} onClick={() => setRate(value)}>{value}x</button>)}</fieldset> : <p className="tts-unsupported" role="status">Text-to-Speech tidak didukung oleh browser ini.</p>}
    </section>
    <div className="reading-content max-w-[760px] text-base leading-8 text-tea-text"><MarkdownContent>{material.content}</MarkdownContent></div>
    {material.fileUrl && <a className="attachment" href={material.fileUrl} target="_blank" rel="noreferrer">▣ Buka lampiran materi <span>↗</span></a>}
    <Link className="btn sparkle" to={`/student/ask-tea?courseId=${material.CourseId}&materialId=${material.id}`}>✦ Tanya TeA tentang materi ini</Link>
  </article>
}
