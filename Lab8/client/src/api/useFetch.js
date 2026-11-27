import { useCallback, useEffect, useState } from 'react';

// Runs request(signal) whenever "key" changes and tracks loading and errors.
// Old data stays on screen while new data loads, so the page does not flicker.
export default function useFetch(request, key) {
  const [state, setState] = useState({ data: null, error: null, loadedKey: null });
  const [version, setVersion] = useState(0);
  const fullKey = `${key}#${version}`;

  useEffect(() => {
    const controller = new AbortController();
    request(controller.signal)
      .then((data) => setState({ data, error: null, loadedKey: fullKey }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ data: null, error, loadedKey: fullKey });
      });
    return () => controller.abort(); // ignore answers to outdated requests
  }, [fullKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: state.data, error: state.error, loading: state.loadedKey !== fullKey, reload };
}
