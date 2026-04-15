import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

export default function ProductCard({ product }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const name = isAr && product.nameAr ? product.nameAr : product.name;
  const vendorName = product.vendor?.businessProfile
    ? (isAr && product.vendor.businessProfile.companyNameAr
      ? product.vendor.businessProfile.companyNameAr
      : product.vendor.businessProfile.companyName)
    : '';

  return (
    <Link
      to={`/buyer/products/${product.id}`}
      className="bg-white rounded-[20px] overflow-hidden hover:shadow-md transition group"
    >
      <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ShoppingCart size={40} />
          </div>
        )}
      </div>
      <div className="p-4 space-y-2">
        <p className="text-xs text-gray-400">{vendorName}</p>
        <h3 className="font-heading font-bold text-sm truncate">{name}</h3>
        <div className="flex items-center justify-between">
          <p className="text-primary-600 font-bold text-sm">
            ${parseFloat(product.basePrice).toFixed(2)}
          </p>
          {product.minOrderQty > 1 && (
            <p className="text-xs text-gray-400">
              {t('buyer.minOrder')}: {product.minOrderQty}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
