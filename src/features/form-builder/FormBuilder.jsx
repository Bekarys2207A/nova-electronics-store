import { useState } from "react";
import { Eye, Pencil, Plus, Redo2, Undo2 } from "lucide-react";
import { useForm } from "./FormProvider.jsx";
import FieldEditor from "./FieldEditor.jsx";
import FormPreview from "./FormPreview.jsx";

export default function FormBuilder() {
  const { fields, addField, undo, redo, canUndo, canRedo, historyCounts } =
    useForm();
  const [mode, setMode] = useState("edit");
  const [newType, setNewType] = useState("text");
  return (
    <section className="fb-builder" aria-label="Конструктор формы">
      <div className="fb-toolbar">
        <div
          className="fb-mode-switch"
          role="group"
          aria-label="Режим конструктора"
        >
          <button
            className={mode === "edit" ? "is-active" : ""}
            type="button"
            aria-pressed={mode === "edit"}
            onClick={() => setMode("edit")}
          >
            <Pencil size={16} aria-hidden="true" /> Edit
          </button>
          <button
            className={mode === "preview" ? "is-active" : ""}
            type="button"
            aria-pressed={mode === "preview"}
            onClick={() => setMode("preview")}
          >
            <Eye size={17} aria-hidden="true" /> Preview
          </button>
        </div>
        <div className="fb-history">
          <span className="fb-history-count" role="status">
            Полей: {fields.length} · Шагов назад: {historyCounts.past}
          </span>
          <button
            className="fb-button fb-button--secondary"
            type="button"
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 size={16} aria-hidden="true" /> Undo
          </button>
          <button
            className="fb-button fb-button--secondary"
            type="button"
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 size={16} aria-hidden="true" /> Redo
          </button>
        </div>
      </div>
      {mode === "edit" ? (
        <div className="fb-workspace">
          <div className="fb-editor-column">
            <div className="fb-column-heading">
              <div>
                <h2>Поля формы</h2>
                <p className="fb-muted">
                  Настрой название, тип и правила заполнения.
                </p>
              </div>
              <span className="fb-count">{fields.length}</span>
            </div>
            <div className="fb-field-editors">
              {fields.map((field, index) => (
                <FieldEditor key={field.id} id={field.id} index={index} />
              ))}
            </div>
            <div className="fb-add-panel">
              <div className="fb-field">
                <label htmlFor="fb-new-type">Тип нового поля</label>
                <select
                  id="fb-new-type"
                  className="fb-control"
                  value={newType}
                  onChange={(event) => setNewType(event.target.value)}
                >
                  <option value="text">Текст · text</option>
                  <option value="email">Почта · email</option>
                  <option value="number">Число · number</option>
                  <option value="select">Список · select</option>
                </select>
              </div>
              <button
                className="fb-button"
                type="button"
                onClick={() => addField(newType)}
              >
                <Plus size={17} aria-hidden="true" /> Добавить поле
              </button>
            </div>
            <p className="fb-editor-note">
              Undo отменяет последнее изменение, Redo возвращает его. После
              новой правки ветка Redo очищается.
            </p>
          </div>
          <div className="fb-live-column">
            <FormPreview interactive={false} />
            <div className="fb-preview-tip">
              <Eye size={18} aria-hidden="true" />
              <p>
                Готово? Переключись в <strong>Preview</strong>, чтобы заполнить
                и проверить форму.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="fb-fill-workspace">
          <FormPreview />
          <aside className="fb-fill-note">
            <span className="fb-eyebrow">PREVIEW</span>
            <h3>Проверка перед отправкой</h3>
            <p>
              Отправь пустую форму, чтобы увидеть обязательные поля. Затем введи
              корректные данные и нажми Submit.
            </p>
            <p>
              «Очистить значения» сбрасывает ответы и ошибки, сохраняя созданные
              поля. Очистку тоже можно отменить через Undo.
            </p>
            <div className="fb-note-line" />
            <p>
              Для изменения структуры вернись в Edit. При смене типа поля его
              ответ очищается.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
