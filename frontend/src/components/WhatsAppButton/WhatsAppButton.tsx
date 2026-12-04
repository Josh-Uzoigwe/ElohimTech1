'use client';

import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import styles from './WhatsAppButton.module.css';

interface WhatsAppButtonProps {
    productName?: string;
    category?: string;
    unitTag?: string;
    variant?: 'primary' | 'secondary' | 'floating';
    className?: string;
}

export default function WhatsAppButton({
    productName,
    category,
    unitTag,
    variant = 'primary',
    className = '',
}: WhatsAppButtonProps) {
    const phoneNumber = '2348131051818';
    const itemNoun = category ? category.toLowerCase() : 'product';

    const generateMessage = () => {
        if (productName && unitTag) {
            return `Hello Elohimtech, I'm interested in this ${itemNoun}.\nProduct Name: ${productName}\nUnit Tag: ${unitTag}\nIs this unit still available? I'd like to confirm pricing and payment details.`;
        }
        if (productName) {
            return `Hello Elohimtech, I'm interested in this ${itemNoun}.\nProduct Name: ${productName}\nIs this currently available? I'd like to know the pricing and how to proceed.`;
        }
        return `Hello Elohimtech, I'm interested in your products. Please share available options and pricing.`;
    };

    const handleClick = () => {
        const message = encodeURIComponent(generateMessage());
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank', 'noopener,noreferrer');
    };

    return (
        <motion.button
            type="button"
            className={`${styles.button} ${styles[variant]} ${className}`}
            onClick={handleClick}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            aria-label={
                productName
                    ? `Order ${productName} via WhatsApp`
                    : 'Chat with Elohimtech on WhatsApp'
            }
        >
            <MessageCircle size={variant === 'floating' ? 24 : 20} />
            {variant !== 'floating' && <span>Order via WhatsApp</span>}
        </motion.button>
    );
}
