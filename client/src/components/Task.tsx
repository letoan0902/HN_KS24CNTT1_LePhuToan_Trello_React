import type { Task } from '@/types/task';

interface TaskProps {
  task: Task;
  onClick(): void;
}

export default function TaskComponent({ task, onClick }: TaskProps) {
  // Hiển thị trạng thái + tiêu đề; click mở chi tiết task
  return (
    <div
      className="taskInfo h-9 rounded-lg bg-white shadow-sm flex items-center pl-3 gap-1 cursor-pointer"
      onClick={onClick}
    >
      {task.status === 'pending' ? (
        <span className="textTask text-gray-900 w-full truncate pr-5">{task.title}</span>
      ) : (
        <>
          <img className="w-4 h-4" src="/src/assets/icons/complete-board.png" alt="Done" />
          <span className="textTask textTaskComplete w-full truncate pr-5">{task.title}</span>
        </>
      )}
    </div>
  );
}


