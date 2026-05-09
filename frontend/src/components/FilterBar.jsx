import React from 'react';
import { SlidersHorizontal, MapPin } from 'lucide-react';

const FilterBar = ({ minScore, setMinScore, locationFilter, setLocationFilter, locations }) => {
  const pct = minScore; // 0-100

  return (
    <div className="filter-bar">
      {/* Score Slider */}
      <div className="filter-group">
        <label className="filter-label">
          <span>Min Match Score</span>
          <span>{minScore}%</span>
        </label>
        <input
          id="score-filter-slider"
          type="range"
          min={0}
          max={100}
          step={5}
          value={minScore}
          className="range-slider"
          style={{ '--pct': `${pct}%` }}
          onChange={(e) => setMinScore(Number(e.target.value))}
        />
      </div>

      {/* Location Filter */}
      <div className="filter-group">
        <label className="filter-label" htmlFor="location-filter">
          <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
          Location
        </label>
        <select
          id="location-filter"
          className="filter-select"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
        >
          <option value="">All Locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      {/* Reset */}
      {(minScore > 0 || locationFilter) && (
        <button
          className="btn-secondary"
          onClick={() => { setMinScore(0); setLocationFilter(''); }}
          style={{ alignSelf: 'flex-end' }}
        >
          <SlidersHorizontal size={14} />
          Reset Filters
        </button>
      )}
    </div>
  );
};

export default FilterBar;
