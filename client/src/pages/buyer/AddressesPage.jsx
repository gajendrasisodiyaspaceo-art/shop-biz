import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { MapPin, Plus, Pencil, Trash2, Star } from 'lucide-react';
import { getAddressesApi, createAddressApi, updateAddressApi, deleteAddressApi } from '../../services/buyerService';
import AddressForm from '../../components/AddressForm';

export default function AddressesPage() {
  const { t } = useTranslation();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const fetchAddresses = () => {
    setLoading(true);
    getAddressesApi()
      .then(({ data }) => setAddresses(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAddresses(); }, []);

  const handleSubmit = async (form) => {
    try {
      if (editingAddress) {
        await updateAddressApi(editingAddress.id, form);
        toast.success(t('buyer.addressUpdated'));
      } else {
        await createAddressApi(form);
        toast.success(t('buyer.addressCreated'));
      }
      setShowForm(false);
      setEditingAddress(null);
      fetchAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteAddressApi(id);
      toast.success(t('buyer.addressDeleted'));
      fetchAddresses();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <MapPin size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('buyer.deliveryAddresses')}</h1>
        </div>
        <button
          onClick={() => { setEditingAddress(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
        >
          <Plus size={16} /> {t('buyer.addAddress')}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : addresses.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center text-gray-400">{t('buyer.noAddresses')}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="bg-white rounded-[20px] p-6 relative">
              {addr.isDefault && (
                <div className="absolute top-4 end-4">
                  <Star size={16} className="text-amber-500 fill-amber-500" />
                </div>
              )}
              <h3 className="font-heading font-bold text-sm mb-2">{addr.label}</h3>
              <p className="text-sm text-gray-600">{addr.address}</p>
              <p className="text-sm text-gray-400">{addr.city}, {addr.country}</p>
              {addr.isDefault && (
                <p className="text-xs text-amber-600 mt-2">{t('buyer.defaultAddress')}</p>
              )}
              <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                <button
                  onClick={() => { setEditingAddress(addr); setShowForm(true); }}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600 transition"
                >
                  <Pencil size={12} /> {t('vendor.edit')}
                </button>
                <button
                  onClick={() => handleDelete(addr.id)}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 transition"
                >
                  <Trash2 size={12} /> {t('admin.delete')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <AddressForm
          address={editingAddress}
          onSubmit={handleSubmit}
          onClose={() => { setShowForm(false); setEditingAddress(null); }}
        />
      )}
    </div>
  );
}
