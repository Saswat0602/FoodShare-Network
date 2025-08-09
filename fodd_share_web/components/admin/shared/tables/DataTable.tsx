'use client';

import React from 'react';
import { motion } from 'framer-motion';


export interface Column<T> {
  key: keyof T | string;
  title: string;
  render?: (value: unknown, item: T, index: number) => React.ReactNode;
  sortable?: boolean;
  width?: string;
  className?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  selectable?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  onSelectAll?: () => void;
  getItemId?: (item: T) => string;
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  loading = false,
  selectable = false,
  selectedItems = [],
  onSelectionChange,
  onSelectAll,
  getItemId,
  onRowClick,
  emptyMessage = "No data available",
  className = ""
}: DataTableProps<T>) {
  const handleItemSelection = (itemId: string) => {
    if (!onSelectionChange) return;
    
    const newSelection = selectedItems.includes(itemId)
      ? selectedItems.filter(id => id !== itemId)
      : [...selectedItems, itemId];
    
    onSelectionChange(newSelection);
  };

  const isAllSelected = data.length > 0 && selectedItems.length === data.length;
  const isIndeterminate = selectedItems.length > 0 && selectedItems.length < data.length;

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden ${className}`}>
        <div className="divide-y divide-gray-200">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="p-6 animate-pulse">
              <div className="flex items-center gap-4">
                {selectable && <div className="w-4 h-4 bg-gray-200 rounded"></div>}
                <div className="flex-1 space-y-2">
                  <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
                  <div className="w-1/2 h-3 bg-gray-100 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
        <div className="p-12 text-center">
          <div className="text-gray-400 text-lg mb-2">📋</div>
          <div className="text-gray-500">{emptyMessage}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden ${className}`}>
      {/* Table Header */}
      {(selectable || selectedItems.length > 0) && (
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-3">
          <div className="flex items-center gap-4">
            {selectable && (
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isIndeterminate;
                  }}
                  onChange={onSelectAll}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>
            )}
            <span className="text-sm font-medium text-gray-700">
              {selectedItems.length > 0 
                ? `${selectedItems.length} selected` 
                : 'Select all'
              }
            </span>
          </div>
        </div>
      )}

      {/* Table Body */}
      <div className="divide-y divide-gray-200">
        {data.map((item, index) => {
          const itemId = getItemId ? getItemId(item) : (item as { id: string }).id;
          const isSelected = selectedItems.includes(itemId);
          
          return (
            <motion.div
              key={itemId || index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              className={`p-6 hover:bg-gray-50 transition-colors ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
              onClick={() => onRowClick?.(item)}
            >
              <div className="flex items-start gap-4">
                {selectable && (
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleItemSelection(itemId);
                    }}
                    className="mt-1 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                )}
                
                <div className="flex-1 grid gap-4" style={{
                  gridTemplateColumns: columns.map(col => col.width || '1fr').join(' ')
                }}>
                  {columns.map((column) => {
                    const value = typeof column.key === 'string' && column.key.includes('.')
                      ? column.key.split('.').reduce<unknown>((obj, key) => {
                          return obj && typeof obj === 'object' && key in obj
                            ? (obj as Record<string, unknown>)[key]
                            : undefined;
                        }, item as unknown)
                      : (item as Record<string, unknown>)[column.key as string];
                    
                    return (
                      <div 
                        key={`${itemId}-${String(column.key)}`}
                        className={column.className || ''}
                      >
                        {column.render ? column.render(value, item, index) : (value as React.ReactNode)}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default DataTable;
