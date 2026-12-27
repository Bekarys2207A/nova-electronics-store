import { useEffect, useState } from "react";
import { readStoredValue, writeStoredValue } from "../lib/storage.js";
export default function useStoredState(key, initialValue, validate) {
  const [value, setValue] = useState(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(validate(readStoredValue(key, initialValue)));
    setReady(true);
  }, [key, initialValue, validate]);

  useEffect(() => {
    if (ready) writeStoredValue(key, value);
  }, [key, ready, value]);

  return [value, setValue, ready];
}
