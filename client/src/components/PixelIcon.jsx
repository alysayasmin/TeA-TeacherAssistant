// Pixel-art illustrations from public/additional-icon, rendered crisp at any size.
const files = {
  ai: 'AI TeA',
  book: 'Book',
  boy: 'Boy Student',
  girl: 'Girl Student',
  computer: 'Computer',
  keyboard: 'Keyboard',
  love: 'Love',
  notes: 'Notes',
  profile: 'Student Profile',
  warning: 'Warning',
  mic: 'mic TeA',
  quiz: 'quiz TeA',
  speaker: 'speaker TeA',
};

const pixelSrc = (name) => `/additional-icon/${encodeURIComponent(files[name])}.png`;

export default function PixelIcon({ name, size = 24, alt = '', className = '' }) {
  return (
    <img
      className={`pixel-icon ${className}`.trim()}
      src={pixelSrc(name)}
      width={size}
      height={size}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      draggable="false"
      loading="lazy"
    />
  );
}
