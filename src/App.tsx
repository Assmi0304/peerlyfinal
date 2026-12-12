import { useMemo } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import { appRoutes } from './routes';

export default function App() {
  const router = useMemo(() => createBrowserRouter(appRoutes), []);

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
