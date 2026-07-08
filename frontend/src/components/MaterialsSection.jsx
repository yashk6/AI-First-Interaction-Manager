import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleMaterialShared, toggleSampleDistributed } from '../store';
import { FileText, Package } from 'lucide-react';

export default function MaterialsSection() {
  const dispatch = useDispatch();
  const availableMaterials = useSelector(state => state.metadata.materials);
  const availableSamples = useSelector(state => state.metadata.samples);
  
  const selectedMaterials = useSelector(state => state.form.materials_shared);
  const selectedSamples = useSelector(state => state.form.samples_distributed);

  return (
    <div className="form-grid">
      {/* Materials Shared Section */}
      <div className="form-group">
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FileText size={16} /> Materials Shared
        </label>
        <div className="list-selector-grid">
          {availableMaterials.map(material => {
            const isSelected = selectedMaterials.includes(material.name);
            return (
              <label 
                key={material.id} 
                className={`selector-item ${isSelected ? 'selected' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => dispatch(toggleMaterialShared(material.name))}
                />
                <span className="selector-item-label">{material.name}</span>
                <span className="selector-item-meta">{material.type}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Samples Distributed Section */}
      <div className="form-group">
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Package size={16} /> Samples Distributed
        </label>
        <div className="list-selector-grid">
          {availableSamples.map(sample => {
            const isSelected = selectedSamples.includes(sample.name);
            return (
              <label 
                key={sample.id} 
                className={`selector-item ${isSelected ? 'selected' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => dispatch(toggleSampleDistributed(sample.name))}
                />
                <span className="selector-item-label">{sample.name}</span>
                <span className="selector-item-meta">Stock: {sample.stock}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
