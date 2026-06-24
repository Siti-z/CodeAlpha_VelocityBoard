import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import { FolderKanban, Plus, Clock, Users, ChevronRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      // Small artificial delay just to show off the cool skeleton loaders!
      setTimeout(() => setIsLoading(false), 600); 
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    
    try {
      const res = await api.post('/projects', { 
        name: newProjectName, 
        description: newProjectDesc 
      });
      setProjects([...projects, res.data]);
      setShowModal(false);
      setNewProjectName('');
      setNewProjectDesc('');
      toast.success('Project created successfully!');
    } catch (error) {
      toast.error(`Error: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Page Header (UPDATED FOR GUARANTEED VISIBILITY) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>My Projects</h1>
          <p style={{ color: 'var(--text-muted, #6B7280)' }}>Manage your team's tasks and workflows.</p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            background: 'var(--primary, #4F46E5)', /* Hardcoded fallback blue */
            color: 'white', 
            padding: '12px 20px', 
            borderRadius: '8px', 
            border: 'none', 
            fontWeight: '600', 
            cursor: 'pointer', 
            boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)',
            transition: 'all 0.2s ease-in-out'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 1px 2px 0 rgba(0,0,0,0.05)';
          }}
        >
          <Plus size={20} /> New Project
        </button>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        // SKELETON LOADERS
        <div className="project-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="project-card" style={{ height: '200px' }}>
              <div className="skeleton" style={{ width: '60%', height: '24px', marginBottom: '16px' }} />
              <div className="skeleton" style={{ width: '100%', height: '16px', marginBottom: '8px' }} />
              <div className="skeleton" style={{ width: '80%', height: '16px', marginBottom: 'auto' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                <div className="skeleton" style={{ width: '80px', height: '20px' }} />
                <div className="skeleton" style={{ width: '80px', height: '20px' }} />
              </div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        // EMPTY STATE
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'var(--bg-surface, #fff)', border: '1px dashed var(--border, #E5E7EB)', borderRadius: 'var(--radius-lg, 16px)', marginTop: '40px' }}>
          <FolderKanban size={64} color="var(--border, #E5E7EB)" style={{ marginBottom: '24px' }} />
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>No projects found</h3>
          <p style={{ color: 'var(--text-muted, #6B7280)', marginBottom: '24px' }}>Get started by creating a new project for your team.</p>
          <button 
            onClick={() => setShowModal(true)}
            style={{ background: 'var(--bg-base, #F7F8FA)', border: '1px solid var(--border, #E5E7EB)', padding: '10px 20px', borderRadius: 'var(--radius-md, 10px)', fontWeight: '500', cursor: 'pointer' }}
          >
            Create your first project
          </button>
        </div>
      ) : (
        // PROJECT GRID
        <div className="project-grid">
          {projects.map((project) => (
            <div 
              key={project._id} 
              className="project-card"
              onClick={() => navigate(`/board/${project._id}`)}
            >
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-main, #111827)' }}>
                {project.name}
              </h3>
              
              <p style={{ color: 'var(--text-muted, #6B7280)', fontSize: '14px', lineHeight: '1.5', marginBottom: '24px', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {project.description || 'No description provided for this project.'}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border, #E5E7EB)', paddingTop: '16px', color: 'var(--text-muted, #6B7280)', fontSize: '13px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Users size={16} />
                  <span>{project.members?.length || 1} Members</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={16} />
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Hover Indicator Icon */}
              <div style={{ position: 'absolute', top: '24px', right: '24px', color: 'var(--primary, #4F46E5)', opacity: 0, transition: 'var(--transition, all 0.2s ease-in-out)' }} className="card-hover-arrow">
                <ChevronRight size={20} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700' }}>Create New Project</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #6B7280)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px' }}>Project Name <span style={{color: 'var(--danger, #EF4444)'}}>*</span></label>
                <input 
                  type="text" required autoFocus
                  placeholder="e.g. Website Redesign"
                  value={newProjectName} 
                  onChange={(e) => setNewProjectName(e.target.value)}
                  style={{ width: '100%', padding: '12px', fontSize: '15px', border: '1px solid var(--border, #E5E7EB)', borderRadius: '6px' }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px' }}>Description</label>
                <textarea 
                  placeholder="What is this project about?"
                  value={newProjectDesc} 
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  style={{ width: '100%', padding: '12px', fontSize: '15px', minHeight: '100px', resize: 'vertical', border: '1px solid var(--border, #E5E7EB)', borderRadius: '6px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  style={{ padding: '10px 20px', background: 'transparent', border: '1px solid var(--border, #E5E7EB)', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{ padding: '10px 24px', background: 'var(--primary, #4F46E5)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick CSS injection for the hover arrow effect */}
      <style>{`
        .project-card:hover .card-hover-arrow { opacity: 1; transform: translateX(4px); }
      `}</style>
    </div>
  );
};

export default Dashboard;