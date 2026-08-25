import React from 'react';

export default function MetricBadge({ value, label }) {
  return (
    <div className="flex items-baseline space-x-1">
      <span className="text-white font-semibold text-sm">{value}</span>
      <span className="text-gray-500 text-xs">{label}</span>
    </div>
  );
}