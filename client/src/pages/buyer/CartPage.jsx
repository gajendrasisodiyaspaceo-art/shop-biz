import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { getCartByVendor, updateCartQuantity, removeFromCart } from '../../utils/cart';
import CartItem from '../../components/CartItem';

export default function CartPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [vendorGroups, setVendorGroups] = useState([]);

  const refreshCart = () => setVendorGroups(getCartByVendor());

  useEffect(() => { refreshCart(); }, []);

  const handleQuantityChange = (productId, variantId, quantity) => {
    updateCartQuantity(productId, variantId, quantity);
    refreshCart();
  };

  const handleRemove = (productId, variantId) => {
    removeFromCart(productId, variantId);
    refreshCart();
  };

  const isEmpty = vendorGroups.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <ShoppingCart size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.cart')}</h1>
      </div>

      {isEmpty ? (
        <div className="bg-white rounded-[20px] p-10 text-center">
          <ShoppingCart size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-400">{t('buyer.emptyCart')}</p>
          <button
            onClick={() => navigate('/buyer/products')}
            className="mt-4 px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
          >
            {t('buyer.browseProducts')}
          </button>
        </div>
      ) : (
        vendorGroups.map((group) => {
          const subtotal = group.items.reduce((s, i) => s + i.price * i.quantity, 0);
          return (
            <div key={group.vendorId} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-sm">{group.vendorName || t('buyer.vendor')}</h3>
                <p className="text-sm font-medium">{t('buyer.subtotal')}: <span className="text-primary-600">${subtotal.toFixed(2)}</span></p>
              </div>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <CartItem
                    key={`${item.productId}-${item.variantId}`}
                    item={item}
                    onQuantityChange={handleQuantityChange}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => navigate(`/buyer/orders?checkout=${group.vendorId}`)}
                  className="px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
                >
                  {t('buyer.proceedToOrder')}
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
