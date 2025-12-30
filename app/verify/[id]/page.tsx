'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams } from 'next/navigation';
import { CheckCircle, XCircle, Loader2, Calendar, User, BookOpen, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface Certificate {
    id: string;
    student_name: string;
    course_name: string;
    registration_code: string;
    issue_date: string;
    certificate_url: string;
    created_at: string;
}

export default function VerificationPage() {
    const params = useParams();
    const id = params?.id as string;

    const [loading, setLoading] = useState(true);
    const [certificate, setCertificate] = useState<Certificate | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        const fetchCertificate = async () => {
            try {
                // Try searching by registration_code first (it's text)
                let { data, error } = await supabase
                    .from('certificates')
                    .select('*')
                    .eq('registration_code', id)
                    .single();

                // If not found, and id looks like a UUID, try searching by id
                if (!data && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
                    const result = await supabase
                        .from('certificates')
                        .select('*')
                        .eq('id', id)
                        .single();
                    data = result.data;
                    error = result.error;
                }

                if (!data) throw new Error('Not found');

                setCertificate(data);
            } catch (err) {
                console.error(err);
                setError('Certificado no encontrado o inválido.');
            } finally {
                setLoading(false);
            }
        };

        fetchCertificate();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f0f13]">
                <Loader2 className="animate-spin text-[#00ff9d]" size={48} />
            </div>
        );
    }

    if (error || !certificate) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-[#0f0f13] text-center">
                <div className="glass-card p-12 max-w-md w-full border-red-500/30 shadow-red-500/10">
                    <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <XCircle size={40} className="text-red-500" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Verificación Fallida</h1>
                    <p className="text-red-400 mb-8">{error || 'El certificado no existe en nuestros registros.'}</p>
                    <Link href="/" className="text-gray-400 hover:text-white underline">Volver al Inicio</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 md:p-8 flex flex-col items-center relative overflow-x-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                <div className="absolute top-[10%] left-[50%] -translate-x-1/2 w-[500px] h-[500px] bg-[#00ff9d]/10 rounded-full blur-[120px]"></div>
            </div>

            <div className="max-w-3xl w-full animate-fade-in relative z-10">
                {/* Success Badge */}
                <div className="glass-card p-8 mb-8 text-center border-[#00ff9d]/30 shadow-[0_0_50px_rgba(0,255,157,0.1)]">
                    <div className="w-20 h-20 bg-[#00ff9d]/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                        <CheckCircle size={40} className="text-[#00ff9d]" />
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                        Certificado Verificado
                    </h1>
                    <p className="text-[#00ff9d] font-medium tracking-wide uppercase text-sm md:text-base">
                        Documento Oficial y Auténtico
                    </p>
                </div>

                {/* Certificate Details */}
                <div className="glass-card p-8 grid md:grid-cols-2 gap-8 mb-8">
                    <div className="space-y-6">
                        <div>
                            <label className="text-sm text-gray-400 flex items-center gap-2 mb-1">
                                <User size={14} className="text-[#00ff9d]" /> Estudiante
                            </label>
                            <p className="text-xl md:text-2xl font-bold text-white">{certificate.student_name}</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-400 flex items-center gap-2 mb-1">
                                <BookOpen size={14} className="text-[#00ff9d]" /> Curso Completado
                            </label>
                            <p className="text-lg text-gray-200">{certificate.course_name}</p>
                        </div>

                        <div>
                            <label className="text-sm text-gray-400 flex items-center gap-2 mb-1">
                                <Calendar size={14} className="text-[#00ff9d]" /> Fecha de Emisión
                            </label>
                            <p className="text-lg text-gray-200">{certificate.issue_date}</p>
                        </div>
                    </div>

                    <div className="relative aspect-video bg-black/50 rounded-lg overflow-hidden border border-white/10 group cursor-pointer">
                        {/* Make the image a link to view full size if needed */}
                        <Link href={certificate.certificate_url} target="_blank">
                            {/* Note: In production you should configure remotePatterns for next/image with your supabase domain. 
                                 For this demo, using a standard img tag avoids the config hassle for the user. */}
                            <img
                                src={certificate.certificate_url}
                                alt="Certificado"
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                <span className="text-white text-sm bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">Ver Original</span>
                            </div>
                        </Link>
                    </div>
                </div>

                <div className="text-center">
                    <p className="text-gray-500 text-sm mb-4">
                        Este documento ha sido validado digitalmente por nuestra plataforma segura.
                        <br />Código de Registro: <span className="font-mono text-[#00ff9d] font-bold text-lg">{certificate.registration_code}</span>
                    </p>
                    <Link href="/" className="btn-secondary text-sm inline-block">
                        Verificar otro documento
                    </Link>
                </div>
            </div>
        </div>
    );
}
