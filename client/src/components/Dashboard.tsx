import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { AppDispatch, RootState } from '../redux/store';
import { setCurrentView, setSelectedBoardId, createBoard, updateBoard, loadBoards, clearError } from '../redux/slices/boardSlice';
import type { ViewType, CreateBoardData } from '../types/board';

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
    console.log('Filtering boards:', { boards, currentView });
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

  // Get closed boards (for Closed Boards section)
  const getClosedBoards = () => {
    if (!boards) return [];
    return boards.filter(board => board.is_closed);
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
  const handleSaveBoard = () => {
    console.log('handleSaveBoard called, user:', user);
    const validation = validateBoardTitle(boardTitle);
    if (validation !== "valid") {
      setTitleError(validation);
      return;
    }

    if (!user?.id) {
      console.error('User not found:', user);
      return;
    }

    console.log('Creating/updating board for user:', user.id);
    const boardData: CreateBoardData = {
      title: boardTitle.trim(),
      backdrop: selectedBackground < 4 ? backgrounds[selectedBackground] : undefined,
      color: selectedBackground >= 4 ? colors[selectedBackground - 4] : undefined,
    };

    if (isEditMode && selectedBoardId) {
      dispatch(updateBoard({ 
        userId: user.id, 
        boardId: selectedBoardId, 
        boardData: boardData as any 
      }));
    } else {
      dispatch(createBoard({ userId: user.id, boardData }));
    }

    setTitleError('');
    setShowCreateModal(false);
  };

  // Handle board click
  const handleBoardClick = (boardId: number) => {
    navigate(`/board/${boardId}`);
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
    console.log('Dashboard: User available, loading boards:', user?.id);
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

      {/* Error State */}
      {error && (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50">
          <div className="flex items-center">
            <span className="text-sm">{error}</span>
            <button 
              className="ml-4 text-red-500 hover:text-red-700"
              onClick={() => dispatch(clearError())}
            >
              ×
            </button>
          </div>
        </div>
      )}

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
          <div 
            className="w-12 h-10 flex justify-center items-center cursor-pointer rounded hover:bg-gray-200 md:hidden"
            onClick={toggleMobileSidebar}
          >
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
        <div className="fixed top-12 left-0 h-screen w-60 bg-gray-50 border-r border-gray-300 z-40 hidden md:block">
          <div className="p-4">
            <div className="mb-1">
              <span className="text-xs font-medium text-gray-600 uppercase tracking-wide ml-4">
                YOUR WORKSPACES
              </span>
            </div>

            <div className="space-y-0 mb-4">
              <div 
                className={`flex items-center px-4 py-2 h-10 hover:bg-gray-200 cursor-pointer ${
                  currentView === 'all' ? 'text-blue-600 bg-blue-50' : 'text-blue-600'
                }`}
                onClick={() => handleViewChange('all')}
              >
                <img
                  className="w-4 h-4 mr-2"
                  src="/src/assets/images/list-dashboard.png"
                  alt="Boards"
                />
                <span className="text-sm font-medium">Boards</span>
              </div>
              <div 
                className={`flex items-center px-4 py-2 h-10 hover:bg-gray-200 cursor-pointer ${
                  currentView === 'starred' ? 'text-blue-600 bg-blue-50' : 'text-blue-600'
                }`}
                onClick={() => handleViewChange('starred')}
              >
                <img
                  className="w-4 h-4 mr-2"
                  src="/src/assets/images/star-dashboard.png"
                  alt="Starred"
                />
                <span className="text-sm font-medium">Starred Boards</span>
              </div>
              <div 
                className={`flex items-center px-4 py-2 h-10 hover:bg-gray-200 cursor-pointer ${
                  currentView === 'closed' ? 'text-blue-600 bg-blue-50' : 'text-blue-600'
                }`}
                onClick={() => handleViewChange('closed')}
              >
                <img
                  className="w-4 h-4 mr-2"
                  src="/src/assets/images/close-dashboard.png"
                  alt="Closed"
                />
                <span className="text-sm font-medium">Closed Boards</span>
              </div>
            </div>

            <div className="border-t border-gray-400 opacity-25 my-4"></div>
            
            <div className="space-y-0">
              <div className="flex items-center px-4 py-2 h-10 text-blue-600 hover:bg-gray-200 cursor-pointer">
                <img
                  className="w-4 h-4 mr-2"
                  src="/src/assets/images/setting-dashboard.png"
                  alt="Settings"
                />
                <span className="text-sm font-medium">Settings</span>
              </div>
              <div 
                className="flex items-center px-4 py-2 h-10 text-blue-600 hover:bg-gray-200 cursor-pointer"
                onClick={handleLogout}
              >
                <img
                  className="w-4 h-4 mr-2"
                  src="/src/assets/images/signout-dashboard.png"
                  alt="Sign out"
                />
                <span className="text-sm font-medium">Sign out</span>
              </div>
            </div>
          </div>
        </div>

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
              <div key={board.id} className="relative w-64 h-32 rounded group">
                {board.backdrop ? (
                  <img
                    className="w-full h-full object-cover rounded cursor-pointer"
                    src={board.backdrop}
                    alt={board.title}
                  />
                ) : (
                  <div className={`w-full h-full rounded ${board.color || 'bg-gray-400'}`}></div>
                )}
                <div 
                  className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 rounded transition-opacity cursor-pointer"
                  onClick={() => handleBoardClick(board.id)}
                ></div>
                <span className="absolute top-4 left-4 text-white text-lg font-medium whitespace-nowrap overflow-hidden text-ellipsis w-4/5 drop-shadow-lg">
                  {board.title}
                </span>
                <div 
                  className="absolute bottom-4 left-4 w-4/5 max-w-42 h-8 items-center pl-3 gap-2 rounded bg-slate-700 cursor-pointer hidden group-hover:flex"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditBoard(board.id);
                  }}
                >
                  <img
                    className="w-4 h-4"
                    src="/src/assets/icons/iconEditBoard.png"
                    alt="Edit"
                  />
                  <span className="text-white text-sm font-medium">Edit this board</span>
                </div>
              </div>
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
                  <div key={board.id} className="relative w-64 h-32 rounded group">
                    {board.backdrop ? (
                      <img
                        className="w-full h-full object-cover rounded cursor-pointer"
                        src={board.backdrop}
                        alt={board.title}
                      />
                    ) : (
                      <div className={`w-full h-full rounded ${board.color || 'bg-gray-400'}`}></div>
                    )}
                    <div 
                      className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 rounded transition-opacity cursor-pointer"
                      onClick={() => handleBoardClick(board.id)}
                    ></div>
                    <span className="absolute top-4 left-4 text-white text-lg font-medium whitespace-nowrap overflow-hidden text-ellipsis w-4/5 drop-shadow-lg">
                      {board.title}
                    </span>
                    <div 
                      className="absolute bottom-4 left-4 w-4/5 max-w-42 h-8 items-center pl-3 gap-2 rounded bg-slate-700 cursor-pointer hidden group-hover:flex"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditBoard(board.id);
                      }}
                    >
                      <img
                        className="w-4 h-4"
                        src="/src/assets/icons/iconEditBoard.png"
                        alt="Edit"
                      />
                      <span className="text-white text-sm font-medium">Edit this board</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Closed Boards Section - only show in 'all' view */}
          {currentView === 'all' && (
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
                {getClosedBoards().map((board) => (
                  <div key={board.id} className="relative w-64 h-32 rounded group opacity-60">
                    {board.backdrop ? (
                      <img
                        className="w-full h-full object-cover rounded cursor-pointer"
                        src={board.backdrop}
                        alt={board.title}
                      />
                    ) : (
                      <div className={`w-full h-full rounded ${board.color || 'bg-gray-400'}`}></div>
                    )}
                    <div 
                      className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 rounded transition-opacity cursor-pointer"
                      onClick={() => handleBoardClick(board.id)}
                    ></div>
                    <span className="absolute top-4 left-4 text-white text-lg font-medium whitespace-nowrap overflow-hidden text-ellipsis w-4/5 drop-shadow-lg">
                      {board.title}
                    </span>
                    <div 
                      className="absolute bottom-4 left-4 w-4/5 max-w-42 h-8 items-center pl-3 gap-2 rounded bg-slate-700 cursor-pointer hidden group-hover:flex"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditBoard(board.id);
                      }}
                    >
                      <img
                        className="w-4 h-4"
                        src="/src/assets/icons/iconEditBoard.png"
                        alt="Edit"
                      />
                      <span className="text-white text-sm font-medium">Edit this board</span>
                    </div>
                  </div>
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
                  <div key={board.id} className="relative w-64 h-32 rounded group">
                    {board.backdrop ? (
                      <img
                        className="w-full h-full object-cover rounded cursor-pointer"
                        src={board.backdrop}
                        alt={board.title}
                      />
                    ) : (
                      <div className={`w-full h-full rounded ${board.color || 'bg-gray-400'}`}></div>
                    )}
                    <div 
                      className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 rounded transition-opacity cursor-pointer"
                      onClick={() => handleBoardClick(board.id)}
                    ></div>
                    <span className="absolute top-4 left-4 text-white text-lg font-medium whitespace-nowrap overflow-hidden text-ellipsis w-4/5 drop-shadow-lg">
                      {board.title}
                    </span>
                    <div 
                      className="absolute bottom-4 left-4 w-4/5 max-w-42 h-8 items-center pl-3 gap-2 rounded bg-slate-700 cursor-pointer hidden group-hover:flex"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditBoard(board.id);
                      }}
                    >
                      <img
                        className="w-4 h-4"
                        src="/src/assets/icons/iconEditBoard.png"
                        alt="Edit"
                      />
                      <span className="text-white text-sm font-medium">Edit this board</span>
                    </div>
                  </div>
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
                  <div key={board.id} className="relative w-64 h-32 rounded group opacity-60">
                    {board.backdrop ? (
                      <img
                        className="w-full h-full object-cover rounded cursor-pointer"
                        src={board.backdrop}
                        alt={board.title}
                      />
                    ) : (
                      <div className={`w-full h-full rounded ${board.color || 'bg-gray-400'}`}></div>
                    )}
                    <div 
                      className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-30 rounded transition-opacity cursor-pointer"
                      onClick={() => handleBoardClick(board.id)}
                    ></div>
                    <span className="absolute top-4 left-4 text-white text-lg font-medium whitespace-nowrap overflow-hidden text-ellipsis w-4/5 drop-shadow-lg">
                      {board.title}
                    </span>
                    <div 
                      className="absolute bottom-4 left-4 w-4/5 max-w-42 h-8 items-center pl-3 gap-2 rounded bg-slate-700 cursor-pointer hidden group-hover:flex"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditBoard(board.id);
                      }}
                    >
                      <img
                        className="w-4 h-4"
                        src="/src/assets/icons/iconEditBoard.png"
                        alt="Edit"
                      />
                      <span className="text-white text-sm font-medium">Edit this board</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

        </div>

        {/* Mobile Sidebar Overlay */}
        {showMobileSidebar && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={closeMobileSidebar}
          >
            {/* Mobile Sidebar */}
            <div className="fixed top-12 left-0 h-screen w-60 bg-gray-50 border-r border-gray-300 z-50">
              <div className="p-4">
                <div className="mb-1">
                  <span className="text-xs font-medium text-gray-600 uppercase tracking-wide ml-4">
                    YOUR WORKSPACES
                  </span>
                </div>

                <div className="space-y-0 mb-4">
                  <div 
                    className={`flex items-center px-4 py-2 h-10 hover:bg-gray-200 cursor-pointer ${
                      currentView === 'all' ? 'text-blue-600 bg-blue-50' : 'text-blue-600'
                    }`}
                    onClick={() => {
                      handleViewChange('all');
                      closeMobileSidebar();
                    }}
                  >
                    <img
                      className="w-4 h-4 mr-2"
                      src="/src/assets/images/list-dashboard.png"
                      alt="Boards"
                    />
                    <span className="text-sm font-medium">Boards</span>
                  </div>
                  <div 
                    className={`flex items-center px-4 py-2 h-10 hover:bg-gray-200 cursor-pointer ${
                      currentView === 'starred' ? 'text-blue-600 bg-blue-50' : 'text-blue-600'
                    }`}
                    onClick={() => {
                      handleViewChange('starred');
                      closeMobileSidebar();
                    }}
                  >
                    <img
                      className="w-4 h-4 mr-2"
                      src="/src/assets/images/star-dashboard.png"
                      alt="Starred"
                    />
                    <span className="text-sm font-medium">Starred Boards</span>
                  </div>
                  <div 
                    className={`flex items-center px-4 py-2 h-10 hover:bg-gray-200 cursor-pointer ${
                      currentView === 'closed' ? 'text-blue-600 bg-blue-50' : 'text-blue-600'
                    }`}
                    onClick={() => {
                      handleViewChange('closed');
                      closeMobileSidebar();
                    }}
                  >
                    <img
                      className="w-4 h-4 mr-2"
                      src="/src/assets/images/close-dashboard.png"
                      alt="Closed"
                    />
                    <span className="text-sm font-medium">Closed Boards</span>
                  </div>
                </div>

                <div className="border-t border-gray-400 opacity-25 my-4"></div>
                
                <div className="space-y-0">
                  <div className="flex items-center px-4 py-2 h-10 text-blue-600 hover:bg-gray-200 cursor-pointer">
                    <img
                      className="w-4 h-4 mr-2"
                      src="/src/assets/images/setting-dashboard.png"
                      alt="Settings"
                    />
                    <span className="text-sm font-medium">Settings</span>
                  </div>
                  <div 
                    className="flex items-center px-4 py-2 h-10 text-blue-600 hover:bg-gray-200 cursor-pointer"
                    onClick={handleLogout}
                  >
                    <img
                      className="w-4 h-4 mr-2"
                      src="/src/assets/images/signout-dashboard.png"
                      alt="Sign out"
                    />
                    <span className="text-sm font-medium">Sign out</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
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
