'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [product, setProduct] = useState(null);
  const [allCategories, setAllCategories] = useState([]);
  const [allTemplates, setAllTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        try {
          const [productRes, categoriesRes, templatesRes] = await Promise.all([
            fetch(`/api/products?id=${id}`),
            fetch('/api/categories'),
            fetch('/api/customization-templates')
          ]);

          if (!productRes.ok) throw new Error('Failed to fetch product data');
          if (!categoriesRes.ok) throw new Error('Failed to fetch categories');
          if (!templatesRes.ok) throw new Error('Failed to fetch templates');

          const { data: productData } = await productRes.json();
          const { data: categoriesData } = await categoriesRes.json();
          const { data: templatesData } = await templatesRes.json();
          
          // Normalize data to ensure all fields exist
          productData.category = productData.category ? productData.category.map(c => c._id) : [];
          productData.imageUrls = productData.imageUrls && productData.imageUrls.length > 0 ? productData.imageUrls : [''];
          productData.availability = productData.availability || [];
          productData.standardIngredients = productData.standardIngredients || [];
          productData.customizationGroups = productData.customizationGroups || [];
          productData.stockManagementType = productData.stockManagementType || 'product';

          setProduct(productData);
          setAllCategories(categoriesData);
          setAllTemplates(templatesData);

        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProduct(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleCategoryChange = (categoryId) => {
    setProduct(prev => {
      const newCategories = prev.category.includes(categoryId)
        ? prev.category.filter(id => id !== categoryId)
        : [...prev.category, categoryId];
      return { ...prev, category: newCategories };
    });
  };

  const handleAvailabilityChange = (value) => {
    setProduct(prev => {
      const newAvailability = prev.availability.includes(value)
        ? prev.availability.filter(v => v !== value)
        : [...prev.availability, value];
      return { ...prev, availability: newAvailability };
    });
  };

  const handleTemplateToggle = (template, isChecked) => {
    setProduct(prev => {
      let newCustomizationGroups = [...prev.customizationGroups];
      if (isChecked) {
        newCustomizationGroups.push({ ...template, fromTemplateId: template._id });
      } else {
        newCustomizationGroups = newCustomizationGroups.filter(group => group.fromTemplateId !== template._id);
      }
      return { ...prev, customizationGroups: newCustomizationGroups };
    });
  };

  // --- Image URL Handlers ---
  const handleImageUrlChange = (index, value) => {
    const newImageUrls = [...product.imageUrls];
    newImageUrls[index] = value;
    setProduct(prev => ({ ...prev, imageUrls: newImageUrls }));
  };

  const addImageField = () => {
    setProduct(prev => ({ ...prev, imageUrls: [...prev.imageUrls, ''] }));
  };

  const removeImageField = (index) => {
    const newImageUrls = product.imageUrls.filter((_, i) => i !== index);
    setProduct(prev => ({ ...prev, imageUrls: newImageUrls }));
  };

  // --- Other Handlers ---
  const addIngredient = () => setProduct(prev => ({ ...prev, standardIngredients: [...prev.standardIngredients, { name: '', isDynamic: true, description: '' }] }));
  const handleIngredientChange = (index, event) => {
    const { name, value, type, checked } = event.target;
    const newIngredients = [...product.standardIngredients];
    newIngredients[index][name] = type === 'checkbox' ? checked : value;
    setProduct(prev => ({ ...prev, standardIngredients: newIngredients }));
  };
  const removeIngredient = (index) => setProduct(prev => ({ ...prev, standardIngredients: product.standardIngredients.filter((_, i) => i !== index) }));
  const addGroup = () => setProduct(prev => ({ ...prev, customizationGroups: [...prev.customizationGroups, { groupName: '', selectionType: 'checkbox', choices: [] }] }));
  const handleGroupChange = (index, event) => {
    const { name, value } = event.target;
    const newGroups = [...product.customizationGroups];
    newGroups[index][name] = value;
    setProduct(prev => ({ ...prev, customizationGroups: newGroups }));
  };
  const removeGroup = (index) => setProduct(prev => ({ ...prev, customizationGroups: product.customizationGroups.filter((_, i) => i !== index) }));
  const addChoice = (groupIndex) => {
    const newGroups = [...product.customizationGroups];
    newGroups[groupIndex].choices.push({ name: '', priceModifier: 0 });
    setProduct(prev => ({ ...prev, customizationGroups: newGroups }));
  };
  const handleChoiceChange = (groupIndex, choiceIndex, event) => {
    const { name, value } = event.target;
    const newGroups = [...product.customizationGroups];
    newGroups[groupIndex].choices[choiceIndex][name] = value;
    setProduct(prev => ({ ...prev, customizationGroups: newGroups }));
  };
  const removeChoice = (groupIndex, choiceIndex) => {
    const newGroups = [...product.customizationGroups];
    newGroups[groupIndex].choices = newGroups[groupIndex].choices.filter((_, i) => i !== choiceIndex);
    setProduct(prev => ({ ...prev, customizationGroups: newGroups }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const finalProduct = {
        ...product,
        customizationGroups: product.customizationGroups.map(({ fromTemplateId, ...group }) => group),
      };

      const res = await fetch(`/api/products?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalProduct),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to update product');
      }
      alert('Producto actualizado con éxito!');
      router.push('/dashboard/products');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !product) {
    return <div className="text-center"><div className="spinner-border" role="status"><span className="visually-hidden">Cargando...</span></div></div>;
  }

  return (
    <div>
      <h1 className="mb-4">Editar Producto</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit} className="card p-4">
        
        <fieldset className="border p-3 mb-4">
            <legend className="w-auto px-2 h6">Información Básica</legend>
            <div className="mb-3">
                <label htmlFor="name" className="form-label">Nombre del Producto</label>
                <input type="text" id="name" name="name" value={product.name} onChange={handleChange} className="form-control" required />
            </div>
            <div className="row">
                <div className="col-md-6 mb-3">
                    <label htmlFor="price" className="form-label">Precio Base</label>
                    <input type="number" id="price" name="price" value={product.price} onChange={handleChange} className="form-control" required />
                </div>
                <div className="col-md-6 mb-3">
                    <label className="form-label">Categorías</label>
                    <div className="border rounded p-2" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                      {allCategories.map(cat => (
                        <div key={cat._id} className="form-check">
                          <input className="form-check-input" type="checkbox" id={`category-${cat._id}`} checked={(product.category || []).includes(cat._id)} onChange={() => handleCategoryChange(cat._id)} />
                          <label className="form-check-label" htmlFor={`category-${cat._id}`}>{cat.name}</label>
                        </div>
                      ))}
                    </div>
                </div>
            </div>
            <div className="mb-3">
                <label htmlFor="description" className="form-label">Descripción</label>
                <textarea id="description" name="description" value={product.description} onChange={handleChange} className="form-control" rows="3"></textarea>
            </div>
            <div className="mb-3">
                <label className="form-label">URLs de Imágenes</label>
                <p className="form-text mt-0 mb-2">La primera URL será la imagen principal del producto.</p>
                {product.imageUrls.map((url, index) => (
                  <div key={index} className="input-group mb-2">
                    <input 
                      type="text" 
                      value={url} 
                      onChange={(e) => handleImageUrlChange(index, e.target.value)} 
                      className="form-control" 
                      placeholder={`URL de la imagen ${index + 1}`}
                    />
                    {product.imageUrls.length > 1 && (
                      <button type="button" onClick={() => removeImageField(index)} className="btn btn-outline-danger">Quitar</button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addImageField} className="btn btn-sm btn-outline-secondary">+ Añadir otra imagen</button>
            </div>
            <div className="form-check form-switch mb-3">
              <input className="form-check-input" type="checkbox" role="switch" id="isAvailable" name="isAvailable" checked={product.isAvailable || false} onChange={handleChange} />
              <label className="form-check-label" htmlFor="isAvailable">Disponible para la venta</label>
            </div>
        </fieldset>

        <fieldset className="border p-3 mb-4">
          <legend className="w-auto px-2 h6">Disponibilidad de Horario</legend>
          <div className="form-check">
            <input className="form-check-input" type="checkbox" value="morning" id="morningCheck" checked={product.availability.includes('morning')} onChange={(e) => handleAvailabilityChange(e.target.value)} />
            <label className="form-check-label" htmlFor="morningCheck">Horario por la mañana (8 AM - 11 AM)</label>
          </div>
          <div className="form-check">
            <input className="form-check-input" type="checkbox" value="afternoon" id="afternoonCheck" checked={product.availability.includes('afternoon')} onChange={(e) => handleAvailabilityChange(e.target.value)} />
            <label className="form-check-label" htmlFor="afternoonCheck">Horario por la tarde (11 AM - 8 PM)</label>
          </div>
          <div className="form-text">Selecciona uno o ambos. Si no se selecciona ninguno, no estará disponible.</div>
        </fieldset>

        <fieldset className="border p-3 mb-4">
          <legend className="w-auto px-2 h6">Gestión de Inventario</legend>
          <div className="mb-3">
            <label htmlFor="stockManagementType" className="form-label">Tipo de Gestión de Stock</label>
            <select id="stockManagementType" name="stockManagementType" value={product.stockManagementType} onChange={handleChange} className="form-select">
              <option value="product">Por Producto (ej. Bebidas)</option>
              <option value="variant">Por Variante (ej. Empanadas por sabor)</option>
            </select>
            <div className="form-text">Esto determina si el producto tiene un único stock o un stock individual para cada variante/sabor.</div>
          </div>
        </fieldset>

        <fieldset className="border p-3 mb-4">
            <legend className="w-auto px-2 h6">Ingredientes Estándar</legend>
            {product.standardIngredients.map((ing, index) => (
                <div key={index} className="row align-items-center mb-2">
                    <div className="col-md-4"><input type="text" name="name" value={ing.name} onChange={(e) => handleIngredientChange(index, e)} className="form-control" placeholder="Nombre del ingrediente" required /></div>
                    <div className="col-md-4"><input type="text" name="description" value={ing.description} onChange={(e) => handleIngredientChange(index, e)} className="form-control" placeholder="Descripción (opcional)" /></div>
                    <div className="col-md-2"><div className="form-check form-switch"><input type="checkbox" name="isDynamic" checked={ing.isDynamic} onChange={(e) => handleIngredientChange(index, e)} className="form-check-input" id={`dynamic-${index}`} /><label className="form-check-label" htmlFor={`dynamic-${index}`}>Puede quitarse</label></div></div>
                    <div className="col-md-2"><button type="button" onClick={() => removeIngredient(index)} className="btn btn-sm btn-outline-danger">Quitar</button></div>
                </div>
            ))}
            <button type="button" onClick={addIngredient} className="btn btn-sm btn-outline-secondary">+ Añadir Ingrediente</button>
        </fieldset>

        <fieldset className="border p-3 mb-4">
          <legend className="w-auto px-2 h6">Usar Plantilla de Grupo</legend>
          {allTemplates.length > 0 ? (
            <div className="d-flex flex-wrap gap-3">
              {allTemplates.map(template => (
                <div key={template._id} className="form-check form-switch">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    role="switch" 
                    id={`template-${template._id}`}
                    checked={product.customizationGroups.some(g => g.fromTemplateId === template._id)}
                    onChange={(e) => handleTemplateToggle(template, e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor={`template-${template._id}`}>{template.templateName}</label>
                </div>
              ))}
            </div>
          ) : (
            <p className="form-text">No hay plantillas de grupos de personalización.</p>
          )}
        </fieldset>

        <fieldset className="border p-3 mb-4">
            <legend className="w-auto px-2 h6">Grupos de Personalización (Variantes)</legend>
            {product.customizationGroups.map((group, groupIndex) => (
                <div key={groupIndex} className="border rounded p-3 mb-3 bg-light">
                    <div className="row align-items-center mb-2">
                        <div className="col-md-5"><input type="text" name="groupName" value={group.groupName} onChange={(e) => handleGroupChange(groupIndex, e)} className="form-control" placeholder="Nombre del grupo (ej. Salsas)" required disabled={!!group.fromTemplateId} /></div>
                        <div className="col-md-5"><select name="selectionType" value={group.selectionType} onChange={(e) => handleGroupChange(groupIndex, e)} className="form-select" disabled={!!group.fromTemplateId}><option value="checkbox">Múltiple elección (checkbox)</option><option value="radio">Única elección (radio)</option></select></div>
                        <div className="col-md-2"><button type="button" onClick={() => removeGroup(groupIndex)} className="btn btn-sm btn-danger" disabled={!!group.fromTemplateId}>Quitar Grupo</button></div>
                    </div>
                    <div className="ps-4 mt-2">
                        <h6 className="small">Opciones del grupo</h6>
                        {group.choices.map((choice, choiceIndex) => (
                            <div key={choiceIndex} className="row align-items-center mb-2">
                                <div className="col-md-5"><input type="text" name="name" value={choice.name} onChange={(e) => handleChoiceChange(groupIndex, choiceIndex, e)} className="form-control form-control-sm" placeholder="Nombre de la opción" required disabled={!!group.fromTemplateId} /></div>
                                <div className="col-md-4"><div className="input-group input-group-sm"><span className="input-group-text">$</span><input type="number" name="priceModifier" value={choice.priceModifier} onChange={(e) => handleChoiceChange(groupIndex, choiceIndex, e)} className="form-control form-control-sm" placeholder="Modificador de precio" disabled={!!group.fromTemplateId} /></div></div>
                                <div className="col-md-2"><button type="button" onClick={() => removeChoice(groupIndex, choiceIndex)} className="btn btn-sm btn-outline-danger" disabled={!!group.fromTemplateId}>x</button></div>
                            </div>
                        ))}
                        {!group.fromTemplateId && <button type="button" onClick={() => addChoice(groupIndex)} className="btn btn-sm btn-outline-primary mt-1">+ Añadir Opción</button>}
                    </div>
                </div>
            ))}
            <button type="button" onClick={addGroup} className="btn btn-sm btn-outline-secondary">+ Añadir Grupo Manualmente</button>
        </fieldset>

        <div className="d-flex justify-content-end">
            <button type="button" onClick={() => router.back()} className="btn btn-secondary me-2">Cancelar</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>{saving ? 'Guardando...' : 'Guardar Cambios'}</button>
        </div>
      </form>
    </div>
  );
}
