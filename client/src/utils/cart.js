const CART_KEY = 'b2b_cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function addToCart(product, quantity = 1, variantId = null) {
  const cart = getCart();
  const existing = cart.find(
    (item) => item.productId === product.id && item.variantId === variantId
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    const variant = variantId
      ? product.variants?.find((v) => v.id === variantId)
      : null;

    cart.push({
      productId: product.id,
      variantId,
      name: product.name,
      nameAr: product.nameAr,
      image: product.images?.[0] || null,
      price: variant ? parseFloat(variant.price) : parseFloat(product.basePrice),
      quantity,
      minOrderQty: variant ? variant.minOrderQty : product.minOrderQty,
      vendorId: product.vendorId || product.vendor?.id,
      vendorName: product.vendor?.businessProfile?.companyName || '',
      sku: variant?.sku || null,
      variantAttributes: variant?.attributes || null,
    });
  }

  saveCart(cart);
  return cart;
}

export function updateCartQuantity(productId, variantId, quantity) {
  const cart = getCart();
  const item = cart.find(
    (i) => i.productId === productId && i.variantId === variantId
  );
  if (item) {
    item.quantity = quantity;
    saveCart(cart);
  }
  return cart;
}

export function removeFromCart(productId, variantId) {
  const cart = getCart().filter(
    (i) => !(i.productId === productId && i.variantId === variantId)
  );
  saveCart(cart);
  return cart;
}

export function clearCartByVendor(vendorId) {
  const cart = getCart().filter((i) => i.vendorId !== vendorId);
  saveCart(cart);
  return cart;
}

export function getCartByVendor() {
  const cart = getCart();
  const grouped = {};
  cart.forEach((item) => {
    if (!grouped[item.vendorId]) {
      grouped[item.vendorId] = {
        vendorId: item.vendorId,
        vendorName: item.vendorName,
        items: [],
      };
    }
    grouped[item.vendorId].items.push(item);
  });
  return Object.values(grouped);
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

export { getCart };
