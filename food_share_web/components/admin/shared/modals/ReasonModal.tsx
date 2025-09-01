'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';

interface ReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, notify?: boolean) => void;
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
  const [notify, setNotify] = useState(false);

  const handleClose = () => {
    setReason('');
    setNotify(false);
    onClose();
  };

  const handleConfirm = () => {
    if (required && !reason.trim()) return;
    onConfirm(reason.trim(), notify);
    setReason('');
    setNotify(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 modal-backdrop flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="modal-content rounded-lg shadow-xl w-full max-w-md mx-4"
          >
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900/20">
                  <AlertTriangle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">
                    {title}
                  </h3>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <p className="text-muted-foreground mb-4">
                {message}
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {reasonLabel} {required && <span className="text-red-500">*</span>}
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={reasonPlaceholder}
                    className="w-full p-3 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                    rows={3}
                    required={required}
                  />
                </div>
                
                {showNotifyOption && (
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="notify"
                      checked={notify}
                      onChange={(e) => setNotify(e.target.checked)}
                      className="w-4 h-4 text-primary border-border rounded focus:ring-primary focus:ring-2"
                    />
                    <label htmlFor="notify" className="ml-2 text-sm text-foreground">
                      {notifyLabel}
                    </label>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={handleClose}
                  disabled={loading}
                  className="px-4 py-2 text-muted-foreground border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
                >
                  {cancelText}
                </button>
                
                <button
                  onClick={handleConfirm}
                  disabled={loading || (required && !reason.trim())}
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
