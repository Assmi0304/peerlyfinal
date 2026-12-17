import { useLocation, useNavigate } from 'react-router';

/** Goes back one page, or home when the visitor landed straight on this page. */
export function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  if (location.pathname === '/' || location.pathname === '/team-builder') return null;

  const cameFromInsideApp = location.key !== 'default';
  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-4 sm:px-10">
      <button
        type="button"
        onClick={() => (cameFromInsideApp ? navigate(-1) : navigate('/'))}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-1 text-sm font-medium text-soft hover:text-fg"
      >
        <span aria-hidden="true">←</span> Back
      </button>
    </div>
  );
}
