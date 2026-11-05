/** Soft educational SVG decorations for auth hero (no emoji). */

function Card({ className, children }) {
  return (
    <div className={`edu-card ${className}`} aria-hidden="true">
      {children}
    </div>
  );
}

function Book() {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <rect x="8" y="10" width="32" height="28" rx="4" fill="#F4A62A" />
      <rect x="12" y="14" width="24" height="20" rx="2" fill="#FFF8EC" />
      <path d="M24 14v20" stroke="#E8C07A" strokeWidth="2" />
      <path
        d="M16 20h6M16 25h6M26 20h6M26 25h6"
        stroke="#C9892A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Pencil() {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <path
        d="M14 34l2.2-8.2L30.5 11.5a3 3 0 014.2 0l2.8 2.8a3 3 0 010 4.2L22.2 33.8 14 36v-2z"
        fill="#6BAE7B"
      />
      <path d="M29.5 12.5l7 7" stroke="#123524" strokeWidth="1.4" />
      <path d="M14 34l4 1.2 1.2-4.2" fill="#F4A62A" />
      <path d="M14 36l-2 4 4-2" fill="#1F2923" />
    </svg>
  );
}

function Calculator() {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <rect x="12" y="8" width="24" height="32" rx="5" fill="#123524" />
      <rect x="16" y="12" width="16" height="8" rx="2" fill="#EAF3E8" />
      <circle cx="18" cy="28" r="2" fill="#F4A62A" />
      <circle cx="24" cy="28" r="2" fill="#FFF" />
      <circle cx="30" cy="28" r="2" fill="#FFF" />
      <circle cx="18" cy="34" r="2" fill="#FFF" />
      <circle cx="24" cy="34" r="2" fill="#FFF" />
      <circle cx="30" cy="34" r="2" fill="#6BAE7B" />
    </svg>
  );
}

function Lamp() {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <path d="M18 28c0-6 3.2-10 6-12 2.8 2 6 6 6 12H18z" fill="#F4A62A" />
      <rect x="21" y="28" width="6" height="6" rx="1.5" fill="#EAF3E8" />
      <rect x="19" y="34" width="10" height="3" rx="1.5" fill="#123524" />
      <path
        d="M24 8v4M12 18h4M32 18h4"
        stroke="#FFF8EC"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Cap() {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <path d="M8 20l16-8 16 8-16 8L8 20z" fill="#123524" />
      <path d="M14 23v8c4 3 16 3 20 0v-8" fill="#2E5A41" />
      <path
        d="M40 20v10"
        stroke="#F4A62A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="40" cy="31" r="2" fill="#F4A62A" />
    </svg>
  );
}

function Notebook() {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <rect
        x="12"
        y="8"
        width="24"
        height="32"
        rx="4"
        fill="#FFF8EC"
        stroke="#123524"
        strokeWidth="2"
      />
      <path d="M18 8v32" stroke="#F4A62A" strokeWidth="3" />
      <path
        d="M24 18h8M24 24h8M24 30h6"
        stroke="#6B7C72"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Spark({ className = "" }) {
  return (
    <span className={`edu-spark ${className}`} aria-hidden="true">
      ✦
    </span>
  );
}

export default function EduDecor({ variant = "hero" }) {
  if (variant === "mobile") {
    return (
      <div className="edu-stage edu-stage-mobile" aria-hidden="true">
        <Spark className="s1" />
        <Card className="c1">
          <Book />
        </Card>
        <Card className="c2">
          <Calculator />
        </Card>
        <Card className="c3">
          <Lamp />
        </Card>
        <Card className="c4">
          <Notebook />
        </Card>
        <Spark className="s2" />
      </div>
    );
  }

  return (
    <div className="edu-stage edu-stage-hero" aria-hidden="true">
      <Spark className="s1" />
      <Card className="c1">
        <Book />
      </Card>
      <Card className="c2">
        <Calculator />
      </Card>
      <Card className="c3">
        <Pencil />
      </Card>
      <Card className="c4">
        <Notebook />
      </Card>
      <Card className="c5">
        <Cap />
      </Card>
      <Spark className="s2" />
      <Spark className="s3" />
    </div>
  );
}
