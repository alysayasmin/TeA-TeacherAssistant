import BrandWordmark from '../../components/BrandWordmark'
import PixelIcon from '../../components/PixelIcon'

const logoSrc = '/tea-logo.png'

const features = [
  ['ai', 'Tanya TeA', 'Jawaban AI dari materi kelasmu', 'tone-0'],
  ['book', 'Belajar', 'Materi tersusun rapi per kelas', 'tone-1'],
  ['notes', 'Buat', 'Guru menyusun materi dengan AI', 'tone-2'],
]

// Decorative pixel props floating around the hero; positions live in styles.css.
const floaties = ['computer', 'love', 'quiz', 'speaker', 'mic']
const cast = ['boy', 'profile', 'girl']

export default function LoginShell({
  children,
  heading = 'Selamat datang kembali',
  subheading = 'Masuk untuk melanjutkan perjalanan belajarmu.',
}) {
  return (
    <main className="login-screen">
      <section className="login-hero" aria-labelledby="login-hero-title">
        <div className="login-floaties" aria-hidden="true">
          {floaties.map((name) => (
            <PixelIcon key={name} className={`floaty floaty-${name}`} name={name} size={96} />
          ))}
        </div>

        <img className="login-hero-logo" src={logoSrc} alt="TeA Teacher Assistant" />
        <div className="login-hero-copy">
          <span className="hero-hi">Asisten belajar berbasis AI</span>
          <h1 id="login-hero-title">Belajar lebih cerdas bersama TeA.</h1>
          <p>Membantu guru mengajar dan siswa memahami materi dengan lebih mudah.</p>
        </div>

        <div className="login-bottom">
          <div className="login-cast" aria-hidden="true">
            {cast.map((name) => (
              <PixelIcon key={name} className={`cast cast-${name}`} name={name} size={104} />
            ))}
          </div>
          <div className="login-features">
            {features.map(([icon, title, text, tone], index) => (
              <div key={title} className={`feature-card ${tone}`}>
                <div className="feature-top">
                  <span className="feature-no">{String(index + 1).padStart(2, '0')}</span>
                  <PixelIcon className="feature-art" name={icon} size={64} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="login-mobile-visual">
        <BrandWordmark />
        <div className="login-mobile-cast" aria-hidden="true">
          {cast.map((name) => <PixelIcon key={name} name={name} size={44} />)}
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-card">
          <div className="login-card-heading">
            <h2>{heading}</h2>
            <p>{subheading}</p>
          </div>
          {children}
        </div>
        <ul className="login-mobile-features" aria-label="Fitur TeA">
          {features.map(([icon, title, text, tone]) => (
            <li key={title} className={tone}>
              <PixelIcon name={icon} size={40} />
              <div><b>{title}</b><span>{text}</span></div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
