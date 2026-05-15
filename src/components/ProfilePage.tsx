// Keep ALL your existing imports and logic functions exactly the same until the return statement
// ... (all your useState, useEffect, handlers stay IDENTICAL)

// Replace ONLY the return JSX with this NEW DESIGN:
return (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-100/50">
    <style>{`
      @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
      @keyframes glow { 0%, 100% { box-shadow: 0 20px 40px rgba(99, 102, 241, 0.3); } 50% { box-shadow: 0 20px 60px rgba(99, 102, 241, 0.6); } }
      .float-animation { animation: float 6s ease-in-out infinite; }
      .glow-effect { animation: glow 3s ease-in-out infinite; }
    `}</style>
    
    <UploadHeader onProfileClick={handleProfileClick} />
    
    <PopupModal /* ... your existing modal props ... */ />
    
    <div className="container mx-auto px-4 py-16 md:py-24">
      <div className="max-w-4xl mx-auto">
        
        {/* Animated Back Button */}
        <button
          onClick={handleNavigateBack}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/50 hover:bg-white/90 transition-all duration-300 shadow-xl mb-12 float-animation"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700" />
          <span className="font-medium text-slate-800">Back to Dashboard</span>
        </button>

        {/* Floating Header */}
        <div className="text-center mb-20 float-animation">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent mb-6">
            <div className="w-3 h-3 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full glow-effect"></div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight">Profile</h1>
          </div>
          <p className="text-xl md:text-2xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Customize your account with a personal touch ✨
          </p>
        </div>

        {/* Profile Picture - Glassmorphism */}
        <div className="bg-white/20 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-10 mb-10 glow-effect">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-8 text-center">👤 Avatar Studio</h2>
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="relative group">
              <div className={`w-40 h-40 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/50 group-hover:scale-105 transition-all duration-500 ${previewImage ? '' : 'bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 flex items-center justify-center text-white text-4xl font-black shadow-2xl'}`}>
                {previewImage ? (
                  <img src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  getInitials()
                )}
              </div>
              <label
                htmlFor="profile-picture"
                className="absolute -bottom-3 -right-3 w-14 h-14 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-2xl cursor-pointer hover:scale-110 hover:shadow-emerald-500/25 transition-all duration-300 border-4 border-white/50"
              >
                <Camera className="w-7 h-7 text-white drop-shadow-lg" />
                <input id="profile-picture" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
            <div className="text-center lg:text-left flex-1">
              <p className="text-slate-700 text-lg mb-6 opacity-90">Show your personality with a custom avatar</p>
              <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                <Button
                  variant="ghost"
                  size="lg"
                  className="bg-white/60 backdrop-blur-sm border-white/50 hover:bg-white/80 px-8 py-3 rounded-2xl font-semibold shadow-lg"
                  onClick={() => document.getElementById('profile-picture')?.click()}
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Update Avatar
                </Button>
                {(previewImage || user?.hasProfilePicture) && (
                  <Button
                    variant="ghost"
                    size="lg"
                    className="bg-rose-100/60 hover:bg-rose-200/80 border-rose-200/60 text-rose-700 hover:text-rose-900 px-8 py-3 rounded-2xl font-semibold shadow-lg"
                    onClick={handleRemoveProfilePicture}
                  >
                    <Trash2 className="w-5 h-5 mr-2" />
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Personal Info - Split Cards */}
        <div className="grid lg:grid-cols-2 gap-8 mb-10">
          <div className="bg-white/20 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-10 glow-effect">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-8">✏️ Personal Info</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">First Name</label>
                  <input
                    type="text"
                    value={profileData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    className="w-full px-6 py-4 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 focus:border-transparent shadow-inner transition-all duration-300 text-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Last Name</label>
                  <input
                    type="text"
                    value={profileData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    className="w-full px-6 py-4 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 focus:border-transparent shadow-inner transition-all duration-300 text-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Email Address</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className={`w-full px-6 py-4 bg-white/70 backdrop-blur-sm border rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 shadow-inner transition-all duration-300 text-lg ${
                    emailError ? 'border-rose-300 focus:ring-rose-500/50' : 'border-white/50'
                  }`}
                />
                {emailError && (
                  <p className="mt-3 text-sm text-rose-600 flex items-center font-medium">
                    <XCircle className="w-4 h-4 mr-2" />
                    {emailError}
                  </p>
                )}
              </div>
              <Button 
                onClick={handleSaveProfile} 
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 px-12 py-5 rounded-2xl text-xl font-bold shadow-2xl hover:shadow-indigo-500/25 transition-all duration-300"
              >
                <Save className="w-6 h-6 mr-3" />
                Save Profile
              </Button>
            </div>
          </div>

          {/* Password Card */}
          <div className="bg-white/20 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-10 glow-effect lg:row-span-2">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-8">🔐 Security</h2>
            {/* Your existing password inputs with new styling - keep logic same */}
            <div className="space-y-5">
              {/* Current Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Current Password</label>
                <div className="relative">
                  <input
                    type={passwordVisibility.currentPassword ? "text" : "password"}
                    value={passwords.currentPassword}
                    onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                    className="w-full px-6 py-4 pr-14 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 focus:border-transparent shadow-inner text-lg"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("currentPassword")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 p-1 rounded-xl transition-all hover:bg-white/50"
                  >
                    {passwordVisibility.currentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              {/* New Password + Strength */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">New Password</label>
                <div className="relative">
                  <input
                    type={passwordVisibility.newPassword ? "text" : "password"}
                    value={passwords.newPassword}
                    onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                    className="w-full px-6 py-4 pr-14 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-transparent shadow-inner text-lg"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("newPassword")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 p-1 rounded-xl transition-all hover:bg-white/50"
                  >
                    {passwordVisibility.newPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {passwords.newPassword && (
                  <div className="mt-4 p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-2xl border border-emerald-200/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-slate-800">Strength: {passwordStrength.label}</span>
                      <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            passwordStrength.score === 5 ? 'bg-emerald-500' :
                            passwordStrength.score >= 3 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                    {passwordStrength.suggestions.slice(0, 2).map((suggestion, idx) => (
                      <p key={idx} className="text-xs text-slate-600 flex items-start gap-2 mt-1">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full mt-1.5 flex-shrink-0"></span>
                        {suggestion}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Confirm Password</label>
                <div className="relative">
                  <input
                    type={passwordVisibility.confirmPassword ? "text" : "password"}
                    value={passwords.confirmPassword}
                    onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                    className="w-full px-6 py-4 pr-14 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 focus:border-transparent shadow-inner text-lg"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("confirmPassword")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 p-1 rounded-xl transition-all hover:bg-white/50"
                  >
                    {passwordVisibility.confirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {passwords.confirmPassword && passwords.newPassword !== undefined && (
                  <div className={`mt-3 p-3 rounded-2xl text-sm font-semibold flex items-center gap-2 ${
                    passwords.confirmPassword === passwords.newPassword 
                      ? 'bg-emerald-100/60 border-emerald-200/60 text-emerald-800 border' 
                      : 'bg-rose-100/60 border-rose-200/60 text-rose-800 border'
                  }`}>
                    {passwords.confirmPassword === passwords.newPassword ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Passwords match perfectly
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5" />
                        Passwords don't match
                      </>
                    )}
                  </div>
                )}
              </div>

              <Button 
                onClick={handleChangePassword}
                variant="outline"
                disabled={!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword}
                className="w-full bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white px-8 py-5 rounded-2xl text-xl font-bold shadow-2xl border-2 border-slate-700/50 hover:shadow-slate-900/25 transition-all duration-300 mt-2"
              >
                🔐 Update Password Security
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
