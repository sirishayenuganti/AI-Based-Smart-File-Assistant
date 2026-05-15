import { Button } from "./ui/button";
import { Menu, FileSearch, Brain } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-blue-50/95 via-cyan-50/95 to-emerald-50/95 backdrop-blur-xl border-b border-blue-200 shadow-lg">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {/* Brain icon */}
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg border border-white/50">
              <Brain className="w-7 h-7 text-white drop-shadow-md" />
            </div>
            
            {/* FULL NAME - RESPONSIVE - SHOWS COMPLETE ON DESKTOP */}
            <div className="hidden md:block">
              <span className="text-lg font-bold bg-gradient-to-r from-gray-800 to-blue-900 bg-clip-text text-transparent whitespace-nowrap">
                AI-Based Smart File Assistant
              </span>
              <div className="text-xs text-gray-600 font-medium mt-1">For Contextual Querying & Information Extraction</div>
            </div>
            
            {/* SHORT VERSION FOR MOBILE */}
            <div className="md:hidden">
              <span className="text-lg font-bold bg-gradient-to-r from-gray-800 to-blue-900 bg-clip-text text-transparent">
                AI File Assistant
              </span>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => scrollToSection('features')}
              className="text-gray-700 hover:text-blue-600 font-medium text-lg transition-all duration-300 hover:underline underline-offset-4 cursor-pointer"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection('how-it-works')}
              className="text-gray-700 hover:text-blue-600 font-medium text-lg transition-all duration-300 hover:underline underline-offset-4 cursor-pointer"
            >
              How It Works
            </button>
            <button 
              onClick={() => scrollToSection('use-cases')}
              className="text-gray-700 hover:text-blue-600 font-medium text-lg transition-all duration-300 hover:underline underline-offset-4 cursor-pointer"
            >
              Use Cases
            </button>
          </nav>
          
          <div className="hidden md:flex items-center gap-3">
            <Button 
              variant="outline"
              className="border-blue-300 text-blue-700 hover:bg-blue-50 bg-white/80 backdrop-blur-sm h-11 px-6 rounded-xl shadow-md hover:shadow-lg transition-all"
              onClick={() => navigate('/login')}
            >
              Sign In
            </Button>
            <Button 
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 h-11 px-8 text-xl rounded-xl shadow-lg hover:shadow-xl transition-all backdrop-blur-sm"
              onClick={() => navigate('/signup')}
            >
              Get Started
            </Button>
          </div>
          
          <button
            className="md:hidden p-2 rounded-xl bg-white/60 backdrop-blur-sm shadow-md hover:shadow-lg transition-all"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-6 border-t border-blue-200 bg-white/70 backdrop-blur-xl rounded-b-2xl shadow-2xl">
            <nav className="flex flex-col gap-3 px-4">
              <button 
                onClick={() => scrollToSection('features')}
                className="text-gray-700 hover:text-blue-600 font-semibold text-lg py-3 border-b border-blue-100 hover:bg-blue-50 rounded-xl transition-all text-left"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="text-gray-700 hover:text-blue-600 font-semibold text-lg py-3 border-b border-blue-100 hover:bg-blue-50 rounded-xl transition-all text-left"
              >
                How It Works
              </button>
              <button 
                onClick={() => scrollToSection('use-cases')}
                className="text-gray-700 hover:text-blue-600 font-semibold text-lg py-3 border-b border-blue-100 hover:bg-blue-50 rounded-xl transition-all text-left"
              >
                Use Cases
              </button>
              <div className="flex flex-col gap-3 pt-4">
                <Button 
                  variant="outline"
                  className="w-full border-blue-300 text-blue-700 hover:bg-blue-50 h-12 rounded-xl shadow-md backdrop-blur-sm"
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </Button>
                <Button 
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 h-12 rounded-xl shadow-lg hover:shadow-xl text-lg backdrop-blur-sm"
                  onClick={() => navigate('/signup')}
                >
                  Get Started
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
