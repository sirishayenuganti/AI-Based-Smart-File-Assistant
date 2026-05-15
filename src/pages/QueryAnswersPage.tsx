import { useState, useEffect } from "react";
import { Send, FileText, Bot, User, ExternalLink, FileSearch, Trash2, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

interface Message {
  id: string;
  type: "user" | "assistant";
  content: string;
  sources?: { document: string; chunk_index: number; content_preview: string }[];
  timestamp: Date;
}

interface ApiResponse {
  success: boolean;
  answer?: string;
  sources?: { document: string; chunk_index: number; content_preview: string }[];
  error?: string;
}

export function QueryAnswersPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState<string[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(true);
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  // Check authentication
  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  // Load chat history and documents on component mount
  useEffect(() => {
    if (user) {
      loadChatHistory();
      loadUserDocuments();
    }
  }, [user]);

  const loadUserDocuments = async () => {
    try {
      setIsLoadingDocuments(true);
      console.log('🔍 Loading user documents...');
      const response = await fetch('http://localhost:5000/api/user-documents', {
        credentials: 'include'
      });

      console.log('📡 Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('📋 Documents data:', data);
        
        if (data.success && data.documents) {
          console.log('✅ Setting documents:', data.documents);
          setUploadedDocuments(data.documents);
        } else {
          console.log('ℹ️ No documents found:', data.message);
        }
      } else {
        console.error('❌ Failed to load documents:', response.status);
      }
    } catch (error) {
      console.error('❌ Error loading user documents:', error);
    } finally {
      setIsLoadingDocuments(false);
    }
  };

  const loadChatHistory = async () => {
    try {
      setIsLoadingHistory(true);
      const response = await fetch('http://localhost:5000/api/chat-history', {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.messages) {
          const formattedMessages: Message[] = data.messages.map((msg: any, index: number) => ({
            id: `history_${index}`,
            type: msg.type === 'human' ? 'user' : 'assistant',
            content: msg.content,
            timestamp: new Date(msg.timestamp || Date.now()),
            sources: msg.sources || []
          }));
          setMessages(formattedMessages);
        }
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const clearChatHistory = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/chat-history', {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        setMessages([]);
      } else {
        console.error('Failed to clear chat history');
      }
    } catch (error) {
      console.error('Error clearing chat history:', error);
    }
  };

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-emerald-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue("");
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:5000/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          question: currentInput
        })
      });

      const data: ApiResponse = await response.json();

      if (data.success && data.answer) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: data.answer,
          sources: data.sources || [],
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Update uploaded documents list from sources (merge with existing)
        if (data.sources && data.sources.length > 0) {
          const newDocs = data.sources.map(source => source.document);
          setUploadedDocuments(prev => {
            const combined = [...prev, ...newDocs];
            return combined.filter((doc, index) => combined.indexOf(doc) === index);
          });
        }
      } else {
        // Handle error response
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: data.error || "Sorry, I encountered an error processing your question. Please try again.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: "Sorry, I'm having trouble connecting to the server. Please check your connection and try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-emerald-50 flex flex-col">
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl border-b border-blue-200/50 px-4 py-4 shadow-sm">
        <div className="w-full">
          <div className="flex items-center w-full">
            {/* Upload Page Button - Extreme Left */}
            <div className="flex-shrink-0">
              <Button 
                variant="ghost" 
                className="gap-2 hover:bg-blue-50 border-blue-200 text-blue-700" 
                onClick={() => navigate('/upload')}
                title="Back to Upload"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Upload</span>
              </Button>
            </div>
            
            {/* Center Content */}
            <div className="flex items-center gap-3 flex-1 justify-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <FileSearch className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800 leading-tight">
                  AI File Assistant
                </h1>
                <p className="text-sm text-gray-600">
                  Ask questions about your documents
                </p>
              </div>
            </div>
            
            {/* Right Content */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <div className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-blue-200">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-700 font-medium">
                  {isLoadingDocuments ? (
                    <>
                      <div className="inline-block animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-1"></div>
                      Loading...
                    </>
                  ) : (
                    `${uploadedDocuments.length} docs`
                  )}
                </span>
              </div>
              {messages.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearChatHistory}
                  className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar with Documents - Fixed position */}
        <div className="w-72 bg-white/80 backdrop-blur-xl border-r border-blue-200/50 shadow-xl hidden lg:flex lg:flex-col">
          <div className="flex items-center justify-between p-4 border-b border-blue-100">
            <h2 className="text-lg font-semibold text-gray-800">Documents</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadUserDocuments}
              className="p-1 hover:bg-blue-50 text-blue-700"
              title="Refresh documents"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Scrollable document list */}
          <div className="flex-1 overflow-y-auto p-4">
            {isLoadingDocuments ? (
              <div className="text-center text-gray-500 py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-sm">Loading documents...</p>
              </div>
            ) : uploadedDocuments.length > 0 ? (
              <div className="space-y-2">
                {uploadedDocuments.map((doc, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 group-hover:text-blue-700 truncate">{doc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">
                <FileText className="w-16 h-16 mx-auto mb-4 text-blue-200" />
                <p className="text-sm font-medium">No documents uploaded yet</p>
                <p className="text-xs mt-1 text-gray-400">Upload documents to start querying</p>
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white/40 backdrop-blur-xl">
          {/* Messages - Scrollable area */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="container mx-auto max-w-4xl space-y-6">
              {isLoadingHistory ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600 font-medium">Loading chat history...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl text-white">
                    <Bot className="w-12 h-12" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Ready to help!</h3>
                  <p className="text-xl text-gray-600 max-w-md mx-auto leading-relaxed">
                    Ask me anything about your uploaded documents
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-4 ${
                      message.type === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.type === "assistant" && (
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                    )}

                    <div
                      className={`max-w-3xl p-6 rounded-3xl shadow-lg backdrop-blur-sm ${
                        message.type === "user"
                          ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white"
                          : "bg-white/80 border border-blue-200/50"
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap text-lg">{message.content}</p>

                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-6 pt-5 border-t border-blue-200/50">
                          <p className="text-sm font-semibold text-blue-700 mb-3">📚 Sources:</p>
                          <div className="space-y-3">
                            {message.sources.map((source, idx) => (
                              <div
                                key={idx}
                                className="p-4 bg-gradient-to-r from-blue-50 to-emerald-50 rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition-all"
                              >
                                <div className="flex items-center gap-2 text-sm text-blue-700 font-semibold mb-2 hover:text-blue-800 cursor-pointer">
                                  <ExternalLink className="w-4 h-4" />
                                  <span>{source.document}</span>
                                </div>
                                <p className="text-xs text-gray-600 italic bg-white/50 px-3 py-2 rounded-lg">
                                  "{source.content_preview}"
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {message.type === "user" && (
                      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                        {user?.hasProfilePicture ? (
                          <img
                            src={`http://localhost:5000/api/profile-picture/${user.id}`}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-sm font-bold">
                            {user ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() : 'U'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {isTyping && (
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div className="bg-white/80 border border-blue-200/50 rounded-3xl p-6 shadow-lg backdrop-blur-sm">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"></div>
                      <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                      <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Input Area - Sticky */}
          <div className="sticky bottom-0 bg-white/90 backdrop-blur-2xl border-t border-blue-200/50 shadow-2xl p-6">
            <div className="container mx-auto max-w-4xl">
              <div className="flex gap-4 items-end">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Ask a question about your documents..."
                  className="flex-1 px-6 py-4 bg-white/70 backdrop-blur-xl border border-blue-200 rounded-2xl focus:outline-none focus:ring-3 focus:ring-blue-500/30 focus:border-blue-300 shadow-lg text-lg placeholder-gray-500 transition-all duration-300"
                  disabled={isTyping}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isTyping}
                  className="w-16 h-16 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-xl hover:shadow-2xl rounded-2xl p-0 border-0"
                  size="lg"
                >
                  <Send className="w-6 h-6" />
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Press Enter to send, Shift + Enter for new line
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QueryAnswersPage;
