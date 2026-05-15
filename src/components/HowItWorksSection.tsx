import { Upload, Brain, FileCheck, Download, Search, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: Download,
    title: "Upload Your Documents",
    description: "Simply drag and drop your files. We support PDF, Word, Text, Html and more.",
    step: "01",
  },
  {
    icon: Brain,
    title: "Ask Questions",
    description: "Type your questions in natural language. Our AI understands context and intent.",
    step: "02",
  },
  {
    icon: CheckCircle,
    title: "Get Instant Answers",
    description: "Receive accurate answers with source references from your documents immediately.",
    step: "03",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-gradient-to-b from-blue-50 to-emerald-50">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-gray-800 to-blue-900 bg-clip-text text-transparent">
            How It Works
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed backdrop-blur-sm">
            Three simple steps to unlock the power of your documents
          </p>
        </div>
        
        {/* SMALLER LINE-BY-LINE BOXES */}
        <div className="space-y-6 max-w-3xl mx-auto">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div 
                key={index}
                className="flex items-start gap-4 p-4 lg:p-6 bg-white/80 backdrop-blur-xl rounded-2xl border border-blue-200 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
              >
                {/* SMALLER STEP NUMBER + ICON */}
                <div className="flex flex-col items-center gap-2 flex-shrink-0 pt-1">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg border-2 border-white flex-shrink-0 group-hover:scale-105 transition-all">
                    <span className="text-xl lg:text-2xl font-black text-white drop-shadow-md">{step.step}</span>
                  </div>
                  <Icon className="w-6 h-6 lg:w-7 lg:h-7 text-emerald-500 drop-shadow-sm group-hover:scale-105 transition-transform" />
                </div>
                
                {/* SMALLER CONTENT */}
                <div className="flex-1 pt-1">
                  <h3 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-lg lg:text-xl text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
