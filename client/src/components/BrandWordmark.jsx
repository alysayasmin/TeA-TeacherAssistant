export default function BrandWordmark({
  className = "",
  tagline = "Teacher Assistant",
  light = false,
  size = "md",
}) {
  return (
    <div
      className={`brand-wordmark size-${size} ${light ? "light" : ""} ${className}`.trim()}
    >
      <img src="/tea-logo.png" alt="TeA — Teacher Assistant" />
      {tagline ? <small>{tagline}</small> : null}
    </div>
  );
}
