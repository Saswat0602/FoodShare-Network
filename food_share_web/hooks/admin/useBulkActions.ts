'use client';

import { useState, useCallback } from 'react';

export interface BulkActionConfig {
  id: string;
  label: string;
  icon?: React.ReactNode;
  color?: 'primary' | 'danger' | 'warning' | 'success';
  requiresReason?: boolean;
  confirmMessage?: string;
}

export interface UseBulkActionsProps {
  actions: BulkActionConfig[];
  onAction: (actionId: string, selectedIds: string[], reason?: string) => Promise<void>;
}

export interface UseBulkActionsReturn {
  selectedItems: string[];
  selectItem: (id: string) => void;
  selectAll: (allIds: string[]) => void;
  clearSelection: () => void;
  isSelected: (id: string) => boolean;
  isAllSelected: (totalItems: number) => boolean;
  isIndeterminate: (totalItems: number) => boolean;
  selectedCount: number;
  showActionModal: boolean;
  currentAction: BulkActionConfig | null;
  openActionModal: (actionId: string) => void;
  closeActionModal: () => void;
  executeAction: (reason?: string) => Promise<void>;
  executing: boolean;
}

export function useBulkActions({ actions, onAction }: UseBulkActionsProps): UseBulkActionsReturn {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showActionModal, setShowActionModal] = useState(false);
  const [currentAction, setCurrentAction] = useState<BulkActionConfig | null>(null);
  const [executing, setExecuting] = useState(false);

  const selectItem = useCallback((id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  }, []);

  const selectAll = useCallback((allIds: string[]) => {
    setSelectedItems(prev => 
      prev.length === allIds.length ? [] : allIds
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedItems([]);
  }, []);

  const isSelected = useCallback((id: string) => {
    return selectedItems.includes(id);
  }, [selectedItems]);

  const isAllSelected = useCallback((totalItems: number) => {
    return totalItems > 0 && selectedItems.length === totalItems;
  }, [selectedItems]);

  const isIndeterminate = useCallback((totalItems: number) => {
    return selectedItems.length > 0 && selectedItems.length < totalItems;
  }, [selectedItems]);

  const openActionModal = useCallback((actionId: string) => {
    const action = actions.find(a => a.id === actionId);
    if (!action) return;

    setCurrentAction(action);
    
    if (action.requiresReason || action.confirmMessage) {
      setShowActionModal(true);
    } else {
      executeAction();
    }
  }, [actions]);

  const closeActionModal = useCallback(() => {
    setShowActionModal(false);
    setCurrentAction(null);
  }, []);

  const executeAction = useCallback(async (reason?: string) => {
    if (!currentAction || selectedItems.length === 0) return;

    try {
      setExecuting(true);
      await onAction(currentAction.id, selectedItems, reason);
      clearSelection();
      closeActionModal();
    } catch (error) {
      console.error('Failed to execute bulk action:', error);
      throw error;
    } finally {
      setExecuting(false);
    }
  }, [currentAction, selectedItems, onAction, clearSelection, closeActionModal]);

  return {
    selectedItems,
    selectItem,
    selectAll,
    clearSelection,
    isSelected,
    isAllSelected,
    isIndeterminate,
    selectedCount: selectedItems.length,
    showActionModal,
    currentAction,
    openActionModal,
    closeActionModal,
    executeAction,
    executing
  };
}

export default useBulkActions;
