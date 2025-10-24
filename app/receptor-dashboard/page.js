'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function ReceptorDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeOrders, setActiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingOrderId, setProcessingOrderId] = useState(null); // To disable buttons during status update

  useEffect(() => {
    if (status === 'loading') return; // Do nothing while session is loading

    if (!session || (session.user.role !== 'receptor' && session.user.role !== 'admin')) {
      router.push('/'); // Redirect to home if not authorized
      return;
    }

    const fetchActiveOrders = async () => {
      try {
        const res = await fetch('/api/orders/active');
        if (!res.ok) {
          throw new Error('No se pudieron cargar los pedidos activos.');
        }
        const data = await res.json();
        setActiveOrders(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveOrders();
  }, [session, status, router]);

  const updateOrderStatus = async (id, newStatus) => {
    setProcessingOrderId(id);
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error('Error al actualizar el estado del pedido.');
      }

      // Update the order in the local state
      setActiveOrders(prevOrders => 
        prevOrders.map(order => 
          order._id === orderId ? { ...order, status: newStatus } : order
        ).filter(order => !['entregado', 'cancelado'].includes(order.status)) // Remove delivered/cancelled orders from active list
      );

    } catch (err) {
      alert(err.message);
    } finally {
      setProcessingOrderId(null);
    }
  };

  if (loading) return <div className="text-center mt-5"><div className="spinner-border"></div><p>Cargando pedidos activos...</p></div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container my-5">
      <h1 className="mb-4">Pedidos Activos</h1>

      {activeOrders.length === 0 ? (
        <div className="alert alert-info text-center">
          <p className="mb-0">No hay pedidos activos en este momento.</p>
        </div>
      ) : (
        <div className="row">
          {activeOrders.map(order => (
            <div key={order._id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100 shadow-sm">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">Pedido #{order._id.substring(order._id.length - 6)}</h5>
                  <h6 className="card-subtitle mb-2 text-muted">Cliente: {order.customer.name}</h6>
                  <p className="card-text">Email: {order.customer.email}</p>
                  <p className="card-text">Estado: <span className="badge bg-warning text-dark">{order.status}</span></p>
                  <p className="card-text">Total: <span className="fw-bold text-primary">${order.totalPrice.toFixed(2)}</span></p>
                  <hr />
                  <h6>Productos:</h6>
                  <ul className="list-unstyled mb-3 flex-grow-1">
                    {order.items.map(item => (
                      <li key={item._id} className="mb-1">
                        {item.product.name} x {item.quantity}
                        {/* Display customizations */}
                        {item.selectedCustomizations?.removedIngredients?.length > 0 && (
                          <div className="text-muted small">Sin: {item.selectedCustomizations.removedIngredients.map(ingId => {
                              const ing = item.product.standardIngredients.find(i => i._id === ingId);
                              return ing ? ing.name : '';
                          }).join(', ')}</div>
                        )}
                        {item.selectedCustomizations?.selectedCustomizations && Object.entries(item.selectedCustomizations.selectedCustomizations).map(([groupId, choices]) => {
                          if (!choices || (Array.isArray(choices) && choices.length === 0)) return null;
                          const group = item.product.customizationGroups.find(g => g._id === groupId);
                          const selectedChoiceNames = (Array.isArray(choices) ? choices : [choices]).map(choiceId => {
                              const choice = group?.choices.find(c => c._id === choiceId);
                              return choice ? choice.name : '';
                          }).filter(Boolean).join(', ');

                          return (
                            <div key={groupId} className="text-muted small">
                              {group?.groupName}: {selectedChoiceNames}
                            </div>
                          );
                        })}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto d-flex justify-content-between">
                    {order.status === 'recibido' && (
                      <button 
                        className="btn btn-info btn-sm" 
                        onClick={() => updateOrderStatus(order._id, 'en preparación')}
                        disabled={processingOrderId === order._id}
                      >
                        {processingOrderId === order._id ? 'Cargando...' : 'Marcar en Preparación'}
                      </button>
                    )}
                    {order.status === 'en preparación' && (
                      <button 
                        className="btn btn-success btn-sm" 
                        onClick={() => updateOrderStatus(order._id, 'entregado')}
                        disabled={processingOrderId === order._id}
                      >
                        {processingOrderId === order._id ? 'Cargando...' : 'Marcar Entregado'}
                      </button>
                    )}
                    {/* Optionally add a cancel button for admin/receptor */}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
