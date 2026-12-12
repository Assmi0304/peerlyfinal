import React from 'react';
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';

export const RouteErrorBoundary: React.FC = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = 'Something went wrong loading this view';
  let detail = 'An unexpected error occurred while rendering this route.';

  if (isRouteErrorResponse(error)) {
    title = `Route Error (${error.status})`;
    detail = error.statusText || detail;
  } else if (error instanceof Error) {
    detail = error.message || detail;
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-16 px-4 bg-[#000000] text-white">
      <Container size="sm">
        <div
          role="alert"
          className="text-center bg-[#0B0D10] border border-[#1A1F26] rounded-2xl p-8 sm:p-10 shadow-2xl space-y-5"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-rose-400">
              Route Boundary Recovery
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
            <p className="text-sm text-[#A7ADB5] leading-relaxed">{detail}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="md"
              onClick={() => window.location.reload()}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              Reload View
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate('/')}
              icon={<Home className="w-4 h-4" />}
            >
              Return Home
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
};
