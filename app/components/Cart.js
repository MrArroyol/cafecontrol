import { useState } from 'react';
import { useCart } from '@/app/context/CartContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/app/context/ThemeContext'; // Import useTheme
import { loadStripe } from '@stripe/stripe-js';

// Cargar Stripe fuera del renderizado del componente para evitar recrear el objeto en cada render
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

export default function Cart({ show, handleClose }) {
  const { cartItems, cartTotal, removeFromCart, updateQuantity, setCartItems } = useCart();
  const { data: session } = useSession();
  const router = useRouter();
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const { theme } = useTheme(); // Get theme

  const [paymentMethod, setPaymentMethod] = useState('stripe');

  const handleCheckout = async () => {
    if (!session) {
      alert('Debes iniciar sesión para finalizar tu pedido.');
      router.push('/login');
      handleClose();
      return;
    }
    if (cartItems.length === 0) {
      alert('Tu carrito está vacío.');
      return;
    }

    if (paymentMethod === 'cash' && cartTotal > 150) {
      alert('El pago en efectivo no puede exceder los $150.');
      return;
    }

    setIsProcessingOrder(true);
    setCheckoutError('');

    const checkoutItems = cartItems.map(item => ({
      id: item.product._id,
      name: item.product.name,
      description: item.product.description,
      price: item.totalPrice / item.quantity,
      imageUrl: item.product.imageUrl,
      quantity: item.quantity
    }));

    try {
      let url;
      let response;
      switch (paymentMethod) {
        case 'stripe':
          response = await fetch('/api/checkout', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ items: checkoutItems, paymentMethod }),
          });
          break;
        case 'mercado_pago':
          response = await fetch('/api/checkout/mercado-pago', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ items: checkoutItems, paymentMethod }),
          });
          break;
        case 'cash':
        case 'terminal':
          response = await fetch('/api/checkout/offline', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ items: checkoutItems, paymentMethod }),
          });
          break;
        default:
          throw new Error('Método de pago no seleccionado');
      }

      const session = await response.json();

      if (!response.ok) {
        throw new Error(session.error || 'Error al procesar el pago.');
      }

      if (session.url) {
        window.location.href = session.url;
      } else {
        // For cash and terminal, redirect to order confirmation
        router.push(`/order-confirmation?order_id=${session.orderId}`);
        handleClose();
      }

    } catch (error) {
      console.error('Error durante el checkout:', error);
      setCheckoutError(error.message);
    } finally {
      setIsProcessingOrder(false);
    }
  };

  return (
    <div className={`modal fade ${show ? 'show' : ''}`} style={{ display: show ? 'block' : 'none' }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-scrollable">
        <div className="modal-content" style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-color)' }}>
          <div className="modal-header" style={{ backgroundColor: 'var(--header-bg)', borderColor: 'var(--card-border)' }}>
            <h5 className="modal-title" style={{ color: 'var(--text-color)' }}>Tu Pedido</h5>
            <button type="button" className="btn-close" onClick={handleClose} style={{ filter: theme === 'dark' ? 'invert(1)' : 'none' }}></button>
          </div>
          <div className="modal-body">
            {checkoutError && <div className="alert alert-danger">{checkoutError}</div>}
            {cartItems.length === 0 ? (
              <p className="text-center" style={{ color: 'var(--text-color)' }}>Tu carrito está vacío.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {cartItems.map(item => (
                  <li key={item.cartId} className="list-group-item d-flex justify-content-between align-items-center" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
                    <div>
                      <h6 className="my-0" style={{ color: 'var(--text-color)' }}>{item.product.name}</h6>
                      <small style={{ color: 'var(--secondary-color)' }}>
                        Cantidad: 
                        <input 
                          type="number" 
                          min="1" 
                          value={item.quantity} 
                          onChange={(e) => updateQuantity(item.cartId, parseInt(e.target.value, 10))} 
                          className="form-control form-control-sm d-inline-block mx-2" 
                          style={{ width: '60px', backgroundColor: 'var(--card-bg)', color: 'var(--text-color)', borderColor: 'var(--card-border)' }}
                        />
                      </small>
                      {/* Display customizations */}
                      {item.removedIngredients && item.removedIngredients.length > 0 && (
                        <div className="small" style={{ color: 'var(--secondary-color)' }}>Sin: {item.removedIngredients.map(ingId => {
                            const ing = item.product.standardIngredients.find(i => i._id === ingId);
                            return ing ? ing.name : '';
                        }).join(', ')}</div>
                      )}
                      {Object.entries(item.selectedCustomizations || {}).map(([groupId, choices]) => {
                        const group = item.product.customizationGroups.find(g => g._id === groupId);
                        if (!group || !choices || (Array.isArray(choices) && choices.length === 0)) return null;
                        
                        const selectedChoiceNames = (Array.isArray(choices) ? choices : [choices]).map(choiceId => {
                            const choice = group.choices.find(c => c._id === choiceId);
                            return choice ? choice.name : '';
                        }).filter(Boolean).join(', ');

                        return (
                          <div key={groupId} className="small" style={{ color: 'var(--secondary-color)' }}>
                            {group.groupName}: {selectedChoiceNames}
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-end">
                      <span className="fw-bold" style={{ color: 'var(--primary-color)' }}>${(item.totalPrice || 0).toFixed(2)}</span>
                      <button onClick={() => removeFromCart(item.cartId)} className="btn btn-sm btn-outline-danger ms-2">X</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="modal-footer flex-column" style={{ backgroundColor: 'var(--header-bg)', borderColor: 'var(--card-border)' }}>
            <div className="w-100 mb-3">
              <h6>Selecciona un método de pago:</h6>
              <div className="d-flex justify-content-around">
                <div className="form-check">
                  <input className="form-check-input" type="radio" name="paymentMethod" id="stripe" value="stripe" checked={paymentMethod === 'stripe'} onChange={() => setPaymentMethod('stripe')} />
                  <label className="form-check-label" htmlFor="stripe">Tarjeta</label>
                </div>
                <div className="form-check">
                  <input className="form-check-input" type="radio" name="paymentMethod" id="mercado_pago" value="mercado_pago" checked={paymentMethod === 'mercado_pago'} onChange={() => setPaymentMethod('mercado_pago')} />
                  <label className="form-check-label" htmlFor="mercado_pago">Mercado Pago</label>
                </div>
                <div className="form-check">
                  <input className="form-check-input" type="radio" name="paymentMethod" id="cash" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} />
                  <label className="form-check-label" htmlFor="cash">Efectivo</label>
                </div>
                <div className="form-check">
                  <input className="form-check-input" type="radio" name="paymentMethod" id="terminal" value="terminal" checked={paymentMethod === 'terminal'} onChange={() => setPaymentMethod('terminal')} />
                  <label className="form-check-label" htmlFor="terminal">Terminal</label>
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-between align-items-center w-100">
              <h5 className="mb-0" style={{ color: 'var(--text-color)' }}>Total: <span style={{ color: 'var(--primary-color)' }}>${cartTotal.toFixed(2)}</span></h5>
              <button type="button" className="btn btn-primary" onClick={handleCheckout} disabled={cartItems.length === 0 || isProcessingOrder}>
                {isProcessingOrder ? 'Procesando...' : 'Realizar Pedido'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
