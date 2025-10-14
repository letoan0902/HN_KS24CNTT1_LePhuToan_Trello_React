import type { ToastState } from '../../types';

interface ToastNotificationProps {
  toastState: ToastState;
  onCloseError: () => void;
  onCloseSuccess: () => void;
}

export default function ToastNotification({ 
  toastState, 
  onCloseError, 
  onCloseSuccess 
}: ToastNotificationProps) {
  return (
    <>
      {/* Thông báo Lỗi */}
      {toastState.toastError && (
        <div className="fixed top-4 right-4 z-[70]">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 w-80">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img src="/src/assets/icons/remove_circle.png" alt="Error" className="w-5 h-5" />
                <div>
                  <div className="text-red-800 font-bold text-sm">Error</div>
                  <div className="text-red-700 text-sm mt-1">
                    {toastState.toastError}
                  </div>
                </div>
              </div>
              <button 
                onClick={onCloseError}
                className="text-red-400 hover:text-red-600"
              >
                <img src="/src/assets/icons/_BaseCloseButton.png" alt="Close" className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thông báo Thành công */}
      {toastState.toastSuccess && (
        <div className="fixed top-4 right-4 z-[70]">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 w-80">
            <div className="flex items-center gap-3">
              <img src="/src/assets/icons/check_circle.png" alt="Success" className="w-5 h-5" />
              <div className="text-green-800 font-medium text-sm">{toastState.toastSuccess}</div>
              <button 
                onClick={onCloseSuccess}
                className="text-green-400 hover:text-green-600 ml-auto"
              >
                <img src="/src/assets/icons/_BaseCloseButton.png" alt="Close" className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
