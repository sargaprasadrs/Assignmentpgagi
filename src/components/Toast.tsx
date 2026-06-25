"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ToastProps {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
  isVisible: boolean;
}

export default function Toast({ message, type, onClose, isVisible }: ToastProps) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 right-6 z-50 max-w-sm w-full"
        >
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-xl p-4 shadow-2xl shadow-black/50 flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {type === "success" ? (
                <CheckCircle2 className="w-5 h-5 text-teal-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-500" />
              )}
            </div>
            <div className="flex-grow">
              <p className="text-sm font-medium text-slate-100">{message}</p>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
