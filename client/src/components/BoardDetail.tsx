import { useEffect, useMemo, useState } from 'react';
import { DatePicker } from 'antd';
import JoditEditor from 'jodit-react';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../redux/store';
import { loadBoards, updateBoard } from '../redux/slices/boardSlice';
import type { 
  Board, 
  List, 
  Task, 
  Label, 
  ConfirmType, 
  LabelMode,
  FilterState,
  MoveState,
  LabelState,
  DateState,
  TaskDetailState,
  ToastState
} from '../types';

export default function BoardDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { boards } = useSelector((state: RootState) => state.board);
  const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null);
  
  // Filter state
  const [filterState, setFilterState] = useState<FilterState>({
    currentStatusFilter: null,
    currentDateFilter: null,
    currentKeyword: '',
    selectedLabelFilters: []
  });
  
  // Modal state
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [showCreateLabelModal, setShowCreateLabelModal] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmType, setConfirmType] = useState<ConfirmType>(null);
  
  // Move state
  const [moveState, setMoveState] = useState<MoveState>({
    moveTargetListId: null,
    movePosition: 1
  });
  
  const showOverlay = false;
  const showOverlay2 = false;
  const showOverlay3 = false;

  // Load boards for current user
  useEffect(() => {
    if (user?.id) {
      dispatch(loadBoards(user.id));
    }
  }, [dispatch, user?.id]);

  // Initialize selected board when boards change or URL params change
  useEffect(() => {
    if (boards && boards.length > 0) {
      if (id) {
        // Use board ID from URL params
        const boardId = parseInt(id);
        const board = boards.find(b => b.id === boardId);
        if (board) {
          setSelectedBoardId(boardId);
        } else {
          // If board not found, redirect to dashboard
          navigate('/dashboard');
        }
      } else {
        // Fallback: choose first non-closed board if exists, else first
        const firstOpen = boards.find(b => !b.is_closed);
        setSelectedBoardId((prev) => prev ?? (firstOpen?.id ?? boards[0].id));
      }
    }
  }, [boards, id, navigate]);

  const originalBoard = useMemo(() => {
    return boards.find(b => b.id === selectedBoardId) || null;
  }, [boards, selectedBoardId]);

  // State để lưu board tạm thời (có thể đã move task)
  const [currentBoard, setCurrentBoard] = useState<Board | null>(null);

  // Cập nhật currentBoard khi originalBoard thay đổi
  useEffect(() => {
    if (originalBoard) {
      setCurrentBoard(originalBoard);
    }
  }, [originalBoard]);

  // Lấy danh sách màu nhãn duy nhất của board hiện tại
  const uniqueLabelColors = useMemo(() => {
    const colors = new Set<string>();
    if (currentBoard?.lists) {
      currentBoard.lists.forEach((l: List) => {
        l.tasks?.forEach((t: Task) => {
          (t.tag || []).forEach((tg: Label) => {
            if (tg.color) colors.add(tg.color);
          });
        });
      });
    }
    return Array.from(colors);
  }, [currentBoard]);

  // Kho nhãn cấp board (nội dung + màu, loại trùng)
  const boardLabels = useMemo(() => {
    const map = new Map<string, { content: string; color: string }>();
    if (currentBoard?.lists) {
      currentBoard.lists.forEach((l: List) => {
        l.tasks?.forEach((t: Task) => {
          (t.tag || []).forEach((tg: Label) => {
            const key = `${tg.content}|${tg.color}`;
            if (!map.has(key)) map.set(key, { content: tg.content, color: tg.color });
          });
        });
      });
    }
    return Array.from(map.values());
  }, [currentBoard]);

  // Hàm kiểm tra task có thỏa filter không
  const matchTaskFilter = (task: Task) => {
    // Từ khóa theo title
    if (filterState.currentKeyword.trim()) {
      const title = (task.title || '').toLowerCase();
      if (!title.includes(filterState.currentKeyword.trim().toLowerCase())) return false;
    }

    // Trạng thái
    if (filterState.currentStatusFilter && task.status !== filterState.currentStatusFilter) return false;

    // Due date
    if (filterState.currentDateFilter) {
      const now = new Date();
      const nextDay = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const dueDateStr = task.due_date;
      const dueDate = dueDateStr ? new Date(dueDateStr) : null;
      let pass = false;
      if (filterState.currentDateFilter === 'nodate') pass = !dueDate;
      else if (filterState.currentDateFilter === 'overdue') pass = !!(dueDate && dueDate < now);
      else if (filterState.currentDateFilter === 'duenextday') pass = !!(dueDate && dueDate > now && dueDate <= nextDay);
      if (!pass) return false;
    }

    // Nhãn
    if (filterState.selectedLabelFilters.length > 0) {
      const taskColors: string[] = (task.tag || []).map((tg: Label) => tg.color);
      let pass = false;
      if (filterState.selectedLabelFilters.includes('no-labels') && taskColors.length === 0) pass = true;
      if (filterState.selectedLabelFilters.some((c) => c !== 'no-labels' && taskColors.includes(c))) pass = true;
      if (!pass) return false;
    }

    return true;
  };

  // Task detail state
  const [taskDetailState, setTaskDetailState] = useState<TaskDetailState>({
    showDetailModal: false,
    currentListId: null,
    currentTaskId: null,
    detailTitle: '',
    detailCompleted: false,
    detailDescription: ''
  });
  const joditConfig = useMemo(() => ({
    readonly: false,
    height: 320,
    minHeight: 320,
    toolbarButtonSize: 'large',
    toolbarAdaptive: false,
    toolbarSticky: false,
    showCharsCounter: false,
    showWordsCounter: false,
    showXPathInStatusbar: false,
    buttons: [
      'fontsize', 'bold', 'italic', 'underline', 'strikethrough', '|',
      'ul', 'ol', '|', 'link', 'image', 'table', '|', 'align', '|', 'undo', 'redo'
    ],
    uploader: { insertImageAsBase64URI: true },
  }), []);
  // Label state
  const [labelState, setLabelState] = useState<LabelState>({
    tempTags: [],
    labelEditId: null,
    labelFormTitle: '',
    labelColorIndex: 0,
    labelMode: 'create'
  });
  
  const labelColors = ['#baf3db','#f8e6a0','#fedec8','#ffd5d2','#dfd8fd','#4bce97','#f5cd47','#fea362','#f87168','#9f8fef'];
  
  // Date state
  const [dateState, setDateState] = useState<DateState>({
    startDateISO: null,
    dueDateISO: null
  });
  
  const startDateValue = useMemo(() => (dateState.startDateISO ? dayjs(dateState.startDateISO) : null), [dateState.startDateISO]);
  const dueDateValue = useMemo(() => (dateState.dueDateISO ? dayjs(dateState.dueDateISO) : null), [dateState.dueDateISO]);
  
  // Toast state
  const [toastState, setToastState] = useState<ToastState>({
    toastError: null,
    toastSuccess: null
  });

  const showSuccess = (msg: string) => {
    setToastState(prev => ({ ...prev, toastSuccess: msg }));
    setTimeout(() => setToastState(prev => ({ ...prev, toastSuccess: null })), 1000);
  };
  const showError = (msg: string) => {
    setToastState(prev => ({ ...prev, toastError: msg }));
    setTimeout(() => setToastState(prev => ({ ...prev, toastError: null })), 2000);
  };

  // Mở modal chi tiết task khi click vào task
  const handleOpenTaskDetail = (listId: number, task: Task) => {
    setTaskDetailState({
      showDetailModal: true,
      currentListId: listId,
      currentTaskId: task.id,
      detailTitle: task.title || '',
      detailCompleted: task.status === 'complete',
      detailDescription: typeof task.description === 'string' ? task.description : ''
    });
    setLabelState(prev => ({ ...prev, tempTags: Array.isArray(task.tag) ? task.tag : [] }));
    setDateState({
      startDateISO: task.created_at || null,
      dueDateISO: task.due_date || null
    });
  };

  // Đóng modal chi tiết task
  const handleCloseTaskDetail = () => {
    setTaskDetailState(prev => ({ ...prev, showDetailModal: false }));
  };

  // Mở/đóng Move modal
  const openMoveModal = () => {
    setMoveState(prev => ({ ...prev, moveTargetListId: taskDetailState.currentListId }));
    // Prefill vị trí hiện tại của task trong list hiện tại (1-based)
    const target = currentBoard?.lists?.find((l: List) => l.id === taskDetailState.currentListId);
    const idx = target?.tasks?.findIndex((t: Task) => t.id === taskDetailState.currentTaskId) ?? -1;
    if (idx >= 0) setMoveState(prev => ({ ...prev, movePosition: idx + 1 }));
    else setMoveState(prev => ({ ...prev, movePosition: (target?.tasks?.length || 0) + 1 }));
    setShowMoveModal(true);
  };
  const closeMoveModal = () => setShowMoveModal(false);

  // Thực hiện Move task (chỉ lưu tạm thời, chờ Save)
  const handleMoveTask = () => {
    if (!user?.id || !currentBoard || taskDetailState.currentListId == null || taskDetailState.currentTaskId == null || moveState.moveTargetListId == null) return;
    
    // Tạo bản sao sâu của board để tránh thay đổi dữ liệu gốc
    const updated = JSON.parse(JSON.stringify(currentBoard)) as Board;
    let movingTask: Task | null = null;
    
    // Lấy task và xóa khỏi list hiện tại
    updated.lists = updated.lists.map((l: List) => {
      if (l.id !== taskDetailState.currentListId) return l;
      const rest = (l.tasks || []).filter((t: Task) => {
        if (t.id === taskDetailState.currentTaskId) { 
          movingTask = { ...t }; // Tạo bản sao sâu của task
          return false; 
        }
        return true;
      });
      return { ...l, tasks: rest };
    });
    
    if (!movingTask) return;
    
    // Chèn vào vị trí chỉ định của list đích
    updated.lists = updated.lists.map((l: List) => {
      if (l.id !== moveState.moveTargetListId) return l;
      const arr = [...(l.tasks || [])];
      const insertIndex = Math.max(0, Math.min((moveState.movePosition - 1), arr.length));
      arr.splice(insertIndex, 0, movingTask!);
      return { ...l, tasks: arr };
    });
    
    // Cập nhật state tạm thời (không lưu server)
    setCurrentBoard(updated);
    setTaskDetailState(prev => ({ ...prev, currentListId: moveState.moveTargetListId }));
    setShowMoveModal(false);
  };

  // Lưu thay đổi task vào server (update board)
  const handleSaveTaskDetail = async () => {
    if (!user?.id || !currentBoard || taskDetailState.currentListId == null || taskDetailState.currentTaskId == null) return;
    // validate đơn giản
    const title = taskDetailState.detailTitle.trim();
    if (title.length === 0) {
      showError('⛔ Title cannot be blank!');
      return;
    }
    
    // Tạo bản sao sâu của currentBoard (đã có thể đã move task)
    const updated = JSON.parse(JSON.stringify(currentBoard)) as Board;
    
    // Cập nhật thông tin task trong list hiện tại
    updated.lists = updated.lists.map((l: List) => {
      if (l.id !== taskDetailState.currentListId) return l;
      return {
        ...l,
        tasks: l.tasks.map((t: Task) =>
          t.id === taskDetailState.currentTaskId
            ? {
                ...t,
                title,
                description: taskDetailState.detailDescription,
                status: taskDetailState.detailCompleted ? 'complete' : 'pending',
                created_at: dateState.startDateISO || new Date().toISOString(),
                due_date: dateState.dueDateISO || false,
                tag: labelState.tempTags,
              }
            : t
        ),
      };
    });
    
    try {
      await (dispatch(
        updateBoard({ userId: user.id, boardId: currentBoard.id, boardData: updated })
      ) as any);
      showSuccess('Đã lưu');
      setTaskDetailState(prev => ({ ...prev, showDetailModal: false }));
    } catch (e) {
      showError('Lưu thất bại');
    }
  };

  // Mở/đóng Labels modal
  const openLabelsModal = () => {
    setShowLabelModal(true);
  };
  // const closeLabelsModal = () => setShowLabelModal(false);
  const openCreateLabelModal = (mode: LabelMode, tag?: Label) => {
    setLabelState(prev => ({ ...prev, labelMode: mode }));
    if (mode === 'edit' && tag) {
      setLabelState(prev => ({
        ...prev,
        labelEditId: tag.id,
        labelFormTitle: tag.content || '',
        labelColorIndex: labelColors.indexOf(tag.color) >= 0 ? labelColors.indexOf(tag.color) : 0
      }));
    } else {
      setLabelState(prev => ({
        ...prev,
        labelEditId: null,
        labelFormTitle: '',
        labelColorIndex: 0
      }));
    }
    setShowCreateLabelModal(true);
  };
  const closeCreateLabelModal = () => setShowCreateLabelModal(false);
  const handleSaveLabel = () => {
    const title = labelState.labelFormTitle.trim();
    if (!title) { showError('⛔ Title cannot be blank!'); return; }
    if (labelState.labelMode === 'create') {
      const maxId = labelState.tempTags.reduce((m: number, tg: Label) => Math.max(m, tg.id || 400), 400);
      const newTag = { id: maxId + 1, content: title, color: labelColors[labelState.labelColorIndex] };
      setLabelState(prev => ({ ...prev, tempTags: [...prev.tempTags, newTag] }));
      showSuccess('Đã tạo label');
    } else if (labelState.labelMode === 'edit' && labelState.labelEditId != null) {
      setLabelState(prev => ({
        ...prev,
        tempTags: prev.tempTags.map(tg => tg.id === labelState.labelEditId ? { ...tg, content: title, color: labelColors[labelState.labelColorIndex] } : tg)
      }));
      showSuccess('Đã lưu label');
    }
    setShowCreateLabelModal(false);
  };
  const handleDeleteLabel = () => {
    if (labelState.labelEditId == null) return;
    setLabelState(prev => ({ ...prev, tempTags: prev.tempTags.filter(tg => tg.id !== labelState.labelEditId) }));
    setShowCreateLabelModal(false);
    showSuccess('Đã xóa label');
  };

  // Toggle Starred cho board hiện tại
  const handleToggleStarred = async () => {
    if (!user?.id || !currentBoard) return;
    const updated: Board = { ...currentBoard, is_starred: !currentBoard.is_starred };
    try {
      await (dispatch(updateBoard({ userId: user.id, boardId: currentBoard.id, boardData: updated })) as any);
      showSuccess('Đã cập nhật Starred');
    } catch {
      showError('Cập nhật Starred thất bại');
    }
  };

  // Đóng board hiện tại (confirm)
  const handleConfirmCloseBoard = async () => {
    if (!user?.id || !currentBoard) return;
    const updated: Board = { ...currentBoard, is_closed: true, is_starred: false };
    try {
      await (dispatch(updateBoard({ userId: user.id, boardId: currentBoard.id, boardData: updated })) as any);
      setShowCloseModal(false);
      showSuccess('Đã đóng board');
      // chọn board mở tiếp theo
      const next = boards.filter(b => !b.is_closed && b.id !== currentBoard.id)[0];
      if (next) {
        setSelectedBoardId(next.id);
      } else {
        navigate('/dashboard');
      }
    } catch {
      showError('Đóng board thất bại');
    }
  };

  // Thêm List
  const [showAddList, setShowAddList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const handleCreateList = async () => {
    if (!user?.id || !currentBoard) return;
    const title = newListTitle.trim();
    if (!title) {
      showError('⛔ Title cannot be blank!');
      return;
    }
    const updated: Board = { ...currentBoard };
    const maxId = (updated.lists || []).reduce((m: number, l: List) => Math.max(m, l.id), 200);
    const newList: List = {
      id: maxId + 1,
      title,
      created_at: new Date().toISOString(),
      tasks: [],
    };
    updated.lists = [...(updated.lists || []), newList];
    try {
      await (dispatch(updateBoard({ userId: user.id, boardId: currentBoard.id, boardData: updated })) as any);
      showSuccess('Đã thêm list');
      setShowAddList(false);
      setNewListTitle('');
    } catch {
      showError('Thêm list thất bại');
    }
  };

  // Thêm Card
  const [addingCardListId, setAddingCardListId] = useState<number | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');
  const handleCreateCard = async (listId: number) => {
    if (!user?.id || !currentBoard) return;
    const title = newCardTitle.trim();
    if (!title) {
      showError('⛔ Title cannot be blank!');
      return;
    }
    const updated: Board = { ...currentBoard };
    updated.lists = updated.lists.map((l: List) => {
      if (l.id !== listId) return l;
      const maxTaskId = (l.tasks || []).reduce((m: number, t: Task) => Math.max(m, t.id), 300);
      const newTask: Task = {
        id: maxTaskId + 1,
        title,
        description: '',
        status: 'pending',
        due_date: false,
        tag: [],
        created_at: new Date().toISOString(),
      };
      return { ...l, tasks: [...(l.tasks || []), newTask] };
    });
    try {
      await (dispatch(updateBoard({ userId: user.id, boardId: currentBoard.id, boardData: updated })) as any);
      showSuccess('Đã thêm card');
      setAddingCardListId(null);
      setNewCardTitle('');
    } catch {
      showError('Thêm card thất bại');
    }
  };

  // Đổi tên/Xóa List
  const [editingListId, setEditingListId] = useState<number | null>(null);
  const [editingListTitle, setEditingListTitle] = useState('');

  const startEditList = (listId: number, currentTitle: string) => {
    setEditingListId(listId);
    setEditingListTitle(currentTitle);
  };

  const commitEditList = async (listId: number) => {
    if (!user?.id || !currentBoard) return;
    const title = editingListTitle.trim();
    if (!title) {
      showError('⛔ Title cannot be blank!');
      return;
    }
    const updated: Board = { ...currentBoard };
    updated.lists = updated.lists.map((l: List) => (l.id === listId ? { ...l, title } : l));
    try {
      await (dispatch(updateBoard({ userId: user.id, boardId: currentBoard.id, boardData: updated })) as any);
      showSuccess('Đã đổi tên list');
      setEditingListId(null);
      setEditingListTitle('');
    } catch {
      showError('Đổi tên list thất bại');
    }
  };

  const [targetListId, setTargetListId] = useState<number | null>(null);
  const [targetTaskId, setTargetTaskId] = useState<number | null>(null);

  const openConfirmRemoveList = (listId: number) => {
    setConfirmType('removeList');
    setTargetListId(listId);
    setTargetTaskId(null);
    setShowConfirm(true);
  };

  const openConfirmRemoveTask = () => {
    if (taskDetailState.currentListId == null || taskDetailState.currentTaskId == null) return;
    setConfirmType('removeTask');
    setTargetListId(taskDetailState.currentListId);
    setTargetTaskId(taskDetailState.currentTaskId);
    setShowConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!user?.id || !currentBoard || !confirmType) return;
    try {
      const updated: Board = { ...currentBoard };
      if (confirmType === 'removeList' && targetListId != null) {
        updated.lists = updated.lists.filter((l: List) => l.id !== targetListId);
      } else if (confirmType === 'removeTask' && targetListId != null && targetTaskId != null) {
        updated.lists = updated.lists.map((l: List) =>
          l.id === targetListId ? { ...l, tasks: l.tasks.filter((t: Task) => t.id !== targetTaskId) } : l
        );
      }
      await (dispatch(updateBoard({ userId: user.id, boardId: currentBoard.id, boardData: updated })) as any);
      setShowConfirm(false);
      setConfirmType(null);
      showSuccess('Đã xóa');
      if (confirmType === 'removeTask') {
        setTaskDetailState(prev => ({ ...prev, showDetailModal: false }));
      }
    } catch {
      showError('Xóa thất bại');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="h-12 bg-gray-50 shadow-lg flex justify-between items-center fixed w-full z-50">
        <div className="h-full w-60 flex items-center border-r border-gray-300">
          <img
            className="ml-4 w-20 h-4"
            src="/src/assets/images/trello-logo-full.png.png"
            alt="Trello Logo"
          />
        </div>
        <div className="flex items-center space-x-2 mr-4">
          <div className="w-12 h-10 flex justify-center items-center cursor-pointer rounded hover:bg-gray-200 md:hidden">
            <img
              className="w-4 h-4"
              src="/src/assets/icons/list-dashboard.png"
              alt="List"
            />
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className="fixed top-12 h-[calc(100vh-48px)] border border-gray-300 bg-gray-50 w-60">
          <div className="p-4">
            <div className="mb-1">
              <span className="text-xs font-medium text-gray-600 uppercase tracking-wide ml-4">
                YOUR WORKSPACES
              </span>
            </div>

            <div className="space-y-0 mb-4">
              <div className="flex items-center px-4 py-2 h-10 text-blue-600 hover:bg-gray-200 cursor-pointer" onClick={() => navigate('/dashboard?view=all')}>
                <img className="w-4 h-4 mr-2" src="/src/assets/images/list-dashboard.png" alt="Boards" />
                <span className="text-sm font-medium">Boards</span>
              </div>
              <div className="flex items-center px-4 py-2 h-10 text-blue-600 hover:bg-gray-200 cursor-pointer" onClick={() => navigate('/dashboard?view=starred')}>
                <img className="w-4 h-4 mr-2" src="/src/assets/images/star-dashboard.png" alt="Starred" />
                <span className="text-sm font-medium">Starred Boards</span>
              </div>
              <div className="flex items-center px-4 py-2 h-10 text-blue-600 hover:bg-gray-200 cursor-pointer" onClick={() => navigate('/dashboard?view=closed')}>
                <img className="w-4 h-4 mr-2" src="/src/assets/images/close-dashboard.png" alt="Closed" />
                <span className="text-sm font-medium">Closed Boards</span>
              </div>
            </div>

            <div className="border-t border-gray-400 opacity-25 my-4"></div>
            
            <div className="space-y-0">
              <div className="flex items-center justify-between px-3 py-2 h-8">
                <span className="text-gray-900 font-semibold text-sm">Your boards</span>
                <div className="w-6 h-6 flex justify-center items-center rounded cursor-pointer hover:bg-gray-200">
                  <img
                    className="w-4 h-4"
                    src="/src/assets/icons/icons-plus-yourboard.png"
                    alt="Plus"
                  />
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {boards
                  .filter(b => !b.is_closed)
                  .map((b) => (
                    <div
                      key={b.id}
                      className={`px-3 py-1 h-8 flex items-center cursor-pointer rounded ${selectedBoardId === b.id ? 'bg-black/10' : 'hover:bg-gray-200'}`}
                      onClick={() => {
                        setSelectedBoardId(b.id);
                        navigate(`/board/${b.id}`);
                      }}
                    >
                      <div className="w-6 h-5 rounded opacity-70 mr-2 flex-shrink-0 overflow-hidden">
                        {b.backdrop ? (
                          <img className="w-6 h-5 object-cover" src={b.backdrop} alt="Board" />
                        ) : (
                          <div className={`w-6 h-5 rounded ${b.color || 'bg-gray-300'}`}></div>
                        )}
                      </div>
                      <span className="text-gray-900 text-sm truncate">
                        {b.title}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="ml-60 mt-12 flex-1 overflow-x-hidden overflow-y-auto h-screen">
          {/* Board Header */}
          <div className="bg-gray-100 backdrop-blur-sm min-h-14 px-6 py-3 flex justify-between items-center sticky top-0 w-full left-60">
            <div className="flex-1 flex items-center">
              <h2 className="max-w-[calc(100%-360px)] min-h-8 flex items-center justify-center text-gray-900 text-lg font-bold leading-8 pr-7 whitespace-wrap">
                {currentBoard?.title || ''}
              </h2>
              <div 
                className={`flex w-8 h-8 mr-6 rounded justify-center items-center cursor-pointer hover:opacity-80 ${
                  currentBoard?.is_starred ? 'bg-yellow-100' : 'bg-gray-100'
                }`} 
                onClick={handleToggleStarred}
              >
                <img
                  className={`w-4 h-4 ${currentBoard?.is_starred ? 'filter brightness-0 saturate-100' : ''}`}
                  src="/src/assets/icons/starred-board.png"
                  alt="Starred"
                  style={{
                    filter: currentBoard?.is_starred ? 'brightness(0) saturate(100%) invert(27%) sepia(51%) saturate(2878%) hue-rotate(346deg) brightness(104%) contrast(97%)' : 'none'
                  }}
                />
              </div>
              <button className="flex w-21 h-8 justify-center items-center gap-1.5 rounded bg-black bg-opacity-50 border-none cursor-pointer mr-1">
                <img
                  className="w-4 h-4"
                  src="/src/assets/icons/btnBoard.png"
                  alt="Board"
                />
                <span className="text-white font-medium leading-8">Board</span>
              </button>
              <div className="flex w-20 h-8 justify-center items-center gap-1.5 cursor-pointer rounded">
                <img
                  className="w-4 h-4"
                  src="/src/assets/icons/table-board.png"
                  alt="Table"
                />
                <span className="text-gray-900 font-medium leading-8">Table</span>
              </div>
              <div className="h-8 rounded flex items-center gap-2 cursor-pointer px-1" onClick={() => setShowCloseModal(true)}>
                <img
                  className="w-4 h-4"
                  src="/src/assets/icons/close-board.png"
                  alt="Close"
                />
                <span className="text-gray-900 font-medium leading-5">Close this board</span>
              </div>
            </div>
            <div className="flex w-19 h-8 justify-center items-center gap-2 cursor-pointer rounded" onClick={() => setShowFilterModal(true)}>
              <img
                className="w-4 h-4"
                src="/src/assets/icons/icon-filter.png"
                alt="Filter"
              />
              <span className="text-gray-900 text-center font-medium leading-5">Filter</span>
            </div>
          </div>

          {/* Nội dung board: lists + tasks từ currentBoard */}
          <div className="pt-8 pl-6 flex gap-4 overflow-x-auto overflow-y-hidden whitespace-nowrap h-[calc(100%-58px)]">
            {currentBoard?.lists?.map((list: any) => (
              <div key={list.id} className="w-68 rounded-xl bg-gray-100 shadow-sm p-2 h-fit flex-shrink-0">
                <div className="min-h-8 flex justify-between items-start mb-2 relative">
                  {editingListId === list.id ? (
                    <input
                      className="w-full h-8 rounded bg-white shadow-sm border border-gray-300 px-3 text-gray-900 font-semibold"
                      value={editingListTitle}
                      onChange={(e) => setEditingListTitle(e.target.value)}
                      onBlur={() => commitEditList(list.id)}
                      autoFocus
                    />
                  ) : (
                    <p className="w-full min-h-8 flex items-center pl-3 text-gray-900 font-semibold leading-5 whitespace-wrap" onClick={() => startEditList(list.id, list.title)}>
                      {list.title}
                    </p>
                  )}
                  <div className="flex items-center">
                    <div className="ml-2 rounded cursor-pointer w-6 h-6 flex justify-center items-center" title="Delete list" onClick={() => openConfirmRemoveList(list.id)}>
                      <img className="w-4 h-4" src="/src/assets/icons/list-addcard-board.png" alt="More" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 max-h-92 overflow-y-auto">
                  {list.tasks?.filter((t: any) => matchTaskFilter(t)).map((task: any) => (
                    <div
                      key={task.id}
                      className="taskInfo h-9 rounded-lg bg-white shadow-sm flex items-center pl-3 gap-1 cursor-pointer"
                      onClick={() => handleOpenTaskDetail(list.id, task)}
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
                  ))}
                </div>
                <div className="relative mt-2.5 flex flex-col justify-between items-center rounded">
                  {addingCardListId !== list.id ? (
                    <div className="flex items-center gap-2 h-8 w-full rounded-lg cursor-pointer" onClick={() => setAddingCardListId(list.id)}>
                      <img className="w-4 h-4" src="/src/assets/icons/plus-board.png" alt="Plus" />
                      <span className="text-gray-900 font-medium leading-5">Add a card</span>
                      <div className="w-6 h-6 flex items-center justify-center absolute right-1 top-1 rounded z-50">
                        <img className="w-4 h-4" src="/src/assets/icons/list-addcard-board.png" alt="Add" />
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
                        <button className="h-8 px-3 rounded bg-blue-600 border-none text-white text-sm font-medium leading-5 cursor-pointer" onClick={() => handleCreateCard(list.id)}>
                          Add card
                        </button>
                        <span className="w-8 h-8 flex justify-center items-center rounded cursor-pointer" onClick={() => { setAddingCardListId(null); setNewCardTitle(''); }}>
                          <img className="w-5 h-5" src="/src/assets/icons/close-add-a-card-board.png" alt="Close" />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Thêm List */}
            <div className="w-68 h-fit bg-gray-100 rounded-xl cursor-pointer flex-shrink-0">
              {!showAddList ? (
                <div className="h-11 flex items-center pl-3 gap-2 rounded-xl" onClick={() => setShowAddList(true)}>
                  <img className="w-4 h-4" src="/src/assets/icons/plus-board.png" alt="Plus" />
                  <span className="text-gray-900 font-medium leading-5">Add another list</span>
                </div>
              ) : (
                <div className="p-2 rounded-xl bg-gray-100 shadow-sm flex flex-col gap-2">
                  <input
                    className="w-full pl-3 h-8 rounded bg-white shadow-sm border border-gray-300"
                    type="text"
                    placeholder="Enter list name…"
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                  />
                  <div className="flex gap-1">
                    <button className="h-8 px-3 cursor-pointer rounded bg-blue-600 text-white font-medium leading-5 border-none" onClick={handleCreateList}>
                      Add list
                    </button>
                    <span className="w-8 h-8 flex justify-center items-center rounded" onClick={() => { setShowAddList(false); setNewListTitle(''); }}>
                      <img className="w-5 h-5" src="/src/assets/icons/close-add-a-card-board.png" alt="Close" />
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Filter */}
      {showFilterModal && (
        <div className="fixed top-1 right-6 z-50 flex w-96 flex-col gap-1 rounded-lg bg-white shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="relative h-12 flex justify-center items-center">
            <span className="text-gray-600 font-semibold leading-10 tracking-tight">Filter</span>
            <span className="absolute right-2 top-2 w-8 h-8 flex justify-center items-center cursor-pointer rounded-lg" onClick={() => setShowFilterModal(false)}>
              <img
                className="w-4 h-4"
                src="/src/assets/icons/close-modal-filter.png"
                alt="Close"
              />
            </span>
          </div>
          <div className="px-3 py-4 pb-8">
            <div className="flex flex-col gap-2">
              <h3 className="text-gray-600 text-xs font-semibold leading-4 mb-2">Keyword</h3>
              <input
                className="h-9 w-full px-3 outline-none rounded bg-white shadow-sm border-none"
                type="text"
                placeholder="Enter a keyword…"
                value={filterState.currentKeyword}
                onChange={(e) => setFilterState(prev => ({ ...prev, currentKeyword: e.target.value }))}
              />
              <p className="text-gray-600 text-xs leading-4">Search cards,</p>
            </div>
            <div className="mt-5 mb-2">
              <h3 className="text-gray-600 text-xs font-semibold leading-4 mb-2">Card status</h3>
              <div className="h-9 pl-2 flex items-center gap-6">
                <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={filterState.currentStatusFilter === 'complete'} onChange={(e) => setFilterState(prev => ({ ...prev, currentStatusFilter: e.target.checked ? 'complete' : null }))} />
                <span className="text-gray-900 leading-5">Marked as complete</span>
              </div>
              <div className="h-9 pl-2 flex items-center gap-6">
                <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={filterState.currentStatusFilter === 'pending'} onChange={(e) => setFilterState(prev => ({ ...prev, currentStatusFilter: e.target.checked ? 'pending' : null }))} />
                <span className="text-gray-900 leading-5">Not marked as complete</span>
              </div>
            </div>
            <div className="mb-4">
              <h3 className="text-gray-600 text-xs font-semibold leading-4 mb-2">Due date</h3>
              <div className="h-10 pl-2 flex items-center">
                <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={filterState.currentDateFilter === 'nodate'} onChange={(e) => setFilterState(prev => ({ ...prev, currentDateFilter: e.target.checked ? 'nodate' : null }))} />
                <span className="flex w-6 h-6 justify-center items-center rounded-full bg-gray-100 ml-4 mr-2">
                  <img className="w-4 h-4" src="/src/assets/icons/nodate-filter.png" alt="No date" />
                </span>
                <span className="text-gray-600 leading-5">No dates</span>
              </div>
              <div className="h-10 pl-2 flex items-center">
                <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={filterState.currentDateFilter === 'overdue'} onChange={(e) => setFilterState(prev => ({ ...prev, currentDateFilter: e.target.checked ? 'overdue' : null }))} />
                <span className="flex w-6 h-6 justify-center items-center rounded-full bg-red-600 ml-4 mr-2">
                  <img className="w-4 h-4" src="/src/assets/icons/overdue-filter.png" alt="Overdue" />
                </span>
                <span className="text-gray-900 leading-5">Overdue</span>
              </div>
              <div className="h-10 pl-2 flex items-center">
                <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={filterState.currentDateFilter === 'duenextday'} onChange={(e) => setFilterState(prev => ({ ...prev, currentDateFilter: e.target.checked ? 'duenextday' : null }))} />
                <span className="flex w-6 h-6 justify-center items-center rounded-full bg-yellow-400 ml-4 mr-2">
                  <img className="w-4 h-4" src="/src/assets/icons/overdue-filter.png" alt="Due next" />
                </span>
                <span className="text-gray-900 leading-5">Due in the next day</span>
              </div>
            </div>
            <div>
              <h3 className="text-gray-600 text-xs font-semibold leading-4 mb-0">Labels</h3>
              <div className="max-h-40 overflow-y-auto">
                <div className="h-10 pl-2 flex items-center">
                  <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={filterState.selectedLabelFilters.includes('no-labels')} onChange={(e) => {
                    if (e.target.checked) setFilterState(prev => ({ ...prev, selectedLabelFilters: Array.from(new Set([...prev.selectedLabelFilters, 'no-labels'])) }));
                    else setFilterState(prev => ({ ...prev, selectedLabelFilters: prev.selectedLabelFilters.filter((x: string) => x !== 'no-labels') }));
                  }} />
                  <span className="flex w-6 h-6 justify-center items-center rounded-full bg-gray-100 ml-4 mr-2">
                    <img className="w-4 h-4" src="/src/assets/icons/nolabel-filter.png" alt="No label" />
                  </span>
                  <span className="text-gray-600 leading-5">No labels</span>
                </div>
                {uniqueLabelColors.map((c) => (
                  <div key={c} className="h-10 pl-2 flex items-center">
                    <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={filterState.selectedLabelFilters.includes(c)} onChange={(e) => {
                      if (e.target.checked) setFilterState(prev => ({ ...prev, selectedLabelFilters: Array.from(new Set([...prev.selectedLabelFilters, c])) }));
                      else setFilterState(prev => ({ ...prev, selectedLabelFilters: prev.selectedLabelFilters.filter((x: string) => x !== c) }));
                    }} />
                    <span className="listLabelFilter ml-4" style={{ backgroundColor: c }}></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Close Board Modal */}
      {showCloseModal && (
        <>
        <div className="fixed inset-0 bg-black/30 z-[50] animate-in fade-in duration-200"></div>
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[55] w-[512px] rounded bg-white flex flex-col items-center shadow animate-in zoom-in-95 duration-200">
          <img className="w-22 h-22 mt-10" src="/src/assets/icons/exclamation-mark-board.png" alt="Warning" />
          <h1 className="text-gray-600 text-3xl font-semibold leading-11 mt-9">Are you sure?</h1>
          <p className="text-gray-600 text-lg font-normal leading-normal mt-6">You won't be able to revert this!</p>
          <div className="mt-8 mb-6 flex gap-2.5">
            <button className="text-white text-base font-medium h-10 px-4 rounded bg-blue-600 border-none cursor-pointer hover:bg-blue-700" onClick={handleConfirmCloseBoard}>
              Yes, close it!
            </button>
            <button className="text-white text-base font-medium h-10 px-4 rounded bg-red-600 border-none cursor-pointer hover:bg-red-700" onClick={() => setShowCloseModal(false)}>
              Cancel
            </button>
          </div>
        </div>
        </>
      )}

      {/* Confirm Delete (List/Task) */}
      {showConfirm && (
        <>
        <div className="fixed inset-0 bg-black/30 z-[50] animate-in fade-in duration-200"></div>
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[55] w-[400px] rounded bg-white shadow p-6 animate-in zoom-in-95 duration-200">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Xác nhận</h2>
          <p className="text-gray-600 mb-4">
            {confirmType === 'removeList' ? 'Bạn muốn xóa List này?' : 'Bạn muốn xóa Task này?'}
          </p>
          <div className="flex justify-end gap-2">
            <button className="px-4 h-8 rounded bg-gray-200" onClick={() => setShowConfirm(false)}>Hủy</button>
            <button className="px-4 h-8 rounded bg-red-600 text-white" onClick={handleConfirmDelete}>Xóa</button>
          </div>
        </div>
        </>
      )}

      {/* Modal chi tiết Task (state tạm) */}
        {taskDetailState.showDetailModal && (
        <>
        <div className="fixed inset-0 bg-black/30 z-[50] animate-in fade-in duration-200"></div>
        <div className="fixed inset-0 z-[55] flex items-center justify-center animate-in zoom-in-95 duration-200">
          <div className="rounded-xl bg-white shadow p-4 pb-8">
          <div className="flex flex-col gap-1">
            <div className="min-h-9 flex gap-3 items-center">
              <input type="checkbox" className="w-4 h-4" checked={taskDetailState.detailCompleted} onChange={(e) => setTaskDetailState(prev => ({ ...prev, detailCompleted: e.target.checked }))} />
              <input type="text" className="h-9 rounded bg-white shadow-sm text-gray-900 text-lg font-semibold leading-5 w-4/5 px-3 outline-none border border-gray-300" value={taskDetailState.detailTitle} onChange={(e) => setTaskDetailState(prev => ({ ...prev, detailTitle: e.target.value }))} />
            </div>
            <div className="h-5 flex items-center gap-1 ml-10">
              <span className="text-gray-600 leading-5 flex items-center">in list</span>
              <div className="h-4 rounded px-1 bg-gray-300 flex items-center gap-1 cursor-pointer" onClick={openMoveModal}>
                <span className="h-4 text-gray-600 text-xs font-bold uppercase flex items-center max-w-[200px] whitespace-nowrap overflow-hidden">
                  {currentBoard?.lists?.find((l: List) => l.id === taskDetailState.currentListId)?.title || ''}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-6 flex gap-4">
            <div className="flex-1">
              <div className="h-8 flex items-center gap-3 mb-3.5">
                <img className="w-6 h-6" src="/src/assets/icons/description-detail.png" alt="Description" />
                <span className="text-gray-900 text-base font-semibold leading-5">Description</span>
              </div>
              <div className="ml-10 w-[720px]">
                <JoditEditor
                  value={taskDetailState.detailDescription}
                  config={joditConfig as any}
                  onChange={(content) => setTaskDetailState(prev => ({ ...prev, detailDescription: content }))}
                />
              </div>
              <div className="ml-10 mt-2">
                <button className="w-14 h-8 rounded bg-blue-600 text-white font-medium leading-5 border-none cursor-pointer mr-2" onClick={handleSaveTaskDetail}>
                  Save
                </button>
                <button className="h-8 rounded w-17 border border-gray-300 bg-white cursor-pointer" onClick={handleCloseTaskDetail}>
                  Cancel
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex w-42 h-8 gap-2 items-center rounded bg-gray-100 pl-3 cursor-pointer" onClick={openLabelsModal}>
                <img className="w-4 h-4" src="/src/assets/icons/label-edit-detail.png" alt="Label" />
                <span className="text-gray-900 font-medium leading-5">Labels</span>
              </div>
              <div className="flex w-42 h-8 gap-2 items-center rounded bg-gray-100 pl-3 cursor-pointer" onClick={() => setShowDateModal(true)}>
                <img className="w-4 h-4" src="/src/assets/icons/clock-edit-detail.png" alt="Clock" />
                <span className="text-gray-900 font-medium leading-5">Dates</span>
              </div>
              <div className="flex w-42 h-8 gap-2 items-center rounded bg-red-600 pl-3 cursor-pointer" onClick={openConfirmRemoveTask}>
                <img className="w-4 h-4" src="/src/assets/icons/delete-task-board.png" alt="Delete" />
                <span className="font-medium leading-5 text-white">Delete</span>
              </div>
            </div>
          </div>
          </div>
        </div>
        </>
      )}

      {/* Move Modal */}
      {showMoveModal && (
        <>
        <div className="fixed inset-0 bg-black/30 z-[60] animate-in fade-in duration-200"></div>
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[65] w-76 rounded-lg bg-white shadow-lg animate-in zoom-in-95 duration-200">
          <div className="h-12 relative flex justify-center items-center">
            <span className="text-gray-600 font-semibold leading-10 tracking-tight">Move card</span>
            <div className="w-8 h-8 absolute rounded-lg right-2 top-2 flex justify-center items-center cursor-pointer" onClick={closeMoveModal}>
              <img className="w-4 h-4" src="/src/assets/icons/close-modal-move.png" alt="Close" />
            </div>
          </div>
          <div className="px-3 py-4 pb-3">
            <h3 className="text-gray-600 text-xs font-semibold leading-4 mb-5">Chọn List đích</h3>
            <div className="w-full h-10 flex items-center relative pl-2 pr-3 rounded border border-gray-400 bg-white cursor-pointer">
              <select className="w-full border-none outline-none cursor-pointer" value={moveState.moveTargetListId ?? ''} onChange={(e) => setMoveState(prev => ({ ...prev, moveTargetListId: Number(e.target.value) }))}>
                {currentBoard?.lists?.map((l: List) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
            </div>
            <h3 className="text-gray-600 text-xs font-semibold leading-4 mt-4 mb-1">Position</h3>
            <div className="w-full h-10 flex items-center relative pl-2 pr-3 rounded border border-gray-400 bg-white cursor-pointer">
              <select className="w-full border-none outline-none cursor-pointer" value={moveState.movePosition} onChange={(e) => setMoveState(prev => ({ ...prev, movePosition: Number(e.target.value) }))}>
                {(() => {
                  const targetList = currentBoard?.lists?.find((l:List)=>l.id===moveState.moveTargetListId);
                  const taskCount = targetList?.tasks?.length || 0;
                  const isSameList = moveState.moveTargetListId === taskDetailState.currentListId;
                  
                  // Nếu cùng list, ẩn position hiện tại của task
                  if (isSameList && taskDetailState.currentTaskId) {
                    const currentTaskIndex = targetList?.tasks?.findIndex((t:Task) => t.id === taskDetailState.currentTaskId) ?? -1;
                    return Array.from({ length: taskCount }, (_,i) => {
                      // Bỏ qua position hiện tại của task
                      if (i === currentTaskIndex) return null;
                      return i + 1;
                    }).filter(n => n !== null).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ));
                  } else {
                    // Khác list, hiển thị tất cả positions
                    return Array.from({ length: taskCount + 1 }, (_,i)=>i+1).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ));
                  }
                })()}
              </select>
            </div>
            <button className="mt-4 w-full h-8 border-none cursor-pointer rounded bg-blue-600 text-white font-medium leading-5 hover:bg-blue-700" onClick={handleMoveTask}>
              Move
            </button>
          </div>
        </div>
        </>
      )}

      {/* Label Modal */}
      {showLabelModal && (
        <>
        <div className="fixed inset-0 bg-black/30 z-[60] animate-in fade-in duration-200"></div>
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[65] w-76 rounded-lg bg-white shadow-lg animate-in zoom-in-95 duration-200">
          <div className="h-12 relative flex justify-center items-center">
            <span className="text-gray-600 font-semibold leading-10 tracking-tight">Labels</span>
            <div className="w-8 h-8 absolute rounded-lg right-2 top-2 flex justify-center items-center cursor-pointer" onClick={() => setShowLabelModal(false)}>
              <img className="w-4 h-4" src="/src/assets/icons/close-modal-move.png" alt="Close" />
            </div>
          </div>
          <div className="p-3">
            <h4 className="text-gray-600 text-xs font-semibold leading-4">Labels</h4>
            <div className="pt-1 mt-2 max-h-46 overflow-y-auto">
              {/* Kho nhãn cấp board để tick/untick */}
              {boardLabels.map((bl) => {
                const isChecked = !!labelState.tempTags.find((tg: Label) => tg.content === bl.content && tg.color === bl.color);
                return (
                  <div key={`${bl.content}|${bl.color}`} className="h-9 pl-1 flex items-center">
                    <input className="w-4 h-4 flex-shrink-0 cursor-pointer" type="checkbox" checked={isChecked} onChange={(e)=>{
                      if (e.target.checked) {
                        const maxId = labelState.tempTags.reduce((m: number, tg: Label) => Math.max(m, tg.id || 400), 400);
                        setLabelState(prev => ({ ...prev, tempTags: [...prev.tempTags, { id: maxId + 1, content: bl.content, color: bl.color }] }));
                      } else {
                        setLabelState(prev => ({ ...prev, tempTags: prev.tempTags.filter((tg: Label) => !(tg.content === bl.content && tg.color === bl.color)) }));
                      }
                    }} />
                    <span className="w-full h-8 rounded ml-3 mr-1 flex items-center pl-3 pr-10 font-medium leading-8 text-ellipsis whitespace-nowrap overflow-hidden" style={{ background: bl.color, color: '#164b35' }}>
                      {bl.content}
                    </span>
                  </div>
                );
              })}
              {labelState.tempTags.length === 0 && (
                <div className="text-gray-500 text-sm px-2 py-1">Chưa có nhãn</div>
              )}
              {labelState.tempTags.map((tg: Label) => (
                <div key={tg.id} className="h-9 pl-1 flex items-center">
                  <input
                    className="w-4 h-4 flex-shrink-0 cursor-pointer"
                    type="checkbox"
                    checked
                    onChange={(e) => {
                      if (!e.target.checked) {
                        setLabelState(prev => ({ ...prev, tempTags: prev.tempTags.filter((x: Label) => x.id !== tg.id) }));
                      }
                    }}
                  />
                  <span className="w-full h-8 rounded ml-3 mr-1 flex items-center pl-3 pr-10 font-medium leading-8 text-ellipsis whitespace-nowrap overflow-hidden" style={{ background: tg.color, color: '#164b35' }}>
                    {tg.content}
                  </span>
                  <div className="flex w-8 h-8 justify-center items-center flex-shrink-0 rounded cursor-pointer" onClick={() => openCreateLabelModal('edit', tg)}>
                    <img className="w-3 h-3" src="/src/assets/icons/edit-label-board.png" alt="Edit" />
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full h-8 mt-4 border-none cursor-pointer rounded bg-gray-100 text-gray-900 font-medium leading-5" onClick={() => openCreateLabelModal('create')}>
              Create a new label
            </button>
          </div>
        </div>
        </>
      )}

      {/* Create/Edit Label Modal */}
      {showCreateLabelModal && (
        <>
        <div className="fixed inset-0 bg-black/30 z-[70] animate-in fade-in duration-200"></div>
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[75] w-76 rounded-lg bg-white shadow-lg animate-in zoom-in-95 duration-200">
          <div className="h-12 relative flex justify-center items-center">
            <div className="w-8 h-8 absolute rounded-lg left-2 top-2 flex justify-center items-center cursor-pointer" onClick={() => { setShowCreateLabelModal(false); setShowLabelModal(true); }}>
              <img className="w-4 h-4" src="/src/assets/icons/return-create-label.png" alt="Return" />
            </div>
            <span className="text-gray-600 font-semibold leading-10 tracking-tight">{labelState.labelMode === 'create' ? 'Create label' : 'Edit label'}</span>
            <div className="w-8 h-8 absolute rounded-lg right-2 top-2 flex justify-center items-center cursor-pointer" onClick={closeCreateLabelModal}>
              <img className="w-4 h-4" src="/src/assets/icons/close-modal-move.png" alt="Close" />
            </div>
          </div>
          <div className="p-3">
            <h3 className="text-gray-600 text-xs font-semibold leading-4">Title</h3>
            <input className="w-full h-9 rounded bg-white shadow-sm outline-none border border-gray-300 px-3 mt-2 mb-3 text-green-800 font-medium leading-8" type="text" value={labelState.labelFormTitle} onChange={(e) => setLabelState(prev => ({ ...prev, labelFormTitle: e.target.value }))} />
            <h3 className="text-gray-600 text-xs font-semibold leading-4">Select a color</h3>
            <div className="flex flex-wrap gap-2 mt-2.5">
              {labelColors.map((c, idx) => (
                <div key={c} className="w-[calc(20%-6.5px)] h-8 rounded cursor-pointer flex justify-center items-center" style={{ background: c }} onClick={() => setLabelState(prev => ({ ...prev, labelColorIndex: idx }))}>
                  {labelState.labelColorIndex === idx && (
                    <img className="w-4 h-4" src="/src/assets/icons/selected-label-board.png" alt="Selected" />
                  )}
                </div>
              ))}
            </div>
            <div className="h-px bg-gray-200 mt-4.5 mb-4"></div>
            <div className="w-full relative">
              <button className="w-17 h-8 text-white font-medium leading-5 border-none rounded bg-blue-600 cursor-pointer" onClick={handleSaveLabel}>
                {labelState.labelMode === 'create' ? 'Create' : 'Save'}
              </button>
              {labelState.labelMode === 'edit' && (
                <button className="w-17 h-8 text-white font-medium leading-5 border-none rounded bg-red-600 cursor-pointer absolute right-0 top-0" onClick={handleDeleteLabel}>
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
        </>
      )}

      {/* Date Modal dùng AntD */}
      {showDateModal && (
        <>
        <div className="fixed inset-0 bg-black/30 z-[60] animate-in fade-in duration-200"></div>
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[65] rounded-lg bg-white shadow-lg p-4 w-[360px] animate-in zoom-in-95 duration-200">
          <div className="w-full relative h-12 flex justify-center items-center">
            <span className="text-gray-600 font-semibold leading-10 tracking-tight">Dates</span>
            <div className="rounded-lg w-8 h-8 flex items-center justify-center absolute top-2 right-2 cursor-pointer" onClick={() => setShowDateModal(false)}>
              <img className="w-4 h-4" src="/src/assets/icons/close-modal-move.png" alt="Close" />
            </div>
          </div>
          <div className="px-2 pb-2">
            <label className="block text-gray-600 text-xs font-bold leading-4 mb-1">Start Date</label>
            <DatePicker
              value={startDateValue as any}
              onChange={(d) => setDateState(prev => ({ ...prev, startDateISO: d ? d.toDate().toISOString() : null }))}
              className="w-full mb-3"
              showTime={false}
              format="DD/MM/YYYY"
            />
            <label className="block text-gray-600 text-xs font-bold leading-4 mb-1">Due Date</label>
            <DatePicker
              value={dueDateValue as any}
              onChange={(d) => setDateState(prev => ({ ...prev, dueDateISO: d ? d.toDate().toISOString() : null }))}
              className="w-full"
              showTime
              format="DD/MM/YYYY HH:mm"
            />
            <div className="flex gap-2 mt-3">
              <button className="flex-1 h-8 rounded bg-blue-600 text-white font-medium leading-5 border-none cursor-pointer hover:bg-blue-700" onClick={() => setShowDateModal(false)}>
                Done
              </button>
              <button className="flex-1 h-8 rounded bg-gray-100 text-gray-900 font-medium leading-5 border-none cursor-pointer" onClick={() => { setDateState(prev => ({ ...prev, dueDateISO: null })); }}>
                Remove Due
              </button>
            </div>
          </div>
        </div>
        </>
      )}

      {/* Thông báo Lỗi */}
        {toastState.toastError && (
        <div className="fixed top-4 left-4 z-50">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 w-80">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img src="/src/assets/icons/remove_circle.png" alt="Error" className="w-5 h-5" />
                <div>
                  <div className="text-red-800 font-bold text-sm">Error</div>
                  <div className="text-red-700 text-sm mt-1">
                    {toastState.toastError}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setToastState(prev => ({ ...prev, toastError: null }))}
                className="text-red-400 hover:text-red-600"
              >
                <img src="/src/assets/icons/_BaseCloseButton.png" alt="Close" className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thông báo Thành công */}
        {toastState.toastSuccess && (
        <div className="fixed top-4 left-4 z-50">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 w-80">
            <div className="flex items-center gap-3">
              <img src="/src/assets/icons/check_circle.png" alt="Success" className="w-5 h-5" />
              <div className="text-green-800 font-medium text-sm">{toastState.toastSuccess}</div>
            </div>
          </div>
        </div>
      )}

      {/* Overlays */}
      {showOverlay && (
        <div className="fixed top-0 left-0 w-screen h-screen bg-black bg-opacity-30 z-40 hidden opacity-0 transition-opacity duration-300"></div>
      )}
      {showOverlay2 && (
        <div className="fixed top-0 left-0 w-screen h-screen bg-black bg-opacity-30 z-40 hidden opacity-0 transition-opacity duration-300"></div>
      )}
      {showOverlay3 && (
        <div className="fixed top-0 left-0 w-screen h-screen bg-black bg-opacity-30 z-40 hidden opacity-0 transition-opacity duration-300"></div>
      )}
    </div>
  );
}
