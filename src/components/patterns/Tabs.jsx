import {
  Children,
  Fragment,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useId,
  useState,
} from "react";

const TabsContext = createContext(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Части Tabs должны находиться внутри <Tabs>.");
  return context;
}

// Индексы поддерживают короткий пример из задания; value позволяет явно
// связать вкладку и панель, даже если порядок панелей отличается.
function mapParts(children, type, transform) {
  return Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    if (child.type === type) return transform(child);
    if (child.type === Fragment) {
      return cloneElement(child, {
        children: mapParts(child.props.children, type, transform),
      });
    }
    return child;
  });
}

function Tabs({ children, defaultValue, className = "", ...props }) {
  const id = useId();
  const choices = [];
  mapParts(children, TabsList, (list) => {
    let index = 0;
    mapParts(list.props.children, TabsTab, (tab) => {
      const ordinal = index++;
      choices.push({
        value: String(tab.props.value ?? ordinal),
        disabled: tab.props.disabled,
      });
      return tab;
    });
    return list;
  });
  const first = choices.find((choice) => !choice.disabled)?.value ?? null;
  const [selected, setSelected] = useState(() =>
    defaultValue === undefined ? first : String(defaultValue),
  );
  // Если активную вкладку убрали/отключили, остаётся доступная первая.
  const activeValue = choices.some(
    (choice) => choice.value === selected && !choice.disabled,
  )
    ? selected
    : first;
  let panelIndex = 0;
  const content = mapParts(children, TabsPanel, (panel) => {
    const index = panelIndex++;
    return cloneElement(panel, { value: panel.props.value ?? index });
  });
  return (
    <TabsContext.Provider value={{ id, activeValue, setSelected }}>
      <div {...props} className={`kit-tabs ${className}`}>
        {content}
      </div>
    </TabsContext.Provider>
  );
}

function TabsList({
  children,
  className = "",
  orientation = "horizontal",
  onKeyDown,
  ...props
}) {
  useTabs();
  let tabIndex = 0;
  const content = mapParts(children, TabsTab, (tab) => {
    const index = tabIndex++;
    return cloneElement(tab, { value: tab.props.value ?? index });
  });

  function handleKeyDown(event) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const previous = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
    const next = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
    if (![previous, next, "Home", "End"].includes(event.key)) return;
    const tabs = Array.from(
      event.currentTarget.querySelectorAll('[role="tab"]:not(:disabled)'),
    ).filter((tab) => tab.closest('[role="tablist"]') === event.currentTarget);
    const position = tabs.indexOf(event.target.closest('[role="tab"]'));
    if (position < 0 || !tabs.length) return;
    event.preventDefault();
    const destination =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (position + (event.key === next ? 1 : -1) + tabs.length) %
            tabs.length;
    tabs[destination].focus();
    tabs[destination].click();
  }

  return (
    <div
      {...props}
      className={`kit-tab-list ${className}`}
      role="tablist"
      aria-orientation={orientation}
      onKeyDown={handleKeyDown}
    >
      {content}
    </div>
  );
}

function TabsTab({
  children,
  value,
  disabled = false,
  className = "",
  onClick,
  ...props
}) {
  const { id, activeValue, setSelected } = useTabs();
  const key = String(value);
  return (
    <button
      {...props}
      className={`kit-tab ${className}`}
      type="button"
      role="tab"
      id={`${id}-tab-${encodeURIComponent(key)}`}
      aria-controls={`${id}-panel-${encodeURIComponent(key)}`}
      aria-selected={activeValue === key}
      tabIndex={activeValue === key && !disabled ? 0 : -1}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setSelected(key);
      }}
    >
      {children}
    </button>
  );
}

function TabsPanel({ children, value, className = "", ...props }) {
  const { id, activeValue } = useTabs();
  const key = String(value);
  return (
    <div
      {...props}
      className={`kit-tab-panel ${className}`}
      role="tabpanel"
      id={`${id}-panel-${encodeURIComponent(key)}`}
      aria-labelledby={`${id}-tab-${encodeURIComponent(key)}`}
      hidden={activeValue !== key}
      tabIndex={0}
    >
      {children}
    </div>
  );
}

Tabs.List = TabsList;
Tabs.Tab = TabsTab;
Tabs.Panel = TabsPanel;
export default Tabs;
