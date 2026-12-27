# NOVA — ответы на 100 вопросов к защите

В папке `nova` запусти `npm run dev` и открой [магазин](http://127.0.0.1:5173/). Примеры ниже показывают, где темы №6–8 используются в итоговом проекте. Сначала покажи действие на сайте, затем открой связанный файл.

Порядок, нумерация и формулировки вопросов взяты из «Midterm - Домашнее задание 7_1326.docx». В исходнике у нескольких вопросов пропущены имена React-компонентов; вопрос сохранён как есть, а предполагаемый смысл явно пояснён в ответе. Теоретические альтернативы не выдаются за реализованные функции.

NOVA — учебный frontend-проект: каталог загружается из локального JSON по HTTP, вход и заказы демонстрационные. Регистрация показывает работу управляемых полей и валидации, а не создание защищённого серверного аккаунта.

## Модуль 1: Основы Web & React

### 1. Что такое SPA (Single Page Application) и чем оно отличается от MPA (Multi Page Application)?

В SPA браузер загружает одну HTML-страницу. При переходах React Router меняет её содержимое. В MPA браузер обычно получает новый документ при каждом переходе. В NOVA [BrowserRouter](../src/main.jsx) подключён над `App`, а [AppRoutes](../src/routes/AppRoutes.jsx) выбирает страницу по адресу.

### 2. Что такое Virtual DOM и как он работает в React?

Virtual DOM — описание интерфейса в памяти. React сравнивает результаты рендера и на этапе commit применяет нужные изменения к настоящему DOM. Это не полная перерисовка страницы при каждом клике и не гарантия, что React всегда быстрее любой ручной операции. Пример: изменение количества в [ProductCard](../src/components/product/ProductCard.jsx).

### 3. В чем разница между библиотекой и фреймворком?

Библиотека предоставляет инструменты для выбранной задачи; фреймворк задаёт более широкий каркас приложения и правила работы. React отвечает за интерфейс, а маршрутизацию мы подключаем отдельно. Покажи зависимости в [package.json](../package.json) и маршруты в [AppRoutes.jsx](../src/routes/AppRoutes.jsx).

### 4. Зачем нужен транспилятор Babel и сборщик Vite (или Webpack)?

Babel преобразует JSX и другую поддерживаемую конфигурацией JavaScript-синтаксическую запись. Vite запускает сервер разработки и собирает production-файлы; конкретные преобразователи зависят от его настроек и плагинов. В NOVA подключён React-плагин: [vite.config.js](../vite.config.js); команды находятся в [package.json](../package.json).

### 5. Что такое JSX? Во что транслируется JSX-код?

JSX — запись интерфейса внутри JavaScript, похожая на HTML. Сборщик превращает её в вызовы JavaScript-функций JSX runtime; в старом преобразовании это были вызовы React.createElement. Получаются описания React-элементов, а не готовая HTML-строка. Покажи разметку [Button](../src/components/common/Button.jsx).

### 6. Почему в JSX нужно использовать className вместо class?

В React для CSS-классов DOM-элемента используется prop className: `<button className="button">`. Это имя свойства в React DOM API. Само слово class в JavaScript используется также для объявления классов. Пример: [Button](../src/components/common/Button.jsx).

### 7. Зачем в JSX использовать htmlFor вместо for?

У label в JSX используется htmlFor, который связывает подпись с id поля: `<label htmlFor="email">`. В HTML в результате будет атрибут for. Нажатие на такую подпись фокусирует связанное поле. Найди label и input в [RegisterForm](../src/components/forms/RegisterForm.jsx).

### 8. Можно ли возвращать несколько соседних элементов из компонента без общей обертки?

В одном JSX-выражении соседние элементы надо объединить, например фрагментом `<>...</>`. Добавлять лишний div для этого не требуется. Компонент также может вернуть массив React-элементов, но элементам массива нужны стабильные ключи. Пример фрагмента в заголовке: [HomePage](../src/pages/Home/index.jsx).

### 9. Что такое React Fragment (`` или <>...) и зачем он нужен?

В исходном вопросе потеряно имя Fragment. React Fragment, записанный как `<Fragment>...</Fragment>` или `<>...</>`, группирует элементы без нового HTML-узла. Для key у фрагмента нужна полная форма `<Fragment key={id}>`. Пример фрагмента в heading ищи в [HomePage](../src/pages/Home/index.jsx).

### 10. Какое правило существует относительно наименования React-компонентов (с какой буквы)?

React распознаёт имя с заглавной буквы как компонент. Строчные JSX-теги, например `div`, обозначают встроенные элементы. Примеры NOVA — [ProductCard](../src/components/product/ProductCard.jsx) и [Header](../src/components/layout/Header.jsx).

## Модуль 2: Компоненты, Модули, Import / Export

### 11. В чем разница между функциональными и классовыми компонентами?

Функциональный компонент — функция, которая возвращает интерфейс и использует хуки. Классовый наследуется от React.Component и имеет render и методы жизненного цикла. В NOVA страницы функциональные, а [ErrorBoundary](../src/components/common/ErrorBoundary.jsx) — небольшой классовый компонент для перехвата ошибок рендера.

### 12. Что такое декомпозиция интерфейса и по каким критериям делить UI на компоненты?

Декомпозиция — разделение интерфейса на части с понятными задачами. В NOVA [ProductList](../src/components/product/ProductList.jsx) выводит список, [ProductCard](../src/components/product/ProductCard.jsx) показывает один товар, а [Header](../src/components/layout/Header.jsx) показывает общее количество товаров в корзине.

### 13. В чем разница между export default и именованным export const?

У модуля может быть один export default; при импорте ему можно дать любое имя без фигурных скобок. Именованных экспортов может быть много, их импортируют по имени: `import { Button } from "./ui"`. Сравни [ProductsPage](../src/pages/Products/index.jsx) и [ui.jsx](../src/components/ui.jsx).

### 14. Можно ли в одном файле делать и export default, и именованные экспорты?

Да. Один файл может иметь один default export и несколько именованных экспортов. В NOVA [Profile/index.jsx](../src/pages/Profile/index.jsx) экспортирует layout кабинета по умолчанию, а внутренние страницы — по именам. Их импортирует [AppRoutes.jsx](../src/routes/AppRoutes.jsx).

### 15. Как импортировать изображения и SVG-файлы в React-проект с помощью Vite?

Файл из src можно импортировать: `import imageUrl from "./assets/photo.svg"`, а затем передать URL в src у img. Файл из public доступен от корня сайта без import: `/images/hero-headphones.svg`. NOVA использует второй способ в [HeroSection](../src/components/home/HomeSections.jsx); импорт SVG как React-компонента требует отдельной настройки.

### 16. Что такое чистый компонент (Pure Component / Pure Function)?

Чистая функция при одинаковых входных данных возвращает одинаковый результат и не меняет внешние данные. Рендер компонента тоже должен быть чистым: без записи в хранилище или изменения props. Пример чистых вычислений: [getCartTotals и операции корзины](../src/lib/cart.js). React.PureComponent — отдельный классовый инструмент оптимизации, он здесь не используется.

### 17. Почему нельзя напрямую изменять DOM-дерево через document.getElementById в React без крайней необходимости?

React должен управлять тем DOM, который он создал. Ручное изменение текста или удаление узлов может разойтись с состоянием и нарушить обновления. Для фокуса и измерений допустим ref; пример — [Modal](../src/components/common/Modal.jsx). Единственный getElementById в [main.jsx](../src/main.jsx) находит корневой контейнер приложения.

### 18. Зачем нужна папка assets и чем она отличается от папки public?

assets внутри src — обычное название папки для ресурсов, импортируемых и обрабатываемых сборщиком. public копируется как есть и даёт стабильные URL от корня. В NOVA каталог загружается из [public/products.json](../public/products.json), изображения лежат в public/images. Папку src/assets не нужно создавать только ради названия.

### 19. Что такое «контейнерные» компоненты и компоненты «представления» (Smart vs Dumb / Presentational vs Container)?

Компонент-контейнер получает данные и связывает логику; компонент представления показывает полученные props. [ProductsPage](../src/pages/Products/index.jsx) читает URL и вызывает useCatalog, а [QuantitySelector](../src/components/ui.jsx) показывает количество и вызывает переданный onChange. Это удобное разделение ответственности, а не обязательные специальные типы React.

### 20. Как организовать файловую структуру React-проекта для масштабируемости?

В NOVA страницы лежат в `src/pages`, интерфейс в `src/components`, хуки в `src/hooks`, провайдеры в `src/context` и `src/state`. Дерево страниц смотри в [AppRoutes](../src/routes/AppRoutes.jsx), расчёты корзины в [cart.js](../src/lib/cart.js), запросы в [api.js](../src/services/api.js).

## Модуль 3: Props (Пропсы)

### 21. Что такое props в React и для чего они используются?

Props — данные и функции, которые дочерний компонент получает от родителя. [ProductList](../src/components/product/ProductList.jsx) передаёт в [ProductCard](../src/components/product/ProductCard.jsx) товар `product`, признак `favorite` и функции `onAdd`, `onFavorite`.

### 22. Являются ли props изменяемыми (mutable) или только для чтения (read-only)?

Props доступны только для чтения: нельзя изменять переданный объект или массив прямо в ребёнке. Чтобы изменить данные, ребёнок вызывает callback, а родитель обновляет своё состояние. Пример: [QuantitySelector](../src/components/ui.jsx) вызывает onChange вместо присваивания quantity.

### 23. Что такое деструктуризация props и в чем ее преимущество?

Деструктуризация достаёт поля объекта в отдельные переменные. [ProductCard](../src/components/product/ProductCard.jsx) получает `product` из props. Внутри `const { name: title, description, image: imageUrl, price } = product` даёт короткие имена для разметки.

### 24. Как передать функцию в качестве props от родителя к дочернему компоненту?

Родитель передаёт ссылку на функцию: `<QuantitySelector onChange={setQuantity} />`. Ребёнок вызывает её при действии пользователя, например `onChange(quantity + 1)`. Покажи [QuantitySelector](../src/components/ui.jsx) и его использование в [ProductCard](../src/components/product/ProductCard.jsx). Не вызывай функцию сразу при передаче prop.

### 25. Что такое props.children и когда его стоит применять?

children — содержимое между открывающим и закрывающим тегами компонента. Например, `<Container><h1>NOVA</h1></Container>` позволяет контейнеру обернуть разное содержимое одним стилем. Реализации Container, Button и Modal находятся в [ui.jsx](../src/components/ui.jsx).

### 26. Как установить значения по умолчанию для props (default props / ES6 default values)?

Значение по умолчанию применяется, если prop пропущен или равен `undefined`. В [Button](../src/components/common/Button.jsx) это `variant = "primary"` и `type = "button"`, в [Container](../src/components/ui.jsx) — `maxWidth = 1280`. Явное `null` остаётся `null`.

### 27. Что такое Prop Drilling и почему это считается антипаттерном при глубокой вложенности?

Prop drilling — передача данных через несколько уровней компонентов, которым самим эти данные не нужны. На небольшой глубине props удобны; длинная цепочка усложняет изменения. Общую корзину NOVA получают через [useCart](../src/context/CartContext.jsx), а обычные подписи по-прежнему передают через props.

### 28. Можно ли передать React-компонент в качестве props другому компоненту?

Да: можно передать готовый React-элемент, например `icon={<Heart />}`, или сам тип компонента, который ребёнок затем отрендерит. В NOVA [MainLayout](../src/components/layout/MainLayout.jsx) передаёт элементы иконок внутри socialLinks, а [Footer](../src/components/layout/Footer.jsx) показывает их.

### 29. Как передать объект или массив через props?

В JSX фигурные скобки позволяют передать объект или массив. В [ProductsPage](../src/pages/Products/index.jsx) список получает `products={products}`, а [ProductList](../src/components/product/ProductList.jsx) передаёт каждой карточке `product={product}`. Полученные значения изменять напрямую нельзя.

### 30. Что такое условный рендеринг компонентов на основе props?

Компонент может показывать разный интерфейс по prop: `isDisabled` отключает кнопку, `isOpen` управляет окном. В [Modal](../src/components/common/Modal.jsx) при закрытом окне возвращается null; в Button prop меняет disabled. Это условный рендеринг и условные атрибуты.

## Модуль 4: Состояние components (useState)

### 31. Что такое состояние (state) в React и чем оно отличается от props?

State — собственные данные компонента, которые React сохраняет между рендерами. Props приходят от родителя. У карточки название приходит через props, а выбранное количество хранится в state: [ProductCard](../src/components/product/ProductCard.jsx).

### 32. Какой синтаксис имеет хук useState?

`const [quantity, setQuantity] = useState(1);`: первая переменная — текущее значение, вторая — функция обновления, аргумент — начальное значение. Такой state есть в [ProductCard](../src/components/product/ProductCard.jsx). useState вызывают на верхнем уровне компонента или своего хука.

### 33. Почему нельзя изменять переменную состояния напрямую (state = newValue)?

Обычное присваивание не сообщает React о необходимости нового рендера; const также нельзя переназначить. Нужно вызвать setter, например `setQuantity(2)`. Объекты и массивы обновляем новыми значениями. Пример: [ProductCard](../src/components/product/ProductCard.jsx) и [CartProvider](../src/context/CartContext.jsx).

### 34. Как работает асинхронное обновление состояния в React?

Setter ставит обновление в очередь. В текущем обработчике переменная хранит значение из текущего рендера, в следующем появится новое значение. Открой [FavoritesProvider](../src/state/StoreProviders.jsx) и найди `setFavoriteIds((previous) => ...)`.

### 35. Что такое "batching" (пакетирование) обновлений состояния в React 18?

Batching — объединение нескольких обновлений state в один рендер, когда это возможно. При современном createRoot React автоматически группирует многие обновления, в том числе из асинхронных обработчиков. Это уменьшает лишнюю работу. Вход через createRoot показан в [main.jsx](../src/main.jsx); не следует считать каждый setter отдельной перерисовкой.

### 36. Когда нужно передавать функцию в setState (например, setCount(prev => prev + 1))?

Когда результат зависит от прежнего состояния, передай setter функцию. В [FavoritesProvider](../src/state/StoreProviders.jsx) обновление `setFavoriteIds((previous) => ...)` получает актуальный список и добавляет или убирает ID. Для корзины [CartProvider](../src/context/CartContext.jsx) использует `useReducer` и `dispatch`.

### 37. Что такое ленивая инициализация useState (useState(() => getInitialData())) и зачем она нужна?

`useState(() => getInitialData())` передаёт функцию вычисления начального значения, чтобы не запускать её на каждом рендере. В development StrictMode чистая функция-инициализатор может быть вызвана дополнительно для проверки. Реальный пример ленивой инициализации ширины: [useWindowWidth](../src/hooks/useBrowser.js).

### 38. Как правильно обновлять объект в useState, не теряя старые поля?

Создаём новый объект и сохраняем прежние поля: `setForm(prev => ({ ...prev, name: nextName }))`. Для вложенных объектов копируем также изменяемую ветку. Найди общий обработчик полей в [RegisterForm](../src/components/forms/RegisterForm.jsx).

### 39. Как правильно обновлять массив в useState (добавление, удаление, фильтрация, замена элемента)?

Для добавления создаём `[...items, newItem]`, для удаления — filter, для замены элемента — map. Не используем push/splice для изменения самого массива состояния. NOVA применяет эти подходы в [операциях корзины](../src/lib/cart.js) и [FavoritesProvider](../src/state/StoreProviders.jsx).

### 40. Что такое контролируемый компонент (Controlled Component) на примере формы?

Для управляемого поля значение хранит React. В [RegisterForm](../src/components/forms/RegisterForm.jsx) email получает `value={form.email}`, а radio и checkbox получают `checked`. Изменение вызывает `handleChange` через `onChangeEvent` в [Input](../src/components/common/Input.jsx).

## Модуль 5: Списки, Ключи (Keys) и Условный рендеринг

### 41. Как в JSX отрендерить массив данных (какой метод массива используется)?

Метод `map` превращает элементы массива в JSX. В [ProductList](../src/components/product/ProductList.jsx) на каждый товар создаётся `ProductCard` с ключом `key={product.id}`.

### 42. Что такое атрибут key и зачем он нужен React при рендеринге списков?

key помогает React определить, какой элемент списка остался тем же при добавлении, удалении или сортировке. Он должен быть стабильным и уникальным среди соседних элементов; отдельным обычным prop он не передаётся. В [ProductList](../src/components/product/ProductList.jsx) это product.id.

### 43. Почему использование индекса массива (index) в качестве key является плохой практикой?

Индекс меняется при перестановке или удалении элементов. React может связать локальное состояние с другим товаром. Поэтому товары используют ID. Индекс допустим для неизменяемых позиций, например пяти звёзд рейтинга в [ui.jsx](../src/components/ui.jsx); список товаров смотри в [ProductList](../src/components/product/ProductList.jsx).

### 44. Что произойдет, если не указать key при рендеринге списка через .map()?

В development React выдаст предупреждение о ключах. Сопоставление элементов при изменении списка будет менее надёжным и может переносить локальное состояние не туда. В [ProductList](../src/components/product/ProductList.jsx) явно указан key={product.id}.

### 45. Какие есть способы условного рендеринга в JSX (тернарный оператор, логическое И &&, if/else)?

Можно вернуть разные JSX через if/else, выбрать между двумя выражениями тернарным оператором или показать элемент через `condition && element`. В [ProductsPage](../src/pages/Products/index.jsx) выбирается ошибка, загрузка, список или пустое состояние.

### 46. В чем подвох использования condition && , если condition равен 0 или NaN?

Оператор && возвращает исходное ложное значение, а не обязательно false. Поэтому `items.length && <List />` при пустом массиве может показать 0; NaN тоже не стоит отдавать в разметку. Используй `items.length > 0 && <List />` или тернарный оператор. Сравни с явными ветками в [каталоге](../src/pages/Products/index.jsx).

### 47. Как рендерить элементы по условию "switch-case" или через объект сопоставлений?

В switch выбирают JSX по значению статуса, либо получают компонент или подпись из объекта соответствий. Для неизвестного значения нужен fallback. В NOVA похожий объект соответствий URL → заголовок вкладки находится в [RouteEffects](../src/components/layout/MainLayout.jsx); отдельный switch ради примера не добавлялся.

### 48. Как скрыть элемент визуально через CSS и как полностью извлечь его из DOM в React?

`display: none` скрывает элемент, но оставляет его в DOM; `visibility: hidden` ещё и сохраняет его место в раскладке. Если компонент возвращает null или исключён условием, его DOM-узлов нет. Пример — закрытый [Modal](../src/components/common/Modal.jsx).

### 49. Что такое условные классы (conditional classNames) и как их формировать?

Это CSS-классы, выбранные по состоянию или props: `className={active ? "active" : ""}`. Они позволяют подсветить категорию или текущую страницу. В NOVA [Navigation](../src/components/layout/Header.jsx) получает isActive от NavLink.

### 50. Как отрендерить список с учетом фильтрации и сортировки без лишних повторных вычислений?

Фильтрацию и сортировку можно вынести в чистую функцию, а её результат кешировать useMemo по зависимостям. Сначала важны корректность и небольшая стоимость вычислений; кеширование не нужно везде. В NOVA [useCatalog](../src/hooks/useCatalog.js) вызывает [selectCatalog](../src/lib/catalog.js) внутри useMemo.

## Модуль 6: Жизненный цикл и Побочные эффекты (useEffect)

### 51. Что такое побочные эффекты (Side Effects) в React и приведите 3 примера?

Побочный эффект — взаимодействие с чем-то вне вычисления JSX. В NOVA [useFetch](../src/hooks/useFetch.js) получает данные, [CartProvider](../src/context/CartContext.jsx) записывает корзину в `localStorage`, а [RouteEffects](../src/components/layout/MainLayout.jsx) меняет `document.title`.

### 52. Из каких основных фаз состоит жизненный цикл компонента?

Основные фазы: mounting — компонент появился, updating — обновился, unmounting — удалён. useEffect синхронизирует внешние действия после commit, а cleanup убирает подписки и таймеры. В [Modal](../src/components/common/Modal.jsx) можно показать установку и снятие обработчика клавиатуры.

### 53. Как запустить useEffect только один раз — при монтировании компонента (Mounting)?

Для эффекта без реактивных зависимостей используют `useEffect(() => { ...; return cleanup; }, [])`. Это запуск при каждом монтировании, а не обещание «ровно один раз навсегда». StrictMode в development делает дополнительный цикл setup/cleanup. Пример: подписка на размер окна в [useBrowser](../src/hooks/useBrowser.js).

### 54. Что произойдет, если не передать массив зависимостей в useEffect?

Без массива зависимостей эффект запускается после каждого завершённого рендера компонента. Если он каждый раз меняет состояние, возможен цикл. В [CartProvider](../src/context/CartContext.jsx) запись зависит от `[cartItems]`.

### 55. Как заставить useEffect срабатывать при изменении конкретного состояния или пропса?

В массив зависимостей включают реактивные значения, которые читает эффект. Например, [CartProvider](../src/context/CartContext.jsx) записывает корзину при монтировании и изменениях `[cartItems]`. В [useFetch](../src/hooks/useFetch.js) запрос зависит от адреса и номера попытки.

### 56. Зачем нужна функция очистки (Cleanup function) в useEffect и когда она вызывается?

Cleanup — функция, которую возвращает эффект. React вызывает её перед новым запуском с изменившимися зависимостями и при размонтировании. [useDebounce](../src/hooks/useDebounce.js) убирает таймер, [useFetch](../src/hooks/useFetch.js) отменяет запрос.

### 57. Напишите пример функции очистки для setInterval или addEventListener.

Пример: `useEffect(() => { const id = setInterval(tick, 1000); return () => clearInterval(id); }, []);`, если tick — стабильная внешняя функция. Для события аналогично возвращаем removeEventListener с той же функцией. Реальный интервал и cleanup — в [SaleBanner](../src/components/home/HomeSections.jsx).

### 58. Почему возникает бесконечный цикл перерендеров в useEffect и как его избежать?

Цикл возникает, когда эффект меняет state, а это снова меняет его зависимость — например новый объект создаётся на каждом рендере. Убираем ненужный эффект, вычисляем производные данные при рендере и правильно задаём зависимости. В [CartProvider](../src/context/CartContext.jsx) сумма вычисляется из корзины, а не синхронизируется отдельным setter.

### 59. Что такое Race Condition (гонка запросов) при сетевых запросах и как её предотвратить через AbortController?

Когда старый ответ приходит позже нового, он может перезаписать свежие данные. [useFetch](../src/hooks/useFetch.js) создаёт `AbortController`, передаёт `signal` в [requestJson](../src/services/api.js), вызывает `abort()` при очистке и проверяет актуальность ответа.

### 60. В чем разница между useEffect и useLayoutEffect?

`useEffect` выполняется после обновления DOM и обычно позволяет браузеру сначала показать экран. `useLayoutEffect` выполняется до отрисовки. В [ProductsPage](../src/pages/Products/index.jsx) он синхронизирует `pendingParams.current` с параметрами адреса, а обычный эффект корректирует номер страницы каталога.

## Модуль 7: Формы и Работа с данными

### 61. В чем разница между контролируемыми (Controlled) и неконтролируемыми (Uncontrolled) инпутами?

У controlled input значение хранит React через value/checked и onChange. У uncontrolled input текущее значение хранит DOM; его читают через ref или FormData, начальное задают defaultValue/defaultChecked. Регистрация NOVA специально полностью управляемая: [RegisterForm](../src/components/forms/RegisterForm.jsx).

### 62. Что такое useRef и как получить доступ к DOM-элементу с его помощью?

useRef возвращает объект с полем current, сохраняемый между рендерами; изменение current само не вызывает рендер. Передав ref элементу, можно вызвать `ref.current?.focus()`. В NOVA [MainLayout](../src/components/layout/MainLayout.jsx) фокусирует основное содержимое после перехода, а [Modal](../src/components/common/Modal.jsx) управляет фокусом окна.

### 63. Как обработать изменение нескольких полей формы с помощью единого обработчика handleChange?

Дать полям name, прочитать `event.target.name` и value, затем обновить нужное поле: `setForm(prev => ({ ...prev, [name]: value }))`. Checkbox требует checked и обновления массива выбранных значений. Общий обработчик расположен в [RegisterForm](../src/components/forms/RegisterForm.jsx).

### 64. Зачем вызывать e.preventDefault() при отправке формы (onSubmit)?

preventDefault отменяет стандартную отправку HTML-формы с переходом или перезагрузкой. После этого мы сами проверяем данные и меняем интерфейс. Покажи handleSubmit в [RegisterForm](../src/components/forms/RegisterForm.jsx).

### 65. Как валидировать форму на стороне клиента перед отправкой?

Перед отправкой проверяем данные, собираем объект ошибок по именам полей и показываем сообщения рядом с ними. Если ошибок нет, показываем результат. Правила регистрации выделены в [registration.js](../src/lib/registration.js), отображение — в [RegisterForm](../src/components/forms/RegisterForm.jsx).

### 66. Как хранить и обновлять данные сложного объекта формы в useState?

Храним объект в useState и обновляем его копию: `setForm(prev => ({ ...prev, [name]: value }))`. Массив skills обновляется новым массивом; предыдущий объект не мутируем. Реализация: [RegisterForm](../src/components/forms/RegisterForm.jsx).

### 67. Как реализовать Debounce для ввода в поле поиска?

[useDebounce](../src/hooks/useDebounce.js) ставит таймер и отменяет предыдущий при каждом вводе. Через 500 мс тишины [№4](../labs/04-effects/useCatalog.js) меняет адрес GET-запроса, а [итоговый каталог](../src/hooks/useCatalog.js) фильтрует уже загруженный список.

### 68. Как показать пользователю статус отправки формы (loading / success / error)?

Храним статус или связанные состояния: во время реального ожидания показываем loading, при ошибке — объяснение, при успехе — результат. В [RegisterForm](../src/components/forms/RegisterForm.jsx) отправка локальная и синхронная, поэтому есть ошибки и успешный блок, без искусственного ожидания сервера. Реальный loading загрузки данных показывает [ProductsPage](../src/pages/Products/index.jsx).

### 69. В чем преимущество синхронизации состояния формы с localStorage?

В `localStorage` можно хранить несекретный черновик, чтобы не потерять ввод при обновлении страницы. NOVA не сохраняет черновик регистрации и пароль. Для темы и избранного проект использует [useStoredState](../src/hooks/useStoredState.js).

### 70. Что такое синтетические события (SyntheticEvent) в React?

SyntheticEvent — объект события React с привычными свойствами target, currentTarget и методом preventDefault. Он обеспечивает согласованный API обработчиков React. Например onChange и onSubmit в [RegisterForm](../src/components/forms/RegisterForm.jsx) получают такое событие.

## Модуль 8: Глобальное состояние (Context API)

### 71. Проблему чего решает React Context API?

Без Context пришлось бы передавать корзину через компоненты, которым она не нужна. Нажми «В корзину» в [каталоге](http://127.0.0.1:5173/products). [ProductList](../src/components/product/ProductList.jsx) добавляет товар через `useCart()`, а [Header](../src/components/layout/Header.jsx) читает из той же корзины `totalCount`. Число в шапке меняется сразу.

### 72. Какие три основных элемента входят в работу с Context API (createContext, Provider, useContext)?

`createContext` создаёт контекст. `Provider` даёт его значение всем компонентам ниже. `useContext` читает значение ближайшего провайдера. Покажи `CartContext` и `CartContext.Provider` в [CartContext.jsx](../src/context/CartContext.jsx), затем вызов `useContext` в [useRequiredContext.js](../src/context/useRequiredContext.js).

### 73. Как передать и состояние, и функции для его изменения через Context Provider?

Собери состояние и функции в один объект. В [CartProvider](../src/context/CartContext.jsx) объект `value` содержит `cartItems`, `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart` и итоги. Через `<CartContext.Provider value={value}>` он доступен и [списку товаров](../src/components/product/ProductList.jsx), и [корзине](../src/pages/Cart/index.jsx).

### 74. Что такое пользовательский хук для Context?

`useCart()` — собственный хук для доступа к корзине. Он вызывает [useRequiredContext](../src/context/useRequiredContext.js) с `CartContext`. Если провайдера нет, хук сообщает об ошибке. Покажи конец файла [CartContext.jsx](../src/context/CartContext.jsx).

### 75. Какова проблема производительности при использовании Context API и как ее минимизировать?

При изменении value обновляются компоненты, которые читают этот контекст, даже если им нужна лишь часть объекта. Поэтому разделяем независимые контексты, стабилизируем подходящие объекты через useMemo и функции через useCallback. В [провайдерах NOVA](../src/state/StoreProviders.jsx) темы, корзина и профиль разделены. [Справка React](https://react.dev/reference/react/useContext).

### 76. Можно ли использовать несколько контекстов (Multi-Provider) в одном приложении?

Да. Провайдеры можно вкладывать друг в друга, каждый отвечает за свои данные. В NOVA StoreProviders объединяет Theme, Auth, Cart, Favorites и Toast; отдельно есть OrdersProvider. Посмотри [StoreProviders.jsx](../src/state/StoreProviders.jsx) и их подключение в [App.jsx](../src/App.jsx).

### 77. Чем Context API отличается от специализированных стейт-менеджеров (Redux Toolkit, Zustand)?

Context — встроенный механизм передачи значения; состояние обычно хранится отдельно через useState или useReducer. Redux Toolkit и Zustand предоставляют готовую организацию хранилища и дополнительные средства подписок/обновления. NOVA использует небольшой набор [контекстов](../src/state/StoreProviders.jsx); эти библиотеки не подключены и не требуются заданиями.

### 78. Что происходит с дочерним компонентом, использующим useContext, при изменении значения в Provider?

Компонент, читающий контекст, получает новое значение и рендерится снова, когда value изменилось по сравнению Object.is. memo не блокирует обновления прочитанного контекста. В NOVA при изменении корзины обновляется количество в [Header](../src/components/layout/Header.jsx). [Справка React](https://react.dev/reference/react/useContext).

### 79. Как инициализировать значение контекста из localStorage?

[CartProvider](../src/context/CartContext.jsx) при создании состояния читает `nova.cart.v2` через `loadCart`. [AuthProvider](../src/context/AuthContext.jsx) читает `nova.session` внутри `useEffect`. Пока `session === undefined`, флаг `isRestoring` удерживает [ProtectedRoute](../src/routes/ProtectedRoute.jsx) от преждевременного перехода на страницу входа.

### 80. В каких сценариях применения стоит выбрать useState + props, а в каких — Context API?

useState + props подходят для ближайших компонентов: количество внутри одной карточки, состояние формы. Context нужен многим удалённым частям интерфейса: тема, пользователь, корзина. Сравни [ProductCard](../src/components/product/ProductCard.jsx), [RegisterForm](../src/components/forms/RegisterForm.jsx) и [CartProvider](../src/context/CartContext.jsx).

## Модуль 9: Маршрутизация (React Router v6+)

### 81. Что такое Client-Side Routing и как он работает без перезагрузки страницы?

Client-side routing меняет адрес через историю браузера и выбирает нужный React-компонент без загрузки нового HTML-документа. Для прямого открытия вложенного URL серверу нужен возврат SPA-оболочки. В NOVA маршрутизация подключена в [main.jsx](../src/main.jsx), пути описаны в [AppRoutes.jsx](../src/routes/AppRoutes.jsx).

### 82. Зачем нужен компонент `` и где он должен располагаться?

В исходнике имя компонента пропущено; по теме речь о BrowserRouter. Он подключает маршрутизатор к History API браузера и создаёт контекст для Link, Routes и хуков. Его располагают выше компонентов, использующих роутер. В NOVA он оборачивает App в [main.jsx](../src/main.jsx).

### 83. В чем разница между компонентами и?

По соседним вопросам здесь предполагаются `Link` и `NavLink`. `Link` открывает другую страницу внутри сайта, а `NavLink` дополнительно сообщает `isActive`. В NOVA [ProductCard](../src/components/product/ProductCard.jsx) использует `Link`, а [Header](../src/components/layout/Header.jsx) — `NavLink`.

### 84. Как задать стили для активной ссылки в ``?

В исходнике пропущено NavLink. Передаём функцию в className: `({ isActive }) => isActive ? "nav-link active" : "nav-link"`. CSS класса active показывает текущий раздел. Реализация — [Navigation](../src/components/layout/Header.jsx).

### 85. Как получить параметры строки адреса (URL Params) с помощью хука useParams()?

В [AppRoutes](../src/routes/AppRoutes.jsx) маршрут товара записан как `/products/:id`. Открой [Sony WH-CH720N](http://127.0.0.1:5173/products/sony-wh-ch720n). На [странице товара](../src/pages/ProductDetails/index.jsx) `const { id } = useParams()` даёт строку `sony-wh-ch720n`.

### 86. Как работать с Query-параметрами (?sort=asc&page=2) через хук useSearchParams()?

`const [params, setParams] = useSearchParams()` читает и обновляет параметры после ?. В NOVA q — поиск, category — категория, sort — сортировка, page — номер страницы. Открой [ProductsPage](../src/pages/Products/index.jsx), измени фильтр и скопируй URL: он хранит выбранные настройки.

### 87. Для чего нужен хук useNavigate() и приведите пример его использования после отправки формы.

useNavigate возвращает функцию перехода из обработчика: `navigate("/profile")`. Это удобно после успешной формы; для обычной ссылки лучше Link. В NOVA [LoginPage](../src/pages/Login/index.jsx) переводит в кабинет или возвращает на страницу, ради которой потребовался вход; [CheckoutPage](../src/pages/CheckoutPage.jsx) ведёт к заказам.

### 88. Что такое вложенные маршруты (Nested Routes) и для чего используется компонент ``?

Вложенные Route описывают страницы внутри общего маршрута. Outlet — место, где отображается совпавшая дочерняя страница. В NOVA [MainLayout](../src/components/layout/MainLayout.jsx) оставляет общие шапку и подвал, а [ProfileLayout](../src/pages/Profile/index.jsx) имеет свой Outlet для orders/settings. Дерево — в [AppRoutes.jsx](../src/routes/AppRoutes.jsx). [Справка React Router](https://reactrouter.com/start/declarative/routing).

### 89. Как обработать 404 ошибку (несуществующий маршрут) в React Router?

Добавляем Route с path="*" и компонентом NotFoundPage. Он показывает понятное сообщение и ссылку на главную, если ни один подходящий путь не найден. Реализации: [AppRoutes.jsx](../src/routes/AppRoutes.jsx), [NotFoundPage](../src/pages/NotFound/index.jsx). Это интерфейс 404; HTTP-статус статической SPA может оставаться 200.

### 90. Как реализовать защищенный маршрут (Protected Route) для авторизованных пользователей?

[ProtectedRoute](../src/routes/ProtectedRoute.jsx) ждёт завершения проверки сессии в [AuthProvider](../src/context/AuthContext.jsx). Гость переходит через `Navigate` на `/login`, вошедший видит `children`. В [AppRoutes](../src/routes/AppRoutes.jsx) защищены `/checkout` и `/profile` с дочерними страницами. Это учебный вход на клиенте.

## Модуль 10: Архитектура, Оптимизация и UI/UX

### 91. Что такое кастомные хуки (Custom Hooks) и какие правила их создания существуют (префикс use)?

Кастомный хук — функция, которая переиспользует логику с React-хуками; её имя начинается с use. Хуки вызывают на верхнем уровне компонента или другого хука, не внутри условий и циклов. Примеры NOVA: [useCatalog](../src/hooks/useCatalog.js), [useWindowWidth](../src/hooks/useBrowser.js), [useCart](../src/context/CartContext.jsx).

### 92. В чем разница между обработкой ошибок через Error Boundaries и обычной защитой по условию?

Условие вроде `if (!product)` обрабатывает ожидаемое отсутствие данных. Error Boundary показывает резервный интерфейс при ошибке рендера вложенного компонента; он не ловит автоматически ошибки обработчиков событий и обычных асинхронных задач. Сравни [ProductDetailsPage](../src/pages/ProductDetails/index.jsx), [ErrorBoundary](../src/components/common/ErrorBoundary.jsx) и try/catch в [useFetch](../src/hooks/useFetch.js).

### 93. Что такое Скелетоны (Skeletons) и Спиннеры (Loaders) и почему они важны для UX?

Скелетон повторяет примерную форму содержимого, спиннер обозначает ожидание. Пока загружается [каталог](../src/pages/Products/index.jsx), [Loader](../src/components/common/Loader.jsx) показывает восемь силуэтов карточек и сообщает о загрузке через `role="status"`.

### 94. Что такое "Lifting State Up" (подъем состояния) и когда его нужно применять?

Подъём состояния — перенос общего для нескольких детей значения к их ближайшему подходящему предку. Дети получают значение и callbacks через props. В NOVA [ProductCard](../src/components/product/ProductCard.jsx) хранит quantity и передаёт его в QuantitySelector, а кнопка добавления использует то же количество.

### 95. В чем разница между глубоким и неглубоким копированием объектов/массивов при обновлении state?

Неглубокая копия `[...array]` или `{...object}` создаёт новый верхний уровень, но вложенные объекты остаются общими. Поэтому при изменении вложенного объекта надо скопировать и эту ветку. Полная глубокая копия не нужна при каждом обновлении. Пример целевого копирования элементов: [cart.js](../src/lib/cart.js).

### 96. Как реализовать темную и светлую тему сайта с помощью CSS-переменных и React Context?

ThemeContext хранит выбранное оформление и функции изменения. Эффект выставляет data-theme на корневом элементе, а CSS-переменные задают цвета. В NOVA дополнительно поддерживается тема устройства через matchMedia. Покажи [ThemeProvider](../src/state/StoreProviders.jsx) и [styles.css](../src/styles.css).

### 97. Зачем нужны memo, useMemo и useCallback (базовое понятие оптимизации перерендеров)?

`memo` позволяет пропустить рендер [ProductCard](../src/components/product/ProductCard.jsx) при тех же props. `useCallback` сохраняет функцию добавления в [ProductList](../src/components/product/ProductList.jsx). `useMemo` сохраняет результат фильтрации в [useCatalog](../src/hooks/useCatalog.js) до изменения зависимостей.

### 98. Что такое строгий режим (``) и почему эффекты срабатывают дважды в режиме разработки?

В исходнике потеряно имя StrictMode. Это проверки React в development: дополнительные вызовы чистых функций и цикл setup/cleanup эффектов помогают найти ошибки и забытые очистки. Это не двойная работа эффектов в production. NOVA включает React.StrictMode в [main.jsx](../src/main.jsx).

### 99. Как грамотно организовать обработку пустых состояний (Empty States) в каталогах или корзине?

Пустое состояние должно объяснить ситуацию и предложить действие: очистить поиск, перейти в каталог, добавить товары. Оно отличается от ошибки загрузки. В NOVA есть отдельные варианты в [ProductsPage](../src/pages/Products/index.jsx) и [CartPage](../src/pages/Cart/index.jsx).

### 100. Какие критерии чистого кода (Clean Code) вы применяли при создании своего семестрового проекта?

Понятные имена, одна ответственность компонента, повторное использование UI, чистые функции вычислений, неизменяемые обновления, cleanup эффектов и обработка ошибок. Примеры: [registration.js](../src/lib/registration.js), [cart.js](../src/lib/cart.js), [MainLayout](../src/components/layout/MainLayout.jsx). Отсутствие предупреждений подтверждают проверкой приложения, а не только красивой структурой папок.

## Демонстрация на защите за 7–9 минут

1. На главной назови тему проекта, открой каталог и покажи изменение адреса без полной перезагрузки. В коде открой BrowserRouter и дерево маршрутов.
2. Выбери категорию, напиши часть названия и поменяй сортировку. Скопируй URL и открой его снова: фильтры должны восстановиться. Покажи useSearchParams.
3. Открой Sony WH-CH720N. Объясни `/products/:id` и `useParams`. Нажми «Добавить в корзину» и покажи, что счётчик шапки обновился через Context.
4. Выйди из профиля и открой `/checkout`. Покажи перенаправление на вход, затем возврат после входа. Объясни isRestoring и Navigate.
5. В кабинете перейди между заказами и настройками. Объясни вложенные маршруты и Outlet. Введи несуществующий URL и покажи 404.
6. На `/register` отправь пустую форму, затем исправь поля. Проверь несколько checkbox, один radio, select и textarea. Отправь корректно, покажи «Данные пользователя» и сброс.
7. Переключи тему, обнови страницу и покажи сохранённые допустимые данные. В коде найди эффект localStorage и cleanup таймера уведомления.
8. Покажи мобильную ширину, пустой поиск и загрузку каталога. Заключи, что проект объединяет props, state, effects, Context и Router в одной предметной области.

Выполни `npm test`, чтобы показать результаты текущего запуска. Для ранних примеров №4, №5 и сравнения 36 и 1000 товаров в №9 во втором терминале запусти `npm run labs` и открой [историю проекта](http://127.0.0.1:5174/labs).
