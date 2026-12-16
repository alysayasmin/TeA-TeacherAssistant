import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchMaterial } from '../../features/materials/materialSlice'
import { Loader } from '../../components/UI'
import useTextToSpeech from '../../hooks/useTextToSpeech'
import MarkdownContent from '../../components/MarkdownContent'
import Icon from '../../components/Icon'
import PixelIcon from '../../components/PixelIcon'

const speechRates = [0.75, 1, 1.25, 1.5]

export default function StudentMaterialDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const material = useSelector((state) => state.materials.selected)
  const { speak, pause, resume, stop, isSpeaking, isPaused, rate, setRate, isSupported } = useTextToSpeech()

  useEffect(() => { dispatch(fetchMaterial(id)) }, [dispatch, id])

  if (!material || material.id !== id) return <Loader />
  const speechText = `${material.title}. ${material.content}`

  return <article className="reading">
    <button type="button" className="back back-button" onClick={() => navigate(-1)}><Icon name="arrowLeft" size={16} /> Kembali</button>
    <p className="eyebrow">Materi pembelajaran</p>
    <div className="title-row"><h1>{material.title}</h1>{material.isAiGenerated && <span className="ai-tag"><PixelIcon name="ai" size={14} /> Dibantu AI</span>}</div>
    <section className="tts-panel" aria-labelledby="material-audio-title">
      <div className="tts-panel-head">
        <PixelIcon className="tts-art" name="speaker" size={44} /><div><h2 id="material-audio-title">Dengarkan materi</h2><p>Gunakan pembaca suara untuk mengikuti materi dalam Bahasa Indonesia.</p></div>
        <div className="tts-playback">
          {!isSpeaking && <button type="button" className="btn secondary small" aria-label="Dengarkan materi" onClick={() => speak(speechText)} disabled={!isSupported}><Icon name="play" size={15} /> Putar</button>}
          {isSpeaking && !isPaused && <button type="button" className="btn secondary small" aria-label="Jeda pembacaan materi" onClick={pause}><Icon name="pause" size={15} /> Jeda</button>}
          {isSpeaking && isPaused && <button type="button" className="btn secondary small" aria-label="Lanjutkan pembacaan materi" onClick={resume}><Icon name="play" size={15} /> Lanjutkan</button>}
          {isSpeaking && <button type="button" className="btn secondary small" aria-label="Berhenti membaca materi" onClick={stop}><Icon name="stop" size={15} /> Berhenti</button>}
        </div>
      </div>
      {isSupported ? <fieldset className="tts-rate"><legend>Kecepatan membaca</legend>{speechRates.map((value) => <button type="button" key={value} className={rate === value ? 'active' : ''} aria-pressed={rate === value} aria-label={`Atur kecepatan membaca ${value} kali`} onClick={() => setRate(value)}>{value}x</button>)}</fieldset> : <p className="tts-unsupported" role="status">Text-to-Speech tidak didukung oleh browser ini.</p>}
    </section>
    <div className="reading-content"><MarkdownContent>{material.content}</MarkdownContent></div>
    {material.fileUrl && <a className="attachment" href={material.fileUrl} target="_blank" rel="noreferrer"><PixelIcon name="notes" size={24} /> Buka lampiran materi <Icon name="arrowUpRight" size={16} /></a>}
    <Link className="btn sparkle" to={`/student/ask-tea?courseId=${material.courseId}&materialId=${material.id}`}><PixelIcon name="ai" size={24} /> Tanya TeA tentang materi ini</Link>
  </article>
}
