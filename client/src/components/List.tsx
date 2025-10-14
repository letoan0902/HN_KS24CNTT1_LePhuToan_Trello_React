import { useState } from 'react';
import type { List, Task } from '@/types';
import TaskComponent from './Task';

interface ListProps {
  list: List;
  filterTask(task: Task): boolean;
  onCommitEdit(listId: number, newTitle: string): void;
  onSubmitAddTask(listId: number, title: string): void;
  onDeleteList(listId: number): void;

  onOpenTaskDetail(listId: number, task: Task): void;
}

export default function ListComponent({
  list,
  filterTask,
  onCommitEdit,
  onSubmitAddTask,
  onDeleteList,
  onOpenTaskDetail,
}: ListProps) {
  // Quản lý state UI cục bộ: đổi tên list, composer thêm task
  const [isEditing, setIsEditing] = useState(false);
  const [editingTitle, setEditingTitle] = useState(list.title);
  const [isAdding, setIsAdding] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  return (
    <div className="w-68 rounded-xl bg-gray-100 shadow-sm p-2 h-fit flex-shrink-0">
      <div className="min-h-8 flex justify-between items-start mb-2 relative">
        {isEditing ? (
          <input
            className="w-full h-8 rounded bg-white shadow-sm border border-gray-300 px-3 text-gray-900 font-semibold"
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            onBlur={() => { setIsEditing(false); onCommitEdit(list.id, editingTitle.trim()); }}
            autoFocus
          />
        ) : (
          <p
            className="w-full min-h-8 flex items-center pl-3 text-gray-900 font-semibold leading-5 whitespace-wrap"
            onClick={() => { setIsEditing(true); setEditingTitle(list.title); }}
          >
            {list.title}
          </p>
        )}
        <div className="flex items-center">
          <div
            className="ml-2 rounded cursor-pointer w-6 h-6 flex justify-center items-center"
            title="More options"
            onClick={() => { setIsEditing(true); setEditingTitle(list.title); }}
          >
            <img className="w-4 h-4" src="/src/assets/icons/more-maincard.png" alt="More" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 max-h-92 overflow-y-auto">
        {list.tasks?.filter((t) => filterTask(t)).map((task) => (
          <TaskComponent key={task.id} task={task} onClick={() => onOpenTaskDetail(list.id, task)} />
        ))}
      </div>

      <div className="relative mt-2.5 flex flex-col justify-between items-center rounded">
        {!isAdding ? (
          <div
            className="flex items-center gap-2 h-8 w-full rounded-lg cursor-pointer"
            onClick={() => setIsAdding(true)}
          >
            <img className="w-4 h-4" src="/src/assets/icons/plus-board.png" alt="Plus" />
            <span className="text-gray-900 font-medium leading-5">Add a card</span>
            <div
              className="w-6 h-6 flex items-center justify-center absolute right-1 top-1 rounded z-50 cursor-pointer"
              title="Delete list"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteList(list.id);
              }}
            >
              <img className="w-4 h-4" src="/src/assets/icons/list-addcard-board.png" alt="Delete" />
            </div>
          </div>
        ) : (
          <div className="w-full">
            <textarea
              className="h-14 w-full rounded-lg bg-white shadow-sm border border-gray-300 resize-none block pt-2 pl-3 mb-2"
              placeholder="Enter a title or paste a link"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
            />
            <div className="flex gap-1">
              <button
                className="h-8 px-3 rounded bg-blue-600 border-none text-white text-sm font-medium leading-5 cursor-pointer"
                onClick={() => { const title = newCardTitle.trim(); if (title) { onSubmitAddTask(list.id, title); setIsAdding(false); setNewCardTitle(''); } else { /* giữ nguyên UI nếu rỗng */ } }}
              >
                Add card
              </button>
              <span
                className="w-8 h-8 flex justify-center items-center rounded cursor-pointer"
                onClick={() => { setIsAdding(false); setNewCardTitle(''); }}
              >
                <img className="w-5 h-5" src="/src/assets/icons/close-add-a-card-board.png" alt="Close" />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


