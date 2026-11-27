import { createContext, useContext } from 'react';
import useFetch from '../api/useFetch.js';
import { api } from '../api/client.js';
import ErrorState from '../components/ErrorState.jsx';

// Dropdown options (categories, sections...) come from the API, so they are defined only once.
const MetaContext = createContext(null);
export const useMeta = () => useContext(MetaContext);

export function MetaProvider({ children }) {
  const { data, error, reload } = useFetch(() => api.meta(), 'meta');

  if (error) {
    return <div className="mx-auto max-w-xl p-6 pt-24"><ErrorState error={error} onRetry={reload} /></div>;
  }
  if (!data) {
    return <p className="p-24 text-center text-soft" role="status">Connecting to the TrackGuard API</p>;
  }
  return <MetaContext.Provider value={data.data}>{children}</MetaContext.Provider>;
}
