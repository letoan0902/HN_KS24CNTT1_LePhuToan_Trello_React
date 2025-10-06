// Modal related types
import type { Label } from './task';

export type ConfirmType = 'removeList' | 'removeTask' | null;

export type LabelMode = 'create' | 'edit';

export interface ModalState {
  showFilterModal: boolean;
  showCloseModal: boolean;
  showDetailModal: boolean;
  showMoveModal: boolean;
  showLabelModal: boolean;
  showCreateLabelModal: boolean;
  showDateModal: boolean;
  showConfirm: boolean;
  confirmType: ConfirmType;
}

export interface FilterState {
  currentStatusFilter: string | null;
  currentDateFilter: string | null;
  currentKeyword: string;
  selectedLabelFilters: string[];
}

export interface MoveState {
  moveTargetListId: number | null;
  movePosition: number;
}

export interface LabelState {
  tempTags: Label[];
  labelEditId: number | null;
  labelFormTitle: string;
  labelColorIndex: number;
  labelMode: LabelMode;
}

export interface DateState {
  startDateISO: string | null;
  dueDateISO: string | null;
}

export interface TaskDetailState {
  showDetailModal: boolean;
  currentListId: number | null;
  currentTaskId: number | null;
  detailTitle: string;
  detailCompleted: boolean;
  detailDescription: string;
}

export interface ListEditState {
  editingListId: number | null;
  editingListTitle: string;
  showAddList: boolean;
  newListTitle: string;
  addingCardListId: number | null;
  newCardTitle: string;
}

export interface ToastState {
  toastError: string | null;
  toastSuccess: string | null;
}

// Re-export Label type from task.ts
export type { Label } from './task';
