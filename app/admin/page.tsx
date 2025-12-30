'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { QRCodeSVG } from 'qrcode.react';
import { Upload, CheckCircle, Loader2, FileText, User, GraduationCap, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
    const [loading, setLoading] = useState(false);
    const [studentName, setStudentName] = useState('');
    const [courseName, setCourseName] = useState('');
    const [registrationCode, setRegistrationCode] = useState('');
    const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
    const [file, setFile] = useState<File | null>(null);
    const [createdId, setCreatedId] = useState<string | null>(null);

    // Live QR Preview URL
    const [previewUrl, setPreviewUrl] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const code = registrationCode.trim();
            if (code) {
                setPreviewUrl(`${window.location.origin}/verify/${code}`);
            } else {
                setPreviewUrl('');
            }
        }
    }, [registrationCode]);

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !studentName || !courseName || !registrationCode) return;

        setLoading(true);
        try {
            // 1. Upload File
            const fileExt = file.name.split('.').pop();
            const fileName = `${registrationCode}-${Math.random().toString(36).substring(7)}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('certificates')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // 2. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('certificates')
                .getPublicUrl(filePath);

            // 3. Insert Record
            const { data, error: insertError } = await supabase
                .from('certificates')
                .insert([
                    {
                        student_name: studentName,
                        course_name: courseName,
                        registration_code: registrationCode,
                        issue_date: issueDate,
                        certificate_url: publicUrl,
                    },
                ])
                .select()
                .single();

            if (insertError) throw insertError;

            setCreatedId(data.id);
        } catch (error: any) {
            alert('Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-8 flex flex-col items-center justify-center relative">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                <div className="absolute top-10 left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px]"></div>
                <div className="absolute bottom-10 right-10 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px]"></div>
            </div>

            <div className="glass-card max-w-5xl w-full p-8 grid md:grid-cols-2 gap-12 animate-fade-in">

                {/* Left Side: Form */}
                <div>
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold mb-2">Nuevo Certificado</h2>
                        <p className="text-gray-400">Genere el QR previamente para incluirlo en el diseño, luego suba el archivo final.</p>
                    </div>

                    <form onSubmit={handleUpload} className="space-y-5">

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                                <span className="text-[#00ff9d]">#</span> Código de Registro (Único)
                            </label>
                            <input
                                type="text"
                                placeholder="Ej: CERT-2025-001"
                                value={registrationCode}
                                onChange={(e) => setRegistrationCode(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#00ff9d] transition-colors uppercase tracking-wider"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                                <User size={16} className="text-[#00ff9d]" /> Estudiante
                            </label>
                            <input
                                type="text"
                                placeholder="Nombre Completo"
                                value={studentName}
                                onChange={(e) => setStudentName(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#00ff9d] transition-colors"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                                <GraduationCap size={16} className="text-[#00ff9d]" /> Curso / Taller
                            </label>
                            <input
                                type="text"
                                placeholder="Nombre del Curso"
                                value={courseName}
                                onChange={(e) => setCourseName(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#00ff9d] transition-colors"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                                <Calendar size={16} className="text-[#00ff9d]" /> Fecha de Emisión
                            </label>
                            <input
                                type="date"
                                value={issueDate}
                                onChange={(e) => setIssueDate(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#00ff9d] transition-colors [color-scheme:dark]"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                                <FileText size={16} className="text-[#00ff9d]" /> Certificado Final (PDF/Imagen)
                            </label>
                            <div className="relative border-2 border-dashed border-white/10 rounded-lg p-6 hover:border-[#00ff9d]/50 transition-colors group text-center cursor-pointer">
                                <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    required
                                />
                                <div className="flex flex-col items-center gap-2 text-gray-400 group-hover:text-white transition-colors">
                                    <Upload size={24} />
                                    <span className="text-sm">{file ? file.name : 'Subir archivo con QR incluido'}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary flex items-center justify-center gap-2 mt-4"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : 'Registrar Certificado'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <Link href="/" className="text-sm text-gray-500 hover:text-white transition-colors">Volver al Inicio</Link>
                    </div>
                </div>

                {/* Right Side: QR Preview */}
                <div className="flex flex-col items-center justify-center border-l border-white/10 p-4 relative">

                    <div className="absolute top-0 right-0 p-4">
                        <div className="text-xs text-gray-500 uppercase tracking-widest font-bold">Vista Previa QR</div>
                    </div>

                    {!createdId && !previewUrl && (
                        <div className="text-center text-gray-600 space-y-4">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle size={40} className="text-gray-700" />
                            </div>
                            <p>Ingrese un Código de Registro para generar el QR.</p>
                        </div>
                    )}

                    {previewUrl && !createdId && (
                        <div className="text-center animate-fade-in space-y-6">
                            <div className="bg-white p-4 rounded-xl inline-block shadow-lg shadow-[#00ff9d]/10">
                                <QRCodeSVG value={previewUrl} size={200} />
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm text-[#00ff9d]">QR Listo para usar</p>
                                <p className="text-xs text-gray-400 max-w-[250px] mx-auto">
                                    Copie este QR y póngalo en su diseño de certificado antes de subirlo.
                                </p>
                                <div className="bg-black/30 p-2 rounded text-xs font-mono text-gray-500 break-all">
                                    {previewUrl}
                                </div>
                            </div>
                        </div>
                    )}

                    {createdId && (
                        <div className="text-center animate-fade-in space-y-6">
                            <div className="w-16 h-16 bg-[#00ff9d]/20 rounded-full flex items-center justify-center mx-auto mb-4 text-[#00ff9d]">
                                <CheckCircle size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-white">¡Registrado con Éxito!</h3>

                            <div className="bg-white p-4 rounded-xl inline-block shadow-lg shadow-[#00ff9d]/20 opacity-50 grayscale">
                                {/* Show the QR again just in case, but indicated as done */}
                                <QRCodeSVG value={previewUrl} size={150} />
                            </div>

                            <p className="text-sm text-gray-400">El certificado ya es verificable públicamente.</p>

                            <button
                                onClick={() => {
                                    setCreatedId(null);
                                    setStudentName('');
                                    setCourseName('');
                                    setRegistrationCode('');
                                    setFile(null);
                                    setPreviewUrl('');
                                }}
                                className="btn-secondary text-xs mt-4"
                            >
                                Registrar Nuevo
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
