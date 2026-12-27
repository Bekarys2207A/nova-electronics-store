export default function Layout({
  header,
  sidebar,
  children,
  footer,
  className = "",
  ...props
}) {
  return (
    <div className={`kit-layout ${className}`} {...props}>
      {header != null && <div className="kit-layout-header">{header}</div>}
      {sidebar != null && (
        <aside className="kit-layout-sidebar">{sidebar}</aside>
      )}
      <div className="kit-layout-content">{children}</div>
      {footer != null && <div className="kit-layout-footer">{footer}</div>}
    </div>
  );
}
