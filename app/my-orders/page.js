'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { io } from 'socket.io-client';

export default function MyOrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'loading') return; // Do nothing while session is loading

    if (!session) {
      router.push('/login'); // Redirect to login if not authenticated
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/my-orders');
        if (!res.ok) {
          throw new Error('No se pudieron cargar tus pedidos.');
        }
        const data = await res.json();
        setOrders(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();

    // --- Socket.IO Client Setup ---
    const socket = io({ path: '/api/socket_io' });

    socket.on('connect', () => {
      console.log('Conectado al servidor Socket.IO');
    });

    socket.on('orderStatusUpdated', (updatedOrder) => {
      // Check if the updated order belongs to the current user
      if (updatedOrder.id && session.user.id) {
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order._id === updatedOrder.id ? { ...order, status: updatedOrder.newStatus } : order
          )
        );
      }
    });

    socket.on('disconnect', () => {
      console.log('Desconectado del servidor Socket.IO');
    });

    // Clean up socket connection on component unmount
    return () => {
      socket.disconnect();
    };

  }, [session, status, router]);

  if (loading) return <div className="text-center mt-5"><div className="spinner-border"></div><p>Cargando tus pedidos...</p></div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container my-5">
      <h1 className="mb-4" style={{ color: 'var(--text-color)' }}>Mis Pedidos</h1>

      {orders.length === 0 ? (
        <div className="alert text-center" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
          <p className="mb-0">Aún no has realizado ningún pedido.</p>
          <Link href="/" className="alert-link" style={{ color: 'var(--link-color)' }}>Explorar el menú</Link>
        </div>
      ) : (
        <div className="list-group">
          {orders.map(order => (
            <Link href={`/order-confirmation/${order._id}`} key={order._id} className="list-group-item list-group-item-action flex-column align-items-start mb-3 rounded shadow-sm" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
              <div className="d-flex w-100 justify-content-between">
                <h5 className="mb-1" style={{ color: 'var(--text-color)' }}>Pedido #{order._id.substring(order._id.length - 6)}</h5>
                <small style={{ color: 'var(--secondary-color)' }}>{new Date(order.createdAt).toLocaleDateString()}</small>
              </div>
              <p className="mb-1" style={{ color: 'var(--text-color)' }}>Total: <span className="fw-bold" style={{ color: 'var(--primary-color)' }}>${order.totalPrice.toFixed(2)}</span></p>
              <small style={{ color: 'var(--secondary-color)' }}>Estado: <span className="badge bg-info text-dark">{order.status}</span></small>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
