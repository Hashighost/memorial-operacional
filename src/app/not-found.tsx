import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
        <div className="inline-flex p-3 rounded-full bg-slate-100 mb-4">
          <FileQuestion className="w-6 h-6 text-slate-500" />
        </div>
        <h1 className="text-lg font-semibold text-slate-900">
          Página não encontrada
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          O endereço pedido não existe ou foi movido.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-lg bg-blue-800 hover:bg-blue-900 text-white text-sm font-medium px-4 py-2.5 transition-colors"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
