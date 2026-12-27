import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

// Отдельная учебная точка входа: без StrictMode, чтобы логи сравнения
// не дублировались дополнительными проверками React в development.
createRoot(document.getElementById("root")).render(<App />);
