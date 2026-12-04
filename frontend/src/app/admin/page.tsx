'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Mail, Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import { authApi, extractErrorMessage } from '@/lib/api';
import styles from './page.module.css';

export default function AdminLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const existingToken = localStorage.getItem('adminToken');
        if (!existingToken) return;

        authApi
            .getProfile()
            .then(() => {
                router.replace('/admin/dashboard');
            })
            .catch(() => {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminInfo');
            });
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authApi.login(email.trim(), password);
            localStorage.setItem('adminToken', response.data.token);
            localStorage.setItem('adminInfo', JSON.stringify(response.data.admin));
            router.push('/admin/dashboard');
        } catch (err) {
            setError(extractErrorMessage(err, 'Login failed. Please check your credentials and try again.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.backgroundGradient} />

            <motion.div
                className={styles.loginCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
            >
                <div className={styles.header}>
                    <div className={styles.logo}>
                        <Image
                            src="/images/elohimtech-logo.jpg"
                            alt="ElohimTech Logo"
                            width={50}
                            height={50}
                            className={styles.logoImage}
                        />
                        <span className={styles.logoText}>Elohim</span>
                        <span className={styles.logoAccent}>tech</span>
                    </div>
                    <h1 className={styles.title}>Admin Portal</h1>
                    <p className={styles.subtitle}>Sign in to manage products, unit tags, and orders</p>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && (
                        <motion.div
                            className={styles.error}
                            role="alert"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </motion.div>
                    )}

                    <div className={styles.inputGroup}>
                        <label htmlFor="admin-email" className={styles.label}>
                            Email
                        </label>
                        <div className={styles.inputWrapper}>
                            <Mail size={18} className={styles.inputIcon} />
                            <input
                                id="admin-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@elohimtech.com"
                                className={styles.input}
                                autoComplete="email"
                                required
                            />
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="admin-password" className={styles.label}>
                            Password
                        </label>
                        <div className={styles.inputWrapper}>
                            <Lock size={18} className={styles.inputIcon} />
                            <input
                                id="admin-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className={styles.input}
                                autoComplete="current-password"
                                required
                            />
                        </div>
                    </div>

                    <motion.button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </motion.button>
                </form>

                <div className={styles.footer}>
                    <Link href="/" className={styles.backStoreLink}>
                        <ArrowLeft size={15} />
                        Return to Storefront
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
