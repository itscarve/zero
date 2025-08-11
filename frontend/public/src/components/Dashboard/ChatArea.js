import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';

const ChatArea = ({ activeChat, user }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const socket = useSocket();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!activeChat || !socket) return;

    const fetchMessages = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/chat/messages/${activeChat.id}?type=${activeChat.type}`);
        const data = await res.json();
        setMessages(data);
      } catch (error) {
        console.error('Errore nel caricamento messaggi:', error);
      }
    };

    fetchMessages();

    // Join room based on chat type
    const room = activeChat.type === 'PRIVATE' 
      ? `chat_${activeChat.id}` 
      : `group_${activeChat.id}`;
      
    socket.emit('joinRoom', room);

    // Setup message listeners
    if (activeChat.type === 'PRIVATE') {
      socket.on('newMessage', handleNewMessage);
    } else {
      socket.on('newGroupMessage', handleNewMessage);
    }

    return () => {
      if (activeChat.type === 'PRIVATE') {
        socket.off('newMessage', handleNewMessage);
      } else {
        socket.off('newGroupMessage', handleNewMessage);
      }
    };
  }, [activeChat, socket]);

  const handleNewMessage = (message) => {
    setMessages(prev => [...prev, message]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    const messageData = {
      content: newMessage,
      senderId: user.id,
      chatType: activeChat.type
    };

    if (activeChat.type === 'PRIVATE') {
      messageData.receiverId = activeChat.id;
      socket.emit('privateMessage', messageData);
    } else {
      messageData.groupId = activeChat.id;
      socket.emit('groupMessage', messageData);
    }

    setNewMessage('');
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      {activeChat ? (
        <>
          <div className="p-4 border-b border-gray-700">
            <h2 className="text-xl font-bold text-cyan-400">
              {activeChat.type === 'PRIVATE' ? activeChat.nickname : activeChat.name}
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`p-3 rounded-lg max-w-xs md:max-w-md ${
                  msg.senderId === user.id 
                    ? 'bg-cyan-600 ml-auto' 
                    : 'bg-gray-700'
                }`}
              >
                <p>{msg.content}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700">
            <div className="flex">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-l-lg focus:outline-none"
                placeholder="Scrivi un messaggio..."
              />
              <button 
                type="submit"
                className="bg-cyan-500 hover:bg-cyan-400 px-4 py-2 rounded-r-lg"
              >
                Invia
              </button>
            </div>
          </form>
        </>
      ) : (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-500">Seleziona una chat per iniziare</p>
        </div>
      )}
    </div>
  );
};

export default ChatArea;