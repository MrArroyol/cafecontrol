'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function SalesReportsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'loading') return; // Do nothing while session is loading

    if (!session || session.user.role !== 'admin') {
      router.push('/'); // Redirect to home if not authorized
      return;
    }

    const fetchReports = async () => {
      try {
        const res = await fetch('/api/reports/sales');
        if (!res.ok) {
          throw new Error('No se pudieron cargar los reportes de ventas.');
        }
        const data = await res.json();
        setReports(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [session, status, router]);

  if (loading) return <div className="text-center mt-5"><div className="spinner-border"></div><p>Cargando reportes...</p></div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!reports) return null; // Should not happen if loading is false and no error

  return (
    <div className="container my-5">
      <h1 className="mb-4">Reportes de Ventas</h1>

      <div className="row">
        {/* Daily Sales */}
        <div className="col-md-6 col-lg-4 mb-4">
          <div className="card text-white bg-primary mb-3 h-100">
            <div className="card-header">Ventas del Día</div>
            <div className="card-body">
              <h5 className="card-title">${reports.dailySales.toFixed(2)}</h5>
              <p className="card-text">Total de ventas hoy.</p>
            </div>
          </div>
        </div>

        {/* Monthly Sales */}
        <div className="col-md-6 col-lg-4 mb-4">
          <div className="card text-white bg-success mb-3 h-100">
            <div className="card-header">Ventas del Mes</div>
            <div className="card-body">
              <h5 className="card-title">${reports.monthlySales.toFixed(2)}</h5>
              <p className="card-text">Total de ventas en el mes actual.</p>
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="col-md-12 col-lg-4 mb-4">
          <div className="card border-info mb-3 h-100">
            <div className="card-header bg-info text-white">Productos Más Vendidos</div>
            <div className="card-body">
              {reports.topProducts.length === 0 ? (
                <p className="card-text">No hay productos vendidos aún.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {reports.topProducts.map((product, index) => (
                    <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                      {product.productName}
                      <span className="badge bg-primary rounded-pill">{product.totalQuantity} unidades</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
