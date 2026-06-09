import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { publicUrl } from '../../utils/publicUrl';

const Footer = () => {
  return (
    <footer className="bg-[#030F26] text-[#e2e8f0] pt-[20px] pb-0 px-0 font-[Inter,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Oxygen,Ubuntu,Cantarell,sans-serif] mt-auto border-t border-white/10 max-[650px]:pt-[30px]">
      <div className="grid grid-cols-[2fr_1fr_1fr_1.5fr] max-w-[1400px] mx-auto gap-[30px] pb-[30px] max-[1050px]:grid-cols-2 max-[1050px]:gap-y-[40px] max-[650px]:grid-cols-1 max-[650px]:px-[20px] max-[480px]:px-[16px] max-[480px]:pb-[24px] max-[480px]:gap-[24px]">

        <div className="flex items-center gap-[15px] self-start mt-[24px] max-[480px]:flex-col max-[480px]:text-center max-[480px]:gap-[10px] max-[480px]:mt-[8px]">
          <img src={publicUrl('logo.png')} alt="IITG Logo" className="w-[70px] h-[70px] rounded-full object-contain bg-white p-[2px] shrink-0 max-[480px]:w-[56px] max-[480px]:h-[56px]" />
          <div className="flex flex-col">
            <h2 className="text-white m-[0_0_4px_0] text-[1.6rem] font-bold tracking-[0] max-[1200px]:whitespace-normal max-[480px]:text-[1.15rem] max-[480px]:mb-[4px] max-[360px]:text-[1rem]">Students' Gymkhana Council</h2>
            <p className="m-[0_0_10px_0] text-[1.05rem] text-[#a0aec0] max-[480px]:text-[0.9rem]">Indian Institute of Technology Guwahati</p>
            <p className="m-0 text-[1.05rem] font-normal text-[#cbd5e1] max-[480px]:text-[0.95rem]">Empowering Students, Enriching Campus Life.</p>
          </div>
        </div>

        <div>
          <h3 className="text-white text-[1.15rem] font-semibold m-[0_0_15px_0] max-[480px]:text-center">Quick Links</h3>
          <ul className="list-none p-0 m-0 flex flex-col gap-[10px] max-[480px]:items-center">
            <li><a href="https://swc.iitg.ac.in/saportal/sgc" target="_blank" rel="noopener noreferrer" className="text-[#a0aec0] no-underline text-[1.05rem] transition-colors duration-200 ease-in hover:text-white max-[480px]:px-[6px] max-[480px]:py-[10px] max-[480px]:inline-block max-[480px]:text-[1rem] max-[360px]:text-[0.95rem]">About Senate</a></li>
            <li><a href="https://www.iitg.ac.in/acad/academic_calendar.php" target="_blank" rel="noopener noreferrer" className="text-[#a0aec0] no-underline text-[1.05rem] transition-colors duration-200 ease-in hover:text-white max-[480px]:px-[6px] max-[480px]:py-[10px] max-[480px]:inline-block max-[480px]:text-[1rem] max-[360px]:text-[0.95rem]">Academic Calendar</a></li>
            <li><a href="https://academic.iitg.ac.in/sso/" target="_blank" rel="noopener noreferrer" className="text-[#a0aec0] no-underline text-[1.05rem] transition-colors duration-200 ease-in hover:text-white max-[480px]:px-[6px] max-[480px]:py-[10px] max-[480px]:inline-block max-[480px]:text-[1rem] max-[360px]:text-[0.95rem]">SSO</a></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white text-[1.15rem] font-semibold m-[0_0_15px_0] max-[480px]:text-center">Important Links</h3>
          <ul className="list-none p-0 m-0 flex flex-col gap-[10px] max-[480px]:items-center">
            <li><a href="https://swc.iitg.ac.in/saportal/" target="_blank" rel="noopener noreferrer" className="text-[#a0aec0] no-underline text-[1.05rem] transition-colors duration-200 ease-in hover:text-white max-[480px]:px-[6px] max-[480px]:py-[10px] max-[480px]:inline-block max-[480px]:text-[1rem] max-[360px]:text-[0.95rem]">Student Affairs</a></li>
            <li><a href="https://www.iitg.ac.in/stud/gymkhana/" target="_blank" rel="noopener noreferrer" className="text-[#a0aec0] no-underline text-[1.05rem] transition-colors duration-200 ease-in hover:text-white max-[480px]:px-[6px] max-[480px]:py-[10px] max-[480px]:inline-block max-[480px]:text-[1rem] max-[360px]:text-[0.95rem]">Students' Gymkhana</a></li>
            <li><a href="https://www.iitg.ac.in/" target="_blank" rel="noopener noreferrer" className="text-[#a0aec0] no-underline text-[1.05rem] transition-colors duration-200 ease-in hover:text-white max-[480px]:px-[6px] max-[480px]:py-[10px] max-[480px]:inline-block max-[480px]:text-[1rem] max-[360px]:text-[0.95rem]">Institute Website</a></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white text-[1.15rem] font-semibold m-[0_0_15px_0] max-[480px]:text-center">Contact</h3>
          <ul className="list-none p-0 m-0 flex flex-col gap-[10px] max-[480px]:items-center">
            <li className="flex items-center gap-[10px] text-[1.05rem] text-[#cbd5e1] max-[480px]:justify-center max-[480px]:text-center max-[480px]:gap-[8px] max-[360px]:text-[0.95rem]">
              <Mail size={16} className="shrink-0 text-white opacity-80 mt-[2px]" />
              <span>sgc@iitg.ac.in</span>
            </li>
            <li className="flex items-center gap-[10px] text-[1.05rem] text-[#cbd5e1] max-[480px]:justify-center max-[480px]:text-center max-[480px]:gap-[8px] max-[360px]:text-[0.95rem]">
              <Phone size={16} className="shrink-0 text-white opacity-80 mt-[2px]" />
              <span>+91 361 258 XXXX</span>
            </li>
            <li className="flex items-start leading-[1.4] gap-[10px] text-[1.05rem] text-[#cbd5e1] max-[480px]:justify-center max-[480px]:text-center max-[480px]:gap-[8px] max-[360px]:text-[0.95rem]">
              <MapPin size={16} className="shrink-0 text-white opacity-80 mt-[2px]" />
              <span>
                Students' Gymkhana, IIT Guwahati<br />
                Guwahati, Assam - 781039
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-between px-[40px] py-[8px] bg-[#010918] w-full max-[650px]:flex-col max-[650px]:gap-[10px] max-[650px]:px-[20px] max-[650px]:py-[15px] max-[480px]:px-[16px] max-[480px]:py-[12px] max-[480px]:gap-[8px]">
        <div className="flex items-center gap-[6px] max-[480px]:justify-center">
          <a href="https://swc.iitg.ac.in/swc" target="_blank" rel="noopener noreferrer" className="flex items-center gap-[6px] text-inherit no-underline hover:opacity-90">
            <img src={publicUrl('swc.png')} alt="SWC Logo" className="h-[40px] w-auto object-contain ml-[-12px] mr-[-16px] max-[480px]:h-[32px] max-[480px]:m-0" />
            <span className="text-[0.85rem] text-[#cbd5e1] font-normal">2026 @Students' Web Committee</span>
          </a>
        </div>
        <div className="flex items-center max-[480px]:justify-center">
          <span className="text-[0.85rem] text-[#cbd5e1] font-normal">© 2026 All Rights Reserved</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
