'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

export interface ReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, notifyUser?: boolean) => void;
  title: string;
  message: string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  confirmText?: string;
  cancelText?: string;
  showNotifyOption?: boolean;
  notifyLabel?: string;
  loading?: boolean;
  required?: boolean;
}

export function ReasonModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  reasonLabel = "Reason",
  reasonPlaceholder = "Enter reason...",
  confirmText = "Confirm",
  cancelText = "Cancel",
  showNotifyOption = false,
  notifyLabel = "Notify user",
  loading = false,
  required = true
}: ReasonModalProps) {
  const [reason, setReason] = useState('');
  const [notifyUser, setNotifyUser] = useState(true);

  const handleConfirm = () => {
    if (required && !reason.trim()) return;
    onConfirm(reason, showNotifyOption ? notifyUser : undefined);
  };

  const handleClose = () => {
    setReason('');
    setNotifyUser(true);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4"
          >
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-full bg-orange-100">
                  <AlertTriangle className="h-6 w-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {title}
                  </h3>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <p className="text-gray-600 mb-4">
                {message}
              </p>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {reasonLabel} {required && <span className="text-red-500">*</span>}
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={reasonPlaceholder}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                    required={required}
                  />
                </div>
                
                {showNotifyOption && (
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="notifyUser"
                      checked={notifyUser}
                      onChange={(e) => setNotifyUser(e.target.checked)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <label htmlFor="notifyUser" className="text-sm text-gray-700">
                      {notifyLabel}
                    </label>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={handleClose}
                  disabled={loading}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  {cancelText}
                </button>
                
                <button
                  onClick={handleConfirm}
                  disabled={loading || (required && !reason.trim())}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    confirmText
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default ReasonModal;
