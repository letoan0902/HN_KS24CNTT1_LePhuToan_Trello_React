interface HeaderProps {
  onToggleMobileSidebar?: () => void;
  showMobileMenu?: boolean;
}

export default function Header({ 
  onToggleMobileSidebar, 
  showMobileMenu = false 
}: HeaderProps) {
  return (
    <header className="h-12 bg-gray-50 shadow-lg flex justify-between items-center fixed w-full z-50">
      <div className="h-full w-60 flex items-center border-r border-gray-300">
        <img
          className="ml-4 w-20 h-4"
          src="/src/assets/images/trello-logo-full.png.png"
          alt="Trello Logo"
        />
      </div>
      {showMobileMenu && (
        <div className="flex items-center space-x-2 mr-4">
          <div 
            className="w-12 h-10 flex justify-center items-center cursor-pointer rounded hover:bg-gray-200 md:hidden"
            onClick={onToggleMobileSidebar}
          >
            <img
              className="w-4 h-4"
              src="/src/assets/icons/list-dashboard.png"
              alt="List"
            />
          </div>
        </div>
      )}
    </header>
  );
}
