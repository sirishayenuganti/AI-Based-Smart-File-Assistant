import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { Brain, Zap, Shield, Target } from "lucide-react";

export function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-cyan-50 to-emerald-50 py-20 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center space-y-12 max-w-5xl mx-auto">
          {/* Badge - Blue theme */}
          <div className="inline-block rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 px-4 py-2 text-sm text-blue-700 font-semibold border border-blue-200 backdrop-blur-sm">
            🚀 AI-Powered Intelligence
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl tracking-tight font-black bg-gradient-to-r from-gray-800 via-gray-700 to-blue-900 bg-clip-text text-transparent leading-tight">
            AI-Based Smart File Assistant
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed backdrop-blur-sm">
            Harness the power of AI for contextual querying and efficient information extraction from multiple documents. Get instant answers from your files.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              size="lg" 
              className="text-xl px-12 py-7 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-2xl hover:shadow-3xl rounded-3xl backdrop-blur-sm font-bold text-lg"
              onClick={() => navigate('/signup')}
            >
              Explore Now
            </Button>
          </div>
          
          {/* NEW LUCIDE ICONS - Light theme colors - CENTERED */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-600 backdrop-blur-sm max-w-4xl">
            <div className="flex items-center gap-3 p-4 bg-white/80 rounded-2xl shadow-xl border border-blue-100 hover:shadow-2xl hover:-translate-y-1 transition-all">
              <Zap className="w-6 h-6 text-emerald-500" />
              <span className="font-semibold text-lg text-gray-800">Lightning Fast</span>
            </div>
            <div className="flex items-center gap-3 p-4 bg-white/80 rounded-2xl shadow-xl border border-blue-100 hover:shadow-2xl hover:-translate-y-1 transition-all">
              <Shield className="w-6 h-6 text-blue-500" />
              <span className="font-semibold text-lg text-gray-800">Secure & Private</span>
            </div>
            <div className="flex items-center gap-3 p-4 bg-white/80 rounded-2xl shadow-xl border border-blue-100 hover:shadow-2xl hover:-translate-y-1 transition-all">
              <Target className="w-6 h-6 text-purple-500" />
              <span className="font-semibold text-lg text-gray-800">Accurate Results</span>
            </div>
          </div>
        </div>
        
        {/* Decorative floating orbs - CENTERED */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-10 w-48 h-48 lg:w-64 lg:h-64 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-12 w-40 h-40 lg:w-52 lg:h-52 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-3xl animate-bounce" style={{animationDelay: '2s'}}></div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
