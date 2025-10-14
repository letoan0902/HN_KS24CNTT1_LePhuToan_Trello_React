import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import type { AppDispatch, RootState } from '../redux/store';
import { registerUser, clearError } from '../redux/slices/authSlice';
import ToastNotification from './common/ToastNotification';
import { useToast } from '../hooks/useToast';

export default function Register() {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // Toast hook
  const { toastState, showSuccess, showError, closeError, closeSuccess } = useToast();

  useEffect(() => {
    if (isAuthenticated) {
      showSuccess('Đăng ký thành công');
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 2000);
    }
  }, [isAuthenticated, showSuccess]);

  useEffect(() => {
    if (error) {
      showError(error);
    }
  }, [error, showError]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    closeError();
    closeSuccess();
    dispatch(clearError());

    dispatch(registerUser({ 
      email: email.trim(), 
      username: username.trim(),
      password 
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Toast Notifications */}
        <ToastNotification 
          toastState={toastState}
          onCloseError={closeError}
          onCloseSuccess={closeSuccess}
        />

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <img 
              src="/src/assets/images/trello-logo.png" 
              alt="Trello Logo" 
              className="h-10 mx-auto mb-4"
            />
            <h1 className="text-2xl font-normal text-gray-800 font-roboto">Please sign up</h1>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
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
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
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

            <div className="text-sm text-gray-700 font-roboto">
              Already have an account,{' '}
              <Link to="/login" className="text-blue-600 underline hover:text-blue-800 font-roboto">
                click here!
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-roboto"
            >
              {isLoading ? 'Đang đăng ký...' : 'Sign up'}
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
