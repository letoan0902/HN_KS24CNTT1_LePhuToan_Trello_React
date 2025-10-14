import React from 'react';
import type { Board } from '@/types/board';

interface BoardProps {
  board: Board;
  onOpen(boardId: number): void; 
  onEdit(boardId: number): void;
}

function BoardComponent({ board, onOpen, onEdit }: BoardProps) {
  // Khi click overlay: nếu board chưa đóng thì mở chi tiết board
  const handleOpen = () => {
    if (!board.is_closed) onOpen(board.id);
  };

  // Khi click Edit: chặn nổi bọt và gọi onEdit
  const handleEdit: React.MouseEventHandler<HTMLDivElement> = (e) => {
    e.stopPropagation();
    onEdit(board.id);
  };

  return (
    <div className="relative w-64 h-32 rounded group">
      {board.backdrop ? (
        <img
          className={`w-full h-full object-cover rounded ${board.is_closed ? 'cursor-default' : 'cursor-pointer'}`}
          src={board.backdrop}
          alt={board.title}
        />
      ) : (
        <div className={`w-full h-full rounded ${board.color || 'bg-gray-400'}`}></div>
      )}

      <div
        className={`absolute inset-0 bg-black bg-opacity-30 opacity-0 rounded transition-opacity ${
          board.is_closed ? 'cursor-default' : 'group-hover:opacity-30 cursor-pointer'
        }`}
        onClick={handleOpen}
      ></div>

      <span className="absolute top-4 left-4 text-white text-lg font-medium whitespace-nowrap overflow-hidden text-ellipsis w-4/5 drop-shadow-lg">
        {board.title}
      </span>

      {!board.is_closed && (
        <div
          className="absolute bottom-4 left-4 w-4/5 max-w-42 h-8 items-center pl-3 gap-2 rounded bg-slate-700 cursor-pointer hidden group-hover:flex"
          onClick={handleEdit}
        >
          <img className="w-4 h-4" src="/src/assets/icons/iconEditBoard.png" alt="Edit" />
          <span className="text-white text-sm font-medium">Edit this board</span>
        </div>
      )}
    </div>
  );
}

export default BoardComponent;


