'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Search, Laptop, Headphones, Receipt, ShoppingBag } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import styles from './Header.module.css';

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const searchInputRef = useRef<HTMLInputElement>(null);

    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 30);
        };
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (isSearchOpen) {
            searchInputRef.current?.focus();
        }
    }, [isSearchOpen]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsSearchOpen(false);
                setIsMobileMenuOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
        if (trimmed) {
            router.push(`/products?search=${encodeURIComponent(trimmed)}`);
        } else {
            router.push('/products');
        }
    };

    const navLinks = [
        { name: 'Home', href: '/' },
        { name: 'Catalog', href: '/products', icon: ShoppingBag },
        { name: 'Laptops', href: '/products?category=Laptop', icon: Laptop },
        { name: 'Accessories', href: '/products?category=Accessory', icon: Headphones },
        { name: 'Verify Receipt', href: '/receipt', icon: Receipt },
        { name: 'Contact', href: '#contact' },
    ];

    return (
        <motion.header
            className={`${styles.header} ${isScrolled || isMobileMenuOpen || isSearchOpen ? styles.scrolled : ''}`}
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
        >
            <div className={styles.container}>
                {/* Logo */}
                <Link href="/" className={styles.logo}>
                    <motion.div
                        className={styles.logoWrapper}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                    >
                        <Image
                            src="/images/elohimtech-logo.jpg"
                            alt="ElohimTech Logo"
                            width={40}
                            height={40}
                            className={styles.logoImage}
                            priority
                        />
                        <span className={styles.logoText}>Elohim</span>
                        <span className={styles.logoAccent}>tech</span>
                    </motion.div>
                </Link>

                {/* Desktop Navigation */}
                <nav className={styles.desktopNav} aria-label="Primary navigation">
                    {navLinks.map((link) => {
                        const isActive =
                            link.href === '/'
                                ? pathname === '/'
                                : link.href.startsWith('/receipt')
                                    ? pathname === '/receipt'
                                    : false;

                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={`${styles.navLink} ${isActive ? styles.activeNavLink : ''}`}
                            >
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Actions (visible on both desktop and mobile) */}
                <div className={styles.actions}>
                    <motion.button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => setIsSearchOpen((prev) => !prev)}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        aria-label={isSearchOpen ? 'Close search' : 'Search products'}
                        aria-expanded={isSearchOpen}
                    >
                        {isSearchOpen ? <X size={20} /> : <Search size={20} />}
                    </motion.button>

                    <ThemeToggle />

                    {/* Mobile Menu Button */}
                    <motion.button
                        type="button"
                        className={styles.mobileMenuButton}
                        onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                        whileTap={{ scale: 0.92 }}
                        aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={isMobileMenuOpen}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </motion.button>
                </div>
            </div>

            {/* Expandable Search Bar */}
            <AnimatePresence>
                {isSearchOpen && (
                    <motion.div
                        className={styles.searchBarWrapper}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
                            <Search size={18} className={styles.searchIcon} />
                            <input
                                ref={searchInputRef}
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search laptops, brands, processors, accessories..."
                                className={styles.searchInput}
                                aria-label="Search products"
                            />
                            <button type="submit" className={styles.searchSubmit}>
                                Search
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.nav
                        className={styles.mobileMenu}
                        aria-label="Mobile navigation"
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.25 }}
                    >
                        {navLinks.map((link, index) => (
                            <motion.div
                                key={link.name}
                                initial={{ opacity: 0, x: -16 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Link
                                    href={link.href}
                                    className={styles.mobileNavLink}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {link.icon && <link.icon size={18} />}
                                    {link.name}
                                </Link>
                            </motion.div>
                        ))}
                    </motion.nav>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
