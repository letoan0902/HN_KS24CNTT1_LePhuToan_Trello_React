import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { AppDispatch, RootState } from '../redux/store';
import { setCurrentView, setSelectedBoardId, createBoard, updateBoard, loadBoards } from '../redux/slices/boardSlice';
import ToastNotification from './common/ToastNotification';
import Header from './common/Header';
import Sidebar from './common/Sidebar';
import { useToast } from '../hooks/useToast';
import type { ViewType, CreateBoardData, Board } from '../types/board';
import BoardComponent from './Board';

export default function Dashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { boards, currentView, selectedBoardId, isLoading, error } = useSelector((state: RootState) => state.board);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedBackground, setSelectedBackground] = useState(0);
  const [boardTitle, setBoardTitle] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [titleError, setTitleError] = useState('');
  
  // Toast hook
  const { toastState, showSuccess, showError, closeError, closeSuccess } = useToast();

  const backgrounds = [
    '/src/assets/images/board1.jpg',
    '/src/assets/images/board2.jpg',
    '/src/assets/images/board3.jpg',
    '/src/assets/images/board4.jpg'
  ];

  const colors = [
    'bg-gradient-to-br from-yellow-400 to-red-500',
    'bg-gradient-to-br from-blue-600 to-purple-500',
    'bg-gradient-to-br from-green-400 to-cyan-400',
    'bg-gradient-to-br from-cyan-400 to-blue-600',
    'bg-gradient-to-br from-orange-400 to-yellow-400',
    'bg-gradient-to-br from-pink-500 to-red-500'
  ];

  // Filter boards based on current view
  const getFilteredBoards = () => {
    if (!boards) return [];
    
    switch (currentView) {
      case 'starred':
        return boards.filter(board => board.is_starred && !board.is_closed);
      case 'closed':
        return boards.filter(board => board.is_closed);
      case 'all':
      default:
        // For 'all' view, return boards that are not starred and not closed (for Your Workspaces)
        return boards.filter(board => !board.is_starred && !board.is_closed);
    }
  };

  // Get starred boards (for Starred Boards section)
  const getStarredBoards = () => {
    if (!boards) return [];
    return boards.filter(board => board.is_starred && !board.is_closed);
  };

  // Get section title and icon based on current view
  const getSectionInfo = () => {
    switch (currentView) {
      case 'starred':
        return {
          title: 'Starred Boards',
          icon: '/src/assets/images/star-dashboard.png',
          iconAlt: 'Starred'
        };
      case 'closed':
        return {
          title: 'Closed Boards',
          icon: '/src/assets/icons/closed-boards.png',
          iconAlt: 'Closed'
        };
      case 'all':
      default:
        return {
          title: 'Your Workspaces',
          icon: '/src/assets/images/list-content-dashboard.png',
          iconAlt: 'Boards'
        };
    }
  };

  const sectionInfo = getSectionInfo();

  // Handle view change
  const handleViewChange = (view: ViewType) => {
    dispatch(setCurrentView(view));
    // Cập nhật URL với query parameter
    navigate(`/dashboard?view=${view}`);
  };

  // Handle create board
  const handleCreateBoard = () => {
    setIsEditMode(false);
    setBoardTitle('');
    setSelectedBackground(0);
    setTitleError('');
    setShowCreateModal(true);
  };

  // Handle edit board
  const handleEditBoard = (boardId: number) => {
    const board = boards.find(b => b.id === boardId);
    if (board) {
      setIsEditMode(true);
      setBoardTitle(board.title);
      setTitleError('');
      
      // Set background/color selection based on board
      if (board.backdrop) {
        const bgIndex = backgrounds.findIndex(bg => bg === board.backdrop);
        setSelectedBackground(bgIndex >= 0 ? bgIndex : 0);
      } else if (board.color) {
        const colorIndex = colors.findIndex(color => color === board.color);
        setSelectedBackground(colorIndex >= 0 ? colorIndex + 4 : 4);
      } else {
        setSelectedBackground(0);
      }
      
      setShowCreateModal(true);
      dispatch(setSelectedBoardId(boardId));
    }
  };

  // Validation function for board title
  const validateBoardTitle = (title: string): string => {
    if (!title.trim()) {
      return "⛔ Title cannot be blank!";
    }
    if (title.trim().length < 3) {
      return "⛔ Title must be at least 3 characters!";
    }
    if (title.trim().length > 50) {
      return "⛔ Title must be less than 50 characters!";
    }
    return "valid";
  };

  // Handle save board
  const handleSaveBoard = async () => {
    const validation = validateBoardTitle(boardTitle);
    if (validation !== "valid") {
      setTitleError(validation);
      return;
    }

    if (!user?.id) {
      console.error('User not found:', user);
      return;
    }

    const boardData: CreateBoardData = {
      title: boardTitle.trim(),
      backdrop: selectedBackground < 4 ? backgrounds[selectedBackground] : undefined,
      color: selectedBackground >= 4 ? colors[selectedBackground - 4] : undefined,
    };

    try {
      if (isEditMode && selectedBoardId) {
        const updateData: Partial<Board> = {
          title: boardData.title,
          backdrop: boardData.backdrop,
          color: boardData.color
        };
        await dispatch(updateBoard({ 
          userId: user.id, 
          boardId: selectedBoardId, 
          boardData: updateData 
        })).unwrap();
        showSuccess('Cập nhật board thành công');
      } else {
        await dispatch(createBoard({ userId: user.id, boardData })).unwrap();
        showSuccess('Tạo board thành công');
      }
    } catch (error) {
      showError('Lưu board thất bại');
    }

    setTitleError('');
    setShowCreateModal(false);
  };

  // Handle board click
  const handleBoardClick = (boardId: number) => {
    const board = boards?.find(b => b.id === boardId);
    // Chỉ cho phép click vào board chưa đóng
    if (board && !board.is_closed) {
      navigate(`/board/${boardId}`);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Handle mobile sidebar
  const toggleMobileSidebar = () => {
    setShowMobileSidebar(!showMobileSidebar);
  };

  // Close mobile sidebar
  const closeMobileSidebar = () => {
    setShowMobileSidebar(false);
  };

  // Load boards when user is available
  useEffect(() => {
    if (user?.id) {
      dispatch(loadBoards(user.id));
    }
  }, [dispatch, user?.id]);

  // Handle view from URL params
  useEffect(() => {
    const viewParam = searchParams.get('view');
    if (viewParam && ['all', 'starred', 'closed'].includes(viewParam)) {
      dispatch(setCurrentView(viewParam as ViewType));
    }
  }, [searchParams, dispatch]);

  // Xử lý lỗi
  useEffect(() => {
    if (error) {
      showError(error);
    }
  }, [error, showError]);

  // Xử lý thông báo thành công
  useEffect(() => {

  }, [boards]);

  return (
    <div className="min-h-screen bg-white">
      {/* Board Loading State - only show when initially loading boards */}
      {isLoading && boards.length === 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-gray-700">Loading boards...</span>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <ToastNotification 
        toastState={toastState}
        onCloseError={closeError}
        onCloseSuccess={closeSuccess}
      />

      {/* Header */}
      <Header 
        onToggleMobileSidebar={toggleMobileSidebar}
        showMobileMenu={true}
      />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          isDashboard={true}
          currentView={currentView}
          onViewChange={handleViewChange}
          showMobileSidebar={showMobileSidebar}
          onCloseMobileSidebar={closeMobileSidebar}
          onLogout={handleLogout}
        />

        {/* Main Content */}
        <div className="md:ml-60 mt-12 flex-1 overflow-x-hidden overflow-y-auto h-screen ">
          {/* Header Content - only show in 'all' view */}
          {currentView === 'all' && (
            <div className="mx-6 h-18 flex justify-between items-center border-b border-gray-300 mb-4">
              <div className="flex items-center gap-4">
                <img
                  className="w-8 h-8"
                  src={sectionInfo.icon}
                  alt={sectionInfo.iconAlt}
                />
                <h1 className="text-2xl font-medium text-gray-900">{sectionInfo.title}</h1>
              </div>
              <div className="flex items-center h-9 gap-2">
                <div className="flex">
                  <button className="w-15 h-9 border border-gray-500 text-gray-500 text-sm font-normal flex justify-center items-center rounded-l hover:bg-gray-200">
                    Share
                  </button>
                  <button className="w-15 h-9 border border-gray-500 border-l-0 text-gray-500 text-sm font-normal flex justify-center items-center rounded-r hover:bg-gray-200">
                    Export
                  </button>
                </div>
                <div className="w-32 h-9 flex items-center justify-center gap-1 border border-gray-500 rounded hover:bg-gray-200 cursor-pointer">
                  <img
                    className="w-4 h-4"
                    src="/src/assets/images/calendar-content.png"
                    alt="Calendar"
                  />
                  <select className="border-none text-gray-500 text-sm font-normal outline-none cursor-pointer bg-transparent">
                    <option value="week">This week</option>
                    <option value="month">This month</option>
                    <option value="year">This year</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Boards Grid - only show in 'all' view */}
          {currentView === 'all' && (
            <div className="flex flex-wrap gap-4 mx-6 md:mx-9 mb-8">
              {getFilteredBoards().map((board) => (
                <BoardComponent
                  key={board.id}
                  board={board}
                  onOpen={handleBoardClick}
                  onEdit={handleEditBoard}
                />
              ))}

            {/* Create Board Button - only show in 'all' view */}
            {currentView === 'all' && (
              <div className="w-64 h-32 rounded bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors cursor-pointer"
                   onClick={handleCreateBoard}>
                <button className="min-h-10 w-full max-w-40 rounded border border-gray-500 bg-gray-100 text-gray-500 cursor-pointer hover:bg-gray-200">
                  Create new board
                </button>
              </div>
            )}
            </div>
          )}

          {/* Starred Boards Section - only show in 'all' view */}
          {currentView === 'all' && (
            <>
              <div className="mx-6 h-18 flex items-center border-b border-gray-300 mb-4">
                <div className="flex items-center gap-4">
                  <img
                    className="w-8 h-8"
                    src="/src/assets/images/starred-dashboard.png"
                    alt="Starred"
                  />
                  <h2 className="text-2xl font-medium text-gray-900">Starred Boards</h2>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mx-6 md:mx-9 mb-8">
                {getStarredBoards().map((board) => (
                  <BoardComponent
                    key={board.id}
                    board={board}
                    onOpen={handleBoardClick}
                    onEdit={handleEditBoard}
                  />
                ))}
              </div>
            </>
          )}
          {/* Starred Boards Section - only show in 'starred' view (standalone) */}
          {currentView === 'starred' && (
            <>
              <div className="mx-6 h-18 flex items-center border-b border-gray-300 mb-4">
                <div className="flex items-center gap-4">
                  <img
                    className="w-8 h-8"
                    src="/src/assets/images/starred-dashboard.png"
                    alt="Starred"
                  />
                  <h2 className="text-2xl font-medium text-gray-900">Starred Boards</h2>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mx-6 md:mx-9 mb-8">
                {getFilteredBoards().map((board) => (
                  <BoardComponent
                    key={board.id}
                    board={board}
                    onOpen={handleBoardClick}
                    onEdit={handleEditBoard}
                  />
                ))}
              </div>
            </>
          )}

          {/* Closed Boards Section - only show in 'closed' view */}
          {currentView === 'closed' && (
            <>
              <div className="mx-6 h-18 flex items-center border-b border-gray-300 mb-4">
                <div className="flex items-center gap-4">
                  <img
                    className="w-8 h-8"
                    src="/src/assets/icons/closed-boards.png"
                    alt="Closed"
                  />
                  <h2 className="text-2xl font-medium text-gray-900">Closed Boards</h2>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mx-6 md:mx-9 mb-8">
                {getFilteredBoards().map((board) => (
                  <div key={board.id} className="opacity-60">
                    <BoardComponent
                      board={board}
                      onOpen={handleBoardClick}
                      onEdit={handleEditBoard}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

        </div>

      </div>

      {/* Create Board Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[60]">
          <div className="w-11/12 max-w-lg rounded-lg border border-gray-300 bg-white shadow-xl flex flex-col">
            {/* Modal Header */}
            <div className="rounded-t-lg border-b border-gray-300 flex px-4 py-4 items-center justify-between">
              <h2 className="text-gray-900 text-xl font-medium">
                {isEditMode ? 'Update board' : 'Create board'}
              </h2>
              <div 
                className="w-8 h-8 flex items-center justify-center cursor-pointer hover:bg-gray-200 rounded"
                onClick={() => setShowCreateModal(false)}
              >
                <img
                  className="w-4 h-4"
                  src="/src/assets/icons/close-modal-create.png"
                  alt="Close"
                />
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-4 flex-1 overflow-y-auto min-h-0">
              {/* Background Selection */}
              <div className="mb-4">
                <h2 className="text-gray-900 text-lg font-medium mb-2">Background</h2>
                <div className="flex gap-2">
                  {backgrounds.map((bg, index) => (
                    <div
                      key={index}
                      className="relative h-16 w-24 cursor-pointer"
                      onClick={() => setSelectedBackground(index)}
                    >
                      <img
                        className="w-full h-full rounded cursor-pointer object-cover"
                        src={bg}
                        alt={`Background ${index + 1}`}
                      />
                      {selectedBackground === index && (
                        <img
                          className="w-4 h-4 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
                          src="/src/assets/icons/selected-icon-create.svg"
                          alt="Selected"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px border-t border-gray-300 opacity-25 my-4"></div>

              {/* Color Selection */}
              <div className="mb-4">
                <h2 className="text-gray-900 text-lg font-medium">Color</h2>
                <div className="flex gap-2">
                  {colors.map((color, index) => (
                    <div
                      key={index}
                      className="relative w-16 h-10 cursor-pointer"
                      onClick={() => setSelectedBackground(index + 4)}
                    >
                      <div className={`w-full h-full rounded ${color}`}></div>
                      {selectedBackground === (index + 4) && (
                        <img
                          className="w-4 h-4 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
                          src="/src/assets/icons/selected-icon-create.svg"
                          alt="Selected"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px border-t border-gray-300 opacity-25 my-4"></div>

              {/* Board Title */}
              <div>
                <h2 className="text-gray-900 text-lg font-medium">
                  Board title <span className="text-red-500 text-sm italic font-normal">*</span>
                </h2>
                <input
                  type="text"
                  value={boardTitle}
                  onChange={(e) => {
                    setBoardTitle(e.target.value);
                    if (titleError) setTitleError(''); // Clear error when user types
                  }}
                  placeholder="E.g. Shopping list for birthday..."
                  className={`w-full h-12 px-3 mt-2 rounded border bg-white text-base focus:outline-none focus:ring-2 ${
                    titleError 
                      ? 'border-red-500 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                />
                {titleError ? (
                  <p className="text-red-500 mt-1 text-sm">{titleError}</p>
                ) : (
                  <p className="text-gray-600 mt-1 text-sm">👋 Please provide a valid board title.</p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end p-4 border-t border-gray-300 flex-shrink-0">
              <div className="flex gap-2">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded border border-red-500 bg-white cursor-pointer hover:bg-red-500 hover:text-white transition-colors text-sm"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveBoard}
                  className="px-4 py-2 rounded border border-blue-600 bg-white cursor-pointer hover:bg-blue-600 hover:text-white transition-colors text-sm"
                >
                  {isEditMode ? 'Save' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
