import React from 'react';

export default function Notification({ message, type = 'info', onClose }) {
    const bgColor = type === 'success' ? 'bg-green-100 text-green-800'
        : type === 'error' ? 'bg-red-100 text-red-800'
            : type === 'warning' ? 'bg-yellow-100 text-yellow-800'
                : 'bg-blue-100 text-blue-800';

    return (
        <div
            className={`fixed bottom-6 right-6 px-6 py-3 rounded-lg shadow-lg ${bgColor} cursor-pointer`}
            onClick={onClose}
        >
            {message}
        </div>
    );
}
