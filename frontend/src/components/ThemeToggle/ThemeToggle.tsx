'use client';

import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import styles from './ThemeToggle.module.css';

export default function ThemeToggle() {
    const { theme, mounted, toggleTheme } = useTheme();
    const nextModeLabel = mounted && theme === 'light' ? 'dark' : 'light';

    return (
        <motion.button
            type="button"
            className={styles.toggle}
            onClick={toggleTheme}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            title={`Switch to ${nextModeLabel} mode`}
            aria-label={`Switch to ${nextModeLabel} mode`}
        >
            <motion.div
                key={mounted ? theme : 'ssr'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
            >
                {mounted && theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </motion.div>
        </motion.button>
    );
}
