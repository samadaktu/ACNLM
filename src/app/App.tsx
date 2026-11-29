import React, { Suspense, lazy, useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '../hooks/useTheme';
import { AuthProvider, useAuth } from '../hooks/useAuth';
import { ToastProvider } from '../components/ui/Toast';
import { Layout } from '../components/layout/Layout';
import { Skeleton } from '../components/ui/Skeleton';

// Code-split route components via React.lazy
const HomePage = lazy(() => import('../pages/HomePage').then((m) => ({ default: m.HomePage })));
const BooksCataloguePage = lazy(() => import('../pages/BooksCataloguePage').then((m) => ({ default: m.BooksCataloguePage })));
const BookDetailPage = lazy(() => import('../pages/BookDetailPage').then((m) => ({ default: m.BookDetailPage })));
const ResourcesPage = lazy(() => import('../pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage })));
const HelpPage = lazy(() => import('../pages/HelpPage').then((m) => ({ default: m.HelpPage })));
const DesignSystemPage = lazy(() => import('../pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })));
const LoginPage = lazy(() => import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const StudentDashboardPage = lazy(() => import('../pages/student/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage })));
const AdminDeskPage = lazy(() => import('../pages/admin/AdminDeskPage').then((m) => ({ default: m.AdminDeskPage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const AdminOnlyDesignRoute: React.FC = () => {
  const { isAdmin, isLoadingAuth } = useAuth();
  if (isLoadingAuth) {
    return <RouteLoadingFallback />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <DesignSystemPage />;
};

const RouteLoadingFallback = () => (
  <div className="space-y-6 max-w-4xl py-8 animate-in fade-in duration-150">
    <div className="space-y-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-10 w-96 max-w-full" />
      <Skeleton className="h-4 w-72 max-w-full" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route
                    index
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <HomePage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="books"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <BooksCataloguePage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="books/:id"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <BookDetailPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="resources"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <ResourcesPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="help"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <HelpPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="design"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <AdminOnlyDesignRoute />
                      </Suspense>
                    }
                  />
                  <Route
                    path="auth/login"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <LoginPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="auth/register"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <RegisterPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="dashboard"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <StudentDashboardPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="admin"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <AdminDeskPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <Suspense fallback={<RouteLoadingFallback />}>
                        <NotFoundPage />
                      </Suspense>
                    }
                  />
                </Route>
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
