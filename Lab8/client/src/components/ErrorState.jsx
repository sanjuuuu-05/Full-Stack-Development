import { TriangleAlert, RotateCw } from 'lucide-react';

export default function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="panel pop-in flex flex-col items-center gap-3 p-10 text-center">
      <TriangleAlert size={36} className="text-stop" />
      <h2 className="text-2xl">{error.status === 404 ? 'Record not found' : 'Data did not load'}</h2>
      <p className="max-w-md text-soft">{error.message}</p>
      {onRetry && <button className="btn btn-dark" onClick={onRetry}><RotateCw size={16} />Try again</button>}
    </div>
  );
}
