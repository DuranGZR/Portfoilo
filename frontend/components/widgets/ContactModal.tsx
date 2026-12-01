"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2, CheckCircle, AlertCircle, Mail, Sparkles, ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface ContactModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type FormStatus = 'idle' | 'loading' | 'success' | 'error';

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
    const t = useTranslations('contact');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [status, setStatus] = useState<FormStatus>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [focusedField, setFocusedField] = useState<string | null>(null);

    // Close on escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        setErrorMessage('');

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
            const response = await fetch(`${apiUrl}/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                setStatus('success');
                setFormData({ name: '', email: '', subject: '', message: '' });
                setTimeout(() => {
                    onClose();
                    setStatus('idle');
                }, 2500);
            } else {
                const data = await response.json();
                setErrorMessage(data.detail || t('error'));
                setStatus('error');
            }
        } catch {
            setErrorMessage(t('error'));
            setStatus('error');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-[#0E0E0E]/65 backdrop-blur-sm z-50"
                    />

                    {/* Side Panel - Slides from Right */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="h-full bg-[#0E0E0E] portfolio-light:bg-[#CDCDCD] border-l border-[#636363]/35 flex flex-col overflow-hidden">
                            
                            {/* Animated Background Elements */}
                            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                                <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#636363]/10 rounded-full blur-3xl" />
                                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#232323]/40 portfolio-light:bg-[#636363]/10 rounded-full blur-3xl" />
                                {/* Grid Pattern */}
                                <div className="absolute inset-0 opacity-[0.04]" style={{
                                    backgroundImage: `linear-gradient(#636363 1px, transparent 1px), linear-gradient(90deg, #636363 1px, transparent 1px)`,
                                    backgroundSize: '32px 32px'
                                }} />
                            </div>

                            {/* Header */}
                            <div className="relative flex items-start justify-between p-6 md:p-8">
                                <div className="space-y-2">
                                    {/* Badge */}
                                    <motion.div 
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#232323] portfolio-light:bg-[#636363]/15 border border-[#636363]/35 rounded-full"
                                    >
                                        <Mail className="w-3 h-3 text-[#CDCDCD] portfolio-light:text-[#0E0E0E]" />
                                        <span className="text-[10px] font-medium text-[#CDCDCD] portfolio-light:text-[#0E0E0E] uppercase tracking-wider">İletişim</span>
                                    </motion.div>
                                    
                                    <motion.h2 
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.15 }}
                                        className="text-2xl md:text-3xl font-display font-bold text-[#CDCDCD] portfolio-light:text-[#0E0E0E]"
                                    >
                                        {t('title')}
                                    </motion.h2>
                                    
                                    <motion.p 
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="text-sm text-[#636363] portfolio-light:text-[#232323]"
                                    >
                                        Mesajınız doğrudan iletilecektir.
                                    </motion.p>
                                </div>
                                
                                <motion.button
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    onClick={onClose}
                                    className="p-2.5 text-[#636363] hover:text-[#CDCDCD] portfolio-light:text-[#232323] portfolio-light:hover:text-[#0E0E0E] hover:bg-[#232323] portfolio-light:hover:bg-[#636363]/15 rounded-xl transition-all border border-transparent hover:border-[#636363]/35"
                                >
                                    <X className="w-5 h-5" />
                                </motion.button>
                            </div>

                            {/* Form Container */}
                            <form onSubmit={handleSubmit} className="relative flex-1 overflow-y-auto px-6 md:px-8 pb-6">
                                <div className="space-y-5">
                                    
                                    {/* Name Field */}
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.25 }}
                                        className="space-y-2"
                                    >
                                        <label className="flex items-center gap-2 text-xs font-semibold text-[#CDCDCD]/80 portfolio-light:text-[#232323] uppercase tracking-wider">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#636363]" />
                                            {t('name')}
                                        </label>
                                        <div className={`relative rounded-2xl transition-all duration-300 ${focusedField === 'name' ? 'ring-2 ring-[#636363]/50' : ''}`}>
                                            <input
                                                type="text"
                                                name="name"
                                                required
                                                minLength={2}
                                                maxLength={100}
                                                value={formData.name}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField('name')}
                                                onBlur={() => setFocusedField(null)}
                                                disabled={status === 'loading'}
                                                className="w-full px-5 py-4 bg-[#232323]/80 portfolio-light:bg-[#CDCDCD] border border-[#636363]/35 rounded-2xl text-[#CDCDCD] portfolio-light:text-[#0E0E0E] placeholder-[#636363] focus:outline-none focus:border-[#CDCDCD]/60 portfolio-light:focus:border-[#0E0E0E] focus:bg-[#232323] portfolio-light:focus:bg-[#CDCDCD] transition-all disabled:opacity-50"
                                                placeholder="Adınız Soyadınız"
                                            />
                                        </div>
                                    </motion.div>

                                    {/* Email Field */}
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="space-y-2"
                                    >
                                        <label className="flex items-center gap-2 text-xs font-semibold text-[#CDCDCD]/80 portfolio-light:text-[#232323] uppercase tracking-wider">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#636363]" />
                                            {t('email')}
                                        </label>
                                        <div className={`relative rounded-2xl transition-all duration-300 ${focusedField === 'email' ? 'ring-2 ring-[#636363]/50' : ''}`}>
                                            <input
                                                type="email"
                                                name="email"
                                                required
                                                value={formData.email}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField('email')}
                                                onBlur={() => setFocusedField(null)}
                                                disabled={status === 'loading'}
                                                className="w-full px-5 py-4 bg-[#232323]/80 portfolio-light:bg-[#CDCDCD] border border-[#636363]/35 rounded-2xl text-[#CDCDCD] portfolio-light:text-[#0E0E0E] placeholder-[#636363] focus:outline-none focus:border-[#CDCDCD]/60 portfolio-light:focus:border-[#0E0E0E] focus:bg-[#232323] portfolio-light:focus:bg-[#CDCDCD] transition-all disabled:opacity-50"
                                                placeholder="ornek@email.com"
                                            />
                                        </div>
                                    </motion.div>

                                    {/* Subject Field */}
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.35 }}
                                        className="space-y-2"
                                    >
                                        <label className="flex items-center gap-2 text-xs font-semibold text-[#CDCDCD]/80 portfolio-light:text-[#232323] uppercase tracking-wider">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#636363]/70" />
                                            {t('subject')}
                                            <span className="text-[#636363] normal-case">(opsiyonel)</span>
                                        </label>
                                        <div className={`relative rounded-2xl transition-all duration-300 ${focusedField === 'subject' ? 'ring-2 ring-[#636363]/50' : ''}`}>
                                            <input
                                                type="text"
                                                name="subject"
                                                maxLength={200}
                                                value={formData.subject}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField('subject')}
                                                onBlur={() => setFocusedField(null)}
                                                disabled={status === 'loading'}
                                                className="w-full px-5 py-4 bg-[#232323]/80 portfolio-light:bg-[#CDCDCD] border border-[#636363]/35 rounded-2xl text-[#CDCDCD] portfolio-light:text-[#0E0E0E] placeholder-[#636363] focus:outline-none focus:border-[#CDCDCD]/60 portfolio-light:focus:border-[#0E0E0E] focus:bg-[#232323] portfolio-light:focus:bg-[#CDCDCD] transition-all disabled:opacity-50"
                                                placeholder="İş Teklifi / Proje / Soru..."
                                            />
                                        </div>
                                    </motion.div>

                                    {/* Message Field */}
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.4 }}
                                        className="space-y-2"
                                    >
                                        <label className="flex items-center gap-2 text-xs font-semibold text-[#CDCDCD]/80 portfolio-light:text-[#232323] uppercase tracking-wider">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#636363]" />
                                            {t('message')}
                                        </label>
                                        <div className={`relative rounded-2xl transition-all duration-300 ${focusedField === 'message' ? 'ring-2 ring-[#636363]/50' : ''}`}>
                                            <textarea
                                                name="message"
                                                required
                                                minLength={10}
                                                maxLength={5000}
                                                rows={5}
                                                value={formData.message}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField('message')}
                                                onBlur={() => setFocusedField(null)}
                                                disabled={status === 'loading'}
                                                className="w-full px-5 py-4 bg-[#232323]/80 portfolio-light:bg-[#CDCDCD] border border-[#636363]/35 rounded-2xl text-[#CDCDCD] portfolio-light:text-[#0E0E0E] placeholder-[#636363] focus:outline-none focus:border-[#CDCDCD]/60 portfolio-light:focus:border-[#0E0E0E] focus:bg-[#232323] portfolio-light:focus:bg-[#CDCDCD] transition-all resize-none disabled:opacity-50"
                                                placeholder="Mesajınızı detaylı bir şekilde yazabilirsiniz..."
                                            />
                                        </div>
                                        <p className="text-[10px] text-[#636363] text-right">
                                            {formData.message.length}/5000
                                        </p>
                                    </motion.div>

                                    {/* Status Messages */}
                                    <AnimatePresence mode="wait">
                                        {status === 'success' && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="flex items-center gap-4 p-5 bg-[#232323] portfolio-light:bg-[#636363]/15 border border-[#636363]/45 rounded-2xl"
                                            >
                                                <div className="w-12 h-12 rounded-2xl bg-[#636363]/20 flex items-center justify-center">
                                                    <CheckCircle className="w-6 h-6 text-[#CDCDCD] portfolio-light:text-[#0E0E0E]" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E]">Gönderildi!</p>
                                                    <p className="text-sm text-[#636363] portfolio-light:text-[#232323]">{t('success')}</p>
                                                </div>
                                            </motion.div>
                                        )}
                                        {status === 'error' && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="flex items-center gap-4 p-5 bg-[#232323] portfolio-light:bg-[#636363]/20 border border-[#CDCDCD]/40 portfolio-light:border-[#0E0E0E]/40 rounded-2xl"
                                            >
                                                <div className="w-12 h-12 rounded-2xl bg-[#636363]/25 flex items-center justify-center">
                                                    <AlertCircle className="w-6 h-6 text-[#CDCDCD] portfolio-light:text-[#0E0E0E]" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[#CDCDCD] portfolio-light:text-[#0E0E0E]">Hata!</p>
                                                    <p className="text-sm text-[#636363] portfolio-light:text-[#232323]">{errorMessage}</p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </form>

                            {/* Footer with Submit Button */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="relative p-6 md:p-8 border-t border-[#636363]/30 bg-[#0E0E0E]/90 portfolio-light:bg-[#CDCDCD]/90 backdrop-blur-sm"
                            >
                                <motion.button
                                    type="submit"
                                    disabled={status === 'loading' || status === 'success'}
                                    onClick={handleSubmit}
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.99 }}
                                    className="group relative w-full flex items-center justify-center gap-3 px-8 py-5 bg-[#CDCDCD] portfolio-light:bg-[#0E0E0E] hover:bg-[#636363] hover:text-[#CDCDCD] rounded-2xl text-[#0E0E0E] portfolio-light:text-[#CDCDCD] font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                                >
                                    {/* Button Shine Effect */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0E0E0E]/15 portfolio-light:via-[#CDCDCD]/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                    
                                    {status === 'loading' ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            <span>{t('sending')}</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-5 h-5" />
                                            <span>{t('send')}</span>
                                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </motion.button>
                                
                                {/* Quick Info */}
                                <p className="text-center text-[10px] text-[#636363] mt-4">
                                    Genellikle 24 saat içinde yanıt veririm
                                </p>
                            </motion.div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
