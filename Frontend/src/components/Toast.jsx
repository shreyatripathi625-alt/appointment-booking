import { useState, useEffect } from 'react';

// Chhota sa toast system: koi bhi file toast.success('...') ya toast.error('...') bol sakti hai
const listeners = new Set();
let nextId = 1;
const emit = (type, message) =>
  listeners.forEach((fn) => fn({ id: nextId++, type, message }));

export const toast = {
  success: (message) => emit('success', message),
  error: (message) => emit('error', message),
  info: (message) => emit('info', message),
};

const ToastHost = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const add = (t) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), 3500);
    };
    listeners.add(add);
    return () => listeners.delete(add);
  }, []);

  return (
    <div className="toast-stack">
      {items.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
};

export default ToastHost;
