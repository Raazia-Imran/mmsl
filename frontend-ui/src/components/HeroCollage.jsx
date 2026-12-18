import { useState } from "react";
import { imageUrl } from "../content.js";
import { useCopy } from "./ContentCopy.jsx";

export default function HeroCollage({ images = [] }) {
  const copy = useCopy();
  const [selected, setSelected] = useState(null);
  return (
    <div className="hero-collage">
      {images.slice(0, 8).map((item, index) => {
        const src = imageUrl(item, "image");
        const active = selected === item._key || (selected === null && index === 2);
        return (
          <button type="button" key={item._key} className="collage-photo"
            aria-pressed={active}
            aria-label={item.alt || `${copy("Select gallery image")} ${index + 1}`}
            onClick={() => setSelected(active ? null : item._key)}>
            {src && <img src={src} alt={item.alt || ""} draggable={false} loading={index > 3 ? "lazy" : "eager"} />}
          </button>
        );
      })}
    </div>
  );
}
