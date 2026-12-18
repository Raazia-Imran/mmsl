// CSS-only decoration avoids additional rendering libraries or externally loaded scripts.
export default function AbstractShapes() {
  return (
    <div className="abstract-shapes" aria-hidden="true">
      <span className="abstract-orbit" />
      <span className="abstract-dots" />
      <span className="abstract-frame" />
      <span className="abstract-block" />
    </div>
  );
}
