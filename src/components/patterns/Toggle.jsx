import { createContext, useContext, useId, useState } from "react";

const ToggleContext = createContext(null);
function useToggle() {
  const context = useContext(ToggleContext);
  if (!context)
    throw new Error("Части Toggle должны находиться внутри <Toggle>.");
  return context;
}

function Toggle({ children, defaultOpen = false, className = "", ...props }) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  return (
    <ToggleContext.Provider value={{ open, setOpen, contentId }}>
      <div {...props} className={`kit-toggle ${className}`}>
        {children}
      </div>
    </ToggleContext.Provider>
  );
}

function ToggleButton({
  children = "Подробнее",
  className = "",
  onClick,
  ...props
}) {
  const { open, setOpen, contentId } = useToggle();
  return (
    <button
      {...props}
      type="button"
      className={`kit-toggle-button ${className}`}
      aria-expanded={open}
      aria-controls={contentId}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen((previous) => !previous);
      }}
    >
      {children}
      <span className="kit-toggle-indicator" aria-hidden="true">
        {open ? "−" : "+"}
      </span>
    </button>
  );
}

function ToggleContent({ children, className = "", ...props }) {
  const { open, contentId } = useToggle();
  return (
    <div
      {...props}
      className={`kit-toggle-content ${className}`}
      id={contentId}
      hidden={!open}
    >
      {children}
    </div>
  );
}

Toggle.Button = ToggleButton;
Toggle.Content = ToggleContent;
export default Toggle;
