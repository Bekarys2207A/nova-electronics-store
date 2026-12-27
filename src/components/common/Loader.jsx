export default function Loader({ message = "Загрузка…", skeletonCount = 0 }) {
  if (!skeletonCount)
    return (
      <p className="empty-state" role="status">
        {message}
      </p>
    );
  return (
    <div role="status" aria-label={message}>
      <span className="sr-only">{message}</span>
      <div className="product-grid" aria-hidden="true">
        {Array.from({ length: skeletonCount }, (_, index) => (
          <div key={index} className="skeleton-card">
            <div />
            <span />
            <span />
          </div>
        ))}
      </div>
    </div>
  );
}
