export function TestimonialCard({
  authorName,
  authorRole,
  avatar,
  text,
  date,
}) {
  return (
    <article className="testimonial">
      <div className="little-stars">★★★★★</div>
      <p>«{text}»</p>
      <div className="testimonial-author">
        {avatar ? (
          <img src={avatar} alt="" width="38" height="38" />
        ) : (
          <span className="initial-avatar">{authorName[0]}</span>
        )}
        <div>
          <strong>{authorName}</strong>
          <span>{authorRole}</span>
        </div>
        <time dateTime={date}>
          {new Date(`${date}T12:00:00`).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "short",
          })}
        </time>
      </div>
    </article>
  );
}
