/** @param {{text: string, variant?: 'primary'|'secondary'|'outline', isDisabled?: boolean, onClick?: Function, type?: 'button'|'submit', className?: string, children?: import('react').ReactNode}} props */
export default function Button({
  text,
  variant = "primary",
  isDisabled = false,
  disabled = isDisabled,
  onClick,
  type = "button",
  className = "",
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`button button--${variant} ${className}`}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {text}
      {children}
    </button>
  );
}
