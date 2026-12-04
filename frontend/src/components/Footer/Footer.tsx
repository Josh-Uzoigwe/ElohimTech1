'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin, Receipt, ShieldCheck } from 'lucide-react';
import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer} id="contact">
            <div className={styles.container}>
                {/* Brand Column */}
                <div className={styles.brandColumn}>
                    <Link href="/" className={styles.logo}>
                        <Image
                            src="/images/elohimtech-logo.jpg"
                            alt="ElohimTech Logo"
                            width={40}
                            height={40}
                            className={styles.logoImage}
                        />
                        <span className={styles.logoText}>Elohim</span>
                        <span className={styles.logoAccent}>tech</span>
                    </Link>
                    <p className={styles.tagline}>
                        Premium gadgets store specializing in laptops, phones, tablets, and accessories.
                        Real-time availability with unique unit-level tracking.
                    </p>
                </div>

                {/* Quick Links */}
                <div className={styles.linksColumn}>
                    <h4 className={styles.columnTitle}>Shop Categories</h4>
                    <Link href="/products" className={styles.link}>All Products</Link>
                    <Link href="/products?category=Laptop" className={styles.link}>Laptops</Link>
                    <Link href="/products?category=Phone" className={styles.link}>Phones</Link>
                    <Link href="/products?category=Tablet" className={styles.link}>Tablets</Link>
                    <Link href="/products?category=Accessory" className={styles.link}>Accessories</Link>
                </div>

                {/* Customer Tools */}
                <div className={styles.linksColumn}>
                    <h4 className={styles.columnTitle}>Orders & Verification</h4>
                    <Link href="/receipt" className={styles.link}>
                        <Receipt size={15} />
                        Verify Digital Receipt
                    </Link>
                    <Link href="/products?availability=available" className={styles.link}>
                        <ShieldCheck size={15} />
                        In-Stock Units
                    </Link>
                    <a
                        href="https://wa.me/2348131051818"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.link}
                    >
                        WhatsApp Support
                    </a>
                </div>

                {/* Contact */}
                <div className={styles.contactColumn}>
                    <h4 className={styles.columnTitle}>Contact Us</h4>
                    <a
                        href="https://wa.me/2348131051818"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.contactItem}
                    >
                        <Phone size={18} />
                        <span>+234 813 105 1818</span>
                    </a>
                    <a href="mailto:elohimtech001@gmail.com" className={styles.contactItem}>
                        <Mail size={18} />
                        <span>elohimtech001@gmail.com</span>
                    </a>
                    <div className={styles.contactItem}>
                        <MapPin size={18} />
                        <span>Enugu, Nigeria</span>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className={styles.bottomBar}>
                <div className={styles.bottomContent}>
                    <p className={styles.copyright}>
                        © {new Date().getFullYear()} Elohimtech. All rights reserved.
                    </p>
                    <div className={styles.bottomLinks}>
                        <Link href="/receipt">Receipt Lookup</Link>
                        <Link href="/admin">Staff Portal</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
