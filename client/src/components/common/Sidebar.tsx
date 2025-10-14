import { useNavigate } from 'react-router-dom';
import type { Board, ViewType } from '../../types';

interface SidebarProps {
  // Dashboard props
  currentView?: ViewType;
  onViewChange?: (view: ViewType) => void;
  showMobileSidebar?: boolean;
  onCloseMobileSidebar?: () => void;
  
  // BoardDetail props
  boards?: Board[];
  selectedBoardId?: number;
  onBoardSelect?: (boardId: number) => void;
  
  // Common props
  onLogout?: () => void;
  isDashboard?: boolean;
}

export default function Sidebar({
  currentView,
  onViewChange,
  showMobileSidebar,
  onCloseMobileSidebar,
  boards,
  selectedBoardId,
  onBoardSelect,
  onLogout,
  isDashboard = false
}: SidebarProps) {
  const navigate = useNavigate();

  const handleViewChange = (view: ViewType) => {
    if (onViewChange) {
      onViewChange(view);
    } else {
      navigate(`/dashboard?view=${view}`);
    }
    if (onCloseMobileSidebar) {
      onCloseMobileSidebar();
    }
  };

  const handleBoardClick = (boardId: number) => {
    if (onBoardSelect) {
      onBoardSelect(boardId);
    } else {
      navigate(`/board/${boardId}`);
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const sidebarContent = (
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

      {/* Only show Settings and Logout for Dashboard */}
      {isDashboard && (
        <>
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
        </>
      )}

      {/* BoardDetail specific content */}
      {!isDashboard && boards && (
        <>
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
                      className={`px-3 py-1 h-8 flex items-center cursor-pointer rounded ${
                        selectedBoardId === b.id ? 'bg-black/10' : 'hover:bg-gray-200'
                      }`}
                      onClick={() => handleBoardClick(b.id)}
                    >
                      <div className="w-6 h-5 rounded opacity-70 mr-2 flex-shrink-0 overflow-hidden">
                        {b.backdrop ? (
                          <img className="w-6 h-5 object-cover" src={b.backdrop} alt="Board" />
                        ) : (
                          <div className={`w-6 h-5 rounded ${b.color || 'bg-gray-300'}`}></div>
                        )}
                      </div>
                      <span className="text-sm text-gray-900 truncate">{b.title}</span>
                    </div>
                  ))}
              </div>
          </div>
        </>
      )}
    </div>
  );

  if (isDashboard) {
    return (
      <>
        {/* Desktop Sidebar */}
        <div className="fixed top-12 left-0 h-screen w-60 bg-gray-50 border-r border-gray-300 z-40 hidden md:block">
          {sidebarContent}
        </div>

        {/* Mobile Sidebar Overlay */}
        {showMobileSidebar && (
          <div 
            className="fixed inset-0 bg-black/30 z-40 md:hidden"
            onClick={onCloseMobileSidebar}
          >
            {/* Mobile Sidebar */}
            <div className="fixed top-12 left-0 h-screen w-60 bg-gray-50 border-r border-gray-300 z-50">
              {sidebarContent}
            </div>
          </div>
        )}
      </>
    );
  }

  // BoardDetail sidebar (simpler)
  return (
    <div className="fixed top-12 h-[calc(100vh-48px)] border border-gray-300 bg-gray-50 w-60">
      {sidebarContent}
    </div>
  );
}
