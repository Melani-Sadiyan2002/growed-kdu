import React, { useState, useRef } from 'react';

export default function AdminAttendance() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Implement file upload logic here
    console.log('File to upload:', file);
    console.log('URL to import from:', urlInput);
    // Reset form
    setFile(null);
    setUrlInput('');
  };

  return (
    <div className="min-h-screen bg-gray-200">
      {/* Header */}
      <header className="bg-indigo-900 h-16 flex items-center px-8">
        <div className="container mx-auto max-w-3xl">
          <div className="bg-white rounded-full py-2 px-6 flex items-center">
            <div className="mr-2">
              <img src="/img/logo plain.png" alt="Book Icon" className="h-8 w-8" />
            </div>
            <div className="flex-1 text-center">
              <a href="/" className="text-xl font-bold hover:opacity-80 transition-opacity">Grow<span className="text-orange-500">ED</span> KDU</a>
            </div>
            <div className="flex space-x-2">
              <button className="text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <button className="bg-gray-700 text-white p-1 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="container mx-auto py-8 px-4">
        <h2 className="text-xl font-semibold mb-8 text-center">GrowED KDU - Attendance Management</h2>

        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8">
          {/* Intake selector */}
          <div className="mb-8">
            <div className="relative">
              <select 
                className="block appearance-none w-full bg-indigo-900 text-white py-3 px-4 pr-8 rounded-md cursor-pointer text-center"
              >
                <option>Select intake</option>
                <option>Intake 41</option>
                <option>Intake 42</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>

          {/* File upload area */}
          <div 
            className={`bg-gray-100 rounded-lg p-10 mb-6 flex flex-col items-center justify-center border-2 border-dashed ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="text-center">
                <p className="text-green-600 font-medium">File selected: {file.name}</p>
                <button 
                  className="mt-2 text-red-500 underline"
                  onClick={() => setFile(null)}
                >
                  Remove
                </button>
              </div>
            ) : (
              <>
                <div className="bg-blue-500 text-white p-4 rounded-full mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="mb-2 text-gray-700">Drag & drop your files</p>
                <p className="text-gray-500 text-sm text-center mb-4">or</p>
                <button 
                  className="bg-indigo-900 text-white px-4 py-2 rounded-md hover:bg-indigo-800"
                  onClick={handleButtonClick}
                >
                  Browse Files
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleChange} 
                  className="hidden" 
                />
              </>
            )}
          </div>

          <div className="flex items-center justify-center mb-6">
            <div className="border-t border-gray-300 flex-grow"></div>
            <span className="px-4 text-gray-500">or</span>
            <div className="border-t border-gray-300 flex-grow"></div>
          </div>

          {/* URL import */}
          <div className="mb-6">
            <p className="text-center font-medium mb-3">Import from URL</p>
            <input 
              type="text" 
              placeholder="Add the URL" 
              className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
            />
          </div>

          {/* Action buttons */}
          <div className="flex justify-end space-x-4">
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
              Cancel
            </button>
            <button 
              className="px-4 py-2 bg-indigo-900 text-white rounded-md hover:bg-indigo-800"
              onClick={handleSubmit}
            >
              Upload
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
