import { useEffect, useState } from "react";

/** Render Props: the caller chooses both the request and the entire interface. */
export default function DataLoader({ loadData, children, reloadKey = 0 }) {
  const [state, setState] = useState(() => ({
    source: loadData,
    key: reloadKey,
    data: null,
    loading: true,
    error: null,
  }));

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const request = { source: loadData, key: reloadKey };
    setState({ ...request, data: null, loading: true, error: null });

    async function load() {
      try {
        const data = await loadData({ signal: controller.signal });
        if (active && !controller.signal.aborted) {
          setState({ ...request, data, loading: false, error: null });
        }
      } catch (cause) {
        if (active && !controller.signal.aborted) {
          setState({
            ...request,
            data: null,
            loading: false,
            error:
              cause instanceof Error
                ? cause.message
                : "Не удалось загрузить данные",
          });
        }
      }
    }
    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [loadData, reloadKey]);

  // Do not expose the previous request's result during the render before its cleanup.
  const current = state.source === loadData && Object.is(state.key, reloadKey);
  return children(
    current ? state.data : null,
    current ? state.loading : true,
    current ? state.error : null,
  );
}
