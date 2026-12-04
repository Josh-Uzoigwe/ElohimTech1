'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Printer, CheckCircle2, Clock, XCircle, Receipt as ReceiptIcon } from 'lucide-react';
import { Header, Footer, WhatsAppButton } from '@/components';
import { ordersApi, extractErrorMessage } from '@/lib/api';
import { formatNaira, type Receipt } from '@/types';
import styles from './page.module.css';

function ReceiptLookupContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialId = searchParams.get('id') || '';

    const [receiptInput, setReceiptInput] = useState(initialId);
    const [receipt, setReceipt] = useState<Receipt | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const lookupReceipt = async (idToFetch: string) => {
        const cleaned = idToFetch.trim().toUpperCase();
        if (!cleaned) return;

        setLoading(true);
        setError('');
        try {
            const res = await ordersApi.getReceipt(cleaned);
            setReceipt(res.data);
        } catch (err) {
            setReceipt(null);
            setError(extractErrorMessage(err, 'Receipt not found. Please verify your Receipt ID (e.g. RCP-1A2B3C4D).'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (initialId) {
            setReceiptInput(initialId);
            void lookupReceipt(initialId);
        }
    }, [initialId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const cleaned = receiptInput.trim().toUpperCase();
        if (!cleaned) return;
        router.replace(`/receipt?id=${encodeURIComponent(cleaned)}`, { scroll: false });
        void lookupReceipt(cleaned);
    };

    const renderStatusBadge = (status: Receipt['status']) => {
        if (status === 'completed' || status === 'confirmed') {
            return (
                <span className={`${styles.statusBadge} ${styles.confirmed}`}>
                    <CheckCircle2 size={15} />
                    {status === 'completed' ? 'Completed' : 'Confirmed'}
                </span>
            );
        }
        if (status === 'pending') {
            return (
                <span className={`${styles.statusBadge} ${styles.pending}`}>
                    <Clock size={15} />
                    Pending
                </span>
            );
        }
        return (
            <span className={`${styles.statusBadge} ${styles.cancelled}`}>
                <XCircle size={15} />
                Cancelled
            </span>
        );
    };

    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <motion.div
                    className={styles.headerSection}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className={styles.badge}>
                        <ReceiptIcon size={16} />
                        Official Digital Receipt
                    </div>
                    <h1 className={styles.title}>
                        Verify Your <span className={styles.gradientText}>Purchase Receipt</span>
                    </h1>
                    <p className={styles.subtitle}>
                        Enter your Receipt ID (for example, <code>RCP-8F3A21B9</code>) to check your unit tag and order status.
                    </p>
                </motion.div>

                <form onSubmit={handleSubmit} className={styles.searchForm}>
                    <Search size={18} className={styles.searchIcon} />
                    <input
                        type="text"
                        value={receiptInput}
                        onChange={(e) => setReceiptInput(e.target.value)}
                        placeholder="Enter Receipt ID (e.g. RCP-XXXXXXXX)"
                        className={styles.searchInput}
                        aria-label="Receipt ID"
                        required
                    />
                    <button type="submit" className={styles.searchButton} disabled={loading}>
                        {loading ? 'Checking...' : 'Verify Receipt'}
                    </button>
                </form>

                {error && (
                    <div className={styles.errorCard} role="alert">
                        {error}
                    </div>
                )}

                {receipt && (
                    <motion.div
                        className={styles.receiptCard}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className={styles.receiptHeader}>
                            <div>
                                <span className={styles.brandMark}>ELOHIMTECH GADGETS</span>
                                <h2 className={styles.receiptNumber}>{receipt.receiptId}</h2>
                            </div>
                            {renderStatusBadge(receipt.status)}
                        </div>

                        <div className={styles.divider} />

                        <dl className={styles.detailsGrid}>
                            <div className={styles.detailRow}>
                                <dt>Product</dt>
                                <dd>{receipt.productName}</dd>
                            </div>
                            <div className={styles.detailRow}>
                                <dt>Physical Unit Tag</dt>
                                <dd>
                                    <span className={styles.unitTag}>{receipt.unitTag}</span>
                                </dd>
                            </div>
                            <div className={styles.detailRow}>
                                <dt>Customer Name</dt>
                                <dd>{receipt.customerName}</dd>
                            </div>
                            {receipt.customerPhone && (
                                <div className={styles.detailRow}>
                                    <dt>Phone</dt>
                                    <dd>{receipt.customerPhone}</dd>
                                </div>
                            )}
                            {receipt.customerEmail && (
                                <div className={styles.detailRow}>
                                    <dt>Email</dt>
                                    <dd>{receipt.customerEmail}</dd>
                                </div>
                            )}
                            <div className={styles.detailRow}>
                                <dt>Issue Date</dt>
                                <dd>
                                    {new Date(receipt.date).toLocaleDateString('en-NG', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </dd>
                            </div>
                        </dl>

                        <div className={styles.divider} />

                        <div className={styles.totalRow}>
                            <span>Amount Paid</span>
                            <span className={styles.totalAmount}>{formatNaira(receipt.price)}</span>
                        </div>

                        <div className={styles.receiptActions}>
                            <button
                                type="button"
                                className={styles.printButton}
                                onClick={() => window.print()}
                            >
                                <Printer size={16} />
                                Print / Save PDF
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </main>
    );
}

export default function ReceiptLookupPage() {
    return (
        <>
            <Header />
            <Suspense
                fallback={
                    <main className={styles.main}>
                        <div className={styles.container}>
                            <p className={styles.loadingText}>Loading receipt verifier...</p>
                        </div>
                    </main>
                }
            >
                <ReceiptLookupContent />
            </Suspense>
            <Footer />
            <WhatsAppButton variant="floating" />
        </>
    );
}
