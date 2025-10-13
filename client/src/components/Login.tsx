import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import type { AppDispatch, RootState } from '../redux/store';
import { loginUser, clearError, loadUserFromStorage } from '../redux/slices/authSlice';

export default function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoginAttempt, setIsLoginAttempt] = useState(false);

  useEffect(() => {
    dispatch(loadUserFromStorage());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && !isLoading && isLoginAttempt) {
      setShowSuccess(true);
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 2000);
    } else if (isAuthenticated && !isLoading && !isLoginAttempt) {
      window.location.href = '/dashboard';
    }
  }, [isAuthenticated, isLoading, isLoginAttempt]);

  useEffect(() => {
    if (error) {
      setShowError(true);
      setIsLoginAttempt(false);
    }
  }, [error]);

  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => {
        setShowError(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showError]);

  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowError(false);
    setShowSuccess(false);
    setIsLoginAttempt(true);
    dispatch(clearError());

    dispatch(loginUser({ 
      email: email.trim(), 
      password, 
      rememberMe 
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="fixed top-4 left-4 z-50 space-y-3">
          {showError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 w-80">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <img src="/src/assets/icons/remove_circle.png" alt="Error" className="w-5 h-5" />
                  <div>
                    <div className="text-red-800 font-bold text-sm">Error</div>
                    <div className="text-red-700 text-sm mt-1">
                      {error}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setShowError(false)}
                  className="text-red-400 hover:text-red-600"
                >
                  <img src="/src/assets/icons/_BaseCloseButton.png" alt="Close" className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {showSuccess && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 w-80">
              <div className="flex items-center gap-3">
                <img src="/src/assets/icons/check_circle.png" alt="Success" className="w-5 h-5" />
                <div className="text-green-800 font-medium text-sm">Đăng nhập thành công</div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <img 
              src="/src/assets/images/trello-logo.png" 
              alt="Trello Logo" 
              className="h-10 mx-auto mb-4"
            />
            <h1 className="text-2xl font-normal text-gray-800 font-roboto">Please sign in</h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-roboto">
                Email address
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-roboto"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-roboto">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-3 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-roboto"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="remember" className="ml-2 text-sm text-gray-700 font-roboto">
                Remember me
              </label>
            </div>

            <div className="text-sm text-gray-700 font-roboto">
              Don't have an account,{' '}
              <Link to="/register" className="text-blue-600 underline hover:text-blue-800 font-roboto">
                click here!
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-roboto"
            >
              {isLoading ? 'Đang đăng nhập...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500 font-roboto">© 2025 - Rikkei Education</p>
          </div>
        </div>
      </div>
    </div>
  );
}
