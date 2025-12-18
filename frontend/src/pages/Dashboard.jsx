
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const Dashboard = () => {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [room, setRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [currentUserData, setCurrentUserData] = useState(null);
    const navigate = useNavigate();
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const currentUser = localStorage.getItem('username');

    // Auto-refresh interval for polling (simulating real-time)
    useEffect(() => {
        const interval = setInterval(() => {
             // Refresh users to get updated online status / unread counts
             fetchUsers(false);
             // If a chat is open, refresh messages
             if (room) {
                 fetchMessages(room.id, false);
             }
        }, 5000); // 5 seconds poll
        return () => clearInterval(interval);
    }, [room]); // Re-bind when room changes

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        fetchUsers();
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('profile/');
            setCurrentUserData(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchUsers = async (showLoading = true) => {
        try {
            const res = await api.get('users/');
            setUsers(res.data);
        } catch (error) {
            if (error.response && error.response.status === 401) {
                navigate('/login');
            }
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const handleSelectUser = async (user) => {
        setSelectedUser(user);
        try {
            const res = await api.post('chat-room/', { user_id: user.id });
            setRoom(res.data);
            fetchMessages(res.data.id);
            // After opening the room, refresh users to clear the unread count locally (optimistic)
            fetchUsers(false);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchMessages = async (roomId, scroll = true) => {
        try {
            const res = await api.get(`chat-room/${roomId}/messages/`);
            setMessages(res.data);
            if (scroll) scrollToBottom();
        } catch (error) {
            console.error(error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!text.trim() || !room) return;

        try {
            // Optimistic UI update
            const tempMsg = {
                id: Date.now(),
                text: text,
                sender_username: currentUser,
                timestamp: new Date().toISOString(),
                is_read: false
            };
            setMessages(prev => [...prev, tempMsg]);
            setText('');

            const res = await api.post(`chat-room/${room.id}/messages/`, { text });
            // Sync logic would go here
        } catch (error) {
            console.error(error);
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const res = await api.patch('profile/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setCurrentUserData(res.data);
        } catch (error) {
            console.error("Avatar upload failed", error);
        }
    };

    // Filter users
    const filteredUsers = users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()));

    const renderAvatar = (user, size = 40) => {
        if (user.avatar) {
            return <img src={user.avatar} alt={user.username} style={{width: size, height: size, borderRadius: '50%', objectFit: 'cover'}} />;
        }
        return (
            <div className="avatar" style={{width: size, height: size, fontSize: size * 0.4}}>
                {user.username[0].toUpperCase()}
            </div>
        );
    };

    return (
        <div className="dashboard">
            <div className="sidebar">
                <div className="sidebar-header">
                    <div className="user-profile" style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                        <div style={{position: 'relative', cursor: 'pointer'}} onClick={() => fileInputRef.current.click()}>
                            {currentUserData ? renderAvatar(currentUserData) : <div className="avatar">ME</div>}
                            <div className="edit-avatar-icon" title="Change Avatar">+</div>
                        </div>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            style={{display: 'none'}} 
                            accept="image/*"
                            onChange={handleAvatarUpload}
                        />
                        <span style={{fontWeight: 'bold'}}>{currentUserData?.username || 'Chat App'}</span>
                    </div>
                    <button onClick={handleLogout} className="logout-btn">Logout</button>
                </div>
                <div style={{ padding: '1rem' }}>
                    <input 
                        type="text" 
                        placeholder="Search users..." 
                        value={search} 
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ width: '100%', boxSizing: 'border-box' }}
                    />
                </div>
                <div className="user-list">
                    {filteredUsers.map(user => (
                        <div 
                            key={user.id} 
                            className={`user-item ${selectedUser?.id === user.id ? 'active' : ''}`}
                            onClick={() => handleSelectUser(user)}
                        >
                            <div className="avatar-wrapper" style={{position: 'relative'}}>
                                {renderAvatar(user)}
                                {user.is_online && <span className="online-dot"></span>}
                            </div>
                            <div style={{display: 'flex', flexDirection: 'column', flex: 1}}>
                                <span style={{fontWeight: 500}}>{user.username}</span>
                                <span style={{fontSize: '0.8rem', color: '#888'}}>
                                    {user.is_online ? 'Online' : 'Offline'}
                                </span>
                            </div>
                            {user.unread_count > 0 && (
                                <div className="unread-badge">
                                    {user.unread_count}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            
            <div className="chat-area">
                {selectedUser ? (
                    <>
                        <div className="chat-header">
                            <div className="avatar-wrapper" style={{position: 'relative'}}>
                                {renderAvatar(selectedUser, 30)}
                                {selectedUser.is_online && <span className="online-dot small"></span>}
                            </div>
                            <div style={{marginLeft: '0.5rem'}}>
                                <span style={{display: 'block', fontWeight: 'bold'}}>{selectedUser.username}</span>
                                <span style={{fontSize: '0.75rem', color: selectedUser.is_online ? '#4ade80' : '#888'}}>
                                    {selectedUser.is_online ? 'Active now' : 'Offline'}
                                </span>
                            </div>
                        </div>
                        <div className="chat-messages">
                            {messages.map((msg, index) => {
                                const isMyMessage = msg.sender_username === currentUser;
                                return (
                                    <div key={msg.id || index} className={`message ${isMyMessage ? 'sent' : 'received'}`}>
                                        <div>{msg.text}</div>
                                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '5px'}}>
                                            <span className="message-time">
                                                {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                            {isMyMessage && (
                                                <span className="message-status">
                                                    {msg.is_read ? 
                                                        <span style={{color: '#4ade80'}}>✓✓</span> : 
                                                        <span style={{color: 'rgba(255,255,255,0.5)'}}>✓</span>
                                                    }
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>
                        <form className="chat-input-area" onSubmit={handleSendMessage}>
                            <input 
                                type="text" 
                                placeholder="Type a message..." 
                                value={text} 
                                onChange={(e) => setText(e.target.value)} 
                            />
                            <button type="submit" className="primary">Send</button>
                        </form>
                    </>
                ) : (
                    <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: 0.5 }}>
                        Select a user to start chatting
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
