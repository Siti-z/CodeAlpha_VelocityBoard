import { useState, useContext } from 'react';
import api from '../../api/axiosInstance';
import { AuthContext } from '../../context/AuthContext';
import { X, AlignLeft, MessageSquare, Send, Calendar, Clock, Activity, Tag } from 'lucide-react';
import toast from 'react-hot-toast';

const TaskModal = ({ task, onClose }) => {
  const { user } = useContext(AuthContext);
  
  // Safe default states
  const [description, setDescription] = useState(task?.description || '');
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [newComment, setNewComment] = useState('');
  
  // Local state for UI demonstration of the chat feed
  const [comments, setComments] = useState([
    { id: '1', text: 'Task created.', author: 'System', time: new Date(task?.createdAt || Date.now()).toLocaleDateString() }
  ]);

  const handleSaveDescription = async () => {
    try {
      // Sends update to your backend
      await api.put(`/tasks/${task._id}`, { description });
      toast.success('Description saved!');
      setIsEditingDesc(false);
    } catch (error) {
      toast.error('Failed to save description');
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    // Add to local UI feed instantly
    const newChat = {
      id: Date.now().toString(),
      text: newComment,
      author: user?.name || 'You',
      time: 'Just now'
    };
    
    setComments((prev) => [...prev, newChat]);
    setNewComment('');
    toast.success('Comment posted!');
  };

  const priorityColor = task?.priority === 'High' ? 'var(--danger)' : task?.priority === 'Medium' ? 'var(--warning)' : 'var(--success)';

  return (
    <div className="side-panel-overlay" onClick={onClose}>
      <div className="side-panel-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Header Section */}
        <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', background: 'var(--bg-base)', padding: '4px 8px', borderRadius: '4px' }}>
                {task?.status || 'To Do'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '600', color: priorityColor, background: `${priorityColor}15`, padding: '4px 8px', borderRadius: '4px' }}>
                <Tag size={12} /> {task?.priority || 'Low'} Priority
              </span>
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-main)', margin: 0, lineHeight: '1.2' }}>
              {task?.title || 'Untitled Task'}
            </h2>
          </div>
          <button onClick={onClose} style={{ background: 'var(--bg-hover)', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content Section */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
          
          {/* Metadata Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '40px', background: 'var(--bg-base)', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: '600' }}>
                <Calendar size={14} /> Created
              </span>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>
                {task?.createdAt ? new Date(task.createdAt).toLocaleDateString() : 'Unknown'}
              </span>
            </div>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: '600' }}>
                <Clock size={14} /> Last Updated
              </span>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>
                {task?.updatedAt ? new Date(task.updatedAt).toLocaleDateString() : 'Just now'}
              </span>
            </div>
          </div>

          {/* Description Section */}
          <div style={{ marginBottom: '40px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <AlignLeft size={18} color="var(--text-main)" />
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Description</h3>
            </div>
            
            {isEditingDesc ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <textarea 
                  autoFocus
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a more detailed description..."
                  style={{ width: '100%', minHeight: '120px', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)', resize: 'vertical' }}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={handleSaveDescription} style={{ background: 'var(--primary)', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: '500', cursor: 'pointer' }}>
                    Save
                  </button>
                  <button onClick={() => setIsEditingDesc(false)} style={{ background: 'transparent', color: 'var(--text-muted)', padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: '500', cursor: 'pointer' }}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div 
                onClick={() => setIsEditingDesc(true)}
                style={{ background: description ? 'transparent' : 'var(--bg-hover)', padding: description ? '0' : '16px', borderRadius: 'var(--radius-md)', cursor: 'text', fontSize: '15px', color: description ? 'var(--text-main)' : 'var(--text-muted)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}
              >
                {description || 'Add a more detailed description...'}
              </div>
            )}
          </div>

          {/* Activity / Comments Section */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
              <Activity size={18} color="var(--text-main)" />
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Activity Feed</h3>
            </div>

            {/* Chat Feed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '24px' }}>
              {comments.map(comment => (
                <div key={comment.id} style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #818CF8)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 }}>
                    {comment.author.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span style={{ fontWeight: '600', fontSize: '14px' }}>{comment.author}</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{comment.time}</span>
                    </div>
                    <div className="chat-bubble">
                      {comment.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Comment Input Sticky Footer */}
        <div style={{ padding: '24px 32px', borderTop: '1px solid var(--border)', background: 'var(--bg-base)' }}>
          <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #818CF8)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold', flexShrink: 0 }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div style={{ flex: 1, position: 'relative' }}>
              <input 
                type="text" 
                placeholder="Write a comment..." 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                style={{ width: '100%', padding: '12px 48px 12px 16px', borderRadius: '24px', border: '1px solid var(--border)', fontSize: '14px', background: 'var(--bg-surface)' }}
              />
              <button 
                type="submit" 
                disabled={!newComment.trim()}
                style={{ position: 'absolute', right: '6px', top: '6px', bottom: '6px', background: newComment.trim() ? 'var(--primary)' : 'var(--bg-hover)', color: newComment.trim() ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: '50%', width: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: newComment.trim() ? 'pointer' : 'not-allowed', transition: 'var(--transition)' }}
              >
                <Send size={14} style={{ marginLeft: '2px' }} />
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default TaskModal;