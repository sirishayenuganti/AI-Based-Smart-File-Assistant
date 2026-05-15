import { Card } from "./ui/card";
import { Briefcase, GraduationCap, Scale, Building2, Database, BookOpen, Gavel, Users } from "lucide-react";

const useCases = [
  {
    icon: Database,
    title: "Business Intelligence",
    description: "Extract insights from financial reports, contracts, and business documents to make data-driven decisions.",
    gradient: "from-blue-500 to-cyan-500",
    iconGlow: "from-blue-400 to-cyan-400"
  },
  {
    icon: BookOpen,
    title: "Academic Research", 
    description: "Search through research papers, dissertations, and academic materials to find relevant information quickly.",
    gradient: "from-emerald-500 to-teal-500",
    iconGlow: "from-emerald-400 to-teal-400"
  },
  {
    icon: Gavel,
    title: "Legal Document Analysis",
    description: "Navigate through legal documents, contracts, and case files with precision and accuracy.",
    gradient: "from-purple-500 to-pink-500", 
    iconGlow: "from-purple-400 to-pink-400"
  },
  {
    icon: Users,
    title: "Enterprise Knowledge Management",
    description: "Access company documentation, policies, and procedures efficiently across your organization.",
    gradient: "from-indigo-500 to-blue-500",
    iconGlow: "from-indigo-400 to-blue-400"
  },
];

export function UseCasesSection() {
  return (
    <section id="use-cases" className="py-16 md:py-24 bg-gradient-to-r from-blue-50 via-cyan-50 to-emerald-50">
      <style>{`
        @keyframes float-up { 0% { transform: translateY(20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes card-tilt { 0%, 100% { transform: perspective(1000px) rotateX(0deg) rotateY(0deg); } 50% { transform: perspective(1000px) rotateX(2deg) rotateY(2deg); } }
        .float-up-1 { animation: float-up 0.8s ease-out forwards; animation-delay: 0.1s; }
        .float-up-2 { animation: float-up 0.8s ease-out forwards; animation-delay: 0.2s; }
        .float-up-3 { animation: float-up 0.8s ease-out forwards; animation-delay: 0.3s; }
        .float-up-4 { animation: float-up 0.8s ease-out forwards; animation-delay: 0.4s; }
        .tilt-hover { transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94); }
        .tilt-hover:hover { transform: perspective(800px) rotateX(3deg) rotateY(3deg) scale(1.01); }
      `}</style>
      
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-gray-800 to-blue-900 bg-clip-text text-transparent">
            Built for Every Industry
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed backdrop-blur-sm">
            From Fortune 500 enterprises to individual researchers, our AI adapts perfectly to your workflow
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {useCases.map((useCase, index) => {
            const Icon = useCase.icon;
            return (
              <div 
                key={index} 
                className={`tilt-hover group bg-white/80 backdrop-blur-xl rounded-2xl p-6 lg:p-8 border border-blue-200 shadow-lg hover:shadow-xl hover:shadow-blue-500/25 hover:-translate-y-2 transition-all duration-500 overflow-hidden relative ${index === 0 ? 'float-up-1' : index === 1 ? 'float-up-2' : index === 2 ? 'float-up-3' : 'float-up-4'}`}
              >
                {/* Smaller Gradient Background Ring */}
                <div className={`absolute inset-0 bg-gradient-to-r ${useCase.gradient} opacity-10 blur-lg group-hover:opacity-20 group-hover:blur-xl transition-all duration-500`}></div>
                
                {/* Content */}
                <div className="relative z-10 space-y-4 h-full flex flex-col justify-between">
                  
                  {/* SMALLER 3D Prism Icon */}
                  <div className="flex justify-center mb-6">
                    <div className={`relative w-16 h-16 lg:w-20 h-20 lg:h-20 bg-gradient-to-br ${useCase.gradient} rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:scale-105 transition-all duration-500 border-2 border-white/30 backdrop-blur-sm`}>
                      <div className="absolute inset-0 bg-gradient-to-r ${useCase.iconGlow} opacity-60 blur-sm -z-10 animate-pulse"></div>
                      <Icon className="w-8 h-8 lg:w-10 lg:h-10 text-white drop-shadow-lg relative z-10" />
                    </div>
                  </div>

                  {/* SMALLER Content */}
                  <div className="text-center group-hover:text-gray-800 transition-colors duration-300">
                    <h3 className="text-2xl lg:text-3xl font-black bg-gradient-to-r from-gray-800 to-blue-900 group-hover:from-blue-600 group-hover:to-cyan-600 bg-clip-text text-transparent mb-4">
                      {useCase.title}
                    </h3>
                    <p className="text-base lg:text-lg text-gray-600 leading-relaxed group-hover:text-gray-700 backdrop-blur-sm">
                      {useCase.description}
                    </p>
                  </div>

                  {/* Smaller Hover Sparkle */}
                  <div className="absolute top-4 right-4 w-4 h-4 bg-gradient-to-r from-white to-transparent rounded-full opacity-0 group-hover:opacity-75 transition-all duration-500 bg-clip-text mix-blend-screen blur-xs animate-ping"></div>
                  
                  {/* Smaller Bottom Gradient Bar */}
                  <div className={`absolute bottom-0 left-0 h-1.5 bg-gradient-to-r ${useCase.gradient} opacity-70 group-hover:opacity-90 transition-opacity duration-300`}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default UseCasesSection;
