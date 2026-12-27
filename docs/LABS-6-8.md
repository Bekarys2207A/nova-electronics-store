# NOVA — лабораторные работы 6–8

Лабораторные №6–8 продолжают существующий магазин NOVA. №6 добавляет страницы и маршрутизацию, №7 объединяет изученные технологии в итоговый проект, №8 добавляет управляемую регистрационную форму. Ниже указаны требования, места в коде и действия для демонстрации.

В папке `nova` выполни `npm run dev`. [Каталог](http://127.0.0.1:5173/products), [профиль](http://127.0.0.1:5173/profile) и [регистрация](http://127.0.0.1:5173/register) входят в основной магазин. Для проверки сборки выполни `npm run build`, затем `npm run preview` и открой [NOVA на порту 4173](http://127.0.0.1:4173/).

## Как устроены страницы

| Адрес | Назначение | Основной файл |
| --- | --- | --- |
| `/` | Главная, витрина NOVA, переход в каталог | [Home/index.jsx](../src/pages/Home/index.jsx) |
| `/products` | Полный каталог, поиск, фильтры, сортировка и страницы | [Products/index.jsx](../src/pages/Products/index.jsx) |
| `/favorites` | Избранные товары с теми же инструментами каталога | [Favorites/index.jsx](../src/pages/Favorites/index.jsx) |
| `/products/:id` | Отдельная страница товара | [ProductDetails/index.jsx](../src/pages/ProductDetails/index.jsx) |
| `/about` | О проекте NOVA | [AboutPage.jsx](../src/pages/AboutPage.jsx) |
| `/cart` | Общая корзина, доступная также гостю | [Cart/index.jsx](../src/pages/Cart/index.jsx) |
| `/login` | Вход в учебный профиль | [Login/index.jsx](../src/pages/Login/index.jsx) |
| `/register` | Регистрационная анкета и её результат | [Register/index.jsx](../src/pages/Register/index.jsx) |
| `/checkout` | Оформление демо-заказа после входа | [CheckoutPage.jsx](../src/pages/CheckoutPage.jsx) |
| `/profile` | Обзор личного кабинета после входа | [Profile/index.jsx](../src/pages/Profile/index.jsx) |
| `/profile/orders` | Вложенная страница демо-заказов | [Profile/index.jsx](../src/pages/Profile/index.jsx) |
| `/profile/settings` | Вложенная страница настроек темы | [Profile/index.jsx](../src/pages/Profile/index.jsx) |
| Любой неизвестный путь | Страница 404 с возвратом | [NotFound/index.jsx](../src/pages/NotFound/index.jsx) |

[main.jsx](../src/main.jsx) включает `BrowserRouter`, [App.jsx](../src/App.jsx) подключает общие провайдеры, [AppRoutes.jsx](../src/routes/AppRoutes.jsx) связывает адреса и страницы. Старые ссылки `/catalog` и `/product/:id` перенаправляют на `/products` и `/products/:id`.

Если преподаватель попросит показать ранние версии №2–5, во втором терминале выполни `npm run labs` и открой [историю проекта](http://127.0.0.1:5174/labs).

## Лабораторная №6 — React Router

| № | Требование задания | Реализация NOVA | Что показать |
| --- | --- | --- | --- |
| 1 | Библиотека react-router-dom, BrowserRouter, Routes и Route | Зависимость в [package.json](../package.json), BrowserRouter в [main.jsx](../src/main.jsx), дерево маршрутов в [AppRoutes.jsx](../src/routes/AppRoutes.jsx) | Перейти между `/`, `/products`, `/about`; адрес меняется вместе с содержимым |
| 2 | Несуществующий путь, wildcard `*`, страница 404 и возврат | Последний маршрут в [AppRoutes.jsx](../src/routes/AppRoutes.jsx), [NotFoundPage](../src/pages/NotFound/index.jsx) | Ввести `/unknown-nova-page`, нажать кнопку возврата на главную |
| 3 | Link, NavLink, активная ссылка меню | [Header.jsx](../src/components/layout/Header.jsx) использует `NavLink`, [ProductCard.jsx](../src/components/product/ProductCard.jsx) использует `Link` | Открой каталог и «О NOVA». Покажи подсветку раздела и переход без перезагрузки |
| 4 | Динамический маршрут `:id`, чтение useParams, выбор данных | `/products/:id` в [AppRoutes.jsx](../src/routes/AppRoutes.jsx), `useParams` и поиск товара в [ProductDetailsPage](../src/pages/ProductDetails/index.jsx) | Открыть `/products/sony-wh-ch720n`, затем другой товар; показать разные названия, цены и характеристики |
| 5 | Поиск, категория, сортировка в URL через useSearchParams | Чтение и обновление `q`, `category`, `sort`, `page` в [ProductsPage](../src/pages/Products/index.jsx) | Установить фильтры, скопировать адрес, открыть его заново; параметры и результаты должны совпасть |
| 6 | Программный переход после отправки формы, useNavigate | После входа — возврат на исходную страницу в [LoginPage](../src/pages/Login/index.jsx); после заказа — `/profile/orders` в [CheckoutPage](../src/pages/CheckoutPage.jsx) | Войти с формы либо оформить демо-заказ и показать новый адрес |
| 7 | Общий layout с Header, Outlet, Footer; вложенные страницы | [MainLayout](../src/components/layout/MainLayout.jsx), вложенные Route в [AppRoutes.jsx](../src/routes/AppRoutes.jsx), ещё один Outlet в [ProfileLayout](../src/pages/Profile/index.jsx) | Перейти «Обзор → Мои заказы → Настройки»; общая шапка и меню кабинета остаются |
| 8 | ProtectedRoute, проверка входа, Navigate для гостя | [ProtectedRoute](../src/routes/ProtectedRoute.jsx), [AuthContext](../src/context/AuthContext.jsx) | Выйди из профиля и открой `/profile/orders`. После перехода на `/login` войди и покажи возврат на страницу заказов |

### Почему выбраны именно эти маршруты

Они относятся к магазину: каталог → товар → корзина → оформление → история заказов. Корзина доступна гостю, чтобы можно было выбирать товары до входа. Оформление и кабинет требуют учебного входа. Требование №6 допускает выбрать любую подходящую закрытую страницу; обязательной защиты всей корзины в документе нет.

[AuthProvider](../src/context/AuthContext.jsx) в `useEffect` читает сохранённый профиль из `nova.session`. Пока идёт проверка, `isRestoring` равен `true` и `ProtectedRoute` ждёт. Затем он показывает страницу или переводит гостя на `/login`. [safeReturnPath](../src/lib/navigation.js) проверяет адрес возврата после входа.

Поиск сразу меняет `q` в адресе. `replace` обновляет текущую запись истории, чтобы при нажатии «Назад» не приходилось перебирать все буквы. Через 500 мс после окончания ввода [useCatalog](../src/hooks/useCatalog.js) фильтрует загруженный массив. Смена фильтра сбрасывает номер страницы.

### Короткая демонстрация №6

1. Открой [каталог](http://127.0.0.1:5173/products), выбери «Наушники», введи `Sony` и установи «Сначала дешевле».
2. Покажи параметры адресной строки. Открой скопированный URL в новой вкладке того же сайта.
3. Открой карточку Sony WH-CH720N. Покажи `sony-wh-ch720n` в адресе и строку с useParams в коде.
4. Вернись в каталог. Добавь товар в корзину, открой `/cart` и перейди к оформлению.
5. Гость увидит страницу входа. Введи `Дана` и `demo@example.com`, оставь «Запомнить вход в этом браузере» и войди. На `/checkout` обнови страницу и покажи, что вход сохранился.
6. Введи вымышленный адрес `Тестовая, 10` и нажми «Создать демо-заказ». В `/profile/orders` покажи номер заказа. С запомненным входом обнови страницу в этой же вкладке. Заказ останется в списке.
7. Перейди в настройки кабинета, затем открой несуществующий URL и вернись с 404.

При прямом открытии или обновлении `/products/...` сервер должен отдавать SPA-оболочку. Это отдельная настройка хостинга, а не задача useParams. При проверке обязательно открывай вложенные ссылки напрямую, а не только нажимай ссылки внутри сайта.

## Лабораторная №7 — интеграция Midterm

| Критерий | Где смотреть в NOVA | Проверка перед защитой |
| --- | --- | --- |
| Одна предметная область | [App.jsx](../src/App.jsx), [страницы магазина](../src/pages/Home/index.jsx) | Все действия связаны с выбором техники, корзиной, профилем или заказом; в итоговом UI нет случайных учебных кнопок |
| Компоненты, props и функции | [ProductList](../src/components/product/ProductList.jsx), [ProductCard](../src/components/product/ProductCard.jsx), [QuantitySelector](../src/components/ui.jsx) | Список передаёт в карточку `product` и `onAdd`, карточка передаёт в счётчик `quantity` и `onChange` |
| props.children | [Container](../src/components/ui.jsx), [Button](../src/components/common/Button.jsx), [StoreProviders](../src/state/StoreProviders.jsx) | Покажи, какое содержимое получает компонент между открывающим и закрывающим тегами |
| useState | [ProductCard](../src/components/product/ProductCard.jsx), [Header](../src/components/layout/Header.jsx), [RegisterForm](../src/components/forms/RegisterForm.jsx), [CheckoutPage](../src/pages/CheckoutPage.jsx) | Измени количество, открой мобильное меню и заполни форму |
| useEffect | [useFetch](../src/hooks/useFetch.js), [CartContext](../src/context/CartContext.jsx), [StoreProviders](../src/state/StoreProviders.jsx), [MainLayout](../src/components/layout/MainLayout.jsx), [Header](../src/components/layout/Header.jsx) | Покажи загрузку, сохранение корзины, таймер уведомления, заголовок вкладки и закрытие меню кликом снаружи |
| Context API | [CartContext](../src/context/CartContext.jsx), [AuthContext](../src/context/AuthContext.jsx), тема, избранное и уведомления в [StoreProviders](../src/state/StoreProviders.jsx), заказы в [OrdersProvider](../src/state/OrdersProvider.jsx) | В карточке выбери две штуки и нажми «В корзину». В шапке счётчик увеличится на два, в корзине изменится сумма |
| React Router | [AppRoutes.jsx](../src/routes/AppRoutes.jsx), [MainLayout](../src/components/layout/MainLayout.jsx), [ProtectedRoute](../src/routes/ProtectedRoute.jsx) | Повторить демонстрацию №6: обычные/динамические/вложенные/закрытые страницы и 404 |
| Единые стили, адаптивность | [styles.css](../src/styles.css), [pages.css](../src/styles/pages.css), [registration.css](../src/styles/registration.css) | Проверить широкое и узкое окно, длинные подписи, светлую/тёмную темы |
| Hover, focus, disabled | [Button](../src/components/common/Button.jsx) и [QuantitySelector](../src/components/ui.jsx) | Наведи курсор, пройди по элементам через Tab, проверь блокировку «−» при количестве 1 |
| Loading | Скелетоны в [ProductsPage](../src/pages/Products/index.jsx), ожидание сессии в [ProtectedRoute](../src/routes/ProtectedRoute.jsx) | При замедленной загрузке вместо старого/пустого содержимого видно ожидание |
| Empty | [ProductsPage](../src/pages/Products/index.jsx), [CartPage](../src/pages/Cart/index.jsx), [ProfileLayout](../src/pages/Profile/index.jsx) | Ненайденный поиск, пустая корзина, отсутствие заказов дают объяснение и понятное действие |
| Error | [NotFoundPage](../src/pages/NotFound/index.jsx), [RegisterForm](../src/components/forms/RegisterForm.jsx), [useCatalog](../src/hooks/useCatalog.js), [ErrorBoundary](../src/components/common/ErrorBoundary.jsx) | Показать 404, ошибки полей и восстановление после ошибки загрузки каталога |
| Структура проекта | `src/components`, `src/pages`, `src/routes`, `src/hooks`, `src/context`, `src/state`, `src/services`, `src/lib` | Покажи интерфейс, маршруты, общие данные, запросы и расчёты |
| Отсутствие ошибок и warnings | Консоль браузера на всех основных маршрутах | Перед защитой повторить действия, прямое открытие ссылок и перезагрузки; проверить сообщения консоли |

В [№5](../labs/05-context/App.jsx) быстрый просмотр товара и корзина открываются в окнах. В итоговом магазине у товара и корзины свои страницы. Чтобы показать модальное окно, добавь товар в [корзину](../src/pages/Cart/index.jsx), нажми «Очистить корзину» и выбери «Отмена». Ещё одно окно открывается кнопкой «Как собрать свой сетап» на странице [О NOVA](../src/pages/AboutPage.jsx).

[ErrorBoundary](../src/components/common/ErrorBoundary.jsx) обрабатывает ошибки рендера. [useFetch](../src/hooks/useFetch.js) отвечает за ошибку запроса. Если подходящего товара нет, [ProductDetailsPage](../src/pages/ProductDetails/index.jsx) показывает отдельное сообщение.

### Подготовка к 100 вопросам

Полный список с сохранённой нумерацией находится в [DEFENSE-6-8.md](./DEFENSE-6-8.md). В каждом ответе есть файл, который можно открыть на защите. Теоретические инструменты, не нужные текущему проекту, пояснены без заявления, что они обязательно использованы.

В исходном DOCX некоторые JSX-имена пропущены. Например, в вопросе 83 написано «В чем разница между компонентами и?». В ответах такие пробелы отмечены, а возможный смысл восстановлен по соседним вопросам.

## Лабораторная №8 — управляемая форма регистрации

Страница находится по адресу `/register`. [RegisterPage](../src/pages/Register/index.jsx) отвечает за окружение страницы и переход в демо-профиль. [RegisterForm](../src/components/forms/RegisterForm.jsx) отвечает за поля, ошибки, отправку и сброс. Начальные значения, списки и чистые проверки вынесены в [registration.js](../src/lib/registration.js).

### Поля и правила

| Поле | Управляемый элемент | Обязательное правило из задания | Реализация и пример проверки |
| --- | --- | --- | --- |
| name | text, `value={form.name}` | Не пустое | Пробелы не считаются именем; введи имя после пустой отправки, его ошибка исчезнет |
| email | email, `value={form.email}` | Не пустое | Дополнительно проверяется формат `name@example.com`; пример `demo@example.com` |
| password | password, `value={form.password}` | Не менее 6 символов | `12345` не проходит, `nova123` проходит; только пробелы также не проходят |
| age | number, `value={form.age}` | Возраст не меньше 18 | 17 не проходит, 18 проходит; дополнительно принимается целое число до 120 |
| country | select, `value={form.country}` | Страна выбрана | Начальное пустое значение не проходит; выбери Казахстан |
| gender | radio, `checked={form.gender === value}` | Выбран один вариант | Общий name и одно значение состояния исключают несколько одновременных вариантов; есть «Не хочу указывать» |
| skills | checkbox, `checked={form.skills.includes(skill)}` | Хотя бы один навык | Можно отметить одновременно HTML, CSS, JavaScript и React; снятие последнего выбора оставляет поле незаполненным |
| about | textarea, `value={form.about}` | Поле для рассказа о себе; обязательность не задана | Допускается пустое значение; после успеха отображается «Не указано» |

Дополнительные ограничения формата email, целого возраста до 120 и пароля не из одних пробелов — решения реализации, а не дословные требования задания. Пароль проверяется локально, удаляется из состояния после успеха и не включается в результат или демо-профиль. На экране показывается маска.

### Обработчики и состояния

| Требование | Место в RegisterForm | Что делает |
| --- | --- | --- |
| Все значения в useState | `form`, начальное значение `createInitialRegistration` | Один объект содержит восемь полей, skills является массивом |
| Отдельные ошибки | `const [errors, setErrors] = useState({})` | Ключи совпадают с именами полей |
| Управляемые поля | `value`, `checked` и `handleChange` | [Input](../src/components/common/Input.jsx) передаёт событие через `onChangeEvent`, select и textarea используют `onChange` |
| Общий обработчик — дополнительное задание | `handleChange` | Читает name/value/type/checked; для checkbox создаёт новый массив skills |
| Проверка до отправки | `handleSubmit`, `event.preventDefault()` | Вызывает validateRegistration; при ошибках не создаёт результат |
| Ошибка под своим полем | Компонент `FieldError` | Выводит сообщение только при наличии соответствующей ошибки |
| Исправленная ошибка исчезает | Повторная проверка изменённого поля внутри `handleChange` | Удаляет только ошибку исправленного поля, сохраняя ошибки остальных |
| Успех и данные | Состояние `submitted`, ветка `if (submitted)` | Показывает «Форма успешно отправлена» и «Данные пользователя» |
| Сброс до отправки | Кнопка «Сбросить» | Вызывает handleReset |
| Очистка после отправки | Кнопка «Очистить форму» | Тот же handleReset возвращает пустую форму |
| Полный сброс | `handleReset` | Сбрасывает все поля, skills, ошибки, submitted и сообщение успеха |
| Только средства React для формы | useState и обычные обработчики событий | Formik, React Hook Form и другие библиотеки форм не используются |

`noValidate` отключает стандартные всплывающие проверки браузера, чтобы все сообщения показывались единообразно под полями через собственный errors. Семантические type, required, minLength и min сохранены. Для доступности используются label/htmlFor, fieldset/legend, aria-invalid, aria-describedby и перевод фокуса на первое ошибочное поле.

### Демонстрация №8

1. Открой [регистрацию](http://127.0.0.1:5173/register), ничего не заполняй и нажми «Зарегистрироваться». У семи обязательных полей появятся ошибки. «О себе» можно оставить пустым.
2. Исправь только имя. Ошибка имени исчезает; остальные остаются.
3. Введи `demo@example.com`, пароль `12345`, возраст 17, выбери Казахстан и один вариант radio, отметь HTML и React. Отправь: ошибки должны остаться только у пароля и возраста.
4. Исправь пароль на `nova123`, возраст на 18. Добавь произвольный короткий текст «О себе». Ошибки исправленных полей исчезают.
5. Отправь форму. Появляются «Форма успешно отправлена» и «Данные пользователя». Выбранные навыки перечислены вместе, пароль скрыт.
6. Нажми «Очистить форму». Проверь пустые текстовые поля, select, radio, checkbox и textarea; ошибок и сообщения успеха нет.
7. Заполни часть формы и нажми «Сбросить», не отправляя. Результат должен быть тем же пустым состоянием.
8. Для связи с магазином отправь корректную анкету ещё раз и нажми «Перейти в профиль» либо «Продолжить оформление», если пришёл из checkout. Только после этого создаётся учебная сессия и выполняется переход.

Успешная отправка анкеты не перенаправляет сразу: результат и кнопка очистки остаются доступны, как требует №8. Переход запускает отдельная кнопка продолжения. Это позволяет показать все условия формы и одновременно связать её с маршрутизацией проекта.

## Границы учебного проекта

- [useProducts](../src/hooks/useProducts.js) загружает `/products.json` при открытии каталога. При смене поиска, сортировки и страницы [useCatalog](../src/hooks/useCatalog.js) использует тот же массив в браузере.
- Вход учебный. Если флажок «Запомнить вход в этом браузере» снят, обновление страницы завершит сессию. Для демонстрации используй вымышленные имя и почту.
- Регистрационная анкета не отправляется во внешнюю систему. Пароль не сохраняется в localStorage, в истории заказов или объекте результата.
- Демо-заказ не выполняет оплату и доставку. Адрес не сохраняется. При запомненном входе [OrdersProvider](../src/state/OrdersProvider.jsx) хранит заказы текущего профиля в `sessionStorage` до выхода или закрытия вкладки. Без запоминания входа обновление страницы завершает сеанс.
- `npm test` запускает в том числе [проверки маршрутов](../tests/navigation.test.mjs), [регистрации](../tests/registration.test.mjs) и [сценариев магазина](../src/tests/StoreFlows.test.jsx).
