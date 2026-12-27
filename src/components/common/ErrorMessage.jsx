import { CircleAlert } from "lucide-react";
import Button from "./Button.jsx";
import EmptyState from "./EmptyState.jsx";

export default function ErrorMessage({
  title = "Не удалось загрузить данные",
  message,
  onRetry,
  heading,
}) {
  return (
    <EmptyState
      heading={heading}
      title={title}
      message={message}
      icon={CircleAlert}
      role="alert"
    >
      {onRetry && <Button onClick={onRetry}>Попробовать снова</Button>}
    </EmptyState>
  );
}
