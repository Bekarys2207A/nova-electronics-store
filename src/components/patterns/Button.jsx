export default function Button({
  children,
  variant = "primary",
  disabled = false,
  onClick,
  type = "button",
  className = "",
  ...props
}) {
  const resolvedVariant = ["primary", "secondary", "danger"].includes(variant)
    ? variant
    : "primary";
  return (
    <button
      {...props}
      type={type}
      className={`kit-button kit-button--${resolvedVariant} ${className}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
