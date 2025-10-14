import React, { useState, useEffect, useRef } from 'react';

export default function AdminChats() {
  // State for active chat and list of chats
  const [activeChat, setActiveChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);

  // Mock data for chats - in a real app, this would come from an API
  useEffect(() => {
    // Simulated API call to fetch chats
    const mockChats = [
      {
        id: 1,
        name: 'Unknown',
        unread: true,
        messages: [
          { id: 1, text: "Hello, I'm having trouble with my assignment submission.", sender: 'user', timestamp: new Date(2025, 9, 6, 14, 30) },
          { id: 2, text: "What kind of trouble are you experiencing?", sender: 'admin', timestamp: new Date(2025, 9, 6, 14, 35) },
          { id: 3, text: "I can't upload my PDF file. It keeps giving me an error.", sender: 'user', timestamp: new Date(2025, 9, 6, 14, 40) }
        ]
      },
      {
        id: 2,
        name: 'Unknown',
        unread: true,
        messages: [
          { id: 1, text: "Hi, I need some help with course registration.", sender: 'user', timestamp: new Date(2025, 9, 5, 10, 15) },
          { id: 2, text: "Sure, what specific issue are you facing with registration?", sender: 'admin', timestamp: new Date(2025, 9, 5, 10, 20) }
        ]
      },
      {
        id: 3,
        name: 'Unknown',
        unread: false,
        messages: [
          { id: 1, text: "When is the next exam scheduled?", sender: 'user', timestamp: new Date(2025, 9, 4, 9, 0) },
          { id: 2, text: "The next exam is scheduled for October 15th at 9 AM.", sender: 'admin', timestamp: new Date(2025, 9, 4, 9, 5) },
          { id: 3, text: "Thank you!", sender: 'user', timestamp: new Date(2025, 9, 4, 9, 10) }
        ]
      },
      {
        id: 4,
        name: 'Unknown',
        unread: false,
        messages: [
          { id: 1, text: "Is there extra credit work available?", sender: 'user', timestamp: new Date(2025, 9, 3, 16, 45) },
          { id: 2, text: "No extra credit assignments are available for this term.", sender: 'admin', timestamp: new Date(2025, 9, 3, 17, 0) }
        ]
      },
      {
        id: 5,
        name: 'Unknown',
        unread: true,
        messages: [
          { id: 1, text: "Can I request a deadline extension?", sender: 'user', timestamp: new Date(2025, 9, 2, 13, 20) }
        ]
      },
      {
        id: 6,
        name: 'Unknown',
        unread: false,
        messages: [
          { id: 1, text: "Where can I find the syllabus?", sender: 'user', timestamp: new Date(2025, 9, 1, 11, 5) },
          { id: 2, text: "The syllabus is available on the course page under 'Resources'.", sender: 'admin', timestamp: new Date(2025, 9, 1, 11, 15) }
        ]
      }
    ];
    
    setChats(mockChats);
    // Set the first chat as active by default
    if (mockChats.length > 0) {
      setActiveChat(mockChats[0]);
    }
  }, []);

  // Scroll to bottom of messages when chat changes or new message arrives
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChat]);

  // Handle sending a new message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: message,
      sender: 'admin',
      timestamp: new Date()
    };

    // Update the active chat with the new message
    const updatedChat = {
      ...activeChat,
      messages: [...activeChat.messages, newMessage]
    };

    // Update the chat in the chats list
    const updatedChats = chats.map(chat => 
      chat.id === activeChat.id ? updatedChat : chat
    );

    setChats(updatedChats);
    setActiveChat(updatedChat);
    setMessage('');
  };

  // Format timestamp to display time only
  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gray-900">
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

      {/* Chat Interface */}
      <div className="container mx-auto py-4 px-4 max-w-screen-xl">
        <div className="text-center mb-4">
          <h2 className="text-lg font-medium text-white">GrowED KDU - Talk to admin</h2>
        </div>

        <div className="flex flex-col md:flex-row gap-4 h-[70vh]">
          {/* Chat List */}
          <div className="bg-gray-900 rounded-lg overflow-hidden w-full md:w-1/3">
            <div className="p-4">
              <h3 className="text-white text-lg font-semibold mb-4">Chats</h3>
              <div className="space-y-3 overflow-auto max-h-[60vh]">
                {chats.map(chat => (
                  <div 
                    key={chat.id} 
                    className={`flex items-center p-2 rounded-lg cursor-pointer ${activeChat?.id === chat.id ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
                    onClick={() => setActiveChat(chat)}
                  >
                    <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-white">{chat.name}</p>
                    </div>
                    {chat.unread && (
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="bg-gray-900 rounded-lg overflow-hidden flex-1 flex flex-col">
            {activeChat ? (
              <>
                <div className="p-4 flex-1 overflow-auto">
                  <div className="space-y-4">
                    {activeChat.messages.map(msg => (
                      <div 
                        key={msg.id} 
                        className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                      >
                        {msg.sender === 'user' && (
                          <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white mr-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                        )}
                        <div 
                          className={`max-w-[70%] rounded-lg p-3 ${
                            msg.sender === 'admin' 
                              ? 'bg-orange-500 text-white' 
                              : 'bg-blue-400 text-white'
                          }`}
                        >
                          <p>{msg.text}</p>
                          <p className="text-xs mt-1 opacity-80">{formatTime(msg.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </div>
                <div className="p-4 bg-gray-800">
                  <form onSubmit={handleSendMessage} className="flex">
                    <input
                      type="text"
                      placeholder="Type your message..."
                      className="flex-1 bg-white rounded-full px-4 py-2 focus:outline-none"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    <button 
                      type="submit"
                      className="ml-2 bg-orange-500 text-white rounded-full p-2"
                      disabled={!message.trim()}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-400">Select a chat to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
