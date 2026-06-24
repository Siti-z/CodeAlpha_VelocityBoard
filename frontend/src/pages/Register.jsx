import { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Lock, CheckCircle2, ArrowRight, Sun, Moon } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const { register } = useContext(AuthContext); 
  const navigate = useNavigate();

  // --- DARK MODE STATE ---
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      toast.success('Account created successfully!');
      navigate('/dashboard'); 
    } catch (err) {
      toast.error('Registration failed. Email might already exist.');
    }
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* Floating Theme Toggle */}
      <button 
        onClick={toggleTheme}
        style={{ 
          position: 'absolute', top: '24px', right: '24px', background: 'var(--bg-surface)', 
          border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', 
          justifyContent: 'center', color: 'var(--text-muted)', padding: '10px', borderRadius: '50%', 
          boxShadow: 'var(--shadow-md)', transition: 'background-color 0.3s ease, border-color 0.3s ease' 
        }}
        title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
      >
        {theme === 'light' ? <Moon size={22} /> : <Sun size={22} color="var(--text-main)" />}
      </button>

      {/* Centered Registration Card */}
      <div style={{ width: '100%', maxWidth: '420px', background: 'var(--bg-surface)', padding: '40px', borderRadius: '16px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)' }}>
        
        {/* Top Logo & Welcome Area */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
          <div style={{ 
            width: '56px', height: '56px', 
            background: 'linear-gradient(135deg, var(--primary), #8B5CF6)', 
            borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
            marginBottom: '20px', boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)' 
          }}>
            <CheckCircle2 color="white" size={32} />
          </div>
          <h2 style={{ fontSize: '26px', fontWeight: '700', color: 'var(--text-main)', margin: '0 0 8px 0' }}>Create an account</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px', margin: 0, textAlign: 'center' }}>Join VelocityBoard to start managing your projects</p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Full Name Input */}
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: 'var(--text-main)', marginBottom: '8px' }}>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                style={{ 
                  width: '100%', padding: '12px 16px 12px 40px', background: 'var(--bg-base)', 
                  border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-main)', 
                  outline: 'none', fontSize: '15px', transition: 'border-color 0.2s', boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>

          {/* Email Input */}
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: 'var(--text-main)', marginBottom: '8px' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{ 
                  width: '100%', padding: '12px 16px 12px 40px', background: 'var(--bg-base)', 
                  border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-main)', 
                  outline: 'none', fontSize: '15px', transition: 'border-color 0.2s', boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: 'var(--text-main)', marginBottom: '8px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                style={{ 
                  width: '100%', padding: '12px 16px 12px 40px', background: 'var(--bg-base)', 
                  border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-main)', 
                  outline: 'none', fontSize: '15px', transition: 'border-color 0.2s', boxSizing: 'border-box'
                }}
                required
                minLength="6"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button type="submit" style={{ 
            width: '100%', padding: '14px', background: 'var(--primary)', color: 'white', 
            border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', 
            cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', 
            gap: '8px', marginTop: '14px', transition: 'background-color 0.2s' 
          }}>
            Create Account <ArrowRight size={18} />
          </button>

        </form>

        {/* Footer Link */}
        <p style={{ textAlign: 'center', marginTop: '28px', fontSize: '14px', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Sign in</Link>
        </p>

      </div>
    </div>
  );
};

export default Register;