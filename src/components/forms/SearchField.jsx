import { forwardRef, useId, useImperativeHandle, useRef } from "react";
import { Search, X } from "lucide-react";
import Input from "../common/Input.jsx";

const SearchField = forwardRef(function SearchField(
  { label, value, onChange, placeholder },
  ref,
) {
  const id = useId();
  const input = useRef(null);
  function clear() {
    onChange("");
    input.current?.focus();
  }
  useImperativeHandle(ref, () => ({
    clear,
    focus: () => input.current?.focus(),
  }));
  return (
    <div className="search-field">
      <Search size={18} aria-hidden="true" />
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <Input
        ref={input}
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type="search"
      />
      {value && (
        <button type="button" aria-label="Очистить поиск" onClick={clear}>
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
});
export default SearchField;
