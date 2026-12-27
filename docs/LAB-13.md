# NOVA — лабораторная №13: Advanced Form Builder

Основание: «Домашнее Задание 13_6691.docx», «Продвинутые паттерны компонентов — часть 2». На странице `/form-builder` находится **«Конструктор форм»**: можно собрать форму, проверить её заполнение и посмотреть отдельные примеры Input и ref. Дополнительное задание — история Undo / Redo.

## Как запустить

```sh
cd /Users/bekarys/Desktop/CodexTesting/nova
npm run labs
```

При первом запуске распакованного проекта сначала выполни `npm ci`. Открой [конструктор форм](http://127.0.0.1:5174/form-builder) или выбери «История проекта» в подвале архивной версии NOVA, затем «Конструктор форм».

Для №13 интернет не нужен. Поля, значения и история хранятся в памяти страницы; обновление возвращает начальный пример. Submit показывает результат локально и не отправляет данные на сервер.

## Соответствие заданию

| Требование | Реализация и что показать | Код |
| --- | --- | --- |
| Динамический FormBuilder | Начальная форма содержит «Имя», «Email» и «Категория». «Добавить поле» создаёт новое поле. Поддерживаются text, email, number, select. | [FormBuilder.jsx](../src/features/form-builder/FormBuilder.jsx) |
| Редактирование поля | Можно менять название, тип, обязательность, удалять поле; для select задаются варианты выбора. Изменения сразу видны в предпросмотре. | [FieldEditor.jsx](../src/features/form-builder/FieldEditor.jsx) |
| Универсальный DynamicField | Получает описание поля через props и выбирает input или select. Значение, ошибка и действие изменения доступны через Context. | [DynamicField.jsx](../src/features/form-builder/DynamicField.jsx) |
| Controlled и Uncontrolled Input | Общее поле принимает `value` с `onChange` или `defaultValue`. В примере можно сравнить состояние React и чтение из DOM. | [Общий Input](../src/components/common/Input.jsx), [Input конструктора](../src/features/form-builder/Input.jsx), [InputPlayground](../src/features/form-builder/InputPlayground.jsx) |
| SearchInput с forwardRef | Родитель получает настоящий DOM-input. «Focus search» устанавливает на него фокус через ref. | [SearchInput.jsx](../src/features/form-builder/SearchInput.jsx) |
| CustomInput с useImperativeHandle | Через ref доступны `focus()`, `clear()`, `getValue()`. Кнопки Focus, Clear, Get value вызывают эти методы; последнее действие показывает значение на странице. | [CustomInput.jsx](../src/features/form-builder/CustomInput.jsx) |
| Provider Pattern | FormProvider хранит поля, значения, ошибки и результат. Через `useForm()` компоненты получают действия изменения, добавления, удаления и сброса. | [FormProvider.jsx](../src/features/form-builder/FormProvider.jsx) |
| Отдельные компоненты и Context | FormBuilder, FieldEditor, DynamicField и FormPreview работают с одним состоянием, без длинной цепочки передачи значений через props. | [Папка form-builder](../src/features/form-builder/) |
| FormPreview в реальном времени | В Edit редактируй структуру и следи за образцом под заголовком «Твоя форма NOVA». Чтобы заполнить образец и нажать Submit, переключись в Preview. | [FormPreview.jsx](../src/features/form-builder/FormPreview.jsx) |
| Валидация и результат | Обязательное значение не может быть пустым; проверяются email и число. После успешного Submit показывается объект введённых значений. | [formReducer.js](../src/features/form-builder/formReducer.js), [FormPreview.jsx](../src/features/form-builder/FormPreview.jsx) |
| useReducer и actions | Изменения состояния формы проходят через dispatch: ADD_FIELD, REMOVE_FIELD, UPDATE_FIELD, UPDATE_VALUE, RESET_FORM, SET_ERRORS; SUBMIT_FORM сохраняет результат. | [formReducer.js](../src/features/form-builder/formReducer.js), [FormProvider.jsx](../src/features/form-builder/FormProvider.jsx) |
| Внешний reducer | FormProvider принимает `reducer`. Пример «Не удалять последнее поле» переопределяет REMOVE_FIELD и сохраняет последнее поле. | [FormProvider.jsx](../src/features/form-builder/FormProvider.jsx), [FormBuilderPage.jsx](../src/pages/FormBuilderPage.jsx) |
| Undo / Redo — дополнительно | Состояния хранятся в past, present, future. Действия UNDO и REDO отменяют и повторяют изменения структуры и значений. | [formReducer.js](../src/features/form-builder/formReducer.js), [FormProvider.jsx](../src/features/form-builder/FormProvider.jsx) |

Страница подключения — [FormBuilderPage.jsx](../src/pages/FormBuilderPage.jsx). Стили — [form-builder.css](../src/features/form-builder/form-builder.css).

В основном магазине открой [каталог](http://127.0.0.1:5173/products), введи `zzzzzz`, дождись пустой выдачи и нажми «Сбросить фильтры». Курсор вернётся в поиск. [ProductsPage](../src/pages/Products/index.jsx) вызывает `searchRef.current?.focus()`, а [SearchField](../src/components/forms/SearchField.jsx) предоставляет этот метод через `useImperativeHandle`.

## Как это объяснить простыми словами

**Controlled Input:** значение хранит React. После ввода вызывается `onChange`, React обновляет state и передаёт новый `value` обратно в поле. В примере текст рядом с полем изменяется сразу.

```jsx
const [name, setName] = useState("");
<Input value={name} onChange={setName} />
```

В этом компоненте `onChange` получает уже строку, поэтому можно передать `setName` напрямую.

**Uncontrolled Input:** начальное значение задано через `defaultValue`, а дальнейший ввод хранится в самом DOM-input. Нажми «Прочитать DOM», чтобы прочитать текущее значение через ref и показать его на странице.

```jsx
const inputRef = useRef(null);
<Input ref={inputRef} defaultValue="John" />
```

**forwardRef:** позволяет родителю получить ссылку на input внутри SearchInput. Кнопка «Focus search» вызывает `inputRef.current.focus()`, поэтому курсор оказывается в нужном поле.

**useImperativeHandle:** позволяет компоненту выбрать, что будет доступно через ref. CustomInput открывает три метода — focus, clear, getValue. Родитель пользуется этими методами, не разбираясь во внутренней разметке.

**Provider и Context:** общий «источник данных» формы. Редактор меняет поле в FormProvider, а FormPreview сразу видит то же изменение. Не нужно передавать все значения и функции через каждый промежуточный компонент.

**useReducer:** изменения описываются командами. Например, «Добавить поле» отправляет ADD_FIELD; reducer получает прежнее состояние и команду и возвращает новое состояние. Так правила собраны в одном месте.

**State Reducer Pattern:** родитель может изменить отдельное правило поведения. Внешний reducer получает текущее состояние, действие и стандартный следующий результат. Он может вернуть прежнее состояние и тем самым запретить конкретное действие. В примере переопределено удаление последнего поля.

```jsx
function customReducer(state, action, nextState) {
  if (action.type === "REMOVE_FIELD" && state.fields.length === 1) {
    return state;
  }
  return nextState;
}

<FormProvider reducer={customReducer}>
  <FormBuilder />
</FormProvider>
```

**Undo / Redo:** прошлые состояния находятся в past, текущее — в present, отменённые — в future. Undo возвращает предыдущий снимок, Redo восстанавливает отменённый. Если после Undo сделать новое изменение, прежняя ветка Redo очищается.

## Сценарий показа примерно на 4 минуты

1. **Открой «Конструктор форм».** В режиме Edit покажи три начальных поля. Скажи: «Форма строится из массива описаний. Я могу менять её во время работы приложения».
2. **Нажми «Добавить поле».** Измени название нового поля на «Возраст», тип — на number, включи обязательность. Покажи изменения в предпросмотре. В поле «Категория» добавь свой вариант выбора. Скажи: «FieldEditor меняет описание, DynamicField выбирает подходящий input».
3. **Покажи Undo / Redo.** Удали добавленное поле, нажми Undo — поле вернётся; Redo — снова удалится. Ещё раз Undo оставит его в форме. Скажи: «История хранит прошлое, настоящее и будущее состояние формы».
4. **Переключись в Preview и нажми Submit.** Покажи ошибки пустых обязательных полей. Заполни «Имя» — `Бекарыс`, введи `example` в «Email» и покажи подсказку с правильным форматом. Исправь адрес на `bekarys@example.com` и введи `20` в поле «Возраст». Нажми Submit и покажи объект результата. Скажи: «Ошибки проверяются по описанию каждого поля. При успешной отправке я получаю объект значений».
5. **Нажми «Очистить значения».** Значения, ошибки и результат очистятся, а структура сохранится. Undo позволяет восстановить предыдущие значения. Скажи: «RESET_FORM очищает заполнение созданной формы».
6. **Покажи внешний reducer.** Вернись в Edit. Под конструктором в блоке «Правило удаления» включи «Не удалять последнее поле», удали поля до одного и попробуй удалить оставшееся. Оно сохранится. Отключи правило и повтори удаление. Скажи: «Родитель переопределил только REMOVE_FIELD, остальные правила остались стандартными». Через Undo восстанови пример.
7. **Вверху страницы нажми «Примеры Input и ref».** Измени Controlled-поле: значение рядом обновится сразу. Измени Uncontrolled-поле: новое значение появится в подписи после «Прочитать DOM». Нажми «Focus search» — фокус перейдёт в поисковое поле. В CustomInput введи текст и нажми Get value, затем Clear и Focus. Скажи: «Здесь сравниваются два способа управления вводом и два способа работы через ref».

## Что важно для демонстрации

- В объекте результата ключом служит стабильный `id` поля, а не его редактируемое название. Два поля могут иметь одинаковую подпись, но их значения не перезапишут друг друга.
- Числовые непустые значения после успешного Submit становятся числами. Остальные значения остаются строками. Необязательное пустое поле допустимо.
- Смена структуры или значения делает прежний результат отправки неактуальным, поэтому он сбрасывается. После изменений нажми Submit ещё раз.
- «Очистить значения» сохраняет созданные поля; удаление полей выполняется отдельно.
- История включает изменения структуры, заполнения и сброс значений. Проверка ошибок и Submit не создают отдельный шаг Undo.
- Edit и Preview — режимы одного конструктора с общим состоянием, а не две независимые формы.
- Отдельные примеры Input и ref показывают устройство компонентов; их значения не добавляются в результат динамической формы.
- Кнопки истории недоступны, когда нечего отменять или повторять. Обновление страницы очищает историю.

## Проверка перед показом

```sh
npm test
npm run build:labs
npm run preview:labs
```

`npm test` запускает все проверки, включая [сценарии конструктора](../src/features/form-builder/__tests__/FormBuilder.test.jsx) и [проверки редьюсера](../src/features/form-builder/__tests__/formReducer.test.js). После сборки и запуска предпросмотра повтори действия на [странице №13](http://127.0.0.1:4174/form-builder).

## Короткий ответ преподавателю

> «В лабораторной №13 я сделал конструктор динамических форм. Можно добавлять и редактировать поля, смотреть результат и проверять заполнение. Общее состояние хранится в Context и изменяется через useReducer. Поведение можно расширить внешним reducer. Отдельно показаны Controlled и Uncontrolled Input, forwardRef и useImperativeHandle. Дополнительно реализованы Undo и Redo».
