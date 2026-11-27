import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import useFetch from '../api/useFetch.js';
import { api } from '../api/client.js';
import { useMeta } from '../context/MetaContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import DefectForm, { toFormValues } from '../components/DefectForm.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { SeverityBadge, StatusBadge } from '../components/Badges.jsx';
import { SEVERITY_COLOR } from '../utils/format.js';

// One page for both adding (/defects/new) and editing (/defects/:id/edit).
export default function DefectEditor() {
  const { id } = useParams();
  const { data, error, reload } = useFetch((signal) => (id ? api.get(id, signal) : Promise.resolve({ data: null })), id ?? 'new');

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <div className="skeleton h-96" role="status" aria-label="Loading form" />;
  return <Editor key={id ?? 'new'} defect={data.data} />;
}

function Editor({ defect }) {
  const meta = useMeta();
  const toast = useToast();
  const navigate = useNavigate();
  const [initial] = useState(() => toFormValues(defect));
  const [values, setValues] = useState(initial);
  const section = meta.sections.find((s) => s.id === values.section);
  const km = Number(values.km);
  const position = section && values.km !== '' && km >= section.startKm && km <= section.endKm
    ? ((km - section.startKm) / (section.endKm - section.startKm)) * 100 : null;

  const save = async (payload) => {
    try {
      const result = defect ? await api.update(defect._id, payload) : await api.create(payload);
      toast(result.message);
      navigate(`/defects/${result.data.code}`);
    } catch (error) {
      toast(error.message, 'error');
      throw error; // the form shows the field messages
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-5xl">{defect ? `Edit ${defect.code}` : 'Report a defect'}</h1>
        <p className="text-soft">{defect ? 'Change what you need, then save.' : 'Every field is needed except speed limit and notes.'}</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <DefectForm initial={initial} values={values} onValues={setValues} onSubmit={save} onCancel={() => navigate(-1)}
          submitLabel={defect ? 'Save changes' : 'Report defect'} />
        <aside className="panel overflow-hidden lg:sticky lg:top-24" aria-label="Preview">
          <div className="h-2 transition-colors duration-500" style={{ background: SEVERITY_COLOR[values.severity] ?? 'var(--edge)' }} />
          <div className="space-y-4 p-5">
            <p className="text-sm text-soft">Live preview</p>
            <h2 className="text-3xl break-words">{values.title || 'Your defect title'}</h2>
            <div className="flex flex-wrap gap-2">
              {values.severity && <SeverityBadge severity={values.severity} />}
              <StatusBadge status={values.status} />
            </div>
            <p className="flex items-center gap-2 text-sm"><MapPin size={15} />{section ? `${section.name}${values.line ? `, ${values.line} line` : ''}` : 'Location not chosen'}</p>
            <div>
              <div className="relative my-6 h-3 border-y-2 border-soft/60" style={{ background: 'repeating-linear-gradient(90deg,#8a6d55 0 3px,transparent 3px 10px)' }}>
                {position !== null && <span className="absolute top-1/2 size-5 -translate-1/2 rounded-full border-[3px] border-white shadow-lg transition-[left] duration-500" style={{ left: `${position}%`, background: SEVERITY_COLOR[values.severity] ?? '#10213a' }} />}
              </div>
              <div className="flex justify-between text-xs text-soft">
                <span>{section ? `km ${section.startKm}` : ''}</span><b className="text-ink">{position !== null ? `km ${km}` : ''}</b><span>{section ? `km ${section.endKm}` : ''}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
