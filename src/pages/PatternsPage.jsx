import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Boxes,
  Check,
  Layers,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { Container } from "../components/ui.jsx";
import Card from "../components/patterns/Card.jsx";
import Button from "../components/patterns/Button.jsx";
import Modal from "../components/patterns/Modal.jsx";
import Layout from "../components/patterns/Layout.jsx";
import Tabs from "../components/patterns/Tabs.jsx";
import Toggle from "../components/patterns/Toggle.jsx";
import Accordion from "../components/patterns/Accordion.jsx";
import DataLoader from "../components/patterns/DataLoader.jsx";
import withLoading from "../components/patterns/withLoading.jsx";
import "../styles/patterns.css";

// Только демонстрационные данные страницы. Библиотечный DataLoader не знает,
// откуда и в каком формате они приходят: ему передаётся функция загрузки.
function delayedResult(value, signal, shouldFail = false) {
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Загрузка отменена", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      if (shouldFail)
        reject(
          new Error(
            "Учебная ошибка загрузки. Отключи имитацию ошибки и попробуй снова.",
          ),
        );
      else resolve(value);
    }, 700);
    if (signal?.aborted) abort();
    else signal?.addEventListener("abort", abort, { once: true });
  });
}
const loadPeople = ({ signal } = {}) =>
  delayedResult(
    [
      { id: 1, name: "Алина", detail: "Дизайнер интерфейсов" },
      { id: 2, name: "Данияр", detail: "Frontend-разработчик" },
    ],
    signal,
  );
const loadProducts = ({ signal } = {}) =>
  delayedResult(
    [
      { id: 1, name: "Sony WH-CH720N", detail: "Наушники · 45 990 ₸" },
      { id: 2, name: "Ajazz AK820", detail: "Клавиатура · 20 390 ₸" },
    ],
    signal,
  );
const loadFailure = ({ signal } = {}) => delayedResult(null, signal, true);

function PreviewList({ items, caption }) {
  return (
    <div className="patterns-preview-list">
      <p className="patterns-list-caption">{caption}</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <span className="patterns-list-initial" aria-hidden="true">
              {item.name.slice(0, 1)}
            </span>
            <div>
              <strong>{item.name}</strong>
              <span>{item.detail}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
const PreviewListWithLoading = withLoading(PreviewList);

function ExampleCode({ children }) {
  return (
    <details className="patterns-code">
      <summary>Как это используется в коде</summary>
      <pre>
        <code>{children}</code>
      </pre>
    </details>
  );
}
function SectionHeading({ number, title, description, tag }) {
  return (
    <div className="patterns-section-heading">
      <span className="patterns-section-number">{number}</span>
      <div>
        <span className="patterns-tag">{tag}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function PatternsPage() {
  const [feedback, setFeedback] = useState("");
  const [modal, setModal] = useState(null);
  const [hasExample, setHasExample] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const [dataset, setDataset] = useState("people");
  const [simulateError, setSimulateError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [multiple, setMultiple] = useState(false);
  const loadData = simulateError
    ? loadFailure
    : dataset === "people"
      ? loadPeople
      : loadProducts;
  const sections = [
    ["cards", "01", "Карточки и кнопки"],
    ["dialogs", "02", "Модальное окно"],
    ["tabs", "03", "Вкладки"],
    ["toggle", "04", "Раскрывающийся блок"],
    ["data", "05", "Загрузка данных"],
    ["accordion", "06", "Аккордеон"],
  ];
  return (
    <Container className="patterns-page">
      <Link className="patterns-back" to="/labs">
        <ArrowLeft size={16} /> Все лабораторные
      </Link>
      <Layout
        header={
          <section className="patterns-hero">
            <div>
              <span className="patterns-eyebrow">
                <Boxes size={16} /> NOVA / ЛАБОРАТОРНАЯ №12
              </span>
              <h1>
                Собирай интерфейс.
                <br />
                <span>Меняй содержимое.</span>
              </h1>
              <p>
                Библиотека компонентов, которые работают вместе. Попробуй каждый
                пример и посмотри, как один компонент решает разные задачи.
              </p>
              <div className="patterns-hero-tags">
                <span>9 компонентов</span>
                <span>4 подхода к композиции</span>
              </div>
            </div>
            <div className="patterns-hero-art" aria-hidden="true">
              <div className="patterns-art-card patterns-art-card--back" />
              <div className="patterns-art-card">
                <Layers size={32} />
                <span>
                  UI COMPONENTS
                  <br />
                  LIBRARY
                </span>
                <div>
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <ArrowUpRight size={44} />
            </div>
          </section>
        }
        sidebar={
          <nav className="patterns-sidebar" aria-label="Примеры компонентов">
            <span className="patterns-eyebrow">НА ЭТОЙ СТРАНИЦЕ</span>
            {sections.map(([id, number, label]) => (
              <a key={id} href={`#pattern-${id}`}>
                <span>{number}</span>
                {label}
                <ArrowUpRight size={13} />
              </a>
            ))}
            <div className="patterns-layout-note">
              <SlidersHorizontal size={19} />
              <strong>Это тоже композиция</strong>
              <p>
                Шапка, меню, примеры и подвал переданы в Layout через отдельные
                props.
              </p>
            </div>
          </nav>
        }
        footer={
          <div className="patterns-footer">
            <Layers size={18} />
            <p>
              Один компонент — много применений. Содержание задаёт страница,
              общим поведением управляет библиотека.
            </p>
            <span>COMPOSE. REUSE. REPEAT.</span>
          </div>
        }
      >
        <section id="pattern-cards" className="patterns-section">
          <SectionHeading
            number="01"
            title="Одна карточка. Разный смысл."
            description="Card получает содержимое через children. Кнопки меняют оформление через variant, сохраняя привычное поведение."
            tag="CHILDREN + PROPS"
          />
          <div className="patterns-card-examples">
            <Card title="Профиль" size="medium">
              <div className="patterns-profile">
                <span className="patterns-avatar">BK</span>
                <div>
                  <h3>Бекарыс</h3>
                  <p>Изучаю frontend</p>
                </div>
                <span className="patterns-pill">
                  <Check size={12} /> В процессе
                </span>
              </div>
            </Card>
            <Card title="Товар" size="large">
              <div className="patterns-product">
                <img
                  src="/images/products/sony-wh-ch720n-1.png"
                  width="110"
                  height="110"
                  alt="Наушники Sony WH-CH720N"
                />
                <div>
                  <h3>Sony WH-CH720N</h3>
                  <p>До 35 часов работы с шумоподавлением.</p>
                  <strong>45 990 ₸</strong>
                </div>
              </div>
            </Card>
          </div>
          <div className="patterns-button-row">
            <Button onClick={() => setFeedback("Настройки сохранены")}>
              Сохранить
            </Button>
            <Button
              variant="secondary"
              onClick={() => setFeedback("Изменения отменены")}
            >
              Отмена
            </Button>
            <Button variant="danger" onClick={() => setModal("delete")}>
              Удалить пример
            </Button>
            <Button
              disabled
              onClick={() =>
                setFeedback("Недоступная кнопка не должна срабатывать")
              }
            >
              Недоступно
            </Button>
          </div>
          <p className="patterns-feedback" role="status">
            {feedback || "Нажми кнопку — здесь появится результат действия."}
          </p>
          <ExampleCode>
            {
              '<Card title="Профиль" size="large">\n  <UserProfile />\n</Card>\n<Button variant="primary" onClick={save}>Сохранить</Button>'
            }
          </ExampleCode>
        </section>

        <section id="pattern-dialogs" className="patterns-section">
          <SectionHeading
            number="02"
            title="Окно, которое подстроится."
            description="Один Modal показывает и информацию, и подтверждение. Всё содержимое передаётся снаружи."
            tag="CHILDREN + УПРАВЛЯЕМЫЕ PROPS"
          />
          <Card>
            <div className="patterns-dialog-demo">
              <div>
                <span className="patterns-demo-mark">
                  <Layers size={22} />
                </span>
                <h3>
                  {hasExample ? "Демонстрационный пример" : "Пример удалён"}
                </h3>
                <p>
                  {hasExample
                    ? "Проверь два разных содержимых одного окна."
                    : "Удалён только пример на этой странице. Его можно восстановить."}
                </p>
              </div>
              <div className="patterns-button-row">
                <Button onClick={() => setModal("info")}>Открыть окно</Button>
                {hasExample ? (
                  <Button
                    variant="secondary"
                    onClick={() => setModal("delete")}
                  >
                    Открыть подтверждение
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => setHasExample(true)}
                  >
                    Восстановить пример
                  </Button>
                )}
              </div>
            </div>
          </Card>
          <ExampleCode>
            {
              "<Modal isOpen={isOpen} onClose={close}>\n  <p>Любое содержимое</p>\n  <Button onClick={close}>Понятно</Button>\n</Modal>"
            }
          </ExampleCode>
        </section>

        <section id="pattern-tabs" className="patterns-section">
          <SectionHeading
            number="03"
            title="Части, которые понимают друг друга."
            description="Tabs сам хранит выбранную вкладку. List, Tab и Panel получают общее состояние через Context."
            tag="COMPOUND COMPONENT + CONTEXT"
          />
          <Card>
            <Tabs defaultValue="profile">
              <Tabs.List aria-label="Пример личного кабинета">
                <Tabs.Tab value="profile">Профиль</Tabs.Tab>
                <Tabs.Tab value="settings">Настройки</Tabs.Tab>
                <Tabs.Tab value="orders">Заказы</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="profile">
                <div className="patterns-tab-profile">
                  <span className="patterns-avatar">BK</span>
                  <div>
                    <h3>Твой профиль NOVA</h3>
                    <p>Имя, интересы и любимая техника — в одном месте.</p>
                  </div>
                </div>
              </Tabs.Panel>
              <Tabs.Panel value="settings">
                <h3>Настройки профиля</h3>
                <label className="patterns-check">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(event) => setNotifications(event.target.checked)}
                  />{" "}
                  Получать уведомления
                </label>
                <p>
                  {notifications
                    ? "Уведомления включены"
                    : "Уведомления выключены"}
                </p>
              </Tabs.Panel>
              <Tabs.Panel value="orders">
                <h3>История заказов</h3>
                <div className="patterns-order">
                  <span>Учебный заказ N-001</span>
                  <strong>Sony WH-CH720N</strong>
                  <span className="patterns-pill">Получен</span>
                </div>
              </Tabs.Panel>
            </Tabs>
          </Card>
          <ExampleCode>
            {
              '<Tabs defaultValue="profile">\n  <Tabs.List><Tabs.Tab value="profile">Профиль</Tabs.Tab></Tabs.List>\n  <Tabs.Panel value="profile">Содержимое профиля</Tabs.Panel>\n</Tabs>'
            }
          </ExampleCode>
        </section>

        <section id="pattern-toggle" className="patterns-section">
          <SectionHeading
            number="04"
            title="Больше деталей — по желанию."
            description="Toggle.Button меняет общее состояние, а Toggle.Content решает, показывать ли своё содержимое."
            tag="COMPOUND COMPONENT + CONTEXT"
          />
          <Card>
            <Toggle>
              <Toggle.Button>Дополнительные возможности</Toggle.Button>
              <Toggle.Content>
                <h3>Содержание выбираешь ты</h3>
                <p>
                  Здесь можно разместить описание товара, условия доставки или
                  подсказку. Сам Toggle ничего не знает об этих данных.
                </p>
                <div className="patterns-tags">
                  <span>Любой children</span>
                  <span>Общее состояние</span>
                  <span>Повторное использование</span>
                </div>
              </Toggle.Content>
            </Toggle>
          </Card>
        </section>

        <section id="pattern-data" className="patterns-section">
          <SectionHeading
            number="05"
            title="Одна загрузка. Два способа показать."
            description="DataLoader управляет данными, а функция children выбирает интерфейс. withLoading добавляет состояние загрузки готовому компоненту."
            tag="RENDER PROPS + HIGHER-ORDER COMPONENT"
          />
          <div className="patterns-data-controls">
            <label htmlFor="patterns-dataset">
              Демонстрационные данные
              <select
                id="patterns-dataset"
                value={dataset}
                onChange={(event) => setDataset(event.target.value)}
              >
                <option value="people">Пользователи</option>
                <option value="products">Товары</option>
              </select>
            </label>
            <label className="patterns-check">
              <input
                type="checkbox"
                checked={simulateError}
                onChange={(event) => setSimulateError(event.target.checked)}
              />{" "}
              Смоделировать ошибку
            </label>
          </div>
          <DataLoader loadData={loadData} reloadKey={reloadKey}>
            {(data, loading, error) => (
              <>
                <div className="patterns-button-row">
                  <Button
                    variant="secondary"
                    disabled={loading}
                    onClick={() => setReloadKey((previous) => previous + 1)}
                  >
                    <RefreshCw size={15} /> Загрузить снова
                  </Button>
                  <span className="patterns-local-note">
                    Учебная загрузка · 700 мс · без интернета
                  </span>
                </div>
                <div className="patterns-loaders">
                  <Card title="Render Props">
                    <span className="patterns-tag">UI ПЕРЕДАН ФУНКЦИЕЙ</span>
                    {loading ? (
                      <p className="patterns-loading" role="status">
                        Загрузка данных…
                      </p>
                    ) : error ? (
                      <p className="patterns-error" role="alert">
                        {error}
                      </p>
                    ) : (
                      <PreviewList
                        items={data || []}
                        caption="Отображение задано функцией children"
                      />
                    )}
                  </Card>
                  <Card title="Higher-Order Component">
                    <span className="patterns-tag">
                      UI ОБЁРНУТ В WITHLOADING
                    </span>
                    {error ? (
                      <p className="patterns-error">
                        Данные не получены. Исправь ошибку и повтори загрузку.
                      </p>
                    ) : (
                      <PreviewListWithLoading
                        loading={loading}
                        items={data || []}
                        caption="Данные и подпись переданы через HOC"
                      />
                    )}
                  </Card>
                </div>
              </>
            )}
          </DataLoader>
          <ExampleCode>
            {
              "<DataLoader loadData={getUsers}>\n  {(data, loading, error) => /* нужный интерфейс */}\n</DataLoader>\n\nconst ListWithLoading = withLoading(UserList);\n<ListWithLoading loading={loading} items={data} />"
            }
          </ExampleCode>
        </section>

        <section id="pattern-accordion" className="patterns-section">
          <SectionHeading
            number="06"
            title="Раскрывай в своём темпе."
            description="Дополнительное задание: общий Accordion управляет своими Item через Context. Выбери, сколько ответов можно открыть одновременно."
            tag="COMPOUND COMPONENT + CONTEXT"
          />
          <div className="patterns-accordion-controls">
            <label htmlFor="patterns-accordion-mode">
              Режим аккордеона
              <select
                id="patterns-accordion-mode"
                value={multiple ? "multiple" : "single"}
                onChange={(event) =>
                  setMultiple(event.target.value === "multiple")
                }
              >
                <option value="single">Только один открыт</option>
                <option value="multiple">Несколько открыты</option>
              </select>
            </label>
            <p>При смене режима все ответы закрываются — начни новый пример.</p>
          </div>
          <Accordion key={String(multiple)} multiple={multiple}>
            <Accordion.Item value="react">
              <Accordion.Title>Что такое React?</Accordion.Title>
              <Accordion.Content>
                React — библиотека для построения пользовательских интерфейсов
                из компонентов.
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="components">
              <Accordion.Title>
                Зачем нужны переиспользуемые компоненты?
              </Accordion.Title>
              <Accordion.Content>
                Они позволяют менять содержимое и настройки без копирования
                общей разметки и поведения.
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="context">
              <Accordion.Title>Как части компонента общаются?</Accordion.Title>
              <Accordion.Content>
                Context передаёт выбранное состояние и действия между Accordion,
                Item, Title и Content.
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
          <ExampleCode>
            {
              '<Accordion multiple>\n  <Accordion.Item value="react">\n    <Accordion.Title>Что такое React?</Accordion.Title>\n    <Accordion.Content>Ответ</Accordion.Content>\n  </Accordion.Item>\n</Accordion>'
            }
          </ExampleCode>
        </section>
      </Layout>
      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={
          modal === "delete"
            ? "Удалить пример?"
            : "Один Modal — любое содержимое"
        }
      >
        {modal === "delete" ? (
          <>
            <p>
              Это учебное подтверждение: будет скрыт только демонстрационный
              пример на этой странице.
            </p>
            <div className="patterns-button-row">
              <Button variant="secondary" onClick={() => setModal(null)}>
                Отмена
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setHasExample(false);
                  setFeedback("Демонстрационный пример удалён");
                  setModal(null);
                }}
              >
                Подтвердить удаление
              </Button>
            </div>
          </>
        ) : (
          <>
            <p>
              Заголовок, текст, кнопки или целая форма могут быть переданы
              снаружи. Окно отвечает только за показ и закрытие.
            </p>
            <p>Закрой его кнопкой, нажатием Escape или кликом по фону.</p>
            <Button onClick={() => setModal(null)}>Понятно</Button>
          </>
        )}
      </Modal>
    </Container>
  );
}
