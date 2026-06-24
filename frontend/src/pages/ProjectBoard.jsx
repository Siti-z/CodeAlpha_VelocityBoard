import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/axiosInstance';
import { ArrowLeft, Plus, UserPlus, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const ProjectBoard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [columns, setColumns] = useState({ 'To Do': [], 'In Progress': [], 'Done': [] });
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');

  const fetchData = async () => {
    try {
      const [proj, tasks] = await Promise.all([api.get(`/projects/${id}`), api.get(`/tasks/project/${id}`)]);
      setProject(proj.data);
      const grouped = { 'To Do': [], 'In Progress': [], 'Done': [] };
      tasks.data.forEach(t => grouped[t.status] ? grouped[t.status].push(t) : grouped['To Do'].push(t));
      setColumns(grouped);
    } catch (err) { toast.error('Error loading board'); }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newColumns = { ...columns };
    const sourceTasks = Array.from(newColumns[source.droppableId]);
    const [movedTask] = sourceTasks.splice(source.index, 1);

    if (source.droppableId === destination.droppableId) {
      sourceTasks.splice(destination.index, 0, movedTask);
      newColumns[source.droppableId] = sourceTasks;
      setColumns(newColumns);
    } else {
      const destTasks = Array.from(newColumns[destination.droppableId]);
      destTasks.splice(destination.index, 0, movedTask);
      newColumns[source.droppableId] = sourceTasks;
      newColumns[destination.droppableId] = destTasks;
      setColumns(newColumns);

      try {
        await api.put(`/tasks/${draggableId}/status`, { status: destination.droppableId });
      } catch (err) {
        toast.error('Failed to move task');
        fetchData(); 
      }
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const res = await api.post(`/tasks/project/${id}`, { title: newTaskTitle });
      setColumns(prev => ({ ...prev, 'To Do': [...prev['To Do'], res.data] }));
      setNewTaskTitle('');
    } catch (err) { toast.error('Failed to add task'); }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try {
      await api.post(`/projects/${id}/members`, { email: inviteEmail });
      toast.success('Invited!');
      setInviteEmail('');
      fetchData(); 
    } catch (err) { toast.error('Invite failed (Check if they are already added)'); }
  };

  const handleDeleteProject = async () => {
    // Built-in browser confirmation so you don't delete by accident!
    if (!window.confirm("Are you sure you want to delete this entire project? This cannot be undone.")) {
      return; 
    }

    try {
      await api.delete(`/projects/${id}`);
      toast.success('Project deleted successfully');
      navigate('/dashboard'); // Send them back to the home screen
    } catch (err) {
      toast.error('Failed to delete project. Are you the owner?');
    }
  };

  return (
    <div style={{ padding: '30px 40px', fontFamily: 'sans-serif', minHeight: '100vh', background: 'var(--bg-base)' }}>
      
      {/* 1. TOP HEADER ROW */}
      <button onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontWeight: '500' }}>
        <ArrowLeft size={16} style={{ marginRight: '6px' }} /> Back to Projects
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        
        {/* LEFT SIDE: Title & Name Chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <h1 style={{ margin: 0, fontSize: '28px', color: 'var(--text-main)' }}>{project?.name || 'Loading...'}</h1>
          
          {project?.members && project.members.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderLeft: '2px solid var(--border)', paddingLeft: '20px', flexWrap: 'wrap' }}>
              <Users size={18} color="var(--text-muted)" />
              {project.members.map((member) => (
                <div 
                  key={member._id}
                  title={member.email}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '20px',
                    padding: '4px 12px 4px 4px',
                  }}
                >
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary), #8B5CF6)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }}>
                    {member.name ? member.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-main)' }}>
                    {member.name ? member.name.split(' ')[0] : 'User'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT SIDE: Actions */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <form onSubmit={handleCreateTask} style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden', background: 'var(--bg-base)' }}>
            <input 
              value={newTaskTitle} 
              onChange={(e) => setNewTaskTitle(e.target.value)} 
              placeholder="Quick add task..." 
              style={{ padding: '10px 14px', border: 'none', outline: 'none', width: '200px', background: 'transparent', color: 'var(--text-main)' }} 
            />
            <button type="submit" style={{ padding: '0 14px', background: 'var(--bg-surface)', border: 'none', borderLeft: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-main)' }}>
              <Plus size={18} />
            </button>
          </form>

          <form onSubmit={handleInvite} style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden', background: 'var(--bg-base)' }}>
            <input 
              type="email"
              value={inviteEmail} 
              onChange={(e) => setInviteEmail(e.target.value)} 
              placeholder="Email to invite..." 
              style={{ padding: '10px 14px', border: 'none', outline: 'none', width: '200px', background: 'transparent', color: 'var(--text-main)' }} 
            />
            <button type="submit" style={{ padding: '0 14px', background: 'var(--primary)', border: 'none', cursor: 'pointer', color: 'white' }}>
              <UserPlus size={18} />
            </button>
          </form>
          
          <button onClick={handleDeleteProject} style={{ padding: '10px', color: '#EF4444', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
  <Trash2 size={18} />
</button>
        </div>
      </div>

      {/* 2. KANBAN BOARD */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          {Object.entries(columns).map(([colId, tasks]) => (
            <Droppable droppableId={colId} key={colId}>
              {(provided) => (
                <div 
                  ref={provided.innerRef} 
                  {...provided.droppableProps} 
                  style={{ width: '320px', background: 'var(--bg-surface)', padding: '16px', borderRadius: '12px', minHeight: '500px', border: '1px solid var(--border)' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--text-main)', fontWeight: '600' }}>{colId}</h3>
                    <span style={{ background: 'var(--bg-base)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: '600', border: '1px solid var(--border)' }}>
                      {tasks.length}
                    </span>
                  </div>

                  {tasks.map((task, index) => (
                    <Draggable key={String(task._id)} draggableId={String(task._id)} index={index}>
                      {(provided) => (
                        <div 
                          ref={provided.innerRef} 
                          {...provided.draggableProps} 
                          {...provided.dragHandleProps} 
                          style={{ 
                            background: 'var(--bg-base)', 
                            padding: '16px', 
                            marginBottom: '12px', 
                            borderRadius: '8px', 
                            boxShadow: 'var(--shadow-sm)', 
                            cursor: 'grab',
                            border: '1px solid var(--border)',
                            fontSize: '14px',
                            color: 'var(--text-main)',
                            ...provided.draggableProps.style 
                          }}
                        >
                          {task.title}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

export default ProjectBoard;