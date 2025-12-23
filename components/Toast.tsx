
import React, { useEffect } from 'react';
import { IconAlertTriangle, IconCheckCircle, IconX } from './ui/Icons.tsx';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
    id: string;
    message: string;
    type: ToastType;
    onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ id, message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => onClose(id), 5000);
        return () => clearTimeout(timer);
    }, [id, onClose]);

    const styles = {
        success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
        error: 'border-red-500/20 bg-red-500/10 text-red-400',
        info: 'border-blue-500/20 bg-blue-500/10 text-blue-400'
    };

    const icons = {
        success: <IconCheckCircle className="w-5 h-5 text-emerald-500" />,
        error: <IconAlertTriangle className="w-5 h-5 text-red-500" />,
        info: <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
    };

    return (
        <div className={`flex items-center justify-between p-4 rounded-2xl border backdrop-blur-md shadow-2xl animate-slide-up w-80 mb-3 ${styles[type]}`}>
            <div className="flex items-center gap-3">
                {icons[type]}
                <span className="text-xs font-bold tracking-tight leading-tight">{message}</span>
            </div>
            <button onClick={() => onClose(id)} className="p-1 hover:bg-white/5 rounded-lg transition-colors">
                <IconX className="w-4 h-4 opacity-50" />
            </button>
        </div>
    );
};

export default Toast;
