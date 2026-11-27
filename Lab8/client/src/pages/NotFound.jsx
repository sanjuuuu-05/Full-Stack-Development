import { Link } from 'react-router-dom';
import SignalHead from '../components/SignalHead.jsx';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <SignalHead aspect="red" />
      <h1 className="text-5xl">This line ends here</h1>
      <p className="text-soft">No page exists at this address.</p>
      <Link to="/" className="btn btn-primary">Return to control room</Link>
    </div>
  );
}
