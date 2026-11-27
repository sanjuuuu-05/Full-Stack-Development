import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CommandSearch from './components/CommandSearch.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Defects from './pages/Defects.jsx';
import DefectDetail from './pages/DefectDetail.jsx';
import DefectEditor from './pages/DefectEditor.jsx';
import ApiConsole from './pages/ApiConsole.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Ctrl+K (or Cmd+K) opens quick search from anywhere.
  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header onSearch={() => setSearchOpen(true)} />
      <main key={pathname} className="page-in mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/defects" element={<Defects />} />
          <Route path="/defects/new" element={<DefectEditor />} />
          <Route path="/defects/:id" element={<DefectDetail />} />
          <Route path="/defects/:id/edit" element={<DefectEditor />} />
          <Route path="/api-console" element={<ApiConsole />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {searchOpen && <CommandSearch onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
