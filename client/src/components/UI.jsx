import { Link } from "react-router-dom";
import useTextToSpeech from "../hooks/useTextToSpeech";
import Icon from "./Icon";
import { courseGlyph, toneFor } from "./tone";
import PixelIcon from "./PixelIcon";

export const Loader = ({ text = "Memuat..." }) => (
  <div className="loader" role="status">
    <span className="loading-shapes" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
    {text}
  </div>
);

export const ErrorBox = ({ message }) =>
  message ? (
    <div className="alert error" role="alert">
      <PixelIcon name="warning" size={22} />
      <span>{message}</span>
    </div>
  ) : null;

export const Empty = ({
  title = "Belum ada data",
  text = "Data akan tampil di sini saat tersedia.",
  art = "love",
  children,
}) => (
  <div className="empty">
    <PixelIcon className="empty-art" name={art} size={64} />
    <h3>{title}</h3>
    <p>{text}</p>
    {children}
  </div>
);


export function CourseCard({ course, actions }) {
  const tone = toneFor(course.id);
  return (
    <article className="course-card">
      <div className={`course-image tone-${tone}`}>
        {course.thumbnailUrl ? (
          <img src={course.thumbnailUrl} alt={`Thumbnail ${course.name}`} />
        ) : (
          <PixelIcon className="course-glyph" name={courseGlyph[tone]} size={72} />
        )}
        {course.subject && <span className="course-badge">{course.subject}</span>}
      </div>
      <div className="course-body">
        {course.courseCode && (
          <p className="course-code">Kode kelas <b>{course.courseCode}</b></p>
        )}
        <h3>{course.name}</h3>
        <p>{course.description || "Belum ada deskripsi kelas."}</p>
        <div className="course-actions">
          {actions?.detail && (
            <Link className="btn secondary small" to={actions.detail}>
              Lihat kelas <Icon name="arrowRight" size={16} />
            </Link>
          )}
          {actions?.extra}
        </div>
      </div>
    </article>
  );
}

export function SpeechButton({ text }) {
  const { isSupported, isSpeaking, isPaused, speak, pause, resume, stop } =
    useTextToSpeech();
  if (!isSupported) return null;
  return (
    <span className="speech-actions" style={{ display: "inline-flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
      {!isSpeaking ? (
        <button
          type="button"
          className="text-btn"
          aria-label="Dengarkan jawaban TeA"
          onClick={() => speak(text)}
        >
          <PixelIcon name="speaker" size={18} /> Dengarkan
        </button>
      ) : isPaused ? (
        <button
          type="button"
          className="text-btn"
          aria-label="Lanjutkan pembacaan jawaban TeA"
          onClick={resume}
        >
          <Icon name="play" size={14} /> Lanjutkan
        </button>
      ) : (
        <button
          type="button"
          className="text-btn"
          aria-label="Jeda pembacaan jawaban TeA"
          onClick={pause}
        >
          <Icon name="pause" size={14} /> Jeda
        </button>
      )}
      {isSpeaking && (
        <button
          type="button"
          className="text-btn muted"
          aria-label="Berhenti membaca jawaban TeA"
          onClick={stop}
        >
          <Icon name="stop" size={14} /> Berhenti
        </button>
      )}
    </span>
  );
}
