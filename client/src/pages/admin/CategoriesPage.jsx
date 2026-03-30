import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Grid2X2, Plus, Pencil, Trash2 } from 'lucide-react';
import { getCategoriesApi, createCategoryApi, updateCategoryApi, deleteCategoryApi } from '../../services/adminService';

export default function CategoriesPage() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({ name: '', nameAr: '', parentId: '' });

  const fetchCategories = () => {
    setLoading(true);
    getCategoriesApi()
      .then(({ data }) => setCategories(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const openAdd = () => {
    setForm({ name: '', nameAr: '', parentId: '' });
    setModal({ open: true, editing: null });
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, nameAr: cat.nameAr, parentId: cat.parentId || '' });
    setModal({ open: true, editing: cat.id });
  };

  const handleSave = async () => {
    try {
      const data = { name: form.name, nameAr: form.nameAr, parentId: form.parentId || null };
      if (modal.editing) {
        await updateCategoryApi(modal.editing, data);
        toast.success('Category updated');
      } else {
        await createCategoryApi(data);
        toast.success('Category created');
      }
      setModal({ open: false, editing: null });
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteCategoryApi(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const flatCategories = [];
  const flatten = (cats, depth = 0) => {
    cats.forEach((cat) => {
      flatCategories.push({ ...cat, depth });
      if (cat.children?.length) flatten(cat.children, depth + 1);
    });
  };
  flatten(categories);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <Grid2X2 size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('admin.categoryManagement')}</h1>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
          <Plus size={16} /> {t('admin.addCategory')}
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[20px] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.categoryName')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.categoryNameAr')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('admin.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {flatCategories.map((cat) => (
              <tr key={cat.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                <td className="px-6 py-4 text-sm">
                  <span style={{ paddingInlineStart: `${cat.depth * 24}px` }}>
                    {cat.depth > 0 && '\u2514 '}{cat.name}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500" dir="rtl">{cat.nameAr}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(cat)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[420px] shadow-xl">
            <h3 className="text-lg font-heading font-bold mb-4">{modal.editing ? t('admin.editCategory') : t('admin.addCategory')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('admin.categoryName')}</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('admin.categoryNameAr')}</label>
                <input
                  dir="rtl"
                  value={form.nameAr}
                  onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('admin.parentCategory')}</label>
                <select
                  value={form.parentId}
                  onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">{t('admin.noParent')}</option>
                  {flatCategories.filter((c) => c.id !== modal.editing).map((c) => (
                    <option key={c.id} value={c.id}>{'\u2014'.repeat(c.depth)} {c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">{t('admin.cancel')}</button>
              <button onClick={handleSave} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">{t('admin.save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
