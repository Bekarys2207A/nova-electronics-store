import { forwardRef } from "react";

// value is supplied: React owns the value. Otherwise the DOM owns it.
// onChange accepts the next string, so callers can pass a state setter directly.
const Input = forwardRef(function Input(
  {
    value,
    defaultValue,
    onChange,
    onChangeEvent,
    className = "",
    type = "text",
    ...props
  },
  ref,
) {
  const controlled = value !== undefined;
  return (
    <input
      {...props}
      ref={ref}
      type={type}
      className={className}
      value={controlled ? (value ?? "") : undefined}
      defaultValue={controlled ? undefined : defaultValue}
      onChange={(event) => {
        onChangeEvent?.(event);
        onChange?.(event.target.value);
      }}
    />
  );
});

export default Input;
