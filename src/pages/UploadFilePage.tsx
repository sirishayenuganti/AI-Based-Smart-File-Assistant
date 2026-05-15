import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, File, X, CheckCircle, FileText, FileType } from "lucide-react";
import { Button } from "../components/ui/button";
import { UploadHeader } from "../components/UploadHeader";
import { useAuth } from "../context/AuthContext";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: "uploading" | "processing" | "completed" | "error";
  progress: number;
  error?: string;
  chunks_created?: number;
  processing_time?: number;
  total_text_length?: number;
}

interface UploadFilePageProps {
  // Remove the onProfileClick prop since we'll handle navigation internally
}

export function UploadFilePage({}: UploadFilePageProps) {
  // All hooks must be called first, before any conditional returns
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  // Check authentication
  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  const handleProfileClick = () => {
    navigate('/profile');
  };

  const handleContinueToQuery = () => {
    navigate('/query');
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      processFiles(selectedFiles);
    }
  }, []);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  const processFiles = async (fileList: File[]) => {
    const newFiles: UploadedFile[] = fileList.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      status: "uploading" as const,
      progress: 25,
    }));

    setFiles((prev) => [...prev, ...newFiles]);

    // Process files sequentially (removed parallel processing)
    for (const newFile of newFiles) {
      const originalFile = fileList.find(f => f.name === newFile.name);
      if (!originalFile) continue;

      await processSingleFile(newFile, originalFile);
    }
  };

  const processSingleFile = async (newFile: UploadedFile, originalFile: File) => {
    try {
      // Update progress to show upload starting
      setFiles((prev) =>
        prev.map((f) =>
          f.id === newFile.id ? { ...f, progress: 50 } : f
        )
      );

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', originalFile);

      // Update status to processing
      setFiles((prev) =>
        prev.map((f) =>
          f.id === newFile.id ? { ...f, status: "processing" as const, progress: 75 } : f
        )
      );

      // Upload and process file
      const response = await fetch('http://localhost:5000/api/upload-file', {
        method: 'POST',
        body: formData,
        credentials: 'include', // Include session cookies
      });

      let result;
      try {
        result = await response.json();
      } catch (jsonError) {
        // If JSON parsing fails, get the text response for debugging
        const textResponse = await response.text();
        console.error('JSON parsing failed. Response text:', textResponse);
        throw new Error(`Server returned invalid JSON. Status: ${response.status}, Response: ${textResponse.substring(0, 200)}`);
      }

      if (result.success) {
        // Update file with success status and processing info
        setFiles((prev) =>
          prev.map((f) =>
            f.id === newFile.id
              ? {
                  ...f,
                  status: "completed" as const,
                  progress: 100,
                  chunks_created: result.file_info.chunks_created,
                  processing_time: result.file_info.processing_time,
                  total_text_length: result.file_info.total_text_length,
                }
              : f
          )
        );
      } else {
        // Update file with error status
        setFiles((prev) =>
          prev.map((f) =>
            f.id === newFile.id
              ? {
                  ...f,
                  status: "error" as const,
                  progress: 0,
                  error: result.error || 'Processing failed',
                }
              : f
          )
        );
      }
    } catch (error) {
      // Handle network or other errors
      setFiles((prev) =>
        prev.map((f) =>
          f.id === newFile.id
            ? {
                ...f,
                status: "error" as const,
                progress: 0,
                error: error instanceof Error ? error.message : 'Upload failed',
              }
            : f
        )
      );
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (ext === "pdf") return <FileText className="w-8 h-8 text-red-600" />;
    if (ext === "doc" || ext === "docx") return <FileType className="w-8 h-8 text-blue-600" />;
    if (ext === "txt") return <FileText className="w-8 h-8 text-gray-600" />;
    if (ext === "html" || ext === "htm") return <FileType className="w-8 h-8 text-orange-600" />;
    return <File className="w-8 h-8 text-gray-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-100 via-blue-100 to-cyan-100">
      <UploadHeader onProfileClick={handleProfileClick} />
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl mb-4">Upload Your Documents</h1>
            <p className="text-xl text-gray-600">
              Upload your PDF, Word, Text, or HTML files to start querying
            </p>
          </div>

          {/* Upload Area */}
          <div
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
              isDragging
                ? "border-blue-600 bg-blue-50"
                : "border-gray-300 bg-white"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                <Upload className="w-10 h-10 text-blue-600" />
              </div>
              <div>
                <p className="text-xl mb-2">
                  Drag and drop your files here
                </p>
                <p className="text-gray-500 mb-4">or</p>
                <label htmlFor="file-upload">
                  <Button type="button" onClick={() => document.getElementById('file-upload')?.click()}>
                    Browse Files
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
              <p className="text-sm text-gray-500">
                Supports: PDF, Word (.doc, .docx), Text (.txt), HTML
              </p>
            </div>
          </div>

          {/* Uploaded Files List */}
          {files.length > 0 && (
            <div className="mt-8 space-y-4">
              <h2 className="text-2xl mb-4">Uploaded Files ({files.length})</h2>
              <div className="space-y-3">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="bg-white rounded-xl p-4 shadow-md border border-gray-100 flex items-center gap-4"
                  >
                    <div className="flex-shrink-0">
                      {getFileIcon(file.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{file.name}</p>
                      <div className="text-sm text-gray-500 space-y-1">
                        <p>{formatFileSize(file.size)}</p>
                        {file.chunks_created && (
                          <p>Chunks: {file.chunks_created}</p>
                        )}
                        {file.processing_time && (
                          <p>Processing time: {file.processing_time}s</p>
                        )}
                        {file.total_text_length && (
                          <p>Text length: {file.total_text_length.toLocaleString()} chars</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {file.status === "uploading" && (
                        <div className="flex items-center gap-2 text-blue-600">
                          <div className="w-16 h-2 bg-blue-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-600 transition-all duration-300 ease-out"
                              style={{ width: `${file.progress}%` }}
                            ></div>
                          </div>
                          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-sm">Uploading...</span>
                        </div>
                      )}
                      {file.status === "processing" && (
                        <div className="flex items-center gap-2 text-orange-600">
                          <div className="w-16 h-2 bg-orange-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-orange-600 transition-all duration-300 ease-out animate-pulse"
                              style={{ width: `${file.progress}%` }}
                            ></div>
                          </div>
                          <div className="w-5 h-5 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-sm">Processing...</span>
                        </div>
                      )}
                      {file.status === "completed" && (
                        <div className="flex items-center gap-2 text-green-600">
                          <div className="w-16 h-2 bg-green-100 rounded-full overflow-hidden">
                            <div className="h-full bg-green-600 w-full"></div>
                          </div>
                          <CheckCircle className="w-5 h-5" />
                          <span className="text-sm">Completed</span>
                        </div>
                      )}
                      {file.status === "error" && (
                        <div className="flex items-center gap-2 text-red-600">
                          <div className="w-16 h-2 bg-red-100 rounded-full overflow-hidden">
                            <div className="h-full bg-red-600 w-full"></div>
                          </div>
                          <X className="w-5 h-5" />
                          <span className="text-sm">Error: {file.error}</span>
                        </div>
                      )}
                      <button
                        onClick={() => removeFile(file.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Continue Button */}
              <div className="flex justify-center mt-8">
                <Button
                  size="lg"
                  className="text-lg px-12"
                  disabled={files.some((f) => f.status === "uploading" || f.status === "processing")}
                  onClick={handleContinueToQuery}
                >
                  Continue to Query
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default UploadFilePage;