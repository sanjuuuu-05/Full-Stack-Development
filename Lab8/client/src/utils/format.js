export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

// Today's date in the user's own time zone, as YYYY-MM-DD.
export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export const SEVERITY_COLOR = { Low: '#4f7fd9', Medium: '#e0a800', High: '#ef7d00', Critical: '#d92d35' };

export function downloadCsv(rows) {
  const columns = ['code', 'title', 'category', 'severity', 'status', 'section', 'line', 'km', 'inspector', 'reportedOn', 'speedLimit', 'notes'];
  const cell = (value) => {
    let text = String(value ?? '');
    if (/^[=+\-@]/.test(text)) text = `'${text}`; // stop spreadsheets reading it as a formula
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [columns.join(','), ...rows.map((row) => columns.map((c) => cell(row[c])).join(','))].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'trackguard-defects.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}
