return (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/30 to-indigo-900/50 overflow-hidden relative">
    {/* Animated Background Particles */}
    <div className="absolute inset-0 opacity-20">
      <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '0s'}}></div>
      <div className="absolute top-60 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      <div className="absolute bottom-40 left-1/2 transform -translate-x-1/2 w-80 h-80 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-full blur-3xl animate-bounce" style={{animationDelay: '4s'}}></div>
    </div>

    <UploadHeader onProfileClick={handleProfileClick} />
    
    <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
      <div className="max-w-5xl mx-auto">
        
        {/* Neon Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-4 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-500 bg-clip-text text-transparent mb-8">
            <div className="w-4 h-4 bg-gradient-to-r from-emerald-400 to-blue-400 rounded-full animate-ping"></div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight">File Portal</h1>
            <div className="w-4 h-4 bg-gradient-to-r from-emerald-400 to-blue-400 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
          </div>
          <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto leading-relaxed backdrop-blur-sm">
            Drag your documents into the portal. AI processes instantly ⚡
          </p>
        </div>

        {/* Magnetic Upload Portal */}
        <div className={`group relative border-4 border-dashed rounded-4xl p-16 md:p-24 text-center transition-all duration-500 backdrop-blur-xl ${
          isDragging
            ? "border-emerald-400/80 bg-emerald-500/5 shadow-4xl shadow-emerald-500/25 scale-105"
            : "border-white/20 bg-white/5 hover:border-white/40 shadow-2xl hover:shadow-4xl hover:shadow-indigo-500/20"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        >
          {/* Portal Ring Effect */}
          <div className={`absolute inset-0 rounded-4xl bg-gradient-to-r from-emerald-400 via-blue-500 to-purple-500 opacity-20 blur-xl transition-all group-hover:opacity-30 group-hover:scale-105 ${isDragging ? 'animate-ping' : ''}`}></div>
          
          <div className="relative z-10 flex flex-col items-center space-y-6">
            <div className={`w-28 h-28 ${isDragging ? 'bg-emerald-500/20 border-4 border-emerald-400' : 'bg-white/10 border-2 border-white/30'} rounded-3xl flex items-center justify-center shadow-2xl backdrop-blur-xl group-hover:scale-110 transition-all duration-300`}>
              <Upload className={`w-14 h-14 ${isDragging ? 'text-emerald-400 drop-shadow-lg' : 'text-white/70 group-hover:text-white'}`} />
            </div>
            
            <div className="space-y-3">
              <p className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-slate-200 to-slate-100 bg-clip-text text-transparent">
                {isDragging ? "Drop Files Here!" : "Drag & Drop Files"}
              </p>
              <p className="text-slate-400 text-lg">or click to browse</p>
              
              <label htmlFor="file-upload" className="block">
                <Button 
                  type="button" 
                  size="lg"
                  className={`px-12 py-6 rounded-3xl font-bold text-lg bg-white/10 backdrop-blur-sm border-2 border-white/30 hover:bg-white/20 hover:border-white/50 shadow-2xl hover:shadow-emerald-500/20 transition-all duration-300 ${isDragging ? 'bg-emerald-500/20 border-emerald-400 !important' : ''}`}
                >
                  <span className="mr-3">📁</span>
                  Browse Documents
                </Button>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt,.html,.htm"
                  className="hidden"
                  onChange={handleFileInput}
                />
              </label>
            </div>
            
            <p className="text-sm text-slate-500 backdrop-blur-sm px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
              PDF, Word (.doc, .docx), Text (.txt), HTML • Max 50MB per file
            </p>
          </div>
        </div>

        {/* 3D File Cards */}
        {files.length > 0 && (
          <div className="mt-16">
            <div className="inline-flex items-center gap-3 bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent mb-8 text-3xl font-bold">
              Processing Queue <span className="text-lg text-slate-400">({files.length} files)</span>
            </div>
            
            <div className="space-y-4">
              {files.map((file) => (
                <div key={file.id} className="group relative bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 hover:bg-white/20 hover:shadow-4xl hover:shadow-emerald-500/20 hover:-translate-y-2 transition-all duration-500 shadow-2xl">
                  
                  {/* File Icon with Glow */}
                  <div className="absolute -left-4 top-6 w-16 h-16 bg-gradient-to-br from-slate-200/50 to-slate-300/30 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-2xl border-2 border-white/20 group-hover:scale-110 transition-all">
                    <div className="text-2xl">{getFileIcon(file.name)}</div>
                  </div>

                  {/* File Info */}
                  <div className="pl-20 flex-1 min-w-0">
                    <p className="font-bold text-xl text-white truncate group-hover:text-emerald-100 transition-colors">{file.name}</p>
                    <div className="text-slate-300 text-sm space-y-1 mt-1">
                      <p>{formatFileSize(file.size)}</p>
                      {file.chunks_created && <p><span className="text-emerald-400">Chunks:</span> {file.chunks_created}</p>}
                      {file.processing_time && <p><span className="text-blue-400">Time:</span> {file.processing_time}s</p>}
                      {file.total_text_length && <p><span className="text-purple-400">Text:</span> {file.total_text_length.toLocaleString()} chars</p>}
                    </div>
                  </div>

                  {/* Dynamic Progress Ring */}
                  <div className="flex items-center gap-4 ml-4">
                    <div className="relative">
                      {/* Status Ring */}
                      <svg className="w-16 h-16" viewBox="0 0 36 36">
                        <path 
                          className="text-slate-800/50" 
                          fill="none" 
                          strokeWidth="3" 
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path 
                          className={
                            file.status === "completed" ? "text-emerald-500" :
                            file.status === "processing" ? "text-orange-500" :
                            file.status === "uploading" ? "text-blue-500" : "text-red-500"
                          }
                          fill="none" 
                          strokeWidth="3" 
                          strokeLinecap="round"
                          strokeDasharray={`${file.progress}, 100`}
                          strokeDashoffset="25"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      
                      {/* Status Icon */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        {file.status === "uploading" && (
                          <div className="w-6 h-6 border-3 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {file.status === "processing" && (
                          <div className="w-7 h-7 border-3 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {file.status === "completed" && (
                          <CheckCircle className="w-8 h-8 text-emerald-500 drop-shadow-lg" />
                        )}
                        {file.status === "error" && (
                          <X className="w-8 h-8 text-red-500 drop-shadow-lg" />
                        )}
                      </div>
                    </div>

                    {/* Status Text */}
                    <div className="text-right">
                      <p className={`font-bold text-lg ${
                        file.status === "completed" ? "text-emerald-400" :
                        file.status === "processing" ? "text-orange-400" :
                        file.status === "uploading" ? "text-blue-400" : "text-red-400"
                      }`}>
                        {file.status === "uploading" && `${file.progress}%`}
                        {file.status === "processing" && "Processing..."}
                        {file.status === "completed" && "Ready!"}
                        {file.status === "error" && "Failed"}
                      </p>
                      {file.error && (
                        <p className="text-red-300 text-sm mt-1">{file.error}</p>
                      )}
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFile(file.id)}
                      className="p-2 hover:bg-red-500/20 hover:text-red-300 rounded-2xl transition-all group-hover:scale-110"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Neon Continue Button */}
            <div className="flex justify-center mt-12">
              <Button
                size="lg"
                className="group text-xl px-16 py-8 rounded-4xl font-black bg-gradient-to-r from-emerald-500 via-blue-600 to-purple-600 hover:from-emerald-600 hover:via-blue-700 hover:to-purple-700 shadow-2xl hover:shadow-emerald-500/50 text-white backdrop-blur-sm border-2 border-white/20 hover:border-white/40 transform hover:-translate-y-2 transition-all duration-500 flex items-center gap-4 text-2xl"
                disabled={files.some((f) => f.status === "uploading" || f.status === "processing")}
                onClick={handleContinueToQuery}
              >
                <span className="w-6 h-6 bg-white/20 rounded-xl backdrop-blur-sm flex items-center justify-center group-hover:bg-white/40 transition-all">🚀</span>
                ENTER AI DIMENSION
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);
