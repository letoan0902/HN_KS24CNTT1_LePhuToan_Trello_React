import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState, AppDispatch } from '../redux/store';
import { loadUserFromStorage } from '../redux/slices/authSlice';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Check if user exists in localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      // Load user from localStorage
      dispatch(loadUserFromStorage());
    } else {
      // No user in localStorage, redirect to login
      navigate('/login');
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    // Redirect to login if no user after loading
    if (!user && !authLoading) {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        navigate('/login');
      }
    }
  }, [user, authLoading, navigate]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-700">Authenticating...</span>
        </div>
      </div>
    );
  }

  // Show children if user is authenticated
  if (user) {
    return <>{children}</>;
  }

  // Return null while redirecting
  return null;
}
