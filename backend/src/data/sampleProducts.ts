import { ProductCategory } from '../models';
import { IProductSpecifications } from '../models/Product';

export interface SampleProductSeed {
    name: string;
    brand: string;
    category: ProductCategory;
    description: string;
    specifications: IProductSpecifications;
    price: number;
    media: {
        images: string[];
        videos: string[];
    };
    featured: boolean;
}

export const SAMPLE_PRODUCTS: SampleProductSeed[] = [
    {
        name: 'MacBook Pro 14" M3 Pro',
        brand: 'Apple',
        category: 'Laptop',
        description:
            'The powerhouse MacBook Pro featuring the Apple M3 Pro chip, Liquid Retina XDR display, and all-day battery life built for demanding creative and engineering workflows.',
        specifications: {
            processor: 'Apple M3 Pro (11-core CPU, 14-core GPU)',
            ram: '18GB Unified Memory',
            storage: '512GB SSD',
            display: '14.2" Liquid Retina XDR',
            battery: 'Up to 17 hours',
            weight: '1.55 kg',
            os: 'macOS Sonoma',
            ports: 'HDMI, SDXC, MagSafe 3, 3x Thunderbolt 4',
        },
        price: 1850000,
        media: {
            images: ['/products/macbook-pro-14.png', '/images/macbook-pro-14.jpg'],
            videos: [],
        },
        featured: true,
    },
    {
        name: 'ASUS ROG Strix G16',
        brand: 'ASUS',
        category: 'Laptop',
        description:
            'Unleash competitive gaming and rendering performance with Intel Core i9, RTX 4070 graphics, advanced Tri-Fan cooling, and a 240Hz QHD+ Nebula display.',
        specifications: {
            processor: 'Intel Core i9-13980HX',
            ram: '32GB DDR5',
            storage: '1TB PCIe 4.0 NVMe SSD',
            display: '16" QHD+ 240Hz',
            gpu: 'NVIDIA RTX 4070 8GB',
            battery: '90Whr',
            weight: '2.5 kg',
            os: 'Windows 11 Home',
        },
        price: 1650000,
        media: {
            images: ['/products/asus-rog-strix-g16.png', '/images/asus-rog-strix.jpg'],
            videos: [],
        },
        featured: true,
    },
    {
        name: 'HP Spectre x360 14',
        brand: 'HP',
        category: 'Laptop',
        description:
            'Premium 2-in-1 convertible ultrabook combining an Intel Core Ultra processor with a vivid 2.8K OLED touchscreen and precision-crafted chassis.',
        specifications: {
            processor: 'Intel Core Ultra 7 155H',
            ram: '16GB LPDDR5',
            storage: '1TB PCIe Gen4 SSD',
            display: '14" 2.8K OLED Touch',
            battery: 'Up to 15 hours',
            weight: '1.44 kg',
            os: 'Windows 11 Home',
            ports: 'Thunderbolt 4, USB-A, microSD',
        },
        price: 1250000,
        media: {
            images: ['/products/hp-spectre-x360.png', '/images/hp-spectre.jpg'],
            videos: [],
        },
        featured: true,
    },
    {
        name: 'Dell XPS 15',
        brand: 'Dell',
        category: 'Laptop',
        description:
            'Stunning 15.6" OLED InfinityEdge display in a CNC-machined aluminum and carbon-fiber chassis. Studio-grade performance meets everyday portability.',
        specifications: {
            processor: 'Intel Core i7-13700H',
            ram: '16GB DDR5',
            storage: '512GB NVMe SSD',
            display: '15.6" 3.5K OLED InfinityEdge',
            gpu: 'Intel Iris Xe Graphics',
            battery: 'Up to 13 hours',
            weight: '1.86 kg',
            os: 'Windows 11 Pro',
        },
        price: 1450000,
        media: {
            images: ['/products/dell-xps-15.png', '/images/dell-xps-15.jpg'],
            videos: [],
        },
        featured: true,
    },
    {
        name: 'Lenovo ThinkPad X1 Carbon',
        brand: 'Lenovo',
        category: 'Laptop',
        description:
            'The benchmark business ultrabook. Featherlight carbon-fiber durability, legendary ThinkPad keyboard, and enterprise-grade security.',
        specifications: {
            processor: 'Intel Core i7-1365U',
            ram: '32GB LPDDR5',
            storage: '1TB SSD',
            display: '14" 2.8K OLED',
            battery: 'Up to 15 hours',
            weight: '1.12 kg',
            os: 'Windows 11 Pro',
            ports: '2x Thunderbolt 4, 2x USB-A, HDMI',
        },
        price: 1550000,
        media: {
            images: ['/products/lenovo-thinkpad-x1.png', '/images/thinkpad-x1.jpg'],
            videos: [],
        },
        featured: true,
    },
    {
        name: 'MacBook Air 15" M3',
        brand: 'Apple',
        category: 'Laptop',
        description:
            'Impossibly thin and fanless with the Apple M3 chip, expansive 15.3-inch Liquid Retina display, and up to 18 hours of battery life.',
        specifications: {
            processor: 'Apple M3 (8-core CPU, 10-core GPU)',
            ram: '16GB Unified Memory',
            storage: '256GB SSD',
            display: '15.3" Liquid Retina',
            battery: 'Up to 18 hours',
            weight: '1.51 kg',
            os: 'macOS Sonoma',
            ports: 'MagSafe 3, 2x Thunderbolt, 3.5mm jack',
        },
        price: 1350000,
        media: {
            images: ['/products/macbook-air-15.png', '/images/macbook-air-15.jpg'],
            videos: [],
        },
        featured: true,
    },
    {
        name: 'Logitech MX Master 3S Wireless Mouse',
        brand: 'Logitech',
        category: 'Accessory',
        description:
            'Ergonomic wireless mouse with electromagnetic MagSpeed scrolling, 8,000 DPI track-anywhere sensor, and whisper-quiet clicks.',
        specifications: {
            battery: 'Up to 70 days on full charge',
            weight: '141g',
            ports: 'Bluetooth LE & Logi Bolt USB Receiver, USB-C charging',
        },
        price: 85000,
        media: {
            images: ['/products/gaming-mouse.png', '/images/gaming-mouse.jpg'],
            videos: [],
        },
        featured: false,
    },
    {
        name: 'Anker 10-in-1 USB-C Hub',
        brand: 'Anker',
        category: 'Accessory',
        description:
            'All-in-one workstation dock with 4K HDMI, Gigabit Ethernet, 100W USB-C Power Delivery pass-through, SD/microSD readers, and high-speed USB ports.',
        specifications: {
            ports: 'HDMI 4K@60Hz, 100W PD USB-C, 3x USB 3.0, SD/TF, Gigabit RJ45, 3.5mm Audio',
            weight: '130g',
        },
        price: 45000,
        media: {
            images: ['/products/usb-c-hub.png', '/images/usb-hub.jpg'],
            videos: [],
        },
        featured: false,
    },
];
