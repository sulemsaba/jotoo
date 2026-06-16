import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { PageTitle } from './components/PageTitle';
import DefaultLayout from './layout/DefaultLayout';
import { SignIn } from './pages/Authentication/SignIn';
import { ECommerce } from './pages/Dashboard/ECommerce';
import { Jobs } from './pages/Jobs';
import { Subsidiaries } from './pages/Subsidiaries';
import { Categories } from './pages/Categories';
import { Applications } from './pages/Applications';
import { Contacts } from './pages/Contacts';
import { News } from './pages/News';
import Loader from './common/Loader';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30000,
    },
  },
});

function ProtectedRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <DefaultLayout>
      <Outlet />
    </DefaultLayout>
  );
}

function PublicRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Loader />;
  if (user) return <Navigate to="/" replace />;

  return <Outlet />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route
          path="/login"
          element={
            <>
              <PageTitle title="Sign In" />
              <SignIn />
            </>
          }
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route
          index
          element={
            <>
              <PageTitle title="Dashboard" />
              <ECommerce />
            </>
          }
        />
        <Route
          path="/jobs"
          element={
            <>
              <PageTitle title="Jobs" />
              <Jobs />
            </>
          }
        />
        <Route
          path="/subsidiaries"
          element={
            <>
              <PageTitle title="Subsidiaries" />
              <Subsidiaries />
            </>
          }
        />
        <Route
          path="/categories"
          element={
            <>
              <PageTitle title="Categories" />
              <Categories />
            </>
          }
        />
        <Route
          path="/applications"
          element={
            <>
              <PageTitle title="Applications" />
              <Applications />
            </>
          }
        />
        <Route
          path="/contacts"
          element={
            <>
              <PageTitle title="Contacts" />
              <Contacts />
            </>
          }
        />
        <Route
          path="/news"
          element={
            <>
              <PageTitle title="News" />
              <News />
            </>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/admin">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontSize: '14px',
                borderRadius: '4px',
              },
            }}
          />
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
}
