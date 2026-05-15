import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Save, ArrowLeft, Eye, EyeOff, Trash2, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";
import { Button } from "../components/ui/button";
import { UploadHeader } from "../components/UploadHeader";
import { useAuth } from "../context/AuthContext";

interface ProfilePageProps {
  // Remove the onNavigateBack prop since we'll handle navigation internally
}

interface PopupModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  showConfirm?: boolean;
  onConfirm?: () => void;
}

const PopupModal = ({ isOpen, onClose, type, title, message, showConfirm, onConfirm }: PopupModalProps) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircle className="w-12 h-12 text-green-500" />;
      case 'error': return <XCircle className="w-12 h-12 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-12 h-12 text-yellow-500" />;
      case 'info': return <Info className="w-12 h-12 text-blue-500" />;
    }
  };

  const getButtonColor = () => {
    switch (type) {
      case 'success': return 'bg-green-600 hover:bg-green-700';
      case 'error': return 'bg-red-600 hover:bg-red-700';
      case 'warning': return 'bg-yellow-600 hover:bg-yellow-700';
      case 'info': return 'bg-blue-600 hover:bg-blue-700';
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl animate-scale-in pointer-events-auto">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            {getIcon()}
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-gray-600 mb-6">{message}</p>
          
          <div className="flex gap-3 justify-center">
            {showConfirm ? (
              <>
                <Button variant="outline" onClick={onClose}>Cancel</Button>
                <Button onClick={onConfirm} className={getButtonColor()}>
                  Confirm
                </Button>
              </>
            ) : (
              <Button onClick={onClose} className={getButtonColor()}>OK</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export function ProfilePage({}: ProfilePageProps) {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    profilePicture: "",
  });

  // Check authentication and load profile picture
  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    } else if (user) {
      // Update profile data with user info
      setProfileData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePicture: "",
      });
      
      // Load existing profile picture if available
      if (user.hasProfilePicture) {
        setPreviewImage(`http://localhost:5000/api/profile-picture/${user.id}`);
      }
    }
  }, [user, isLoading, navigate]);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordVisibility, setPasswordVisibility] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    label: 'Very Weak',
    suggestions: [] as string[]
  });

  const [modal, setModal] = useState({
    isOpen: false,
    type: 'success' as 'success' | 'error' | 'warning' | 'info',
    title: '',
    message: '',
    showConfirm: false,
    onConfirm: () => {}
  });

  // Modal helper functions
  const showSuccess = (title: string, message: string) => {
    setModal({
      isOpen: true,
      type: 'success',
      title,
      message,
      showConfirm: false,
      onConfirm: () => {}
    });
  };

  const showError = (title: string, message: string) => {
    setModal({
      isOpen: true,
      type: 'error',
      title,
      message,
      showConfirm: false,
      onConfirm: () => {}
    });
  };

  const showConfirmation = (title: string, message: string, onConfirm: () => void) => {
    setModal({
      isOpen: true,
      type: 'warning',
      title,
      message,
      showConfirm: true,
      onConfirm
    });
  };

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleNavigateBack = () => {
    navigate('/upload');
  };

  const handleProfileClick = () => {
    // Already on profile page, do nothing or show a menu
  };

  const [previewImage, setPreviewImage] = useState<string>("");

  const [emailError, setEmailError] = useState<string>("");

  const handleInputChange = (field: string, value: string) => {
    setProfileData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Real-time email validation
    if (field === 'email') {
      const error = validateEmail(value);
      setEmailError(error || "");
    }
  };

  const calculatePasswordStrength = (password: string) => {
    let score = 0;
    const suggestions: string[] = [];

    if (password.length >= 8) score += 1;
    else suggestions.push('Use at least 8 characters');

    if (/[a-z]/.test(password)) score += 1;
    else suggestions.push('Add lowercase letters');

    if (/[A-Z]/.test(password)) score += 1;
    else suggestions.push('Add uppercase letters');

    if (/\d/.test(password)) score += 1;
    else suggestions.push('Add numbers');

    if (/[^a-zA-Z\d]/.test(password)) score += 1;
    else suggestions.push('Add special characters');

    const strengthLevels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];

    return {
      score,
      label: strengthLevels[score] || 'Very Weak',
      suggestions
    };
  };

  const handlePasswordChange = (field: string, value: string) => {
    setPasswords((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Calculate password strength for new password
    if (field === 'newPassword') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const togglePasswordVisibility = (field: string) => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [field]: !prev[field as keyof typeof prev],
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        setPreviewImage(base64String);
        
        // Upload to backend
        try {
          const response = await fetch('http://localhost:5000/api/profile-picture', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              profilePicture: base64String,
            }),
            credentials: 'include',
          });

          const result = await response.json();

          if (response.ok) {
            showSuccess("Picture Updated", "Profile picture updated successfully!");
          } else {
            showError("Upload Failed", result.error || "Failed to update profile picture.");
          }
        } catch (error) {
          showError("Network Error", "Failed to update profile picture. Please check your connection and try again.");
          console.error("Profile picture update error:", error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const validateEmail = (email: string): string | undefined => {
    if (!email) return 'Email is required';
    
    // Use the same strict email validation as backend
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    
    // Additional check for TLD length (same as backend)
    const domain = email.split('@')[1]?.toLowerCase();
    const domainParts = domain?.split('.');
    const tld = domainParts?.[domainParts.length - 1];
    
    if (!tld || tld.length < 2) {
      return 'Please enter a valid email address with a proper domain';
    }
    
    return undefined;
  };

  const handleSaveProfile = async () => {
    // Validate email before submitting
    const emailError = validateEmail(profileData.email);
    if (emailError) {
      showError("Invalid Email", emailError);
      return;
    }

    // Validate required fields
    if (!profileData.firstName.trim() || !profileData.lastName.trim()) {
      showError("Missing Information", "First name and last name are required.");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          email: profileData.email,
        }),
        credentials: 'include',
      });

      const result = await response.json();

      if (response.ok) {
        showSuccess("Profile Updated", "Your profile information has been updated successfully!");
        // Update the auth context with new user data if needed
      } else {
        showError("Update Failed", result.error || "Failed to update profile information.");
      }
    } catch (error) {
      showError("Network Error", "Failed to update profile. Please check your connection and try again.");
      console.error("Profile update error:", error);
    }
  };

  const handleChangePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      showError("Password Mismatch", "New passwords don't match! Please ensure both password fields are identical.");
      return;
    }

    // Check if new password is same as current password
    if (passwords.newPassword === passwords.currentPassword) {
      showError("Invalid Password", "New password must be different from your current password!");
      return;
    }

    // Check password strength
    if (passwordStrength.score < 3) {
      showError("Weak Password", "Password is too weak. Please follow the suggestions to improve it.");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
          confirmPassword: passwords.confirmPassword,
        }),
        credentials: 'include',
      });

      const result = await response.json();

      if (response.ok) {
        showSuccess("Password Changed", "Your password has been changed successfully!");
        setPasswords({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordStrength({
          score: 0,
          label: 'Very Weak',
          suggestions: []
        });
      } else {
        if (result.suggestions) {
          showError("Password Change Failed", `${result.error}\n\nSuggestions:\n${result.suggestions.join('\n')}`);
        } else {
          showError("Password Change Failed", result.error || "Failed to change password.");
        }
      }
    } catch (error) {
      showError("Network Error", "Failed to change password. Please check your connection and try again.");
      console.error("Password change error:", error);
    }
  };

  const handleRemoveProfilePicture = async () => {
    showConfirmation(
      "Remove Profile Picture",
      "Are you sure you want to remove your profile picture? This action cannot be undone.",
      async () => {
        try {
          const response = await fetch('http://localhost:5000/api/profile-picture', {
            method: 'DELETE',
            credentials: 'include',
          });

          const result = await response.json();

          if (response.ok) {
            setPreviewImage("");
            showSuccess("Picture Removed", "Profile picture removed successfully!");
            // Optionally refresh the page or update auth context
          } else {
            showError("Removal Failed", result.error || "Failed to remove profile picture.");
          }
        } catch (error) {
          showError("Network Error", "Failed to remove profile picture. Please check your connection and try again.");
          console.error("Profile picture removal error:", error);
        }
        closeModal(); // Close the confirmation modal
      }
    );
  };

  const getInitials = () => {
    return `${profileData.firstName.charAt(0)}${profileData.lastName.charAt(0)}`.toUpperCase();
  };

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-100 via-blue-100 to-cyan-100">
      <style>{`
        @keyframes scale-in {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
      
      <UploadHeader onProfileClick={handleProfileClick} />
      
      {/* Popup Modal */}
      <PopupModal
        isOpen={modal.isOpen}
        onClose={closeModal}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        showConfirm={modal.showConfirm}
        onConfirm={modal.onConfirm}
      />
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl mx-auto">
          {/* Back Button */}
          <button
            onClick={handleNavigateBack}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl mb-4">Profile Settings</h1>
            <p className="text-xl text-gray-600">
              Manage your account information and preferences
            </p>
          </div>

          {/* Profile Picture Section */}
          <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
            <h2 className="text-2xl mb-6">Profile Picture</h2>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-semibold">
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials()
                  )}
                </div>
                <label
                  htmlFor="profile-picture"
                  className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors shadow-lg"
                >
                  <Camera className="w-5 h-5 text-white" />
                  <input
                    id="profile-picture"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
              <div className="text-center md:text-left">
                <p className="text-gray-700 mb-4">
                  Upload a new profile picture
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('profile-picture')?.click()}
                    className="gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    Change Picture
                  </Button>
                  {(previewImage || user?.hasProfilePicture) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveProfilePicture}
                      className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove Picture
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Personal Information Section */}
          <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
            <h2 className="text-2xl mb-6">Personal Information</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={profileData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={profileData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent ${
                    emailError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'
                  }`}
                />
                {emailError && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <XCircle className="w-4 h-4 mr-1" />
                    {emailError}
                  </p>
                )}
              </div>
              <div className="pt-4">
                <Button onClick={handleSaveProfile} className="gap-2">
                  <Save className="w-4 h-4" />
                  Save Changes
                </Button>
              </div>
            </div>
          </div>

          {/* Password Section */}
          <div className="bg-white rounded-2xl shadow-md p-8">
            <h2 className="text-2xl mb-6">Change Password</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={passwordVisibility.currentPassword ? "text" : "password"}
                    value={passwords.currentPassword}
                    onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("currentPassword")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {passwordVisibility.currentPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={passwordVisibility.newPassword ? "text" : "password"}
                    value={passwords.newPassword}
                    onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("newPassword")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {passwordVisibility.newPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                
                {/* Password Suggestions */}
                {passwords.newPassword && passwordStrength.suggestions.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-600 mb-1">Suggestions to improve:</p>
                    <ul className="text-xs text-gray-500 space-y-1">
                      {passwordStrength.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-center">
                          <span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={passwordVisibility.confirmPassword ? "text" : "password"}
                    value={passwords.confirmPassword}
                    onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("confirmPassword")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {passwordVisibility.confirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                
                {/* Password Match Indicator */}
                {passwords.confirmPassword && passwords.newPassword && (
                  <div className="mt-2">
                    {passwords.confirmPassword === passwords.newPassword ? (
                      <p className="text-sm text-green-600 flex items-center">
                        <Save className="w-4 h-4 mr-1" />
                        Passwords match
                      </p>
                    ) : (
                      <p className="text-sm text-red-600 flex items-center">
                        <Eye className="w-4 h-4 mr-1" />
                        Passwords do not match
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="pt-4">
                <Button 
                  onClick={handleChangePassword}
                  variant="outline"
                  disabled={!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword}
                >
                  Update Password
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ProfilePage;