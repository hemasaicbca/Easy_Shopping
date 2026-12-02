import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import departmentPhotos from '../config/departmentPhotos.json';
import { useAuth } from './AuthContext';

const CartContext = createContext();
const legacyKey = 'easy_shopping_cart';
const updatedPhotos = new Map(Object.values(departmentPhotos).map(({ legacy, url }) => [legacy, url]));

function readLegacy() {
  try {
    const items = JSON.parse(localStorage.getItem(legacyKey) || '[]');
    return Array.isArray(items) ? items.filter(item =>
      typeof item?.productId === 'string' && Number.isSafeInteger(item.quantity) && item.quantity > 0
    ).slice(0, 100).map(item => ({ ...item, image: updatedPhotos.get(item.image) || item.image })) : [];
  } catch {
    return [];
  }
}

const asLines = items => items.map(({ productId, quantity }) => ({ productId, quantity }));

export const CartProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const account = ['customer', 'admin'].includes(user?.role) ? user.id : null;
  const guest = useRef(null);
  if (guest.current === null) guest.current = readLegacy();
  const current = useRef(null);
  const [view, setView] = useState({ account: null, items: guest.current, ready: false });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimer = useRef(null);

  const showToast = message => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(() => setToastMessage(''), 3000);
  };

  useEffect(() => {
    if (authLoading) return;
    const controller = new AbortController();
    const state = { account, items: account ? [] : guest.current, revision: 0, queue: Promise.resolve(), ready: !account };
    current.current = state;
    const publish = () => setView({ account, items: state.items, ready: state.ready });
    publish();
    if (!account) return () => controller.abort();
    async function load() {
      try {
        const legacy = readLegacy();
        if (legacy.length) {
          await api.post('/cart/import', { items: asLines(legacy), legacy: true }, { signal: controller.signal });
          if (controller.signal.aborted) return;
          localStorage.removeItem(legacyKey);
        }
        const response = guest.current.length
          ? await api.post('/cart/import', { items: asLines(guest.current) }, { signal: controller.signal })
          : await api.get('/cart', { signal: controller.signal });
        if (controller.signal.aborted) return;
        guest.current = [];
        Object.assign(state, response.data, { ready: true });
        publish();
      } catch {
        if (!controller.signal.aborted) showToast('The shopping bag could not load. Refresh to try again.');
      }
    }
    load();
    return () => {
      controller.abort();
      if (current.current === state) current.current = null;
    };
  }, [account, authLoading]);

  const update = (change, message) => {
    const state = current.current;
    if (!state?.ready || state.account !== account) return;
    const next = change(state.items);
    state.items = next;
    setView({ account, items: next, ready: true });
    if (message) showToast(message);
    if (!account) {
      guest.current = next;
      return;
    }
    state.queue = state.queue.then(async () => {
      if (current.current !== state) return;
      try {
        const { data } = await api.put('/cart', { items: asLines(next), revision: state.revision });
        state.revision = data.revision;
        if (current.current === state && state.items === next) {
          state.items = data.items;
          setView({ account, items: data.items, ready: true });
        }
      } catch {
        if (current.current !== state) return;
        try {
          const { data } = await api.get('/cart');
          state.revision = data.revision;
          if (current.current === state && state.items === next) {
            state.items = data.items;
            setView({ account, items: data.items, ready: true });
          }
        } catch {
          // Keep the current view if the server is unreachable.
        }
        if (current.current === state) showToast('The shopping bag could not save. Review the items and try again.');
      }
    });
  };

  const addToCart = (product, qty = 1) => {
    const productId = product._id || product.id;
    if (product.stock <= 0) return showToast('This item is out of stock.');
    update(items => {
      const existing = items.find(item => item.productId === productId);
      const quantity = Math.min((existing?.quantity || 0) + qty, product.stock, 999);
      if (existing) return items.map(item => item === existing ? { ...item, quantity } : item);
      return [...items, {
        productId, quantity, name: product.name, price: product.price, originalPrice: product.originalPrice,
        image: product.images?.[0], stock: product.stock, sellerId: product.sellerId, sellerName: product.sellerName
      }];
    }, `Added ${product.name} to bag`);
  };

  const removeFromCart = productId => update(items => items.filter(item => item.productId !== productId), 'Item removed from shopping bag');
  const updateQuantity = (productId, qty) => {
    if (qty <= 0) return removeFromCart(productId);
    return update(items => items.map(item => item.productId === productId
      ? { ...item, quantity: Math.min(qty, item.stock || item.quantity, 999) } : item));
  };

  async function getCheckoutCart() {
    const state = current.current;
    if (!state?.ready || !state.account) throw new Error('Shopping bag unavailable.');
    await state.queue;
    return { items: asLines(state.items), revision: state.revision };
  }

  async function refreshCart() {
    const state = current.current;
    if (!state?.account) return;
    const { data } = await api.get('/cart');
    if (current.current !== state) return;
    Object.assign(state, data);
    setView({ account: state.account, items: data.items, ready: true });
  }

  const cartReady = !authLoading && view.account === account && view.ready;
  const cartItems = cartReady ? view.items : [];
  return (
    <CartContext.Provider value={{
      cartItems, cartReady, addToCart, updateQuantity, removeFromCart, getCheckoutCart, refreshCart, clearCart: () => update(() => []),
      cartCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
      isCartOpen, setIsCartOpen, toastMessage
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
