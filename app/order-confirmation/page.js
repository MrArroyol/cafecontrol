'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import QrCode from 'react-qr-code';

export default function OrderConfirmationPage() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      const fetchOrder = async () => {
        try {
          const res = await fetch(`/api/orders/by-session/${sessionId}`);
          if (!res.ok) throw new Error('Pedido no encontrado o no autorizado.');
          const data = await res.json();
          setOrder(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchOrder();
    }
  }, [sessionId]);

  if (loading) return <div className="text-center mt-5"><div className="spinner-border"></div><p>Cargando confirmación de pedido...</p></div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!order) return null;

  return (
    <div className="container my-5">
      <div className="card shadow-lg rounded-3">
        <div className="card-header bg-success text-white text-center rounded-top-3">
          <h2 className="mb-0">¡Pedido Confirmado!</h2>
          <p className="lead">Gracias por tu compra.</p>
        </div>
        <div className="card-body p-4">
          <div className="row">
            <div className="col-md-6 text-center mb-4 mb-md-0">
              <h5 className="mb-3">Código QR de tu Pedido</h5>
              <div className="d-flex justify-content-center">
                <QrCode value={order._id} size={256} level="H" includeMargin={true} />
              </div>
              <p className="mt-3 text-muted">Muestra este código al receptor de pedidos.</p>
            </div>
            <div className="col-md-6">
              <h5 className="mb-3">Detalles del Pedido #{order._id.substring(order._id.length - 6)}</h5>
              <p><strong>Estado:</strong> <span className="badge bg-info text-dark">{order.status}</span></p>
              <p><strong>Cliente:</strong> {order.customer.name} ({order.customer.email})</p>
              <p><strong>Fecha:</strong> {new Date(order.createdAt).toLocaleString()}</p>
              <hr />
              <h6>Productos:</h6>
              <ul className="list-group list-group-flush mb-3">
                {order.items.map((item, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="my-0">{item.product.name} x {item.quantity}</h6>
                      <small className="text-muted">${item.priceAtOrder.toFixed(2)} c/u</small>
                      {/* Display customizations in order confirmation */}
                      {item.selectedCustomizations?.removedIngredients?.length > 0 && (
                        <div className="text-muted small">Sin: {item.selectedCustomizations.removedIngredients.map(ingId => {
                            // This would ideally fetch ingredient names from product details if needed
                            return ingId; // For now, just show ID or fetch name if product is populated with full details
                        }).join(', ')}</div>
                      )}
                      {item.selectedCustomizations?.selectedCustomizations && Object.entries(item.selectedCustomizations.selectedCustomizations).map(([groupId, choices]) => {
                        if (!choices || (Array.isArray(choices) && choices.length === 0)) return null;
                        // This would ideally fetch group and choice names from product details if needed
                        return (
                          <div key={groupId} className="text-muted small">
                            {groupId}: {Array.isArray(choices) ? choices.join(', ') : choices}
                          </div>
                        );
                      })}
                    </div>
                    <span className="text-success fw-bold">${(item.priceAtOrder * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <h5 className="text-end">Total del Pedido: <span className="text-primary">${order.totalPrice.toFixed(2)}</span></h5>
            </div>
          </div>
        </div>
        <div className="card-footer text-center">
          <Link href="/my-orders" className="btn btn-outline-primary me-2">Ver Mis Pedidos</Link>
          <Link href="/" className="btn btn-secondary">Volver al Menú</Link>
        </div>
      </div>
    </div>
  );
}
