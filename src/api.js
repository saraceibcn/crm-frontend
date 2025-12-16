
import { X } from 'lucide-react';

export default function Modal({ children, onClose }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="relative w-full max-w-lg mx-auto">
                <div className="bg-white rounded-xl shadow-2xl p-6 relative transform transition-all scale-100">
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
                    >
                        <X size={20} />
                    </button>
                    {children}
                </div>
            </div>
        </div>
    );
}
