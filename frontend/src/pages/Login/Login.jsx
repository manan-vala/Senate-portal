import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldAlert, LogIn, ArrowLeft } from 'lucide-react';
import { publicUrl } from '../../utils/publicUrl';

const Login = () => {
  const [searchParams] = useSearchParams();
  const loginError = searchParams.get('error');
  const backend = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  const handleMicrosoftLogin = () => {
    // const origin = encodeURIComponent(window.location.origin);
    const origin = encodeURIComponent(
      window.location.origin + import.meta.env.VITE_BASE.replace(/\/$/, '')
    );
    window.location.href = `${backend}/auth/microsoft?origin=${origin}`;
  };

  return (
    <div className="min-h-screen bg-[#030F26] flex flex-col items-center justify-center p-6 text-white font-[Inter,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Oxygen,Ubuntu,Cantarell,sans-serif]">
      {/* Brand Header */}
      <div className="flex flex-col items-center mb-12 mt-8">
        <img src={publicUrl('logo.png')} alt="IITG Logo" className="w-20 h-20 bg-white rounded-full p-1 mb-4 shadow-[0_0_20px_rgba(255,255,255,0.1)]" />
        <h1 className="text-3xl font-bold tracking-wide text-center">Students' Senate Portal</h1>
        <p className="text-[#a0aec0] mt-2 text-center">Sign in to access your portal features</p>
      </div>

      {loginError === 'unauthorized' && (
        <div className="w-full max-w-4xl mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-red-200">
          Your email is not listed in the portal access configuration. Only authorized VP, GS, and Senator emails can sign in.
        </div>
      )}

      {/* Cards Container */}
      <div className="flex flex-col md:flex-row gap-6 w-full max-w-4xl justify-center">
        
        {/* Senate Member Card */}
        <div className="flex-1 bg-white/[0.03] border border-white/10 rounded-2xl p-8 flex flex-col backdrop-blur-sm transition-all duration-300 hover:bg-white/[0.05] hover:border-white/20 hover:-translate-y-1 shadow-lg">
          <div className="w-14 h-14 rounded-full bg-blue-500/20 flex items-center justify-center mb-6">
            <LogIn className="w-7 h-7 text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Senate Members</h2>
          <p className="text-[#a0aec0] mb-8 flex-1">
            For Vice President, General Secretaries, and Senators of IIT Guwahati. Access your dashboard to manage agendas, meetings, and minutes.
          </p>
          <button 
            onClick={handleMicrosoftLogin}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Login with Microsoft
          </button>
        </div>

        {/* Campus Janta Card (Disabled) */}
        <div className="flex-1 bg-white/[0.01] border border-white/5 rounded-2xl p-8 flex flex-col backdrop-blur-sm relative overflow-hidden">
          {/* Coming Soon overlay/badge */}
          <div className="absolute top-6 right-6 bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            Coming Soon
          </div>
          
          <div className="w-14 h-14 rounded-full bg-green-500/10 flex items-center justify-center mb-6 opacity-60">
            <ShieldAlert className="w-7 h-7 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-white/60">Campus Janta</h2>
          <p className="text-[#a0aec0]/60 mb-8 flex-1">
            For all IIT Guwahati students. Submit your agendas, issues, or suggestions directly to the senate.
          </p>
          <button 
            disabled
            className="w-full py-3 px-4 bg-white/5 text-white/40 rounded-lg font-semibold cursor-not-allowed flex items-center justify-center gap-2 border border-white/10"
          >
            Login via IITG SSO
          </button>
        </div>

      </div>

      {/* Back to Home */}
      <Link to="/" className="mt-12 mb-8 flex items-center gap-2 text-[#a0aec0] hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Return to Home
      </Link>
    </div>
  );
};

export default Login;
