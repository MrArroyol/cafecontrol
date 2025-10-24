'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${id}`);
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'No se pudo obtener los detalles del pedido.');
        }
        const data = await res.json();
        setOrder(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) return <div className="text-center">Cargando pedido...</div>;
  if (error) return <div className="alert alert-danger">Error: {error}</div>;
  if (!order) return <div className="text-center">Pedido no encontrado.</div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Detalles del Pedido #{order._id}</h1>
        <Link href="/my-orders" className="btn btn-secondary">
          Volver a Mis Pedidos
        </Link>
      </div>

      <div className="card mb-4">
        <div className="card-header">
          Información del Cliente
        </div>
        <div className="card-body">
          <p><strong>Nombre:</strong> {order.customer.name}</p>
          <p><strong>Email:</strong> {order.customer.email}</p>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header">
          Productos del Pedido
        </div>
        <ul className="list-group list-group-flush">
          {order.items.map((item, index) => (
            <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <h6>{item.product.name} (x{item.quantity})</h6>
                <small>Precio al ordenar: ${item.priceAtOrder.toFixed(2)}</small>
                {item.selectedCustomizations && Object.entries(item.selectedCustomizations).map(([groupId, choices]) => (
                  <div key={groupId} className="small text-muted">
                    {/* Aquí necesitarías lógica para mostrar los nombres de las personalizaciones */}
                    Personalización: {JSON.stringify(choices)}
                  </div>
                ))}
              </div>
              <span>${(item.priceAtOrder * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="card-footer text-end">
          <h4>Total del Pedido: ${order.totalPrice.toFixed(2)}</h4>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          Estado del Pedido
        </div>
        <div className="card-body">
          <p><strong>Estado:</strong> {order.status}</p>
          {order.specialInstructions && <p><strong>Instrucciones especiales:</strong> {order.specialInstructions}</p>}
          <p><strong>Fecha del Pedido:</strong> {new Date(order.createdAt).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}
