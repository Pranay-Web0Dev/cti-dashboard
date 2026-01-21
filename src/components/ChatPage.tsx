// src/pages/ChatPage.tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Send, Users, AlertTriangle, Shield, MessageSquare, RefreshCw, Wifi, WifiOff } from 'lucide-react';

interface ChatMessage {
  id: string;
  user_id: string;
  user_email: string;
  username: string;
  content: string;
  created_at: string;
  is_alert?: boolean;
  threat_reference?: string;
}

export function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connecting');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const subscriptionRef = useRef<any>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  // Function to extract username from email
  const getUsernameFromEmail = useCallback((email: string) => {
    const username = email.split('@')[0];
    const cleanUsername = username.replace(/[0-9]/g, '').replace(/[^a-zA-Z]/g, '');
    return cleanUsername.substring(0, 8) || 'user';
  }, []);

  // Fetch messages function
  const fetchMessages = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(200);

      if (error) {
        console.error('Error fetching messages:', error);
        throw error;
      }

      const formattedMessages = data.map(msg => ({
        ...msg,
        username: getUsernameFromEmail(msg.user_email)
      }));
      setMessages(formattedMessages);
      
      // Extract unique users
      const uniqueUsers = new Set(data.map(msg => msg.user_email));
      setUsers(uniqueUsers);
      
      console.log('Fetched', data.length, 'messages');
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  }, [getUsernameFromEmail]);

  // Setup real-time subscription with retry logic
  const setupRealtimeSubscription = useCallback(() => {
    console.log('Setting up real-time subscription...');
    setConnectionStatus('connecting');

    // Clean up any existing subscription
    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
    }

    // Clear any pending reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    const channel = supabase
      .channel('chat_channel', {
        config: {
          broadcast: { self: true },
          presence: { key: 'online_users' }
        }
      })
      .on('broadcast', { event: 'chat_message' }, (payload) => {
        console.log('Broadcast received:', payload);
        const newMsg = payload.payload;
        setMessages(prev => {
          if (prev.some(msg => msg.id === newMsg.id)) {
            return prev;
          }
          return [...prev, {
            ...newMsg,
            username: getUsernameFromEmail(newMsg.user_email)
          }];
        });
        setUsers(prev => new Set([...prev, newMsg.user_email]));
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        console.log('Presence state:', state);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('join', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('leave', key, leftPresences);
      })
      .subscribe(async (status) => {
        console.log('Subscription status:', status);
        
        if (status === 'SUBSCRIBED') {
          console.log('✅ Successfully subscribed to real-time updates!');
          setConnectionStatus('connected');
          
          // Track user as online
          await channel.track({
            user_id: user?.id,
            user_email: user?.email,
            username: getUsernameFromEmail(user?.email || ''),
            online_at: new Date().toISOString()
          });
          
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error('❌ Subscription error:', status);
          setConnectionStatus('disconnected');
          
          // Attempt to reconnect after 3 seconds
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('Attempting to reconnect...');
            setupRealtimeSubscription();
          }, 3000);
          
        } else if (status === 'CLOSED') {
          console.log('Subscription closed');
          setConnectionStatus('disconnected');
        }
      });

    subscriptionRef.current = channel;
    return channel;
  }, [getUsernameFromEmail, user?.id, user?.email]);

  // Send message using broadcast instead of database insert
  const sendMessage = async () => {
    if (!newMessage.trim() || !user || sending) return;

    setSending(true);
    const username = getUsernameFromEmail(user.email || '');
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      // First, save to database
      const { data, error: dbError } = await supabase
        .from('chat_messages')
        .insert({
          id: messageId,
          user_id: user.id,
          user_email: user.email,
          username: username,
          content: newMessage.trim(),
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (dbError) {
        console.error('Error saving message to database:', dbError);
        // Still try to broadcast even if DB save fails
      }

      // Then broadcast to all connected clients
      if (subscriptionRef.current) {
        const broadcastResult = await subscriptionRef.current.send({
          type: 'broadcast',
          event: 'chat_message',
          payload: {
            id: messageId,
            user_id: user.id,
            user_email: user.email,
            username: username,
            content: newMessage.trim(),
            created_at: new Date().toISOString()
          }
        });
        
        console.log('Broadcast result:', broadcastResult);
      }

      // Also add locally for immediate feedback
      setMessages(prev => [...prev, {
        id: messageId,
        user_id: user.id,
        user_email: user.email || '',
        username: username,
        content: newMessage.trim(),
        created_at: new Date().toISOString()
      }]);
      
      setNewMessage('');
      
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  // Initialize
  useEffect(() => {
    fetchMessages();
    const channel = setupRealtimeSubscription();
    
    // Cleanup
    return () => {
      console.log('Cleaning up subscription...');
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [fetchMessages, setupRealtimeSubscription]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const sendAlert = async () => {
    if (!user) return;
    
    const username = getUsernameFromEmail(user.email || '');
    const threatId = `THREAT-${Date.now().toString().slice(-6)}`;
    const messageId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      // Save to database
      await supabase
        .from('chat_messages')
        .insert({
          id: messageId,
          user_id: user.id,
          user_email: user.email,
          username: username,
          content: `🚨 ALERT: New critical threat detected!\nThreat ID: ${threatId}\nAction Required: Immediate investigation needed.`,
          is_alert: true,
          threat_reference: threatId,
          created_at: new Date().toISOString()
        });

      // Broadcast alert
      if (subscriptionRef.current) {
        await subscriptionRef.current.send({
          type: 'broadcast',
          event: 'chat_message',
          payload: {
            id: messageId,
            user_id: user.id,
            user_email: user.email,
            username: username,
            content: `🚨 ALERT: New critical threat detected!\nThreat ID: ${threatId}\nAction Required: Immediate investigation needed.`,
            is_alert: true,
            threat_reference: threatId,
            created_at: new Date().toISOString()
          }
        });
      }

    } catch (error) {
      console.error('Error sending alert:', error);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.created_at);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, ChatMessage[]>);

  // Manual reconnect function
  const reconnect = () => {
    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
    }
    setupRealtimeSubscription();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Threat Discussion</h2>
          <p className="text-slate-400">Real-time collaboration for threat analysis</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          {/* Connection Status */}
          <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
            connectionStatus === 'connected' ? 'bg-green-900/30 text-green-400' :
            connectionStatus === 'connecting' ? 'bg-yellow-900/30 text-yellow-400' :
            'bg-red-900/30 text-red-400'
          }`}>
            {connectionStatus === 'connected' ? (
              <Wifi className="w-4 h-4" />
            ) : (
              <WifiOff className="w-4 h-4" />
            )}
            <span className="text-sm font-medium capitalize">{connectionStatus}</span>
            {connectionStatus === 'disconnected' && (
              <button 
                onClick={reconnect}
                className="text-xs underline hover:no-underline ml-2"
              >
                Reconnect
              </button>
            )}
          </div>
          
          <div className="flex items-center space-x-2 bg-slate-800 px-4 py-2 rounded-lg">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="text-white">{users.size}</span>
            <span className="text-slate-400 text-sm">Online</span>
          </div>
          
          <button
            onClick={fetchMessages}
            className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
            title="Refresh messages"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 gap-6 min-h-0">
        {/* Chat Messages - Main Content */}
        <div className="flex-1 flex flex-col bg-slate-800 rounded-xl border border-slate-700 overflow-hidden min-h-0">
          {/* Messages Container */}
          <div 
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-6 min-h-0"
          >
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="text-slate-400 mt-2">Loading messages...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg text-white mb-2">No messages yet</h3>
                <p className="text-slate-400">Start the conversation about threats!</p>
                <div className="mt-4 flex items-center justify-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                    connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-sm text-slate-500">
                    {connectionStatus === 'connected' ? 'Real-time enabled' :
                     connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
                  </span>
                </div>
              </div>
            ) : (
              Object.entries(groupedMessages).map(([date, dateMessages]) => (
                <div key={date}>
                  {/* Date Separator */}
                  <div className="flex items-center justify-center my-4">
                    <div className="h-px bg-slate-600 flex-1"></div>
                    <span className="mx-4 text-slate-500 text-sm font-medium">{date}</span>
                    <div className="h-px bg-slate-600 flex-1"></div>
                  </div>
                  
                  {/* Messages for this date */}
                  {dateMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.user_id === user?.id ? 'justify-end' : 'justify-start'} mb-4`}
                    >
                      <div className={`max-w-[85%] md:max-w-[70%] rounded-lg p-4 ${
                        message.is_alert
                          ? 'bg-red-900/30 border-l-4 border-red-500'
                          : message.user_id === user?.id
                          ? 'bg-blue-900/30'
                          : 'bg-slate-700'
                      }`}>
                        {/* Message Header */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              message.is_alert ? 'bg-red-500' : 'bg-blue-500'
                            }`}>
                              {message.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className={`font-medium ${
                                message.is_alert ? 'text-red-300' : 'text-blue-300'
                              }`}>
                                {message.username}
                              </span>
                              {message.user_id === user?.id && (
                                <span className="text-xs text-slate-400 ml-2">(You)</span>
                              )}
                            </div>
                          </div>
                          <span className="text-xs text-slate-400">
                            {formatTime(message.created_at)}
                          </span>
                        </div>
                        
                        {/* Message Content */}
                        <p className={`whitespace-pre-wrap break-words ${
                          message.is_alert ? 'text-red-100' : 'text-white'
                        }`}>
                          {message.content}
                        </p>
                        
                        {/* Alert Badge */}
                        {message.is_alert && (
                          <div className="flex items-center mt-3 pt-3 border-t border-red-800/50">
                            <AlertTriangle className="w-4 h-4 text-red-400 mr-2" />
                            <span className="text-xs font-medium text-red-300">THREAT ALERT</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="border-t border-slate-700 p-4 bg-slate-800/80 backdrop-blur-sm">
            <div className="flex items-end space-x-3">
              <div className="flex-1 relative">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Type your message here... (Shift + Enter for new line)"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none min-h-[60px] max-h-[120px] pr-12"
                  rows={1}
                  disabled={connectionStatus === 'disconnected'}
                />
                <div className="absolute right-3 bottom-3 text-xs text-slate-500">
                  {newMessage.length}/500
                </div>
              </div>
              <button
                onClick={sendMessage}
                disabled={!newMessage.trim() || sending || newMessage.length > 500 || connectionStatus === 'disconnected'}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-colors h-[52px] w-[52px] flex items-center justify-center"
                title={connectionStatus === 'disconnected' ? 'Connect to send messages' : 'Send message'}
              >
                {sending ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : connectionStatus === 'disconnected' ? (
                  <WifiOff className="w-5 h-5" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
            <div className="text-xs text-slate-500 mt-2 flex justify-between">
              <span>Press Enter to send • Shift+Enter for new line</span>
              <span className={`${
                connectionStatus === 'connected' ? 'text-green-400' :
                connectionStatus === 'connecting' ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {connectionStatus === 'connected' ? '● Connected' :
                 connectionStatus === 'connecting' ? '● Connecting...' : '● Disconnected'}
              </span>
            </div>
          </div>
        </div>

        {/* Online Users Sidebar */}
        <div className="lg:w-64 bg-slate-800 rounded-xl border border-slate-700 p-4 lg:flex flex-col hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center">
              <Users className="w-5 h-5 mr-2 text-blue-400" />
              Online ({users.size})
            </h3>
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
              connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
            }`}></div>
          </div>
          
          <div className="space-y-3 flex-1 overflow-y-auto">
            {Array.from(users).map((userEmail) => (
              <div key={userEmail} className="flex items-center space-x-3 p-3 hover:bg-slate-700/50 rounded-lg transition-colors">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <span className="text-blue-300 font-bold text-sm">
                      {getUsernameFromEmail(userEmail).charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-slate-800"></div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white font-medium truncate">
                    {getUsernameFromEmail(userEmail)}
                    {userEmail === user?.email && ' (You)'}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{userEmail}</p>
                </div>
              </div>
            ))}
          </div>
          
          {/* Quick Actions */}
          <div className="mt-6 pt-6 border-t border-slate-700">
            <h4 className="text-sm font-semibold text-slate-300 mb-3">Quick Actions</h4>
            <button
              onClick={sendAlert}
              disabled={connectionStatus === 'disconnected'}
              className="w-full flex items-center justify-center space-x-2 bg-red-900/30 hover:bg-red-900/50 disabled:bg-slate-700 disabled:cursor-not-allowed text-red-300 disabled:text-slate-500 px-4 py-2.5 rounded-lg transition-colors mb-2 group"
            >
              <AlertTriangle className="w-4 h-4 group-hover:animate-pulse" />
              <span>Send Threat Alert</span>
            </button>
            <button
              onClick={reconnect}
              className="w-full flex items-center justify-center space-x-2 bg-blue-900/30 hover:bg-blue-900/50 text-blue-300 px-4 py-2.5 rounded-lg transition-colors"
            >
              <Shield className="w-4 h-4" />
              <span>Reconnect</span>
            </button>
          </div>
          
          {/* Connection Status */}
          <div className="mt-6 pt-6 border-t border-slate-700">
            <div className="text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Status</span>
                <span className={`font-medium ${
                  connectionStatus === 'connected' ? 'text-green-400' :
                  connectionStatus === 'connecting' ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {connectionStatus.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Messages</span>
                <span className="text-white font-medium">{messages.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Real-time</span>
                <span className="text-green-400 font-medium">Broadcast</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Users Panel */}
      <div className="lg:hidden mt-4">
        <details className="bg-slate-800 rounded-xl border border-slate-700">
          <summary className="p-4 cursor-pointer text-white font-medium flex items-center justify-between list-none">
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-blue-400" />
              <span>Online ({users.size})</span>
              <div className={`ml-2 w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
              }`}></div>
            </div>
            <svg className="w-5 h-5 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="p-4 border-t border-slate-700 max-h-60 overflow-y-auto">
            <div className="space-y-3">
              {Array.from(users).map((userEmail) => (
                <div key={userEmail} className="flex items-center space-x-3 p-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <span className="text-blue-300 font-bold">
                      {getUsernameFromEmail(userEmail).charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">
                      {getUsernameFromEmail(userEmail)}
                      {userEmail === user?.email && ' (You)'}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{userEmail}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={sendAlert}
              disabled={connectionStatus === 'disconnected'}
              className="w-full mt-4 flex items-center justify-center space-x-2 bg-red-900/30 hover:bg-red-900/50 disabled:bg-slate-700 disabled:cursor-not-allowed text-red-300 disabled:text-slate-500 px-4 py-2 rounded-lg transition-colors"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Send Alert</span>
            </button>
          </div>
        </details>
      </div>
    </div>
  );
}