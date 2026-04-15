import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ShoppingCart, FileText, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getPublicProductApi, getVendorPublicProfileApi, getVendorReviewsApi } from '../../services/publicService';
import { addToCart } from '../../utils/cart';
import StatusBadge from '../../components/ui/StatusBadge';
import { Star } from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [vendorInfo, setVendorInfo] = useState(null);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    getPublicProductApi(id)
      .then(({ data }) => {
        setProduct(data.data);
        setQuantity(data.data.minOrderQty || 1);
        // Fetch vendor profile + reviews
        if (data.data.vendor?.id) {
          getVendorPublicProfileApi(data.data.vendor.id)
            .then(({ data: vd }) => setVendorInfo(vd.data))
            .catch(() => {});
          getVendorReviewsApi(data.data.vendor.id, { limit: 5 })
            .then(({ data: rd }) => setReviews(rd.data || []))
            .catch(() => {});
        }
      })
      .catch(() => navigate('/buyer/products'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!product) return null;

  const name = isAr && product.nameAr ? product.nameAr : product.name;
  const desc = isAr && product.descriptionAr ? product.descriptionAr : product.description;
  const vendorName = product.vendor?.businessProfile
    ? (isAr && product.vendor.businessProfile.companyNameAr
      ? product.vendor.businessProfile.companyNameAr
      : product.vendor.businessProfile.companyName)
    : '';
  const currentPrice = selectedVariant
    ? parseFloat(selectedVariant.price)
    : parseFloat(product.basePrice);
  const minQty = selectedVariant ? selectedVariant.minOrderQty : product.minOrderQty;
  const pricingTiers = selectedVariant?.bulkPricingTiers?.length
    ? selectedVariant.bulkPricingTiers
    : product.bulkPricingTiers || [];

  const handleAddToCart = () => {
    if (quantity < minQty) {
      toast.error(`${t('buyer.minOrder')}: ${minQty}`);
      return;
    }
    addToCart(product, quantity, selectedVariant?.id || null);
    toast.success(t('buyer.addedToCart'));
  };

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/buyer/products')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> {t('buyer.backToProducts')}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Images */}
        <div className="bg-white rounded-[20px] p-4">
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-3">
            {product.images?.[activeImage] ? (
              <img src={product.images[activeImage]} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <ShoppingCart size={60} />
              </div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition ${idx === activeImage ? 'border-primary-500' : 'border-transparent'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div className="bg-white rounded-[20px] p-6 space-y-4">
            <p className="text-xs text-gray-400">{vendorName}</p>
            <h1 className="text-2xl font-heading font-bold">{name}</h1>
            <p className="text-3xl font-bold text-primary-600">${currentPrice.toFixed(2)}</p>
            <p className="text-sm text-gray-500">{t('buyer.minOrder')}: {minQty}</p>

            {desc && <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>}

            {product.category && (
              <p className="text-sm"><span className="text-gray-400">{t('vendor.category')}:</span> {isAr ? product.category.nameAr : product.category.name}</p>
            )}
          </div>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="bg-white rounded-[20px] p-6">
              <h3 className="font-heading font-bold text-sm mb-3">{t('vendor.variants')}</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => { setSelectedVariant(null); setQuantity(product.minOrderQty || 1); }}
                  className={`px-4 py-2 rounded-xl text-sm transition ${!selectedVariant ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {t('buyer.baseProduct')}
                </button>
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => { setSelectedVariant(v); setQuantity(v.minOrderQty || 1); }}
                    className={`px-4 py-2 rounded-xl text-sm transition ${selectedVariant?.id === v.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    {v.sku} — ${parseFloat(v.price).toFixed(2)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bulk Pricing */}
          {pricingTiers.length > 0 && (
            <div className="bg-white rounded-[20px] p-6">
              <h3 className="font-heading font-bold text-sm mb-3">{t('vendor.bulkPricing')}</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 text-xs">
                    <th className="text-start pb-2">{t('vendor.minQty')}</th>
                    <th className="text-start pb-2">{t('vendor.maxQty')}</th>
                    <th className="text-start pb-2">{t('vendor.price')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pricingTiers.map((tier) => (
                    <tr key={tier.id}>
                      <td className="py-2">{tier.minQty}</td>
                      <td className="py-2">{tier.maxQty || '—'}</td>
                      <td className="py-2 font-medium">${parseFloat(tier.price).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Specifications */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="bg-white rounded-[20px] p-6">
              <h3 className="font-heading font-bold text-sm mb-3">{t('vendor.specifications')}</h3>
              <div className="space-y-2">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-gray-400">{key}</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <div className="bg-white rounded-[20px] p-6">
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={quantity}
                min={minQty}
                onChange={(e) => setQuantity(Math.max(minQty, parseInt(e.target.value) || minQty))}
                className="w-24 px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
              >
                <ShoppingCart size={16} /> {t('buyer.addToCart')}
              </button>
              <button
                onClick={() => navigate('/buyer/quote-request')}
                className="flex items-center gap-2 px-6 py-3 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
              >
                <FileText size={16} /> {t('buyer.requestQuote')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Vendor Info & Reviews Section */}
      {vendorInfo && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Vendor Card */}
          <div className="bg-white rounded-[20px] p-6 space-y-3">
            <h3 className="font-heading font-bold text-sm text-gray-400 uppercase tracking-wide">{t('buyer.soldBy') || 'Sold By'}</h3>
            <p className="text-lg font-bold">{isAr && vendorInfo.businessProfile?.companyNameAr ? vendorInfo.businessProfile.companyNameAr : vendorInfo.businessProfile?.companyName}</p>
            <p className="text-sm text-gray-500">{vendorInfo.businessProfile?.industry}</p>
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center gap-1">
                <Star size={16} className="text-yellow-400 fill-yellow-400" />
                <span className="font-bold text-sm">{vendorInfo.avgRating || '—'}</span>
                <span className="text-xs text-gray-400">({vendorInfo.reviewCount} {t('buyer.reviews') || 'reviews'})</span>
              </div>
              <div className="text-xs text-gray-400">
                {vendorInfo.activeProductCount} {t('buyer.activeProducts') || 'products'}
              </div>
            </div>
            <p className="text-xs text-gray-400">{vendorInfo.businessProfile?.businessAddress}</p>
          </div>

          {/* Reviews */}
          <div className="lg:col-span-2 bg-white rounded-[20px] p-6 space-y-4">
            <h3 className="font-heading font-bold text-sm text-gray-400 uppercase tracking-wide">
              {t('buyer.vendorReviews') || 'Vendor Reviews'}
              {vendorInfo.avgRating && (
                <span className="ml-2 text-yellow-500 normal-case">
                  {'★'.repeat(Math.round(vendorInfo.avgRating))}{'☆'.repeat(5 - Math.round(vendorInfo.avgRating))}
                  {' '}{vendorInfo.avgRating}/5
                </span>
              )}
            </h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400 py-4">{t('buyer.noReviews') || 'No reviews yet'}</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div key={review.id} className="border border-gray-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} size={14} className={star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                          ))}
                        </div>
                        <span className="text-sm font-medium">
                          {review.buyer?.businessProfile?.companyName || 'Buyer'}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
