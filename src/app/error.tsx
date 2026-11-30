"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
        <div className="inline-flex p-3 rounded-full bg-red-50 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-600" />
        </div>
        <h1 className="text-lg font-semibold text-slate-900">
          Algo correu mal
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Ocorreu um erro ao processar o pedido. Tente novamente.
          {error.digest && (
            <span className="block mt-1 text-xs text-slate-400">
              Referência: {error.digest}
            </span>
          )}
        </p>
        <button
          onClick={reset}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-800 hover:bg-blue-900 text-white text-sm font-medium px-4 py-2.5 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
