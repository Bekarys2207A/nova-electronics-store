import { useId, useRef, useState } from "react";
import { Plus } from "lucide-react";

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const fieldId = useId();
  const inputRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) {
      setError("Введите название задачи");
      inputRef.current?.focus();
      return;
    }
    onAdd(nextTitle);
    setTitle("");
    setError("");
    inputRef.current?.focus();
  }

  return (
    <form className="tasks-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor={fieldId}>Новая задача</label>
      <div className="tasks-form-row">
        <input
          ref={inputRef}
          id={fieldId}
          type="text"
          value={title}
          placeholder="Например, подготовиться к защите"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error && event.target.value.trim()) setError("");
          }}
        />
        <button type="submit" className="tasks-add">
          <Plus size={18} aria-hidden="true" /> Добавить
        </button>
      </div>
      {error && (
        <p id={`${fieldId}-error`} className="tasks-form-error" role="alert">
          {error}
        </p>
      )}
      <p className="tasks-form-hint">
        Одна задача — один понятный следующий шаг. Можно добавить клавишей
        Enter.
      </p>
    </form>
  );
}
