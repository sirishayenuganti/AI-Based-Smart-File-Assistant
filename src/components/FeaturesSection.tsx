import { FileSearch, Brain, Zap, Shield, TrendingUp, FolderOpen, Database, Search, Sparkles, Lock, Activity } from "lucide-react";
import { Card } from "./ui/card";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Understanding",
    description: "Advanced natural language processing that understands context and intent behind your queries.",
  },
  {
    icon: Database,
    title: "Multi-Document Search",
    description: "Search across multiple documents simultaneously and get consolidated results instantly.",
  },
  {
    icon: Sparkles,
    title: "Lightning Fast Extraction",
    description: "Extract information from documents in seconds, not hours. Save valuable time.",
  },
  {
    icon: Lock,
    title: "Secure & Private",
    description: "Your documents are encrypted and processed securely. We never store your sensitive data.",
  },
  {
    icon: Activity,
    title: "Smart Insights",
    description: "Get intelligent insights and summaries from your documents automatically.",
  },
  {
    icon: FolderOpen,
    title: "Smart Organization",
    description: "Automatically categorize and organize your documents for easy retrieval and management.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-16 md:py-24 bg-gradient-to-b from-blue-50 to-emerald-50">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-gray-800 to-blue-900 bg-clip-text text-transparent">
            Powerful Features
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Everything you need to query, extract, and understand information from your documents efficiently.
          </p>
        </div>
        
        {/* LINE-BY-LINE FEATURES - REDUCED SIZES */}
        <div className="space-y-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index} 
                className="flex items-center gap-6 p-6 bg-white/80 backdrop-blur-xl rounded-2xl border border-blue-200 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group"
              >
                {/* SMALLER ICONS */}
                <div className="w-16 h-16 bg-gradient-to-br group-hover:from-blue-500 group-hover:to-emerald-500 from-blue-400 to-cyan-400 rounded-xl flex items-center justify-center shadow-xl border-2 border-white flex-shrink-0 group-hover:scale-105 transition-all duration-300">
                  <Icon className="w-8 h-8 text-white drop-shadow-md" />
                </div>
                
                {/* SMALLER TEXT */}
                <div className="flex-1">
                  <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                    {feature.description}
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

export default FeaturesSection;
