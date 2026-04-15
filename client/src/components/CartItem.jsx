import { Trash2, ShoppingCart } from 'lucide-react';

export default function CartItem({ item, onQuantityChange, onRemove }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-[20px]">
      <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ShoppingCart size={20} />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-heading font-bold text-sm truncate">{item.name}</h4>
        {item.sku && <p className="text-xs text-gray-400">SKU: {item.sku}</p>}
        {item.variantAttributes && (
          <p className="text-xs text-gray-400">
            {Object.entries(item.variantAttributes).map(([k, v]) => `${k}: ${v}`).join(', ')}
          </p>
        )}
        <p className="text-primary-600 font-bold text-sm mt-1">${item.price.toFixed(2)}</p>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={item.quantity}
          min={item.minOrderQty || 1}
          onChange={(e) => onQuantityChange(item.productId, item.variantId, Math.max(item.minOrderQty || 1, parseInt(e.target.value) || 1))}
          className="w-20 px-3 py-2 bg-[#F6F7F8] border-0 rounded-xl text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <p className="font-bold text-sm w-24 text-right">
        ${(item.price * item.quantity).toFixed(2)}
      </p>
      <button
        onClick={() => onRemove(item.productId, item.variantId)}
        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
