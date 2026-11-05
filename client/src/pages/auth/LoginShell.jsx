import './login.css'

const logoSrc = '/tea-logo.png'

export default function LoginShell({
  children,
  heading = 'Selamat datang kembali',
  subheading = 'Masuk untuk melanjutkan perjalanan belajarmu.',
}) {
  return (
    <main className="login-screen">
      <section className="login-hero" aria-labelledby="login-hero-title">
        <img className="login-hero-logo" src={logoSrc} alt="TeA Teacher Assistant" />
        <div className="login-hero-copy">
          <span className="brutal-badge">AI-POWERED LEARNING</span>
          <h1 id="login-hero-title">Belajar lebih cerdas<br />bersama TeA.</h1>
          <p>Teman belajar berbasis AI untuk membantu guru mengajar dan siswa memahami materi dengan lebih mudah.</p>
          <div className="hero-stickers" aria-label="Tanya, belajar, buat"><b>TANYA.</b><b>BELAJAR.</b><b>BUAT.</b></div>
        </div>
        <div className="edu-shapes" aria-hidden="true"><i className="shape-book"/><i className="shape-pencil"/><i className="shape-bubble"/><i className="shape-star"/></div>
      </section>

      <section className="login-mobile-visual">
        <img className="login-mobile-logo" src={logoSrc} alt="TeA Teacher Assistant" />
        <span className="login-mobile-spark" aria-hidden="true">✦</span>
      </section>

      <section className="login-form-side">
        <div className="login-card">
          <img className="login-card-logo" src={logoSrc} alt="TeA Teacher Assistant" />
          <div className="login-card-heading">
            <h2>{heading}</h2>
            <p>{subheading}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  )
}
