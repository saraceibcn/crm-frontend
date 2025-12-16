import React from "react";

export default function Modal({ children, onClose }) {
    return (
        <div
            className="fixed inset-0 bg-black/40 flex justify-center items-center z-50"
            onClick={onClose}   // clic al fons = tanca
        >
            <div
                className="bg-white p-6 rounded-xl shadow-xl w-[450px] max-h-[90vh] overflow-auto"
                onClick={(e) => e.stopPropagation()}  // EVITA que els clics vagin a sota
            >
                {children}
            </div>
        </div>
    );
}
