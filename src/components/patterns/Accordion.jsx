import {
  Children,
  Fragment,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useState,
} from "react";
import { ChevronDown } from "lucide-react";

const AccordionContext = createContext(null);
const ItemContext = createContext(null);
function useItem() {
  const context = useContext(ItemContext);
  if (!context)
    throw new Error("Title и Content должны находиться внутри Accordion.Item.");
  return context;
}

function Accordion({
  children,
  multiple = false,
  defaultValue,
  className = "",
  ...props
}) {
  const id = useId();
  const [openValues, setOpenValues] = useState(() => {
    const values = (
      Array.isArray(defaultValue)
        ? defaultValue
        : defaultValue == null
          ? []
          : [defaultValue]
    ).map(String);
    return new Set(multiple ? values : values.slice(0, 1));
  });
  useEffect(() => {
    if (!multiple)
      setOpenValues((previous) =>
        previous.size > 1
          ? new Set([previous.values().next().value])
          : previous,
      );
  }, [multiple]);
  // При смене режима single сразу отображает не больше одного элемента.
  const visibleValues = multiple
    ? openValues
    : new Set([...openValues].slice(0, 1));
  function toggle(value) {
    setOpenValues((previous) => {
      const next = multiple
        ? new Set(previous)
        : new Set([...previous].slice(0, 1));
      if (next.has(value)) next.delete(value);
      else if (multiple) next.add(value);
      else return new Set([value]);
      return next;
    });
  }
  let index = 0;
  function assignValues(nodes) {
    return Children.map(nodes, (child) => {
      if (!isValidElement(child)) return child;
      if (child.type === AccordionItem) {
        const value = index++;
        return cloneElement(child, { value: child.props.value ?? value });
      }
      if (child.type === Fragment)
        return cloneElement(child, {
          children: assignValues(child.props.children),
        });
      return child;
    });
  }
  return (
    <AccordionContext.Provider
      value={{ id, openValues: visibleValues, toggle }}
    >
      <div {...props} className={`kit-accordion ${className}`}>
        {assignValues(children)}
      </div>
    </AccordionContext.Provider>
  );
}

function AccordionItem({ children, value, className = "", ...props }) {
  const accordion = useContext(AccordionContext);
  if (!accordion)
    throw new Error("Accordion.Item должен находиться внутри <Accordion>.");
  const key = String(value);
  const open = accordion.openValues.has(key);
  const titleId = `${accordion.id}-title-${encodeURIComponent(key)}`;
  const contentId = `${accordion.id}-content-${encodeURIComponent(key)}`;
  return (
    <ItemContext.Provider
      value={{ open, titleId, contentId, toggle: () => accordion.toggle(key) }}
    >
      <div
        {...props}
        className={`kit-accordion-item ${className}`}
        data-open={open}
      >
        {children}
      </div>
    </ItemContext.Provider>
  );
}

function AccordionTitle({ children, className = "", onClick, ...props }) {
  const { open, titleId, contentId, toggle } = useItem();
  return (
    <button
      {...props}
      type="button"
      id={titleId}
      className={`kit-accordion-title ${className}`}
      aria-expanded={open}
      aria-controls={contentId}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
    >
      {children}
      <ChevronDown size={18} aria-hidden="true" />
    </button>
  );
}

function AccordionContent({ children, className = "", ...props }) {
  const { open, titleId, contentId } = useItem();
  return (
    <div
      {...props}
      role="region"
      id={contentId}
      aria-labelledby={titleId}
      className={`kit-accordion-content ${className}`}
      hidden={!open}
    >
      {children}
    </div>
  );
}

Accordion.Item = AccordionItem;
Accordion.Title = AccordionTitle;
Accordion.Content = AccordionContent;
export default Accordion;
