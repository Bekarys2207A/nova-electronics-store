import { useRef, useState } from "react";

export default function ProductGallery({ product }) {
  const [active, setActive] = useState(0);
  const touch = useRef(null);
  const photos = product.gallery?.length ? product.gallery : [product.image];
  const move = (step) =>
    setActive((i) => (i + step + photos.length) % photos.length);
  return (
    <div
      className="product-gallery"
      role="group"
      aria-label="Фотографии товара"
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div
        className="detail-image"
        aria-live="polite"
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const { clientX, clientY } = e.changedTouches[0];
          const dx = clientX - start.clientX;
          if (
            Math.abs(dx) > 45 &&
            Math.abs(dx) > Math.abs(clientY - start.clientY) * 1.5
          )
            move(dx < 0 ? 1 : -1);
        }}
      >
        <img src={photos[active]} alt={product.name} />
        <span className="sr-only">
          Фото {active + 1} из {photos.length}
        </span>
      </div>
      {photos.length > 1 && (
        <div className="photo-strip">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Фото ${i + 1} из ${photos.length}`}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
