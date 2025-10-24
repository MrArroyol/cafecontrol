'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useCart } from '@/app/context/CartContext';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);
  const [selectedCustomizations, setSelectedCustomizations] = useState({});
  const [removedIngredients, setRemovedIngredients] = useState([]);
  const [addedToCart, setAddedToCart] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          const res = await fetch(`/api/products/${id}`);
          if (!res.ok) throw new Error('Producto no encontrado');
          const data = await res.json();
          setProduct(data.data); // Correctly access the nested product object
          setTotalPrice(data.data.price);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    if (!product) return;

    let newTotal = product.price;

    Object.entries(selectedCustomizations).forEach(([groupId, choiceIdOrIds]) => {
        const group = product.customizationGroups.find(g => g._id === groupId);
        if (!group) return;

        const choiceIds = Array.isArray(choiceIdOrIds) ? choiceIdOrIds : [choiceIdOrIds];
        choiceIds.forEach(choiceId => {
            const choice = group.choices.find(c => c._id === choiceId);
            if (choice && choice.priceModifier) {
                newTotal += choice.priceModifier;
            }
        });
    });

    setTotalPrice(newTotal * quantity);

  }, [quantity, selectedCustomizations, product]);

  const handleRemovedIngredientChange = (ingredientId) => {
    setRemovedIngredients(prev => 
        prev.includes(ingredientId) 
            ? prev.filter(id => id !== ingredientId) 
            : [...prev, ingredientId]
    );
  };

  const handleCustomizationChange = (groupId, choiceId, selectionType) => {
    setSelectedCustomizations(prev => {
        const newSelections = { ...prev };
        if (selectionType === 'radio') {
            newSelections[groupId] = choiceId;
        } else { // checkbox
            const currentChoices = newSelections[groupId] || [];
            if (currentChoices.includes(choiceId)) {
                newSelections[groupId] = currentChoices.filter(id => id !== choiceId);
            } else {
                newSelections[groupId] = [...currentChoices, choiceId];
            }
        }
        return newSelections;
    });
  };

  const handleAddToCart = () => {
    const cartItem = {
      product: product, // Pass the whole product object
      productId: product._id,
      quantity: quantity,
      selectedCustomizations: selectedCustomizations,
      removedIngredients: removedIngredients,
      totalPrice: totalPrice,
    };
    addToCart(cartItem);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000); // Reset button after 2s
  };

  if (loading) return <div className="text-center">Cargando producto...</div>;
  if (error) return <div className="alert alert-danger">Error: {error}</div>;
  if (!product) return <div className="text-center">Producto no encontrado.</div>;

  const staticIngredients = product.standardIngredients.filter(ing => !ing.isDynamic);
  const dynamicIngredients = product.standardIngredients.filter(ing => ing.isDynamic);

  return (
    <div className="row g-5">
      <div className="col-md-6">
        <img src={product.imageUrl} alt={product.name} className="img-fluid rounded shadow-lg" style={{maxHeight: '500px', width: '100%', objectFit: 'cover'}} />
      </div>
      <div className="col-md-6">
        <h1 style={{ color: 'var(--text-color)' }}>{product.name}</h1>
        <p className="lead" style={{ color: 'var(--secondary-color)' }}>{product.description}</p>
        <hr style={{ borderColor: 'var(--card-border)' }} />
        
        {staticIngredients.length > 0 && (
            <div className="mb-3">
                <h6 style={{ color: 'var(--text-color)' }}>Ingredientes:</h6>
                <ul className="list-inline">
                    {staticIngredients.map(ing => (
                        <li key={ing._id} className="list-inline-item">
                            <span className="fw-bold" style={{ color: 'var(--text-color)' }}>{ing.name}</span>
                            {ing.description && <small style={{ color: 'var(--secondary-color)' }}> ({ing.description})</small>}
                        </li>
                    ))}
                </ul>
            </div>
        )}

        <form>
            {dynamicIngredients.length > 0 && (
                <fieldset className="mb-4">
                    <legend className="h6" style={{ color: 'var(--text-color)' }}>Quitar ingredientes:</legend>
                    {dynamicIngredients.map(ing => (
                        <div className="form-check" key={ing._id}>
                            <input className="form-check-input" type="checkbox" id={`ing-${ing._id}`} onChange={() => handleRemovedIngredientChange(ing._id)} />
                            <label className="form-check-label" htmlFor={`ing-${ing._id}`} style={{ color: 'var(--text-color)' }}>{ing.name}</label>
                        </div>
                    ))}
                </fieldset>
            )}

            {product.customizationGroups.map(group => (
                <fieldset className="mb-4" key={group._id}>
                    <legend className="h6" style={{ color: 'var(--text-color)' }}>{group.groupName}</legend>
                    {group.choices.map(choice => (
                        <div className="form-check" key={choice._id}>
                            <input 
                                className="form-check-input" 
                                type={group.selectionType} 
                                name={`group-${group._id}`} 
                                id={`choice-${choice._id}`} 
                                onChange={() => handleCustomizationChange(group._id, choice._id, group.selectionType)} 
                                checked={group.selectionType === 'radio' ? selectedCustomizations[group._id] === choice._id : (selectedCustomizations[group._id] || []).includes(choice._id)}
                            />
                            <label className="form-check-label" htmlFor={`choice-${choice._id}`} style={{ color: 'var(--text-color)' }}>
                                {choice.name} {choice.priceModifier > 0 && `(+$${choice.priceModifier.toFixed(2)})`}
                            </label>
                        </div>
                    ))}
                </fieldset>
            ))}
        </form>

        <hr style={{ borderColor: 'var(--card-border)' }} />

        <div className="d-flex align-items-center my-4">
            <h3 className="me-4 mb-0" style={{ color: 'var(--text-color)' }}>Precio: <span style={{ color: 'var(--primary-color)' }}>${totalPrice.toFixed(2)}</span></h3>
            <div className="d-flex align-items-center">
                <label htmlFor="quantity" className="form-label me-2 mb-0" style={{ color: 'var(--text-color)' }}>Cantidad:</label>
                <input type="number" id="quantity" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value, 10)))} className="form-control" style={{width: '80px', backgroundColor: 'var(--card-bg)', color: 'var(--text-color)', borderColor: 'var(--card-border)' }} min="1" />
            </div>
        </div>
        <button onClick={handleAddToCart} className={`btn btn-lg w-100 ${addedToCart ? 'btn-success' : 'btn-primary'}`} disabled={addedToCart}>
          {addedToCart ? '¡Añadido!' : 'Añadir al Pedido'}
        </button>
      </div>
    </div>
  );
}
