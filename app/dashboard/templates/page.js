'use client';

import { useState, useEffect } from 'react';

const initialTemplateState = {
  templateName: '',
  groupName: '',
  selectionType: 'radio',
  choices: [{ name: '', priceModifier: 0 }]
};

export default function ManageTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [newTemplate, setNewTemplate] = useState(initialTemplateState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/customization-templates');
      if (!res.ok) throw new Error('Failed to fetch templates');
      const data = await res.json();
      setTemplates(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateChange = (e) => {
    const { name, value } = e.target;
    setNewTemplate(prev => ({ ...prev, [name]: value }));
  };

  const handleChoiceChange = (index, e) => {
    const { name, value } = e.target;
    const newChoices = [...newTemplate.choices];
    newChoices[index][name] = value;
    setNewTemplate(prev => ({ ...prev, choices: newChoices }));
  };

  const addChoice = () => {
    setNewTemplate(prev => ({ ...prev, choices: [...prev.choices, { name: '', priceModifier: 0 }] }));
  };

  const removeChoice = (index) => {
    const newChoices = newTemplate.choices.filter((_, i) => i !== index);
    setNewTemplate(prev => ({ ...prev, choices: newChoices }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/customization-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTemplate),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create template');
      }
      setNewTemplate(initialTemplateState);
      fetchTemplates(); // Refresh the list
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (templateId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta plantilla?')) {
      try {
        const res = await fetch(`/api/customization-templates?id=${templateId}`, { method: 'DELETE' });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to delete template');
        }
        fetchTemplates(); // Refresh the list
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div>
      <h1 className="mb-4">Gestionar Plantillas de Grupos</h1>

      {/* Form to create new template */}
      <div className="card p-4 mb-5">
        <h2>Crear Nueva Plantilla</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="templateName" className="form-label">Nombre de la Plantilla (interno)</label>
            <input type="text" id="templateName" name="templateName" value={newTemplate.templateName} onChange={handleTemplateChange} className="form-control" required placeholder="Ej. Tipos de Leche" />
            <div className="form-text">Este nombre es para que tú identifiques la plantilla en el formulario del producto.</div>
          </div>
          <div className="mb-3">
            <label htmlFor="groupName" className="form-label">Nombre del Grupo (para el cliente)</label>
            <input type="text" id="groupName" name="groupName" value={newTemplate.groupName} onChange={handleTemplateChange} className="form-control" required placeholder="Ej. Elige tu Leche" />
            <div className="form-text">Este es el título que verán los clientes encima de las opciones.</div>
          </div>
          <div className="mb-3">
            <label htmlFor="selectionType" className="form-label">Tipo de Selección</label>
            <select id="selectionType" name="selectionType" value={newTemplate.selectionType} onChange={handleTemplateChange} className="form-select">
              <option value="radio">Única elección (radio)</option>
              <option value="checkbox">Múltiple elección (checkbox)</option>
            </select>
          </div>

          <h5 className="mt-4">Opciones</h5>
          {newTemplate.choices.map((choice, index) => (
            <div key={index} className="row align-items-center mb-2">
              <div className="col-md-5"><input type="text" name="name" value={choice.name} onChange={(e) => handleChoiceChange(index, e)} className="form-control" placeholder="Nombre de la opción" required /></div>
              <div className="col-md-5"><div className="input-group"><span className="input-group-text">$</span><input type="number" name="priceModifier" value={choice.priceModifier} onChange={(e) => handleChoiceChange(index, e)} className="form-control" placeholder="Modificador de precio" /></div></div>
              <div className="col-md-2"><button type="button" onClick={() => removeChoice(index)} className="btn btn-sm btn-outline-danger">Quitar</button></div>
            </div>
          ))}
          <button type="button" onClick={addChoice} className="btn btn-sm btn-outline-secondary mt-2">+ Añadir Opción</button>

          <button type="submit" className="btn btn-primary mt-4">Guardar Plantilla</button>
        </form>
      </div>

      {/* List of existing templates */}
      <h2>Plantillas Existentes</h2>
      {loading ? (
        <p>Cargando plantillas...</p>
      ) : templates.length === 0 ? (
        <p>No has creado ninguna plantilla todavía.</p>
      ) : (
        <ul className="list-group">
          {templates.map(template => (
            <li key={template._id} className="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <strong>{template.templateName}</strong> <span className="text-muted">({template.groupName})</span>
                <ul className="small text-muted">
                  {template.choices.map(c => <li key={c._id}>{c.name} (+${c.priceModifier})</li>)}
                </ul>
              </div>
              <button onClick={() => handleDelete(template._id)} className="btn btn-sm btn-danger">Eliminar</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
