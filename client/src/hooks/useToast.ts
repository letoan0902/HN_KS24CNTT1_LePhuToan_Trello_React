import { useState } from 'react';
import type { ToastState } from '../types';

export const useToast = () => {
  const [toastState, setToastState] = useState<ToastState>({
    toastError: null,
    toastSuccess: null
  });

  const showSuccess = (msg: string) => {
    setToastState(prev => ({ ...prev, toastSuccess: msg }));
    setTimeout(() => setToastState(prev => ({ ...prev, toastSuccess: null })), 1000);
  };

  const showError = (msg: string) => {
    setToastState(prev => ({ ...prev, toastError: msg }));
    setTimeout(() => setToastState(prev => ({ ...prev, toastError: null })), 2000);
  };

  const closeError = () => setToastState(prev => ({ ...prev, toastError: null }));
  const closeSuccess = () => setToastState(prev => ({ ...prev, toastSuccess: null }));

  return {
    toastState,
    showSuccess,
    showError,
    closeError,
    closeSuccess
  };
};
