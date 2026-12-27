import { useId } from "react";
import { Trash2 } from "lucide-react";

export default function TaskItem({ task, onToggle, onDelete }) {
  const checkboxId = useId();
  return (
    <li
      className={`tasks-item${task.completed ? " tasks-item--completed" : ""}`}
    >
      <input
        id={checkboxId}
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
      />
      <div className="tasks-item-copy">
        <label htmlFor={checkboxId}>{task.title}</label>
        <span>{task.completed ? "Готово" : "В работе"}</span>
      </div>
      <button
        type="button"
        className="tasks-delete"
        aria-label={`Удалить задачу: ${task.title}`}
        onClick={() => onDelete(task.id)}
      >
        <Trash2 size={16} aria-hidden="true" />
        <span>Удалить</span>
      </button>
    </li>
  );
}
