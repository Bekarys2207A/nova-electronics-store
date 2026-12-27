import { forwardRef } from "react";
import CommonInput from "../../components/common/Input.jsx";

export default forwardRef(function Input({ className = "", ...props }, ref) {
  return (
    <CommonInput {...props} className={`fb-control ${className}`} ref={ref} />
  );
});
