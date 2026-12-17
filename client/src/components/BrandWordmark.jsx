// Logo art is white + orange, so it sits on a navy tile to stay visible on light surfaces.
export default function BrandWordmark({ className = "", tagline = "Teacher Assistant", size = "md" }) {
  return (
    <div className={`brand-wordmark size-${size} ${className}`.trim()}>
      <span className="brand-tile"><img src="/tea-logo.png" alt="" /></span>
      <span className="brand-text">
        <b>TeA</b>
        {tagline ? <small>{tagline}</small> : null}
      </span>
    </div>
  );
}
