import { requestJson } from "../services/api.js";
import { useCallback, useEffect, useRef, useState } from "react";

/** Повторно используемый GET-запрос. null позволяет временно отключить запрос. */
export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [responseUrl, setResponseUrl] = useState(null);
  const sequence = useRef(0);
  const controllerRef = useRef(null);

  const refetch = useCallback(() => {
    // Сразу делаем прошлый ответ неактуальным, даже до следующего эффекта.
    sequence.current += 1;
    controllerRef.current?.abort();
    setData(null);
    setError(null);
    setLoading(Boolean(url));
    setAttempt((previous) => previous + 1);
  }, [url]);

  useEffect(() => {
    const requestId = ++sequence.current;
    const controller = new AbortController();
    controllerRef.current = controller;
    let active = true;
    const isCurrent = () =>
      active && !controller.signal.aborted && sequence.current === requestId;

    setData(null);
    setError(null);
    setResponseUrl(url);
    setLoading(Boolean(url));

    if (url) {
      async function load() {
        try {
          const result = await requestJson(url, { signal: controller.signal });
          if (isCurrent()) setData(result);
        } catch (cause) {
          if (!isCurrent()) return;
          if (cause instanceof SyntaxError) {
            setError("Сервис вернул некорректные данные. Повторите запрос.");
          } else if (
            cause instanceof Error &&
            cause.message.startsWith("Не удалось загрузить данные (HTTP")
          ) {
            setError(cause.message);
          } else {
            setError(
              "Не удалось загрузить данные. Проверьте подключение к интернету и повторите запрос.",
            );
          }
        } finally {
          if (isCurrent()) setLoading(false);
        }
      }
      load();
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [url, attempt]);

  // При смене адреса до запуска эффекта скрываем данные предыдущего запроса.
  const current = responseUrl === url;
  return {
    data: current ? data : null,
    loading: Boolean(url) && (!current || loading),
    error: current ? error : null,
    refetch,
  };
}
