import React from "react";

interface DeleteModalProps {
  isOpen: boolean;
  noticeTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}

export default function DeleteModal({
  isOpen,
  noticeTitle,
  onConfirm,
  onCancel,
  deleting,
}: DeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="relative w-full max-w-md overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-6 transform transition-all duration-300 scale-100 animate-in fade-in zoom-in-95">
        {/* Glow decoration */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-amber-500 to-red-600" />
        
        <div className="flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center text-red-500 dark:text-red-400 text-3xl mb-4 border border-red-100 dark:border-red-900/50 shadow-inner">
            ⚠️
          </div>
          
          <h2
            id="modal-title"
            className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-2"
          >
            Delete Notice?
          </h2>
          
          <p className="text-zinc-600 dark:text-zinc-400 text-sm text-center leading-relaxed mb-6">
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold break-words">
              &ldquo;{noticeTitle}&rdquo;
            </strong>
            ? This action cannot be undone and will permanently remove this notice from the board.
          </p>
          
          <div className="flex items-center gap-3 w-full">
            <button
              id="cancel-delete-btn"
              className="flex-1 px-4 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 rounded-xl transition-all active:scale-98 disabled:opacity-50"
              onClick={onCancel}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              id="confirm-delete-btn"
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 rounded-xl transition-all shadow-md shadow-red-500/20 dark:shadow-none hover:shadow-lg active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
              onClick={onConfirm}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Deleting...
                </>
              ) : (
                "Yes, Delete"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

