import React, { useState } from 'react';
import { Home, FileText, Calendar, BookOpen, Bell, Lock, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState('Home');

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavClick = (e, menu) => {
    e.preventDefault();
    setMenuOpen(menu);
    // close mobile menu after selection for better UX
    if (isMobileMenuOpen) setIsMobileMenuOpen(false);
  };

  const getNavLinkClass = (menuName) => {
    const baseClass = "flex items-center gap-[8px] text-[#e2e8f0] no-underline text-[0.9rem] font-medium py-[8px] relative transition-colors duration-200 ease-in whitespace-nowrap hover:text-white max-[1200px]:w-full max-[1200px]:px-[30px] max-[1200px]:py-[15px] max-[1200px]:border-b max-[1200px]:border-white/5";
    const activeClass = "text-white font-semibold after:content-[''] after:absolute after:-bottom-[4px] after:left-0 after:w-full after:h-[2px] after:bg-white after:rounded-[2px] max-[1200px]:bg-white/5 max-[1200px]:border-l-[4px] max-[1200px]:border-l-white max-[1200px]:pl-[26px] max-[1200px]:after:hidden";
    
    return `${baseClass} ${menuOpen === menuName ? activeClass : ''}`;
  };

  return (
    <nav className="flex items-center justify-between bg-[#030F26] px-[30px] py-[12px] text-white font-[Inter,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Oxygen,Ubuntu,Cantarell,sans-serif] shadow-[0_2px_10px_rgba(0,0,0,0.3)] relative max-[480px]:px-[15px] max-[480px]:py-[10px]">
      <div className="flex items-center gap-[15px] z-[100]">
        <img 
          src="/logo.png" 
          alt="IITG Logo" 
          className="w-[50px] h-[50px] rounded-full object-contain bg-white p-[3px] max-[480px]:w-[40px] max-[480px]:h-[40px]" 
        />
        <div>
          <h1 className="m-0 text-[1.2rem] font-semibold tracking-[0.5px] whitespace-nowrap max-[480px]:text-[1rem] max-[480px]:whitespace-normal">Students' Senate Portal</h1>
          <p className="m-[2px_0_0_0] text-[0.75rem] text-[#a0aec0] font-normal whitespace-nowrap max-[480px]:hidden">Students' Gymkhana Council, IIT Guwahati</p>
        </div>
      </div>
      
      <button className="hidden bg-transparent border-none text-white cursor-pointer z-[100] max-[1200px]:block" onClick={toggleMobileMenu}>
        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      <div className={`flex items-center flex-1 justify-end gap-[30px] max-[1200px]:absolute max-[1200px]:top-full max-[1200px]:left-0 max-[1200px]:w-full max-[1200px]:bg-[#030F26] max-[1200px]:flex-col max-[1200px]:items-start max-[1200px]:p-0 max-[1200px]:gap-0 max-[1200px]:overflow-hidden max-[1200px]:transition-[max-height] max-[1200px]:duration-300 max-[1200px]:ease-in-out max-[1200px]:shadow-[0_4px_10px_rgba(0,0,0,0.2)] max-[1200px]:z-[99] ${isMobileMenuOpen ? 'max-[1200px]:max-h-[500px] max-[1200px]:pt-[10px] max-[1200px]:pb-[20px]' : 'max-[1200px]:max-h-0'}`}>
        <div className="flex items-center gap-[30px] mr-[20px] max-[1200px]:flex-col max-[1200px]:items-start max-[1200px]:w-full max-[1200px]:m-0 max-[1200px]:gap-0">
          <a
            href="#"
            className={getNavLinkClass('Home')}
            onClick={(e) => handleNavClick(e, 'Home')}
          >
            <Home size={18} className="opacity-90" />
            <span>Home</span>
          </a>
          <a
            href="#"
            className={getNavLinkClass('Agendas')}
            onClick={(e) => handleNavClick(e, 'Agendas')}
          >
            <FileText size={18} className="opacity-90" />
            <span>Agendas</span>
          </a>
          <a
            href="#"
            className={getNavLinkClass('Senate Meetings')}
            onClick={(e) => handleNavClick(e, 'Senate Meetings')}
          >
            <Calendar size={18} className="opacity-90" />
            <span>Senate Meetings</span>
          </a>
          <a
            href="#"
            className={getNavLinkClass('Minutes')}
            onClick={(e) => handleNavClick(e, 'Minutes')}
          >
            <BookOpen size={18} className="opacity-90" />
            <span>Minutes</span>
          </a>
          <a
            href="#"
            className={getNavLinkClass('Notifications')}
            onClick={(e) => handleNavClick(e, 'Notifications')}
          >
            <Bell size={18} className="opacity-90" />
            <span>Notifications</span>
          </a>
        </div>

        <div className="flex items-center max-[1200px]:w-full max-[1200px]:px-[30px] max-[1200px]:py-[15px]">
          <button
            className={`flex items-center gap-[8px] bg-transparent text-white border border-white/40 px-[16px] py-[8px] rounded-[6px] text-[0.85rem] font-medium cursor-pointer transition-all duration-200 ease-in whitespace-nowrap hover:bg-white/10 hover:border-white max-[1200px]:w-full max-[1200px]:justify-center max-[1200px]:p-[12px] ${menuOpen === 'Login' ? 'active' : ''}`}
            onClick={() => setMenuOpen('Login')}
          >
            <Lock size={16} />
            Login (Senate Members)
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
