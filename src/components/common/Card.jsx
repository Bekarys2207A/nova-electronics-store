import "./surfaces.css";
export default function Card({
  as: Component = "section",
  children,
  title,
  size = "medium",
  className = "",
  ...props
}) {
  const resolvedSize = ["small", "medium", "large"].includes(size)
    ? size
    : "medium";
  return (
    <Component
      className={`kit-card kit-card--${resolvedSize} ${className}`}
      {...props}
    >
      {title && <h2 className="kit-card-title">{title}</h2>}
      {children}
    </Component>
  );
}
