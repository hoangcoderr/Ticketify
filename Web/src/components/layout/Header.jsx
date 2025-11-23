import React, { useState, useRef, useEffect } from "react";
import Logo from "../../assets/logo-ticket.png";
import { Link, useNavigate } from "react-router-dom";
import AuthModal from "../auth/AuthModal";
import HomeIcon from "../icons/HomeIcon";
import TvIcon from "../icons/TvIcon";
import DashboardIcon from "../icons/DashboardIcon";
import SearchIcon from "../icons/SearchIcon";
import { CircleUserRound, Camera } from "lucide-react";
import TicketIcon from "../icons/TicketIcon";
import ProfileIcon from "../icons/ProfileIcon";
import { getCurrentUser, logout } from "../../services/authService";
import { Drama, EqualNot, LogOut, Volleyball, Plus } from "lucide-react";

const primaryNavLinks = [
  {
    to: "/",
    label: "Trang chủ",
    icon: <HomeIcon />,
  },
  {
    to: "/search?category=am-nhac",
    label: "Âm nhạc",
    icon: <TvIcon />,
  },
  {
    to: "/search?category=san-khau",
    label: "Sân khấu",
    icon: <Drama />,
  },
  {
    to: "/search?category=the-thao",
    label: "Thể thao",
    icon: <Volleyball />,
  },
  {
    to: "/search?category=khac",
    label: "Khác",
    icon: <EqualNot />,
  },
];

function Header() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = window.location;

  // Check authentication status on mount
  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);

    // Listen for custom event to show login modal
    const handleShowLoginModal = () => {
      setAuthMode("login");
      setIsAuthModalOpen(true);
    };

    window.addEventListener("showLoginModal", handleShowLoginModal);

    return () => {
      window.removeEventListener("showLoginModal", handleShowLoginModal);
    };
  }, []);

  const openLoginModal = () => {
    setAuthMode("login");
    setIsAuthModalOpen(true);
  };

  const openRegisterModal = () => {
    setAuthMode("register");
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setCurrentUser(null);
    setIsDropdownOpen(false);
  };

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setIsDropdownOpen((prev) => !prev);
  };

  const handleSearchClick = () => {
    navigate("/search");
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-gradient-to-b from-black/60 to-black/0 backdrop-blur-sm">
      <div className="px-4 mx-auto max-w-screen-2xl md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Primary Navigation */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center flex-shrink-0">
              <img src={Logo} alt="Ticketify" className="w-auto h-12" />
            </Link>

            <div className="items-center hidden gap-6 lg:flex">
              {primaryNavLinks.map((link) => {
                const isActive = location.pathname === link.to || 
                  (link.to.includes('/search?category=') && location.pathname === '/search' && location.search.includes(link.to.split('?')[1]));
                
                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {currentUser && (
              <Link
                to="/create-event"
                className="hidden items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-colors border-2 border-white/30 rounded-full md:flex hover:bg-white/10 hover:border-white/50"
              >
                <Plus className="w-4 h-4" />
                Tạo sự kiện
              </Link>
            )}
            {!currentUser && (
              <Link
                to="/vip"
                className="hidden px-4 py-2 text-sm font-semibold text-black transition-colors bg-[#22c55e] rounded-full md:flex hover:bg-[#22c55e]/90"
              >
                Mua vé ngay
              </Link>
            )}

            <button
              type="button"
              onClick={handleSearchClick}
              className="flex items-center justify-center w-10 h-10 text-gray-200 transition-colors rounded-full hover:bg-white/10"
            >
              <SearchIcon />
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={toggleDropdown}
                className="flex items-center justify-center w-10 h-10 text-white transition-colors rounded-full bg-white/10 hover:bg-white/20 overflow-hidden"
              >
                {currentUser?.profilePicture ? (
                  <img 
                    src={currentUser.profilePicture} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                ) : null}
                <CircleUserRound style={{ display: currentUser?.profilePicture ? 'none' : 'block' }} />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 w-64 mt-2 overflow-hidden bg-gray-900 border shadow-xl border-white/10 rounded-xl">
                  {!currentUser ? (
                    <>
                      <div className="px-4 py-3 border-b border-white/10">
                        <p className="text-sm font-semibold text-white">
                          Xin chào!
                        </p>
                        <p className="text-xs text-gray-400">
                          Đăng nhập để trải nghiệm tốt hơn
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 px-4 py-3">
                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            openLoginModal();
                          }}
                          className="w-full px-4 py-2 text-sm font-semibold text-black transition-colors bg-white rounded hover:bg-gray-200"
                        >
                          Đăng nhập
                        </button>
                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            openRegisterModal();
                          }}
                          className="w-full px-4 py-2 text-sm font-semibold text-black transition-colors bg-[#22c55e] rounded hover:bg-[#22c55e]/90"
                        >
                          Đăng ký
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="px-4 py-3 border-b border-white/10">
                      <p className="text-sm font-semibold text-white">
                        {currentUser.email}
                      </p>
                      <p className="text-xs text-gray-400">
                        {currentUser.role === "admin"
                          ? "Quản trị viên"
                          : "Thành viên"}
                      </p>
                    </div>
                  )}

                  <div className="border-t border-white/10">
                    {currentUser && (
                      <>
                        {currentUser.role === "admin" && (
                          <Link
                            to="/admin"
                            onClick={() => setIsDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 text-sm text-purple-400 transition-colors border-b hover:bg-white/10 hover:text-purple-300 border-white/10"
                          >
                            <DashboardIcon />
                            Admin Dashboard
                          </Link>
                        )}

                        <Link
                          to="/my-tickets"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <TicketIcon />
                          Vé của tôi
                        </Link>

                        <Link
                          to="/scanner"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-green-400 transition-colors hover:bg-white/10 hover:text-green-300 border-b border-white/10"
                        >
                          <Camera className="w-4 h-4" />
                          Soát vé sự kiện
                        </Link>

                        <Link
                          to="/profile"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <ProfileIcon />
                          Tài khoản của tôi
                        </Link>

                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full gap-3 px-4 py-3 text-sm text-red-400 transition-colors hover:bg-white/10 hover:text-red-300"
                        >
                          <LogOut />
                          Đăng xuất
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        initialMode={authMode}
        onLoginSuccess={handleLoginSuccess}
      />
    </header>
  );
}

export default Header;
