import { ArrowUpRight, Check, Minus, Plus, Star, X } from "lucide-react";

export { default as Button } from "./common/Button.jsx";
/** @param {{src: string, altText: string, width?: number, height?: number}} props */
export function Logo({ src, altText, width = 116, height = 30 }) {
  return (
    <img
      className="logo"
      src={src}
      alt={altText}
      width={width}
      height={height}
    />
  );
}
/** @param {{children: import('react').ReactNode, maxWidth?: number, className?: string}} props */
export function Container({ children, maxWidth = 1280, className = "" }) {
  return (
    <div className={`container ${className}`} style={{ maxWidth }}>
      {children}
    </div>
  );
}
/** @param {{label:string, colorScheme?:'green'|'red'|'yellow'}} props */
export function Badge({ label, colorScheme = "green" }) {
  return <span className={`badge badge--${colorScheme}`}>{label}</span>;
}
/** @param {{title:string,subtitle?:string,align?:'left'|'center',eyebrow?:string,children?:import('react').ReactNode}} props */
export function SectionHeader({
  title,
  subtitle,
  align = "left",
  eyebrow,
  children,
  id,
}) {
  return (
    <div className={`section-header section-header--${align}`}>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 id={id}>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
const reviewForms = {
  one: "отзыв",
  few: "отзыва",
  many: "отзывов",
  other: "отзыва",
};
const plural = new Intl.PluralRules("ru-RU");

/** @param {{score:number,reviewsCount:number}} props */
export function RatingStars({ score, reviewsCount }) {
  if (!score || !reviewsCount) return null;
  return (
    <div
      className="rating"
      aria-label={`Рейтинг ${score} из 5, отзывов: ${reviewsCount}`}
    >
      <span className="rating-stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((level) => (
          <Star
            key={level}
            size={10}
            fill={level <= Math.round(score) ? "currentColor" : "none"}
            strokeWidth={1.2}
          />
        ))}
      </span>
      <strong>{score.toFixed(1)}</strong>
      <span>
        · {reviewsCount} {reviewForms[plural.select(reviewsCount)]}
      </span>
    </div>
  );
}
/** @param {{title:string,value:number,change:number,isPositive:boolean}} props */
export function StatCard({ title, value, change, isPositive }) {
  return (
    <div className="stat-card">
      <span>{title}</span>
      <div>
        <strong>{new Intl.NumberFormat("ru-RU").format(value)}</strong>
        {change != null && (
          <span
            className={`stat-change ${isPositive ? "positive" : "negative"}`}
          >
            {isPositive ? "↗" : "↘"} {Math.abs(change)}%
          </span>
        )}
      </div>
      {change != null && <small>к предыдущему месяцу</small>}
    </div>
  );
}
export function QuantitySelector({
  quantity,
  onChange,
  max = 99,
  compact = false,
  label = "Количество товара",
}) {
  return (
    <div
      className={`quantity ${compact ? "quantity--compact" : ""}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-label="Уменьшить количество"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        disabled={quantity <= 1}
      >
        <Minus size={13} />
      </button>
      <output aria-live="polite">{quantity}</output>
      <button
        type="button"
        aria-label="Увеличить количество"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
      >
        <Plus size={13} />
      </button>
    </div>
  );
}
export { default as Modal } from "./common/Modal.jsx";
export function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span className="toast-check">
        <Check size={17} />
      </span>
      <span>{typeof toast === "string" ? toast : toast.message}</span>
      <button
        className="icon-button"
        aria-label="Скрыть уведомление"
        onClick={onClose}
      >
        <X size={16} />
      </button>
    </div>
  );
}
export function Pagination({ currentPage, totalPages, onChange }) {
  if (totalPages < 2) return null;
  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button
        disabled={currentPage <= 1}
        onClick={() => onChange(currentPage - 1)}
      >
        ← Назад
      </button>
      <div>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            aria-label={`Страница ${page}`}
            aria-current={page === currentPage ? "page" : undefined}
            className={page === currentPage ? "active" : ""}
            onClick={() => onChange(page)}
          >
            {page}
          </button>
        ))}
      </div>
      <button
        disabled={currentPage >= totalPages}
        onClick={() => onChange(currentPage + 1)}
      >
        Вперёд →
      </button>
    </nav>
  );
}
export { formatPrice } from "../utils/helpers.js";
