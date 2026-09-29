import React, { useContext } from 'react';
import { Navigate, createBrowserRouter, RouterProvider } from 'react-router-dom';
import './App.css';
import AuthProvider, { AuthContext } from './context/AuthProvider';
import Layout from './components/Layout';
import PrivateLayout from './components/shell/PrivateLayout';
import PublicRoute from './components/PublicRoute';
import PrivateRoute from './components/PrivateRoute';
import HomePage from './pages/HomePage';
import AuthCallback from './pages/AuthCallback';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SetUsernamePage from './pages/SetUsernamePage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import TrashPage from './pages/TrashPage';
import SettingsPage from './pages/SettingsPage';
import NoteEditor from './pages/NoteEditor';
import ErrorPage from './pages/ErrorPage';

/** Reads the signed-in user so PrivateLayout can load their profile. */
function PrivateShell() {
  const { user } = useContext(AuthContext);
  return (
    <PrivateRoute>
      <PrivateLayout user={user} />
    </PrivateRoute>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'auth/callback', element: <AuthCallback /> },
      { path: 'login', element: <PublicRoute><LoginPage /></PublicRoute> },
      { path: 'register', element: <PublicRoute><RegisterPage /></PublicRoute> },
    ],
  },
  { path: '/set-username', element: <PrivateRoute><SetUsernamePage /></PrivateRoute> },
  {
    element: <PrivateShell />,
    children: [
      { path: 'dashboard', element: <DashboardPage mode="all" /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'projects/:id', element: <DashboardPage mode="project" /> },
      { path: 'favorites', element: <DashboardPage mode="favorites" /> },
      { path: 'bookmarked', element: <Navigate to="/favorites" replace /> },
      { path: 'trash', element: <TrashPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'notes/:id', element: <NoteEditor /> },
    ],
  },
  { path: '*', element: <ErrorPage /> },
]);

export default function App() {
  return (
    <div className="App">
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </div>
  );
}
