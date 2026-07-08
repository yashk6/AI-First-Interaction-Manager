import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Search, ChevronDown } from 'lucide-react';

export default function HCPSearchSelect({ value, onChange }) {
  const hcps = useSelector(state => state.metadata.hcps);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Sync state with parent value
  useEffect(() => {
    setSearchQuery(value);
  }, [value]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    onChange(val);
    setIsOpen(true);
  };

  const selectHCP = (hcpName) => {
    setSearchQuery(hcpName);
    onChange(hcpName);
    setIsOpen(false);
  };

  // Filter HCPs based on query
  const filteredHcps = hcps.filter(hcp =>
    hcp.name.toLowerCase().includes((searchQuery || '').toLowerCase()) ||
    (hcp.specialty && hcp.specialty.toLowerCase().includes((searchQuery || '').toLowerCase()))
  );

  return (
    <div className="search-select-container" ref={dropdownRef}>
      <div className="search-select-input-container">
        <input
          type="text"
          className="form-input"
          style={{ width: '100%', paddingRight: '36px' }}
          placeholder="Search or select Healthcare Professional..."
          value={searchQuery}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
        />
        <ChevronDown size={18} className="search-select-icon" />
      </div>
      
      {isOpen && (
        <div className="search-select-dropdown">
          {filteredHcps.length > 0 ? (
            filteredHcps.map(hcp => (
              <div
                key={hcp.id}
                className="search-select-option"
                onClick={() => selectHCP(hcp.name)}
              >
                <span>{hcp.name}</span>
                {hcp.specialty && (
                  <span className="search-select-option-specialty">{hcp.specialty}</span>
                )}
              </div>
            ))
          ) : (
            <div className="search-select-option" style={{ color: '#94a3b8', fontStyle: 'italic' }} onClick={() => selectHCP(searchQuery)}>
              Use entered: "{searchQuery}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
