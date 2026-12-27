import { forwardRef } from "react";
import Input from "./Input.jsx";

// The parent receives the real input node, including its native focus() method.
const SearchInput = forwardRef(function SearchInput(props, ref) {
  return <Input {...props} type="search" ref={ref} />;
});

export default SearchInput;
