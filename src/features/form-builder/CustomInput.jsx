import { forwardRef, useImperativeHandle, useRef } from "react";
import Input from "./Input.jsx";

// An uncontrolled input exposes a small public API instead of the whole DOM node.
const CustomInput = forwardRef(function CustomInput(
  { defaultValue = "", onChange, ...props },
  ref,
) {
  const inputRef = useRef(null);
  useImperativeHandle(
    ref,
    () => ({
      focus() {
        inputRef.current?.focus();
      },
      clear() {
        if (inputRef.current) {
          inputRef.current.value = "";
          onChange?.("");
        }
      },
      getValue() {
        return inputRef.current?.value ?? "";
      },
    }),
    [onChange],
  );

  return (
    <Input
      {...props}
      ref={inputRef}
      defaultValue={defaultValue}
      onChange={onChange}
    />
  );
});

export default CustomInput;
