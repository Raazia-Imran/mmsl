// CSS-only decoration avoids additional rendering libraries or externally loaded scripts.
export default function AbstractShapes({ style = "expressive" }) {
  if (style === "off") return null;
  return (
    <div className={`abstract-shapes${style === "subtle" ? " abstract-subtle" : ""}`} aria-hidden="true">
      <span className="abstract-orbit" />
      <span className="abstract-dots" />
      <span className="abstract-frame" />
      <span className="abstract-block" />
      <span className="abstract-ring" />
      <span className="abstract-slant" />
      <span className="abstract-grid" />
      <span className="abstract-disc" />
      <span className="abstract-outline" />
    </div>
  );
}
