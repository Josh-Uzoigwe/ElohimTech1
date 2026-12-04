'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Package,
    Tags,
    Receipt,
    LogOut,
    Plus,
    Minus,
    Check,
    X,
    RefreshCw,
    Image as ImageIcon,
    Home,
    Edit,
    Trash2,
    Key,
    Star,
    Menu,
    ExternalLink,
    AlertCircle,
    CheckCircle2,
    Search,
} from 'lucide-react';
import { productsApi, unitsApi, ordersApi, authApi, extractErrorMessage } from '@/lib/api';
import {
    PRODUCT_CATEGORIES,
    formatNaira,
    type Product,
    type ProductCategory,
    type AdminUnit,
    type Order,
    type OrderStatus,
    type UnitStatus,
} from '@/types';
import styles from './page.module.css';

type Tab = 'products' | 'units' | 'orders';

interface ProductFormState {
    name: string;
    brand: string;
    category: ProductCategory;
    description: string;
    price: string;
    featured: boolean;
    processor: string;
    ram: string;
    storage: string;
    display: string;
    gpu: string;
    battery: string;
    weight: string;
    os: string;
    ports: string;
}

const defaultProductForm: ProductFormState = {
    name: '',
    brand: '',
    category: 'Laptop',
    description: '',
    price: '',
    featured: false,
    processor: '',
    ram: '',
    storage: '',
    display: '',
    gpu: '',
    battery: '',
    weight: '',
    os: '',
    ports: '',
};

function ProductFormFields({
    form,
    onChange,
}: {
    form: ProductFormState;
    onChange: React.Dispatch<React.SetStateAction<ProductFormState>>;
}) {
    return (
        <div className={styles.modalForm}>
            <div className={styles.formRowSingle}>
                <input
                    type="text"
                    placeholder="Product Name *"
                    value={form.name}
                    onChange={(e) => onChange((prev) => ({ ...prev, name: e.target.value }))}
                    className={styles.modalInput}
                    required
                />
            </div>
            <div className={styles.formRow}>
                <input
                    type="text"
                    placeholder="Brand *"
                    value={form.brand}
                    onChange={(e) => onChange((prev) => ({ ...prev, brand: e.target.value }))}
                    className={styles.modalInput}
                    required
                />
                <select
                    value={form.category}
                    onChange={(e) =>
                        onChange((prev) => ({ ...prev, category: e.target.value as ProductCategory }))
                    }
                    className={styles.modalInput}
                >
                    {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            </div>
            <div className={styles.formRow}>
                <input
                    type="number"
                    min="0"
                    placeholder="Price (₦) *"
                    value={form.price}
                    onChange={(e) => onChange((prev) => ({ ...prev, price: e.target.value }))}
                    className={styles.modalInput}
                    required
                />
                <label className={styles.checkboxLabel}>
                    <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => onChange((prev) => ({ ...prev, featured: e.target.checked }))}
                    />
                    <span>Feature on Homepage</span>
                </label>
            </div>
            <textarea
                placeholder="Product description"
                value={form.description}
                onChange={(e) => onChange((prev) => ({ ...prev, description: e.target.value }))}
                className={styles.modalTextarea}
                rows={3}
            />
            <div className={styles.specsSection}>
                <h4 className={styles.specsTitle}>Technical Specifications (Optional)</h4>
                <div className={styles.formRow}>
                    <input
                        type="text"
                        placeholder="Processor"
                        value={form.processor}
                        onChange={(e) => onChange((prev) => ({ ...prev, processor: e.target.value }))}
                        className={styles.modalInput}
                    />
                    <input
                        type="text"
                        placeholder="RAM"
                        value={form.ram}
                        onChange={(e) => onChange((prev) => ({ ...prev, ram: e.target.value }))}
                        className={styles.modalInput}
                    />
                </div>
                <div className={styles.formRow}>
                    <input
                        type="text"
                        placeholder="Storage"
                        value={form.storage}
                        onChange={(e) => onChange((prev) => ({ ...prev, storage: e.target.value }))}
                        className={styles.modalInput}
                    />
                    <input
                        type="text"
                        placeholder="Display"
                        value={form.display}
                        onChange={(e) => onChange((prev) => ({ ...prev, display: e.target.value }))}
                        className={styles.modalInput}
                    />
                </div>
                <div className={styles.formRow}>
                    <input
                        type="text"
                        placeholder="GPU / Graphics"
                        value={form.gpu}
                        onChange={(e) => onChange((prev) => ({ ...prev, gpu: e.target.value }))}
                        className={styles.modalInput}
                    />
                    <input
                        type="text"
                        placeholder="Battery"
                        value={form.battery}
                        onChange={(e) => onChange((prev) => ({ ...prev, battery: e.target.value }))}
                        className={styles.modalInput}
                    />
                </div>
                <div className={styles.formRow}>
                    <input
                        type="text"
                        placeholder="Weight"
                        value={form.weight}
                        onChange={(e) => onChange((prev) => ({ ...prev, weight: e.target.value }))}
                        className={styles.modalInput}
                    />
                    <input
                        type="text"
                        placeholder="Operating System"
                        value={form.os}
                        onChange={(e) => onChange((prev) => ({ ...prev, os: e.target.value }))}
                        className={styles.modalInput}
                    />
                </div>
                <div className={styles.formRowSingle}>
                    <input
                        type="text"
                        placeholder="Ports & Connectivity"
                        value={form.ports}
                        onChange={(e) => onChange((prev) => ({ ...prev, ports: e.target.value }))}
                        className={styles.modalInput}
                    />
                </div>
            </div>
        </div>
    );
}

function buildPayloadFromForm(form: ProductFormState) {
    return {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        description: form.description.trim(),
        price: Number(form.price),
        featured: form.featured,
        specifications: {
            processor: form.processor.trim() || undefined,
            ram: form.ram.trim() || undefined,
            storage: form.storage.trim() || undefined,
            display: form.display.trim() || undefined,
            gpu: form.gpu.trim() || undefined,
            battery: form.battery.trim() || undefined,
            weight: form.weight.trim() || undefined,
            os: form.os.trim() || undefined,
            ports: form.ports.trim() || undefined,
        },
    };
}

export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>('products');
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const [units, setUnits] = useState<AdminUnit[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [adminName, setAdminName] = useState('Admin');

    // Notification banner
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        message: string;
        receiptId?: string;
    } | null>(null);

    // Unit tab search/filter
    const [unitSearch, setUnitSearch] = useState('');
    const [unitStatusFilter, setUnitStatusFilter] = useState<string>('all');

    // Product creation modal
    const [showProductModal, setShowProductModal] = useState(false);
    const [productForm, setProductForm] = useState<ProductFormState>(defaultProductForm);
    const [creatingProduct, setCreatingProduct] = useState(false);

    // Sale confirmation modal
    const [showSaleModal, setShowSaleModal] = useState(false);
    const [selectedUnit, setSelectedUnit] = useState<AdminUnit | null>(null);
    const [saleForm, setSaleForm] = useState({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        notes: '',
    });
    const [confirmingDeposit, setConfirmingDeposit] = useState(false);

    // Edit product modal
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [editForm, setEditForm] = useState<ProductFormState>(defaultProductForm);
    const [savingEdit, setSavingEdit] = useState(false);

    // Delete confirmation modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Password change modal
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            router.replace('/admin');
            return;
        }

        const rawInfo = localStorage.getItem('adminInfo');
        if (rawInfo) {
            try {
                const parsed = JSON.parse(rawInfo) as { name?: string };
                if (parsed?.name) setAdminName(parsed.name);
            } catch {
                localStorage.removeItem('adminInfo');
            }
        }

        void fetchData();
    }, [router]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [productsRes, unitsRes, ordersRes] = await Promise.all([
                productsApi.getAll(),
                unitsApi.getAll(),
                ordersApi.getAll(),
            ]);
            setProducts(productsRes.data);
            setUnits(unitsRes.data);
            setOrders(ordersRes.data);
        } catch (error) {
            setFeedback({
                type: 'error',
                message: extractErrorMessage(error, 'Failed to load dashboard data.'),
            });
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminInfo');
        router.push('/admin');
    };

    const handleStatusUpdate = async (tag: string, newStatus: UnitStatus) => {
        setFeedback(null);
        try {
            await unitsApi.updateStatus(tag, newStatus);
            await fetchData();
            setFeedback({ type: 'success', message: `Unit ${tag} updated to ${newStatus.replace('_', ' ')}.` });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to update unit status.') });
        }
    };

    const handleDeleteSingleUnit = async (tag: string) => {
        setFeedback(null);
        try {
            await unitsApi.delete(tag);
            await fetchData();
            setFeedback({ type: 'success', message: `Removed unit tag ${tag}.` });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to delete unit tag.') });
        }
    };

    const handleOrderStatusUpdate = async (receiptId: string, newStatus: OrderStatus) => {
        setFeedback(null);
        try {
            await ordersApi.updateStatus(receiptId, newStatus);
            await fetchData();
            setFeedback({ type: 'success', message: `Order ${receiptId} marked as ${newStatus}.` });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to update order status.') });
        }
    };

    const toggleFeatured = async (product: Product) => {
        setFeedback(null);
        try {
            await productsApi.update(product._id, { featured: !product.featured });
            await fetchData();
            setFeedback({
                type: 'success',
                message: `${product.name} ${!product.featured ? 'added to' : 'removed from'} homepage featured items.`,
            });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to update featured flag.') });
        }
    };

    const openSaleModal = (unit: AdminUnit) => {
        setSelectedUnit(unit);
        setShowSaleModal(true);
        setSaleForm({ customerName: '', customerPhone: '', customerEmail: '', notes: '' });
    };

    const confirmSale = async () => {
        if (!selectedUnit || !saleForm.customerName.trim()) return;
        setConfirmingDeposit(true);
        setFeedback(null);
        try {
            const res = await ordersApi.confirmSale({
                unitTag: selectedUnit.uniqueTag,
                customerName: saleForm.customerName.trim(),
                customerPhone: saleForm.customerPhone.trim() || undefined,
                customerEmail: saleForm.customerEmail.trim() || undefined,
                notes: saleForm.notes.trim() || undefined,
            });
            setShowSaleModal(false);
            await fetchData();
            setFeedback({
                type: 'success',
                message: `Sale confirmed for ${selectedUnit.uniqueTag}! Digital Receipt ID: ${res.data.receipt.receiptId}`,
                receiptId: res.data.receipt.receiptId,
            });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to confirm sale.') });
        } finally {
            setConfirmingDeposit(false);
        }
    };

    const generateNewTag = async (productId: string) => {
        setFeedback(null);
        try {
            const res = await unitsApi.create({ productId, status: 'available' });
            await fetchData();
            setFeedback({ type: 'success', message: `Generated new tag ${res.data.tag} for ${res.data.productName}.` });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to generate unit tag.') });
        }
    };

    const removeTag = async (productId: string) => {
        setFeedback(null);
        try {
            const productUnits = units.filter(
                (u) => u.productId?._id === productId && u.status === 'available'
            );
            if (productUnits.length === 0) {
                setFeedback({ type: 'error', message: 'No available unit tags to remove for this product.' });
                return;
            }
            const lastUnit = productUnits[productUnits.length - 1];
            await unitsApi.delete(lastUnit.uniqueTag);
            await fetchData();
            setFeedback({ type: 'success', message: `Removed available tag ${lastUnit.uniqueTag}.` });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to remove unit tag.') });
        }
    };

    const createProduct = async () => {
        if (!productForm.name.trim() || !productForm.brand.trim() || !productForm.price) return;
        setCreatingProduct(true);
        setFeedback(null);
        try {
            await productsApi.create({
                ...buildPayloadFromForm(productForm),
                media: { images: [], videos: [] },
            });
            setShowProductModal(false);
            setProductForm(defaultProductForm);
            await fetchData();
            setFeedback({ type: 'success', message: 'Product created successfully.' });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to create product.') });
        } finally {
            setCreatingProduct(false);
        }
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setEditForm({
            name: product.name,
            brand: product.brand,
            category: product.category,
            description: product.description || '',
            price: product.price.toString(),
            featured: Boolean(product.featured),
            processor: product.specifications?.processor || '',
            ram: product.specifications?.ram || '',
            storage: product.specifications?.storage || '',
            display: product.specifications?.display || '',
            gpu: product.specifications?.gpu || '',
            battery: product.specifications?.battery || '',
            weight: product.specifications?.weight || '',
            os: product.specifications?.os || '',
            ports: product.specifications?.ports || '',
        });
        setShowEditModal(true);
    };

    const saveEdit = async () => {
        if (!editingProduct || !editForm.name.trim() || !editForm.brand.trim() || !editForm.price) return;
        setSavingEdit(true);
        setFeedback(null);
        try {
            await productsApi.update(editingProduct._id, buildPayloadFromForm(editForm));
            setShowEditModal(false);
            setEditingProduct(null);
            await fetchData();
            setFeedback({ type: 'success', message: 'Product updated successfully.' });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to update product.') });
        } finally {
            setSavingEdit(false);
        }
    };

    const openDeleteModal = (product: Product) => {
        setProductToDelete(product);
        setShowDeleteModal(true);
    };

    const deleteProduct = async () => {
        if (!productToDelete) return;
        setDeleting(true);
        setFeedback(null);
        try {
            await productsApi.delete(productToDelete._id);
            setShowDeleteModal(false);
            setProductToDelete(null);
            await fetchData();
            setFeedback({ type: 'success', message: 'Product deleted.' });
        } catch (error) {
            setFeedback({ type: 'error', message: extractErrorMessage(error, 'Failed to delete product.') });
        } finally {
            setDeleting(false);
        }
    };

    const handleChangePassword = async () => {
        setPasswordError('');

        if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
            setPasswordError('All fields are required');
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordError('New password must be at least 8 characters');
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        setChangingPassword(true);
        try {
            await authApi.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
            setShowPasswordModal(false);
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setFeedback({ type: 'success', message: 'Password changed successfully.' });
        } catch (error) {
            setPasswordError(extractErrorMessage(error, 'Failed to change password'));
        } finally {
            setChangingPassword(false);
        }
    };

    const filteredUnits = useMemo(() => {
        return units.filter((u) => {
            if (unitStatusFilter !== 'all' && u.status !== unitStatusFilter) return false;
            if (!unitSearch.trim()) return true;
            const q = unitSearch.trim().toLowerCase();
            return (
                u.uniqueTag.toLowerCase().includes(q) ||
                (u.productId?.name || '').toLowerCase().includes(q)
            );
        });
    }, [units, unitSearch, unitStatusFilter]);

    const stats = useMemo(() => {
        const activeOrders = orders.filter((o) => o.status !== 'cancelled');
        return {
            totalProducts: products.length,
            availableUnits: units.filter((u) => u.status === 'available').length,
            totalOrders: activeOrders.length,
            revenue: activeOrders.reduce((sum, o) => sum + o.price, 0),
        };
    }, [products, units, orders]);

    return (
        <div className={styles.dashboard}>
            {/* Mobile Top Bar */}
            <div className={styles.mobileTopBar}>
                <button
                    type="button"
                    className={styles.mobileMenuBtn}
                    onClick={() => setMobileNavOpen((prev) => !prev)}
                    aria-label="Toggle dashboard navigation"
                >
                    {mobileNavOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
                <span className={styles.mobileBrand}>
                    Elohim<span className={styles.logoAccent}>tech</span> Admin
                </span>
            </div>

            {mobileNavOpen && (
                <div className={styles.sidebarBackdrop} onClick={() => setMobileNavOpen(false)} />
            )}

            {/* Sidebar */}
            <aside className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ''}`}>
                <div className={styles.sidebarHeader}>
                    <Image
                        src="/images/elohimtech-logo.jpg"
                        alt="ElohimTech Logo"
                        width={36}
                        height={36}
                        className={styles.logoImage}
                    />
                    <span className={styles.logoText}>Elohim</span>
                    <span className={styles.logoAccent}>tech</span>
                </div>

                <nav className={styles.nav}>
                    <Link href="/" className={styles.navItem}>
                        <Home size={20} />
                        View Store
                    </Link>
                    <div className={styles.navDivider} />
                    {[
                        { id: 'products' as Tab, label: 'Products', icon: Package },
                        { id: 'units' as Tab, label: 'Unit Tags', icon: Tags },
                        { id: 'orders' as Tab, label: 'Orders', icon: Receipt },
                    ].map((item) => (
                        <button
                            type="button"
                            key={item.id}
                            className={`${styles.navItem} ${activeTab === item.id ? styles.active : ''}`}
                            onClick={() => {
                                setActiveTab(item.id);
                                setMobileNavOpen(false);
                            }}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </button>
                    ))}
                    <Link href="/admin/media" className={styles.navItem}>
                        <ImageIcon size={20} />
                        Media Manager
                    </Link>
                </nav>

                <div className={styles.sidebarFooter}>
                    <span className={styles.adminName}>{adminName}</span>
                    <button
                        type="button"
                        className={styles.changePasswordButton}
                        onClick={() => {
                            setPasswordError('');
                            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                            setShowPasswordModal(true);
                            setMobileNavOpen(false);
                        }}
                    >
                        <Key size={18} />
                        Change Password
                    </button>
                    <button type="button" className={styles.logoutButton} onClick={handleLogout}>
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={styles.main}>
                {/* Header */}
                <header className={styles.header}>
                    <div>
                        <h1 className={styles.pageTitle}>
                            {activeTab === 'products' && 'Products'}
                            {activeTab === 'units' && 'Unit Tags'}
                            {activeTab === 'orders' && 'Orders & Receipts'}
                        </h1>
                        <p className={styles.pageSubtitle}>Manage your store inventory and digital receipts</p>
                    </div>
                    <div className={styles.headerActions}>
                        {activeTab === 'products' && (
                            <button
                                type="button"
                                className={styles.addButton}
                                onClick={() => setShowProductModal(true)}
                            >
                                <Plus size={18} />
                                Add Product
                            </button>
                        )}
                        <button type="button" className={styles.refreshButton} onClick={() => void fetchData()}>
                            <RefreshCw size={18} className={loading ? styles.spinning : ''} />
                            Refresh
                        </button>
                    </div>
                </header>

                {/* Feedback Banner */}
                {feedback && (
                    <div
                        className={`${styles.feedbackBanner} ${feedback.type === 'error' ? styles.feedbackError : styles.feedbackSuccess}`}
                        role="alert"
                    >
                        <div className={styles.feedbackText}>
                            {feedback.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                            <span>{feedback.message}</span>
                            {feedback.receiptId && (
                                <Link
                                    href={`/receipt?id=${encodeURIComponent(feedback.receiptId)}`}
                                    target="_blank"
                                    className={styles.receiptLinkInline}
                                >
                                    Open Receipt <ExternalLink size={14} />
                                </Link>
                            )}
                        </div>
                        <button
                            type="button"
                            className={styles.dismissFeedback}
                            onClick={() => setFeedback(null)}
                            aria-label="Dismiss notification"
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Stats */}
                <div className={styles.statsGrid}>
                    <div className={styles.statCard}>
                        <span className={styles.statLabel}>Total Products</span>
                        <span className={styles.statValue}>{stats.totalProducts}</span>
                    </div>
                    <div className={styles.statCard}>
                        <span className={styles.statLabel}>Available Units</span>
                        <span className={styles.statValue}>{stats.availableUnits}</span>
                    </div>
                    <div className={styles.statCard}>
                        <span className={styles.statLabel}>Active Orders</span>
                        <span className={styles.statValue}>{stats.totalOrders}</span>
                    </div>
                    <div className={styles.statCard}>
                        <span className={styles.statLabel}>Confirmed Revenue</span>
                        <span className={styles.statValue}>{formatNaira(stats.revenue)}</span>
                    </div>
                </div>

                {/* Content Area */}
                <div className={styles.content}>
                    {loading ? (
                        <div className={styles.loading}>Loading inventory...</div>
                    ) : (
                        <>
                            {/* Products Tab */}
                            {activeTab === 'products' && (
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Product</th>
                                                <th>Brand</th>
                                                <th>Category</th>
                                                <th>Price</th>
                                                <th>Featured</th>
                                                <th>Units (Avail / Total)</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {products.map((product) => (
                                                <tr key={product._id}>
                                                    <td className={styles.productName}>{product.name}</td>
                                                    <td>{product.brand}</td>
                                                    <td>
                                                        <span className={styles.categoryBadge}>
                                                            {product.category}
                                                        </span>
                                                    </td>
                                                    <td className={styles.price}>{formatNaira(product.price)}</td>
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className={`${styles.starButton} ${product.featured ? styles.starActive : ''}`}
                                                            onClick={() => void toggleFeatured(product)}
                                                            title={
                                                                product.featured
                                                                    ? 'Remove from homepage featured'
                                                                    : 'Feature on homepage'
                                                            }
                                                            aria-label={`Toggle featured for ${product.name}`}
                                                        >
                                                            <Star
                                                                size={18}
                                                                fill={product.featured ? 'currentColor' : 'none'}
                                                            />
                                                        </button>
                                                    </td>
                                                    <td>
                                                        <span className={styles.unitCount}>
                                                            {product.unitCounts?.available || 0} /{' '}
                                                            {product.unitCounts?.total || 0}
                                                        </span>
                                                    </td>
                                                    <td className={styles.actionButtons}>
                                                        <button
                                                            type="button"
                                                            className={styles.actionButton}
                                                            onClick={() => void generateNewTag(product._id)}
                                                            title="Generate new unit tag"
                                                        >
                                                            <Plus size={16} />
                                                            Add Tag
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`${styles.actionButton} ${styles.remove}`}
                                                            onClick={() => void removeTag(product._id)}
                                                            title="Remove one available unit tag"
                                                            disabled={!product.unitCounts?.available}
                                                        >
                                                            <Minus size={16} />
                                                            Remove
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`${styles.actionButton} ${styles.edit}`}
                                                            onClick={() => openEditModal(product)}
                                                            title="Edit product"
                                                            aria-label={`Edit ${product.name}`}
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`${styles.actionButton} ${styles.delete}`}
                                                            onClick={() => openDeleteModal(product)}
                                                            title="Delete product"
                                                            aria-label={`Delete ${product.name}`}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Units Tab */}
                            {activeTab === 'units' && (
                                <>
                                    <div className={styles.tabToolbar}>
                                        <div className={styles.toolbarSearch}>
                                            <Search size={16} />
                                            <input
                                                type="search"
                                                value={unitSearch}
                                                onChange={(e) => setUnitSearch(e.target.value)}
                                                placeholder="Search by 6-char tag or product name..."
                                            />
                                        </div>
                                        <select
                                            className={styles.statusSelect}
                                            value={unitStatusFilter}
                                            onChange={(e) => setUnitStatusFilter(e.target.value)}
                                        >
                                            <option value="all">All Statuses</option>
                                            <option value="available">Available</option>
                                            <option value="coming_soon">Coming Soon</option>
                                            <option value="taken">Sold (Taken)</option>
                                        </select>
                                    </div>
                                    <div className={styles.tableContainer}>
                                        <table className={styles.table}>
                                            <thead>
                                                <tr>
                                                    <th>Tag</th>
                                                    <th>Product</th>
                                                    <th>Price</th>
                                                    <th>Status</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredUnits.map((unit) => (
                                                    <tr key={unit._id}>
                                                        <td>
                                                            <span className={styles.tagCode}>{unit.uniqueTag}</span>
                                                        </td>
                                                        <td className={styles.productName}>
                                                            {unit.productId?.name || 'Deleted Product'}
                                                        </td>
                                                        <td className={styles.price}>
                                                            {formatNaira(unit.productId?.price || 0)}
                                                        </td>
                                                        <td>
                                                            <span
                                                                className={`${styles.statusBadge} ${styles[unit.status]}`}
                                                            >
                                                                {unit.status === 'taken'
                                                                    ? 'Sold'
                                                                    : unit.status.replace('_', ' ')}
                                                            </span>
                                                        </td>
                                                        <td className={styles.actionButtons}>
                                                            {unit.status === 'available' && unit.productId && (
                                                                <button
                                                                    type="button"
                                                                    className={`${styles.actionButton} ${styles.confirm}`}
                                                                    onClick={() => openSaleModal(unit)}
                                                                >
                                                                    <Check size={16} />
                                                                    Confirm Sale
                                                                </button>
                                                            )}
                                                            {unit.status !== 'taken' && (
                                                                <>
                                                                    <select
                                                                        className={styles.statusSelect}
                                                                        value={unit.status}
                                                                        onChange={(e) =>
                                                                            void handleStatusUpdate(
                                                                                unit.uniqueTag,
                                                                                e.target.value as UnitStatus
                                                                            )
                                                                        }
                                                                        aria-label={`Status for unit ${unit.uniqueTag}`}
                                                                    >
                                                                        <option value="available">Available</option>
                                                                        <option value="coming_soon">Coming Soon</option>
                                                                    </select>
                                                                    <button
                                                                        type="button"
                                                                        className={`${styles.actionButton} ${styles.delete}`}
                                                                        onClick={() =>
                                                                            void handleDeleteSingleUnit(unit.uniqueTag)
                                                                        }
                                                                        title="Delete unsold unit tag"
                                                                        aria-label={`Delete unit tag ${unit.uniqueTag}`}
                                                                    >
                                                                        <Trash2 size={15} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}

                            {/* Orders Tab */}
                            {activeTab === 'orders' && (
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Receipt ID</th>
                                                <th>Product</th>
                                                <th>Tag</th>
                                                <th>Customer</th>
                                                <th>Amount</th>
                                                <th>Date</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map((order) => (
                                                <tr key={order._id}>
                                                    <td>
                                                        <Link
                                                            href={`/receipt?id=${encodeURIComponent(order.receiptId)}`}
                                                            target="_blank"
                                                            className={styles.receiptLink}
                                                        >
                                                            {order.receiptId}
                                                            <ExternalLink size={13} />
                                                        </Link>
                                                    </td>
                                                    <td className={styles.productName}>{order.productName}</td>
                                                    <td>
                                                        <span className={styles.tagCode}>{order.unitTag}</span>
                                                    </td>
                                                    <td>{order.customerName}</td>
                                                    <td className={styles.price}>{formatNaira(order.price)}</td>
                                                    <td className={styles.date}>
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </td>
                                                    <td>
                                                        <select
                                                            className={`${styles.statusSelect} ${styles[order.status]}`}
                                                            value={order.status}
                                                            onChange={(e) =>
                                                                void handleOrderStatusUpdate(
                                                                    order.receiptId,
                                                                    e.target.value as OrderStatus
                                                                )
                                                            }
                                                            aria-label={`Order status for ${order.receiptId}`}
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="confirmed">Confirmed</option>
                                                            <option value="completed">Completed</option>
                                                            <option value="cancelled">Cancelled (Restock Unit)</option>
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>

            {/* Product Creation Modal */}
            <AnimatePresence>
                {showProductModal && (
                    <motion.div
                        className={styles.modalOverlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowProductModal(false)}
                    >
                        <motion.div
                            className={styles.modal}
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={styles.modalHeader}>
                                <h2 className={styles.modalTitle}>Add New Product</h2>
                                <button
                                    type="button"
                                    className={styles.closeButton}
                                    onClick={() => setShowProductModal(false)}
                                    aria-label="Close modal"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <ProductFormFields form={productForm} onChange={setProductForm} />

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={() => setShowProductModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className={styles.confirmButton}
                                    onClick={() => void createProduct()}
                                    disabled={
                                        !productForm.name.trim() ||
                                        !productForm.brand.trim() ||
                                        !productForm.price ||
                                        creatingProduct
                                    }
                                >
                                    {creatingProduct ? 'Creating...' : 'Create Product'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Sale Confirmation Modal */}
            <AnimatePresence>
                {showSaleModal && selectedUnit && (
                    <motion.div
                        className={styles.modalOverlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowSaleModal(false)}
                    >
                        <motion.div
                            className={styles.modal}
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className={styles.modalTitle}>Confirm Sale</h2>
                            <p className={styles.modalSubtitle}>
                                Unit: <strong>{selectedUnit.uniqueTag}</strong> — {selectedUnit.productId?.name}
                            </p>
                            <p className={styles.modalPrice}>
                                {formatNaira(selectedUnit.productId?.price || 0)}
                            </p>

                            <div className={styles.modalForm}>
                                <input
                                    type="text"
                                    placeholder="Customer Full Name *"
                                    value={saleForm.customerName}
                                    onChange={(e) =>
                                        setSaleForm((prev) => ({ ...prev, customerName: e.target.value }))
                                    }
                                    className={styles.modalInput}
                                    required
                                />
                                <input
                                    type="tel"
                                    placeholder="Phone Number (optional)"
                                    value={saleForm.customerPhone}
                                    onChange={(e) =>
                                        setSaleForm((prev) => ({ ...prev, customerPhone: e.target.value }))
                                    }
                                    className={styles.modalInput}
                                />
                                <input
                                    type="email"
                                    placeholder="Email Address (optional)"
                                    value={saleForm.customerEmail}
                                    onChange={(e) =>
                                        setSaleForm((prev) => ({ ...prev, customerEmail: e.target.value }))
                                    }
                                    className={styles.modalInput}
                                />
                                <textarea
                                    placeholder="Internal Notes (optional)"
                                    value={saleForm.notes}
                                    onChange={(e) => setSaleForm((prev) => ({ ...prev, notes: e.target.value }))}
                                    className={styles.modalTextarea}
                                />
                            </div>

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={() => setShowSaleModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className={styles.confirmButton}
                                    onClick={() => void confirmSale()}
                                    disabled={!saleForm.customerName.trim() || confirmingDeposit}
                                >
                                    {confirmingDeposit ? 'Processing...' : 'Confirm & Generate Receipt'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Edit Product Modal */}
            <AnimatePresence>
                {showEditModal && editingProduct && (
                    <motion.div
                        className={styles.modalOverlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowEditModal(false)}
                    >
                        <motion.div
                            className={styles.modal}
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={styles.modalHeader}>
                                <h2 className={styles.modalTitle}>Edit Product</h2>
                                <button
                                    type="button"
                                    className={styles.closeButton}
                                    onClick={() => setShowEditModal(false)}
                                    aria-label="Close modal"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <ProductFormFields form={editForm} onChange={setEditForm} />

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={() => setShowEditModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className={styles.confirmButton}
                                    onClick={() => void saveEdit()}
                                    disabled={
                                        !editForm.name.trim() ||
                                        !editForm.brand.trim() ||
                                        !editForm.price ||
                                        savingEdit
                                    }
                                >
                                    {savingEdit ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {showDeleteModal && productToDelete && (
                    <motion.div
                        className={styles.modalOverlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowDeleteModal(false)}
                    >
                        <motion.div
                            className={styles.modal}
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className={styles.modalTitle}>Delete Product</h2>
                            <p className={styles.modalSubtitle}>
                                Are you sure you want to delete <strong>{productToDelete.name}</strong>?
                            </p>
                            <p className={styles.deleteWarning}>
                                This action cannot be undone. Associated unit tags for this product will also be removed.
                            </p>

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={() => setShowDeleteModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className={styles.deleteButton}
                                    onClick={() => void deleteProduct()}
                                    disabled={deleting}
                                >
                                    {deleting ? 'Deleting...' : 'Delete Product'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Password Change Modal */}
            <AnimatePresence>
                {showPasswordModal && (
                    <motion.div
                        className={styles.modalOverlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowPasswordModal(false)}
                    >
                        <motion.div
                            className={styles.modal}
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={styles.modalHeader}>
                                <h2 className={styles.modalTitle}>Change Password</h2>
                                <button
                                    type="button"
                                    className={styles.closeButton}
                                    onClick={() => setShowPasswordModal(false)}
                                    aria-label="Close modal"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {passwordError && (
                                <div className={styles.errorMessage} role="alert">
                                    {passwordError}
                                </div>
                            )}

                            <div className={styles.modalForm}>
                                <input
                                    type="password"
                                    placeholder="Current Password *"
                                    value={passwordForm.currentPassword}
                                    onChange={(e) =>
                                        setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                                    }
                                    className={styles.modalInput}
                                />
                                <input
                                    type="password"
                                    placeholder="New Password *"
                                    value={passwordForm.newPassword}
                                    onChange={(e) =>
                                        setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                                    }
                                    className={styles.modalInput}
                                />
                                <input
                                    type="password"
                                    placeholder="Confirm New Password *"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) =>
                                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                                    }
                                    className={styles.modalInput}
                                />
                                <p className={styles.passwordHint}>Password must be at least 8 characters</p>
                            </div>

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={() => setShowPasswordModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className={styles.confirmButton}
                                    onClick={() => void handleChangePassword()}
                                    disabled={changingPassword}
                                >
                                    {changingPassword ? 'Changing...' : 'Change Password'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
