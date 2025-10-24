'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const [productsByCategory, setProductsByCategory] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) {
          throw new Error('No se pudieron cargar los productos.');
        }
        const data = await res.json();

        // Group products by category
        const grouped = data.data.reduce((acc, product) => {
          const category = product.category || 'General';
          if (!acc[category]) {
            acc[category] = [];
          }
          acc[category].push(product);
          return acc;
        }, {});

        setProductsByCategory(grouped);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando menú...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">Error: {error}</div>;
  }

  return (
    <div>
      <header className="text-center my-5" style={{ backgroundColor: 'var(--header-bg)', padding: '2rem', borderRadius: '0.5rem' }}>
        <h1 style={{ color: 'var(--text-color)' }}>Nuestro Menú</h1>
        <p className="lead" style={{ color: 'var(--secondary-color)' }}>Explora nuestras delicias hechas al momento.</p>
      </header>

      {Object.keys(productsByCategory).length === 0 ? (
        <div className="text-center">
          <p style={{ color: 'var(--text-color)' }}>El menú se está actualizando. ¡Vuelve pronto!</p>
        </div>
      ) : (
        Object.entries(productsByCategory).map(([category, products]) => (
          <div key={category} className="mb-5">
            <h2 className="text-capitalize mb-4" style={{ textTransform: 'capitalize', color: 'var(--text-color)' }}>{category}</h2>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
              {products.map((product) => (
                <div key={product._id} className="col">
                  <div className="card h-100 shadow-sm" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)' }}>
                    <Link href={`/product/${product._id}`} style={{ textDecoration: 'none', color: 'var(--text-color)' }}>
                      <img src={product.imageUrl} className="card-img-top" alt={product.name} style={{ height: '200px', objectFit: 'cover' }} />
                      <div className="card-body">
                        <h5 className="card-title" style={{ color: 'var(--text-color)' }}>{product.name}</h5>
                        <p className="card-text" style={{ color: 'var(--secondary-color)' }}>{product.description.substring(0, 60)}...</p>
                        <p className="card-text fs-5 fw-bold" style={{ color: 'var(--primary-color)' }}>${product.price.toFixed(2)}</p>
                      </div>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
