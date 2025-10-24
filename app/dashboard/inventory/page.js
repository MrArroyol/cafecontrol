'use client';

import { useState, useEffect } from 'react';

// Helper para obtener la fecha de hoy en formato YYYY-MM-DD
const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function InventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getTodayString());

  useEffect(() => {
    const fetchInventory = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/inventory?date=${selectedDate}`);
        if (!res.ok) {
          throw new Error('Failed to fetch inventory data');
        }
        const data = await res.json();
        setInventory(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [selectedDate]);

  const handleStockChange = (productId, variantName, stock) => {
    const newStock = parseInt(stock, 10);
    if (isNaN(newStock)) return;

    setInventory(prevInventory => {
      return prevInventory.map(product => {
        if (product.productId === productId) {
          const newVariants = product.variants.map(variant => {
            if (variant.name === variantName) {
              return { ...variant, stock: newStock };
            }
            return variant;
          });
          return { ...product, variants: newVariants };
        }
        return product;
      });
    });
  };

  const handleSaveInventory = async () => {
    setSaving(true);
    setError('');
    try {
      const inventoryData = [];
      inventory.forEach(product => {
        product.variants.forEach(variant => {
          inventoryData.push({
            productId: product.productId,
            variantName: variant.name,
            stock: variant.stock,
          });
        });
      });

      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: selectedDate, inventoryData }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to save inventory');
      }

      alert('¡Inventario guardado con éxito!');

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Inventario Diario</h1>
        <div className="d-flex align-items-center">
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)} 
            className="form-control me-3"
            style={{width: '200px'}}
          />
          <button onClick={handleSaveInventory} className="btn btn-primary" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar Inventario'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <div className="text-center"><div className="spinner-border"></div></div>
      ) : (
        <div className="card">
          <div className="card-body">
            {inventory.map(product => (
              <div key={product.productId} className="mb-4 border-bottom pb-3">
                <h5>{product.productName}</h5>
                <div className="ps-3">
                  {product.variants.map(variant => (
                    <div key={variant.name} className="row align-items-center mb-2">
                      <div className="col-md-4">
                        <label htmlFor={`${product.productId}-${variant.name}`} className="form-label">
                          {variant.name === 'default' ? 'Stock General' : `Variante: ${variant.name}`}
                        </label>
                      </div>
                      <div className="col-md-3">
                        <input 
                          type="number"
                          id={`${product.productId}-${variant.name}`}
                          value={variant.stock}
                          onChange={(e) => handleStockChange(product.productId, variant.name, e.target.value)}
                          className="form-control"
                          style={{width: '100px'}}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
