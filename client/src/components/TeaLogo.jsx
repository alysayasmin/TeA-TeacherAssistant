export default function TeaLogo({
  className = "",
  size = 48,
  alt = "TeA Teacher Assistant",
}) {
  return (
    <img
      className={`tea-logo ${className}`.trim()}
      src="/tea-logo.png"
      alt={alt}
      width={size}
      height={Math.round((size * 280) / 388)}
    />
  );
}
