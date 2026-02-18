import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

const Messages = () => {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const { data } = await api.get('/messages/conversations');
        setConversations(data);
        if (conversationId) {
          const conv = data.find(c => c._id === conversationId);
          if (conv) selectConversation(conv);
        }
      } catch {} finally { setLoading(false); }
    };
    fetchConversations();
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on('receiveMessage', ({ conversationId: cId, senderId, message, createdAt }) => {
      if (activeConv?._id === cId) {
        setMessages(prev => [...prev, { senderId: { _id: senderId }, content: message, createdAt }]);
      }
      setConversations(prev => prev.map(c =>
        c._id === cId ? { ...c, lastMessage: message } : c
      ));
    });

    socket.on('userTyping', ({ conversationId: cId }) => {
      if (activeConv?._id === cId) setIsTyping(true);
    });

    socket.on('userStopTyping', ({ conversationId: cId }) => {
      if (activeConv?._id === cId) setIsTyping(false);
    });

    return () => {
      socket.off('receiveMessage');
      socket.off('userTyping');
      socket.off('userStopTyping');
    };
  }, [socket, activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectConversation = async (conv) => {
    setActiveConv(conv);
    navigate(`/messages/${conv._id}`, { replace: true });
    try {
      const { data } = await api.get(`/messages/${conv._id}`);
      setMessages(data);
      await api.put(`/messages/${conv._id}/read`);
    } catch {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;

    const content = newMessage.trim();
    setNewMessage('');

    try {
      const { data } = await api.post('/messages', { conversationId: activeConv._id, content });
      setMessages(prev => [...prev, data]);

      // Notify via socket
      const receiver = activeConv.participants?.find(p => p._id !== user._id);
      if (receiver && socket) {
        socket.emit('sendMessage', {
          conversationId: activeConv._id,
          senderId: user._id,
          receiverId: receiver._id,
          message: content,
        });
        socket.emit('stopTyping', { conversationId: activeConv._id, receiverId: receiver._id });
      }

      setConversations(prev => prev.map(c =>
        c._id === activeConv._id ? { ...c, lastMessage: content } : c
      ));
    } catch {
      toast.error('Failed to send message');
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    if (!activeConv || !socket) return;
    const receiver = activeConv.participants?.find(p => p._id !== user._id);
    if (!receiver) return;
    socket.emit('typing', { conversationId: activeConv._id, receiverId: receiver._id });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', { conversationId: activeConv._id, receiverId: receiver._id });
    }, 2000);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 h-[calc(100vh-5rem)]">
      <div className="card h-full flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Messages</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length > 0 ? conversations.map(conv => {
              const other = conv.participants?.find(p => p._id !== user._id);
              const unread = (user.role === 'freelancer' && !conv.readBySeller) ||
                             (user.role === 'client' && !conv.readByBuyer);
              return (
                <button
                  key={conv._id}
                  onClick={() => selectConversation(conv)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 transition-colors ${activeConv?._id === conv._id ? 'bg-green-50' : ''}`}
                >
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-medium text-sm flex-shrink-0 overflow-hidden">
                    {other?.avatar ? (
                      <img src={other.avatar} alt="" className="w-full h-full object-cover" />
                    ) : other?.username?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm ${unread ? 'font-bold' : 'font-medium'} text-gray-900 truncate`}>
                        {other?.username || 'User'}
                      </p>
                      {unread && <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{conv.lastMessage || 'No messages yet'}</p>
                  </div>
                </button>
              );
            }) : (
              <div className="text-center py-10 text-gray-400 text-sm px-4">
                No conversations yet. Contact a seller to start chatting.
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {activeConv ? (
            <>
              {/* Chat header */}
              <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                {(() => {
                  const other = activeConv.participants?.find(p => p._id !== user._id);
                  return (
                    <>
                      <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-medium text-sm overflow-hidden">
                        {other?.avatar ? <img src={other.avatar} alt="" className="w-full h-full object-cover" /> : other?.username?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{other?.username}</p>
                        <p className="text-xs text-gray-400 capitalize">{other?.role}</p>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => {
                  const isMe = msg.senderId?._id === user._id || msg.senderId === user._id;
                  return (
                    <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl text-sm ${
                        isMe ? 'bg-green-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  );
                })}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 px-4 py-2 rounded-2xl text-xs text-gray-500">typing...</div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="p-4 border-t border-gray-100 flex gap-3">
                <input
                  value={newMessage}
                  onChange={handleTyping}
                  placeholder="Type a message..."
                  className="input-field flex-1"
                />
                <button type="submit" disabled={!newMessage.trim()} className="btn-primary px-4">
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <p className="text-5xl mb-3">💬</p>
                <p className="font-medium">Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
