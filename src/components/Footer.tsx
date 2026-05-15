import { Github, Linkedin, Mail } from "lucide-react";

const socialLinks = [
  { icon: Linkedin, href: "https://www.linkedin.com/in/sirishayenuganti", label: "LinkedIn" },
  { icon: Github, href: "https://github.com/sirishayenuganti", label: "GitHub" },
  { icon: Mail, href: "mailto:sirishachowdary41@gmail.com", label: "Email" },
];

export function Footer() {
  return (
    <footer className="bg-gradient-to-r from-blue-50 via-cyan-50 to-emerald-50 text-gray-800 py-16 border-t border-blue-100">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center text-center mb-12">
          <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-800 to-blue-900 bg-clip-text text-transparent mb-6 max-w-2xl mx-auto leading-tight">
            AI-Based Smart File Assistant
          </h3>
          <p className="text-gray-600 mb-8 text-lg max-w-lg leading-relaxed backdrop-blur-sm">
            Revolutionizing document analysis with AI-powered contextual querying and efficient information extraction.
          </p>
          
          {/* YOUR REAL SOCIAL LINKS - Instagram REMOVED */}
          <div className="flex gap-4 p-4 bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-blue-200">
            {socialLinks.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 rounded-2xl flex items-center justify-center shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 hover:rotate-12 group"
                >
                  <Icon className="w-6 h-6 text-white drop-shadow-lg group-hover:scale-110 transition-transform" />
                </a>
              );
            })}
          </div>
        </div>
        
        <div className="pt-8 border-t border-blue-200 text-center text-gray-600 backdrop-blur-sm">
          <p className="text-lg font-medium">&copy; {new Date().getFullYear()} AI File Assistant. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
