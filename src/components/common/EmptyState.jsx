export default function EmptyState({
  title,
  message,
  icon: Icon,
  children,
  className = "",
  heading: Heading = "h2",
  role,
}) {
  return (
    <div className={`empty-state ${className}`} role={role}>
      {Icon && <Icon size={36} aria-hidden="true" />}
      <Heading>{title}</Heading>
      {message && <p>{message}</p>}
      {children}
    </div>
  );
}
