import { Link } from "react-router-dom";
import useTextToSpeech from "../hooks/useTextToSpeech";
import TeaLogo from "./TeaLogo";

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
    <div
      className="alert error rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      role="alert"
    >
      {message}
    </div>
  ) : null;

export const Empty = ({
  title = "Belum ada data",
  text = "Data akan tampil di sini saat tersedia.",
  children,
}) => (
  <div className="empty rounded-3xl border border-dashed border-tea-border bg-white px-6 py-12 text-center">
    <div className="empty-icon" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
    <h3 className="mb-2 text-base font-semibold text-tea-text">{title}</h3>
    <p className="mx-auto max-w-md text-sm leading-6 text-tea-muted">{text}</p>
    {children}
  </div>
);

export function CourseCard({ course, actions }) {
  return (
    <article className="course-card overflow-hidden rounded-[20px] border border-tea-border bg-white shadow-tea transition-transform hover:-translate-y-0.5">
      <div className="course-image relative grid h-36 place-items-center overflow-hidden bg-tea-soft">
        {course.thumbnailUrl ? (
          <img
            className="h-full w-full object-cover"
            src={course.thumbnailUrl}
            alt={`Thumbnail ${course.name}`}
          />
        ) : (
          <TeaLogo className="course-placeholder-logo" size={140} />
        )}
        <span className="course-badge absolute top-3 left-3 rounded-full border border-tea-border bg-white/95 px-2.5 py-1 text-[10px] font-bold text-tea-forest">
          Kelas aktif
        </span>
      </div>
      <div className="course-body p-4">
        <p className="eyebrow mb-1.5 text-[11px] font-bold tracking-[.14em] text-tea-medium uppercase">
          {course.courseCode ? `Kode kelas · ${course.courseCode}` : 'Kelas pembelajaran'}
        </p>
        <h3 className="mb-2 text-base font-semibold text-tea-text">
          {course.name}
        </h3>
        <p className="line-clamp-2 text-[13px] leading-5 text-tea-muted">
          {course.description || "Belum ada deskripsi kelas."}
        </p>
        <div className="course-actions mt-3 flex items-center justify-between gap-3 border-t border-tea-border pt-3">
          {actions?.detail && (
            <Link className="btn secondary small" to={actions.detail}>
              Lihat kelas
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
    <span className="speech-actions mt-2 inline-flex flex-wrap gap-2">
      {!isSpeaking ? (
        <button
          type="button"
          className="text-btn"
          aria-label="Dengarkan jawaban TeA"
          onClick={() => speak(text)}
        >
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M11 5 6.8 9H3v6h3.8l4.2 4V5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>{" "}
          Dengarkan
        </button>
      ) : isPaused ? (
        <button
          type="button"
          className="text-btn"
          aria-label="Lanjutkan pembacaan jawaban TeA"
          onClick={resume}
        >
          ▶ Lanjutkan
        </button>
      ) : (
        <button
          type="button"
          className="text-btn"
          aria-label="Jeda pembacaan jawaban TeA"
          onClick={pause}
        >
          Ⅱ Jeda
        </button>
      )}
      {isSpeaking && (
        <button
          type="button"
          className="text-btn muted"
          aria-label="Berhenti membaca jawaban TeA"
          onClick={stop}
        >
          ■ Berhenti
        </button>
      )}
    </span>
  );
}
