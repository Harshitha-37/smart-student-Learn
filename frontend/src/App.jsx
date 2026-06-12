import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import TrainerDashboard from './pages/TrainerDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Courses from './pages/Courses';
import Assignments from './pages/Assignments';
import Jobs from './pages/Jobs';
import Unauthorized from './pages/Unauthorized';
import './index.css';

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin')   return <Navigate to="/admin"   replace />;
  if (user.role === 'trainer') return <Navigate to="/trainer" replace />;
  return <Navigate to="/student" replace />;
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/login"        element={<Login />} />
        <Route path="/register"     element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/"             element={<HomeRedirect />} />

        <Route path="/admin"
          element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
        <Route path="/trainer"
          element={<PrivateRoute roles={['trainer']}><TrainerDashboard /></PrivateRoute>} />
        <Route path="/student"
          element={<PrivateRoute roles={['student']}><StudentDashboard /></PrivateRoute>} />

        <Route path="/courses"
          element={<PrivateRoute><Courses /></PrivateRoute>} />
        <Route path="/assignments"
          element={<PrivateRoute><Assignments /></PrivateRoute>} />
        <Route path="/jobs"
          element={<PrivateRoute><Jobs /></PrivateRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;