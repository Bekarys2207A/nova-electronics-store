import { useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Circle, ListTodo } from "lucide-react";
import TaskForm from "./TaskForm.jsx";
import TaskList from "./TaskList.jsx";
import TaskFilter from "./TaskFilter.jsx";
import "./tasks.css";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const nextId = useRef(1);
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.length - completed;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  const visibleTasks = tasks.filter(
    (task) =>
      filter === "All" ||
      (filter === "Completed" ? task.completed : !task.completed),
  );

  function addTask(title) {
    const task = { id: nextId.current++, title, completed: false };
    setTasks((previous) => [...previous, task]);
    // Новая задача сразу видна, даже если перед добавлением выбран Completed.
    setFilter("All");
  }
  function toggleTask(id) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }
  function deleteTask(id) {
    setTasks((previous) => previous.filter((task) => task.id !== id));
  }

  return (
    <div className="tasks-page">
      <a className="tasks-back" href="/labs">
        <ArrowLeft size={15} /> Все лабораторные
      </a>
      <header className="tasks-hero">
        <div>
          <span className="tasks-eyebrow">NOVA / ЛАБОРАТОРНАЯ 11</span>
          <h1>
            Большие планы.
            <br />
            <span>Маленькие шаги.</span>
          </h1>
          <p>
            Освободи голову для главного. Собери задачи в одном месте и отмечай
            свой прогресс.
          </p>
        </div>
        <div className="tasks-hero-mark" aria-hidden="true">
          <ListTodo size={42} strokeWidth={1.3} />
          <span>
            TASK
            <br />
            MANAGER
          </span>
          <ArrowUpRight size={24} />
        </div>
      </header>
      <div className="tasks-layout">
        <section className="tasks-workspace" aria-labelledby="tasks-heading">
          <div className="tasks-section-heading">
            <div>
              <span className="tasks-eyebrow">ТВОЙ СПИСОК</span>
              <h2 id="tasks-heading">Что сделаем сегодня?</h2>
            </div>
            <span className="tasks-total">Всего: {tasks.length}</span>
          </div>
          <TaskForm onAdd={addTask} />
          <div className="tasks-list-toolbar">
            <TaskFilter value={filter} onChange={setFilter} />
            <span className="tasks-visible-count" aria-live="polite">
              Показано: {visibleTasks.length}
            </span>
          </div>
          <TaskList
            tasks={visibleTasks}
            totalCount={tasks.length}
            filter={filter}
            onToggle={toggleTask}
            onDelete={deleteTask}
          />
        </section>
        <aside className="tasks-sidebar">
          <section
            className="tasks-progress-card"
            aria-labelledby="tasks-progress-title"
          >
            <span className="tasks-eyebrow">ШАГ ЗА ШАГОМ</span>
            <h2 id="tasks-progress-title">Твой прогресс</h2>
            <div className="tasks-progress-value">
              {progress}
              <span>%</span>
            </div>
            <progress
              value={completed}
              max={tasks.length || 1}
              aria-label="Доля выполненных задач"
            />
            <p>
              Выполнено {completed} из {tasks.length}
            </p>
          </section>
          <dl className="tasks-summary">
            <div>
              <dt>
                <ListTodo size={17} />
                Всего задач
              </dt>
              <dd>{tasks.length}</dd>
            </div>
            <div>
              <dt>
                <Circle size={16} />В работе
              </dt>
              <dd>{active}</dd>
            </div>
            <div>
              <dt>
                <Check size={18} />
                Готово
              </dt>
              <dd>{completed}</dd>
            </div>
          </dl>
          <div className="tasks-note">
            <h2>Начни с одного шага</h2>
            <p>
              Запиши задачу, выполни её и поставь галочку. Фильтры помогут
              увидеть, что осталось.
            </p>
            <small>Учебный список хранится до перезагрузки страницы.</small>
          </div>
        </aside>
      </div>
    </div>
  );
}
