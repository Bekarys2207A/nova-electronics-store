import { CheckCheck, ListTodo } from "lucide-react";
import TaskItem from "./TaskItem.jsx";

export default function TaskList({
  tasks,
  totalCount,
  filter,
  onToggle,
  onDelete,
}) {
  if (!tasks.length) {
    const title =
      totalCount === 0
        ? "Задач пока нет"
        : filter === "Completed"
          ? "Выполненных задач пока нет"
          : "Все задачи выполнены";
    return (
      <div className="tasks-empty" role="status">
        <span className="tasks-empty-icon">
          {totalCount > 0 && filter === "Active" ? (
            <CheckCheck size={30} />
          ) : (
            <ListTodo size={30} />
          )}
        </span>
        <h3>{title}</h3>
        <p>
          {totalCount === 0
            ? "Добавь первую задачу в поле выше — и начни с малого."
            : filter === "Completed"
              ? "Отметь задачу галочкой, и она появится здесь."
              : "Отличная работа. Можно добавить следующую задачу."}
        </p>
      </div>
    );
  }
  return (
    <ul className="tasks-list" aria-label="Список задач">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
