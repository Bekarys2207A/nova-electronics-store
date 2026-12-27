const options = [
  { value: "All", label: "Все" },
  { value: "Active", label: "В работе" },
  { value: "Completed", label: "Готово" },
];

export default function TaskFilter({ value, onChange }) {
  return (
    <div className="tasks-filters" role="group" aria-label="Фильтр задач">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.value}
          <span aria-hidden="true">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
