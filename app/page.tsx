import Link from 'next/link';
import { ShieldCheck, Upload } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] animate-pulse delay-700"></div>
      </div>

      <div className="glass-card p-12 max-w-2xl w-full text-center animate-fade-in relative z-10">
        <div className="mb-8 flex justify-center">
          <div className="p-4 rounded-full bg-white/5 border border-white/10">
            <ShieldCheck size={64} className="text-[#00ff9d]" />
          </div>
        </div>

        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Verificación de Certificados
        </h1>

        <p className="text-xl text-gray-300 mb-12 leading-relaxed">
          Bienvenido al sistema seguro de validación.
          Escanee el código QR de un certificado para verificar su autenticidad al instante.
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          {/* Note: In a real public app you might hide the admin link or put it behind a secret route */}
          <Link href="/admin" className="btn-secondary flex items-center gap-3 justify-center group">
            <Upload size={20} className="group-hover:scale-110 transition-transform" />
            Plataforma Administrativa
          </Link>
        </div>
      </div>

      <footer className="absolute bottom-6 text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} Sistema de Verificación Seguro
      </footer>
    </main>
  );
}
