import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type = 'success', onClose, duration = 2500 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const bg =
    type === 'success' ? 'bg-primary-700' : type === 'error' ? 'bg-red-600' : 'bg-gray-800';

  return (
    <div className="fixed top-16 left-0 right-0 z-[100] flex justify-center px-4 pointer-events-none">
      <div className={`${bg} text-white px-5 py-3 rounded-xl shadow-lg text-sm font-medium max-w-sm w-full text-center pointer-events-auto`}>
        {message}
      </div>
    </div>
  );
}
