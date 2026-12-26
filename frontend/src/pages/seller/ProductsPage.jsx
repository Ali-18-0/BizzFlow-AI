import React, { useEffect, useState } from 'react';
import { Plus, Power, Layers, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { useToast } from '../../hooks/useToast';
import { formatCurrency } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';

export function ProductsPage() {
  const { business } = useBusinessContext();
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [variantModalProduct, setVariantModalProduct] = useState(null);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    base_price: '',
    description: '',
    size: 'Standard',
    color: '',
    stock_quantity: '10',
  });

  const [variantForm, setVariantForm] = useState({
    sku: '',
    size: '',
    color: '',
    attributes: '',
    price: '',
    stock_quantity: '10',
    low_stock_threshold: '5',
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await productService.list();
      setProducts(data);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const price = Number(form.base_price || 0);
      await productService.create({
        name: form.name,
        sku: form.sku || null,
        category: form.category || business?.category || null,
        description: form.description || null,
        base_price: price,
        is_active: true,
        variants: [
          {
            sku: form.sku ? `${form.sku}-V1` : null,
            size: form.size || 'Standard',
            color: form.color || null,
            price,
            stock_quantity: Number(form.stock_quantity || 0),
            low_stock_threshold: 5,
          },
        ],
      });
      addToast('Product created successfully', 'success');
      setCreateOpen(false);
      setForm({
        name: '',
        sku: '',
        category: '',
        base_price: '',
        description: '',
        size: 'Standard',
        color: '',
        stock_quantity: '10',
      });
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleActive = async (prod) => {
    try {
      await productService.update(prod.id, { is_active: !prod.is_active });
      addToast(`Product ${prod.is_active ? 'deactivated' : 'activated'}`, 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (prod) => {
    if (!window.confirm(`Delete "${prod.name}" and its variants?`)) return;
    try {
      await productService.remove(prod.id);
      addToast('Product deleted', 'success');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAddVariant = async (e) => {
    e.preventDefault();
    try {
      await productService.addVariant(variantModalProduct.id, {
        sku: variantForm.sku || null,
        size: variantForm.size || null,
        color: variantForm.color || null,
        attributes: variantForm.attributes || null,
        price: Number(variantForm.price || variantModalProduct.base_price),
        stock_quantity: Number(variantForm.stock_quantity || 0),
        low_stock_threshold: Number(variantForm.low_stock_threshold || 5),
      });
      addToast('Variant added', 'success');
      setVariantModalProduct(null);
      setVariantForm({ sku: '', size: '', color: '', attributes: '', price: '', stock_quantity: '10', low_stock_threshold: '5' });
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const currency = business?.currency || 'PKR';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">Product Catalogue</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Manage products, active status, and size/color/attribute variants
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="No products in your catalog yet"
          description="Add your first product with variants and initial stock so you can create orders."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> Create Product
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {products.map((prod) => (
            <div
              key={prod.id}
              className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-subtle"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200/70">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-zinc-900">{prod.name}</h3>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                        prod.is_active
                          ? 'bg-emerald-50/70 text-emerald-800 border-emerald-200'
                          : 'bg-zinc-100 text-zinc-500 border-zinc-200'
                      }`}
                    >
                      {prod.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    SKU: {prod.sku || '—'} • Category: {prod.category || 'General'} • Base:{' '}
                    <span className="tabular-nums font-medium text-zinc-800">
                      {formatCurrency(prod.base_price, currency)}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => {
                      setVariantModalProduct(prod);
                      setVariantForm((f) => ({ ...f, price: String(prod.base_price) }));
                    }}
                  >
                    <Layers className="w-3.5 h-3.5" /> Add Variant
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => handleToggleActive(prod)}>
                    <Power className="w-3.5 h-3.5" /> {prod.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button variant="ghost" size="xs" onClick={() => handleDelete(prod)}>
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  </Button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {prod.variants?.map((v) => (
                  <div
                    key={v.id}
                    className="px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-zinc-900">
                        {[v.size, v.color, v.attributes].filter(Boolean).join(' / ') || 'Standard'}
                      </p>
                      <p className="text-[11px] text-zinc-500 tabular-nums">
                        {formatCurrency(v.price, currency)}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold tabular-nums ${
                        v.stock_quantity <= v.low_stock_threshold
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-white text-zinc-800 border border-zinc-200'
                      }`}
                    >
                      {v.stock_quantity} in stock
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Product Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Product">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Product Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Classic Linen Shirt"
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">SKU</label>
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="LIN-101"
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Base Price ({currency})</label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.base_price}
                onChange={(e) => setForm({ ...form, base_price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Initial Stock</label>
              <input
                required
                type="number"
                min="0"
                value={form.stock_quantity}
                onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Default Size</label>
              <input
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Default Color</label>
              <input
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                placeholder="Ivory"
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Save Product</Button>
          </div>
        </form>
      </Modal>

      {/* Add Variant Modal */}
      <Modal
        open={Boolean(variantModalProduct)}
        onClose={() => setVariantModalProduct(null)}
        title={`Add Variant — ${variantModalProduct?.name || ''}`}
      >
        <form onSubmit={handleAddVariant} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Size</label>
              <input
                value={variantForm.size}
                onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })}
                placeholder="M / L / 500g"
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Color</label>
              <input
                value={variantForm.color}
                onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                placeholder="Charcoal"
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Price ({currency})</label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={variantForm.price}
                onChange={(e) => setVariantForm({ ...variantForm, price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Opening Stock</label>
              <input
                required
                type="number"
                min="0"
                value={variantForm.stock_quantity}
                onChange={(e) => setVariantForm({ ...variantForm, stock_quantity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setVariantModalProduct(null)}>Cancel</Button>
            <Button type="submit">Add Variant</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
