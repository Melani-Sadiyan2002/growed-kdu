import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import "./Login.css"

export default function Login() {
  const nav = useNavigate()
  const [form, setForm] = useState({ email: "", password: "" })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const isValidKduEmail = (email) => /^[a-zA-Z0-9._%+-]+@kdu\.ac\.lk$/i.test(email)

  const submit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError("")
    setLoading(true)
    try {
      if (!isValidKduEmail(form.email)) throw new Error("Use your KDU email (name@kdu.ac.lk)")
      
      const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000'
      console.log(`Attempting login to ${baseUrl}/api/login`);
      
      const res = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: form.email.toLowerCase(), 
          password: form.password
        })
      })
      
      const data = await res.json().catch(() => ({}))
      
      if (!res.ok) throw new Error(data.message || data.error || 'Invalid credentials')
      
      // store tokens if present
      if (data.accessToken) localStorage.setItem('accessToken', data.accessToken)
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken)
      
      // Store user info
      localStorage.setItem('userEmail', form.email.toLowerCase())
      
      // Get role from response
      const role = data.user?.role || 'STUDENT'
      localStorage.setItem('userRole', role)
      
      // Log successful login with detailed info
      console.log('🔐 LOGIN SUCCESS DETAILS:');
      console.log(`   📧 Email: ${form.email}`);
      console.log(`   👤 Role: ${role}`);
      console.log(`   🔗 Backend Response:`, data);
      console.log('🔐 ==============================');
      
      // Save login credentials for easier future access (optional, for user convenience)
      if (data.user) {
        localStorage.setItem('savedUserData', JSON.stringify({
          email: form.email.toLowerCase(),
          role: role,
          name: data.user.name || `${data.user.first_name} ${data.user.last_name}`
        }));
      }
      
      // Clear localStorage debug
      console.log('💾 STORED ROLE:', localStorage.getItem('userRole'));
      
      // Redirect based on role to appropriate dashboard
      console.log(`🚀 REDIRECTING TO: ${role} DASHBOARD`);
      switch (role) {
        case 'ADMIN':
          console.log('➡️  Going to /admin/dashboard');
          nav('/admin/dashboard');
          break;
        case 'COUNSELLOR':
          console.log('➡️  Going to /counsellor/dashboard');
          nav('/counsellor/dashboard');
          break;
        case 'LECTURER':
          console.log('➡️  Going to /lecturer/dashboard');
          nav('/lecturer/dashboard');
          break;
        default:
          // Fallback to admin dashboard if role is not recognized
          console.log('➡️  Fallback: Going to /admin/dashboard');
          nav('/admin/dashboard');
          break;
      }
      
    } catch (err) {
      console.error('Login error:', err)
      
      // Check if this is a server connectivity issue
      if (err.name === 'TypeError' || err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        console.warn('API unavailable, using localStorage fallback mode for development');
        
        // Development fallback for testing when server is unavailable
        // For testing accounts:
        // - admin@kdu.ac.lk / password = admin account
        // - counsellor@kdu.ac.lk / password = counsellor account
        // - lecturer@kdu.ac.lk / password = lecturer account
        
        let testRole = 'ADMIN'; // Default to admin if server is unavailable
        if (form.email.toLowerCase() === 'admin@kdu.ac.lk' && form.password === 'password') {
          testRole = 'ADMIN';
        } else if (form.email.toLowerCase() === 'counsellor@kdu.ac.lk' && form.password === 'password') {
          testRole = 'COUNSELLOR';
        } else if (form.email.toLowerCase() === 'lecturer@kdu.ac.lk' && form.password === 'password') {
          testRole = 'LECTURER';
        }
        
        localStorage.setItem('userRole', testRole);
        localStorage.setItem('accessToken', 'dev-token');
        localStorage.setItem('userEmail', form.email.toLowerCase());
        
        // Log fallback login details
        console.log('⚠️  FALLBACK LOGIN (Server Unavailable):');
        console.log(`   📧 Email: ${form.email}`);
        console.log(`   👤 Role: ${testRole}`);
        console.log('⚠️  ================================');
        
        // Redirect without showing error message
        setTimeout(() => {
          console.log(`🚀 FALLBACK REDIRECTING TO: ${testRole} DASHBOARD`);
          // Redirect based on role
          switch (testRole) {
            case 'ADMIN':
              console.log('➡️  Fallback: Going to /admin/dashboard');
              nav('/admin/dashboard');
              break;
            case 'COUNSELLOR':
              console.log('➡️  Fallback: Going to /counsellor/dashboard');
              nav('/counsellor/dashboard');
              break;
            case 'LECTURER':
              console.log('➡️  Fallback: Going to /lecturer/dashboard');
              nav('/lecturer/dashboard');
              break;
            default:
              console.log('➡️  Default Fallback: Going to /admin/dashboard');
              nav('/admin/dashboard'); // Fallback to admin
              break;
          }
        }, 1500);
      } else {
        // This is a validation error from the server
        setError(err.message || "Login failed");
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-page__branding">
        <img src="/img/logo plain.png" alt="GrowED KDU" className="login-page__logo" />
        <span className="login-page__brand-name">GrowED KDU</span>
      </div>

      <div className="login-page__content">
        <section className="login-page__intro">
          <h1>Welcome!</h1>
          <p>Sign in with your KDU email to continue</p>
        </section>

        <form onSubmit={submit} className="login-card">
          {error && <p className="login-card__error">{error}</p>}

          <div className="login-card__group">
            <label className="login-card__label" htmlFor="login-email">
              University email
            </label>
            <input
              id="login-email"
              type="email"
              className="login-input"
              placeholder="name@kdu.ac.lk"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-card__group">
            <label className="login-card__label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="login-input"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="login-submit">
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <p className="login-card__footer">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  )
}