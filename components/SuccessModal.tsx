"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import { useEffect } from "react";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
}

export default function SuccessModal({ isOpen, onClose, title, message }: SuccessModalProps) {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative z-[101] w-full max-w-md overflow-hidden rounded-[2.5rem] bg-white p-10 shadow-[0_40px_100px_-20px_rgba(30,64,175,0.25)] border border-blue-50"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-50/50 rounded-full blur-2xl -ml-12 -mb-12" />

            <button
              onClick={onClose}
              className="absolute right-6 top-6 rounded-xl p-2 text-slate-300 hover:bg-slate-50 hover:text-slate-600 transition-all duration-300"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="mb-8 relative">
                <div className="absolute inset-0 bg-blue-100 rounded-[2rem] blur-xl opacity-50 animate-pulse" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200">
                  <CheckCircle2 className="h-10 w-10" />
                </div>
              </div>
              
              <h3 className="mb-4 text-2xl font-black text-slate-900 uppercase tracking-tighter leading-tight">
                {title}
              </h3>
              
              <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-[280px]">
                {message}
              </p>

              <button
                onClick={onClose}
                className="mt-10 w-full rounded-2xl bg-slate-900 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-slate-200 transition-all duration-300 hover:bg-blue-600 hover:shadow-blue-200 hover:-translate-y-1 active:scale-95"
              >
                Đã hiểu
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
