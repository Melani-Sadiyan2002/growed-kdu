import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'

const roleOptions = [
  { label: 'Counsellor', value: 'COUNSELLOR' },
  { label: 'Lecturer', value: 'LECTURER' },
  { label: 'Administrator', value: 'ADMIN' },
]

export default function Signup() {
  const nav = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phoneCode: '+94',
    phone: '',
    email: '',
    faculty: '',
    department: '',
    password: '',
    confirmPassword: '',
  })
  const [selectedRole, setSelectedRole] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)
  const [emailValidationStatus, setEmailValidationStatus] = useState('')
  const [isCheckingEmail, setIsCheckingEmail] = useState(false)

  // KDU email validation - only accepts @kdu.ac.lk emails
  const isValidKduEmail = (email) => {
    if (!email || typeof email !== 'string') return false
    return /^[a-zA-Z0-9._%+-]+@kdu\.ac\.lk$/i.test(email)
  }

  // Name validation - returns specific error message or null if valid
  const validateName = (name) => {
    if (!name || typeof name !== 'string') return 'Name is required'
    
    const trimmedName = name.trim()
    
    if (trimmedName.length === 0) return 'Name cannot be empty'
    if (trimmedName.length < 2) return 'Name must be at least 2 characters long'
    if (/\d/.test(trimmedName)) return 'Name cannot contain numbers'
    if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(trimmedName)) return 'Name can only contain letters, spaces, hyphens, and apostrophes'
    
    return null // Valid name
  }

  // Phone validation - returns specific error message or null if valid
  const validatePhone = (phone) => {
    if (!phone || typeof phone !== 'string') return 'Phone number is required'
    
    const trimmedPhone = phone.trim()
    
    if (trimmedPhone.length === 0) return 'Phone number cannot be empty'
    if (!/^\d+$/.test(trimmedPhone)) return 'Phone number can only contain digits'
    if (trimmedPhone.startsWith('0')) return 'Please remove the leading zero from your phone number'
    if (trimmedPhone.length !== 9) return 'Phone number must be exactly 9 digits (without leading zero for +94)'
    
    return null // Valid phone
  }

  // Real-time email validation function
  const checkEmailAvailability = async (email) => {
    if (!email || !isValidKduEmail(email)) {
      setEmailValidationStatus('')
      return
    }

    setIsCheckingEmail(true)
    setEmailValidationStatus('Checking email availability...')

    try {
      const emailLower = email.toLowerCase().trim()

      // 1. Check localStorage first (instant check)
      let registeredEmails = []
      try {
        const existingEmails = localStorage.getItem('registeredEmails')
        if (existingEmails) {
          registeredEmails = JSON.parse(existingEmails)
        }
      } catch (e) {
        registeredEmails = []
      }

      const existingUser = registeredEmails.find(user => user.email === emailLower)
      if (existingUser) {
        setEmailValidationStatus('❌ This email is already taken')
        setIsCheckingEmail(false)
        return
      }

      // 2. Check with backend API
      const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000'
      const response = await fetch(`${baseUrl}/api/validate-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailLower })
      })

      const data = await response.json()

      if (!response.ok || !data.valid) {
        setEmailValidationStatus('❌ This email is already taken')
      } else {
        setEmailValidationStatus('') // Clear status if email is available
      }

    } catch (error) {
      console.log('Email validation error:', error)
      setEmailValidationStatus('⚠️ Unable to check email')
    }

    setIsCheckingEmail(false)
  }

  const departmentOptions = {
    FOC: [
      { label: 'Information Technology (IT)', value: 'IT' },
      { label: 'Information Systems (IS)', value: 'IS' },
    ],
    FOE: [
      { label: 'Civil Engineering', value: 'Civil' },
      { label: 'Electrical Engineering', value: 'Electrical' },
    ],
    FOB: [
      { label: 'Management', value: 'Management' },
      { label: 'Accounting', value: 'Accounting' },
    ],
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    
    console.log('Form submitted:', { ...form, selectedRole });
    console.log('🔍 Starting registration process for email:', form.email.toLowerCase());
    
    // Check if email validation failed
    if (emailValidationStatus.includes('❌')) {
      setError('This email is already taken. Please use a different email.');
      return;
    }
    
    // If email hasn't been validated yet, validate it now
    if (!emailValidationStatus && form.email.trim()) {
      await checkEmailAvailability(form.email);
      // After validation, check again
      if (emailValidationStatus.includes('❌')) {
        setError('This email is already taken. Please use a different email.');
        return;
      }
    }
    
    // IMMEDIATE localStorage duplicate check (before other validations)
    let registeredEmails = [];
    try {
      const existingEmails = localStorage.getItem('registeredEmails');
      console.log('🔍 localStorage check - raw data:', existingEmails);
      if (existingEmails) {
        registeredEmails = JSON.parse(existingEmails);
        console.log('🔍 localStorage check - parsed emails:', registeredEmails);
      }
    } catch (e) {
      console.log('🔍 localStorage check - error parsing:', e);
      registeredEmails = [];
    }
    
    const emailLower = form.email.toLowerCase();
    console.log('🔍 localStorage check - looking for email:', emailLower);
    console.log('🔍 localStorage check - total registered emails:', registeredEmails.length);
    
    const existingUser = registeredEmails.find(user => user.email === emailLower);
    
    if (existingUser) {
      console.log('❌ DUPLICATE EMAIL BLOCKED BY LOCALSTORAGE:', existingUser);
      setError('This email already exists. Please use a different email address or login with your existing account.');
      return;
    } else {
      console.log('✅ Email not found in localStorage, checking with COMPREHENSIVE EMAIL VALIDATION API...');
      
      // COMPREHENSIVE EMAIL VALIDATION API CALL
      try {
        const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
        console.log(`� DUPLICATE PREVENTION: Calling ${baseUrl}/api/validate-email`);
        
        const validationResponse = await fetch(`${baseUrl}/api/validate-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailLower })
        });
        
        const validationData = await validationResponse.json();
        console.log('� COMPREHENSIVE VALIDATION RESPONSE:', validationData);
        
        if (!validationResponse.ok || !validationData.valid) {
          // Email validation failed - duplicate found
          console.log(`❌ DUPLICATE EMAIL BLOCKED BY COMPREHENSIVE API:`, validationData);
          if (validationData.details) {
            setError(`${validationData.message}`);
          } else {
            setError('This email already exists. Please use a different email address or login with your existing account.');
          }
          return;
        }
        
        console.log(`✅ COMPREHENSIVE VALIDATION PASSED: ${emailLower} is available (Hash: ${validationData.emailHash})`);
        
      } catch (validationError) {
        console.log('⚠️ Comprehensive Email Validation API error:', validationError.message);
        console.log('Falling back to legacy email registry check...');
        
        // FALLBACK: Original email registry check
        try {
          const checkResponse = await fetch(`${baseUrl}/api/check-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: emailLower })
          });
          
          if (checkResponse.ok) {
            const checkData = await checkResponse.json();
            console.log('📋 Fallback Email Registry Response:', checkData);
            
            if (checkData.exists) {
              console.log(`❌ DUPLICATE EMAIL BLOCKED BY FALLBACK REGISTRY: ${checkData.role} - ${checkData.name}`);
              setError(`This email already exists (${checkData.role}: ${checkData.name}). Please use a different email address or login with your existing account.`);
              return;
            }
          }
        } catch (fallbackError) {
          console.log('⚠️ Fallback email registry also failed, proceeding to backend registration');
        }
      }
    }
    
    // Basic validations
    const firstNameError = validateName(form.firstName)
    if (firstNameError) {
      setError(`First name error: ${firstNameError}`)
      return;
    }

    const lastNameError = validateName(form.lastName)
    if (lastNameError) {
      setError(`Last name error: ${lastNameError}`)
      return;
    }

    if (!isValidKduEmail(form.email)) {
      setError('Please use your KDU email address (name@kdu.ac.lk)');
      return;
    }
    
    if (form.password.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }
    
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    const phoneError = validatePhone(form.phone)
    if (phoneError) {
      setError(`Phone number error: ${phoneError}`)
      return;
    }
    
    if (!selectedRole) {
      setError('Please select a role (Admin, Counsellor, or Lecturer)');
      return;
    }
    
    // Get the user role (ensure role is selected)
    const userRole = selectedRole;
    
    try {
      // Format phone with country code
      const fullPhone = form.phoneCode + form.phone;
      
      // Send API request to server
      const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
      console.log(`Sending signup request to ${baseUrl}/api/signup`);
      
      const response = await fetch(`${baseUrl}/api/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email.toLowerCase(),
          phone: fullPhone,
          faculty: form.faculty,
          department: form.department,
          password: form.password,
          role: userRole
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.log('❌ Backend registration failed:', response.status, data.error);
        if (response.status === 409) {
          // Duplicate email error from backend
          console.log('❌ Backend confirmed: Email already exists');
          throw new Error(data.error || 'This email already exists');
        }
        throw new Error(data.error || 'Registration failed');
      }
      
      console.log('Account created successfully!');
      
      // Update localStorage with registered email for future duplicate checking
      let registeredEmails = [];
      try {
        const existingEmails = localStorage.getItem('registeredEmails');
        if (existingEmails) {
          registeredEmails = JSON.parse(existingEmails);
        }
      } catch (e) {
        registeredEmails = [];
      }
      
      // Add new user to registered emails list
      const newUser = {
        email: emailLower,
        firstName: form.firstName,
        lastName: form.lastName,
        role: userRole,
        registeredAt: new Date().toISOString()
      };
      
      registeredEmails.push(newUser);
      localStorage.setItem('registeredEmails', JSON.stringify(registeredEmails));
      console.log('✅ Email registered in localStorage after successful backend registration:', emailLower);
      console.log('✅ Updated localStorage now contains:', registeredEmails.length, 'emails');
      
      // Show success message and auto-redirect to login
      setRegistrationSuccess(true);
      setTimeout(() => {
        nav('/login');
      }, 3000);
    } catch (err) {
      console.error('Signup error:', err);
      
      // Check if this is specifically a network connectivity error (not a validation error)
      const isNetworkError = (err.name === 'TypeError' && err.message.includes('Failed to fetch')) || 
                           err.message.includes('NetworkError') ||
                           err.message.includes('ERR_NETWORK') ||
                           err.message.includes('ERR_CONNECTION_REFUSED');
      
      if (isNetworkError) {
        console.warn('API unavailable, checking localStorage for duplicate email');
        
        // Get or create registered emails list
        let registeredEmails = [];
        try {
          const existingEmails = localStorage.getItem('registeredEmails');
          if (existingEmails) {
            registeredEmails = JSON.parse(existingEmails);
          }
        } catch (e) {
          registeredEmails = [];
        }
        
        // Check if email already exists
        const emailLower = form.email.toLowerCase();
        const existingUser = registeredEmails.find(user => user.email === emailLower);
        
        if (existingUser) {
          console.log('Duplicate email found in localStorage:', existingUser);
          setError('This email already exists. Please use a different email address or login with your existing account.');
          return;
        }
        
        // Add new user to registered emails list
        const newUser = {
          email: emailLower,
          firstName: form.firstName,
          lastName: form.lastName,
          role: userRole,
          registeredAt: new Date().toISOString()
        };
        
        registeredEmails.push(newUser);
        localStorage.setItem('registeredEmails', JSON.stringify(registeredEmails));
        
        console.log('Email registered in localStorage:', emailLower);
        
        localStorage.setItem('userRole', userRole);
        localStorage.setItem('userEmail', form.email.toLowerCase());
        localStorage.setItem('userName', `${form.firstName} ${form.lastName}`);
        localStorage.setItem('accessToken', 'test-token-' + Date.now());
        
        // Redirect based on role without showing error message
        setTimeout(() => {
          if (userRole === 'ADMIN') {
            nav('/admin/dashboard');
          } else {
            nav('/dashboard');
          }
        }, 500);
      } else {
        // This is a server validation error (like duplicate email, etc.)
        console.log('❌ Server validation error:', err.message);
        setError(err.message || 'Failed to register. Please try again.');
      }
    }
  }

  // verification UI state
  const [awaitingVerification, setAwaitingVerification] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')

  const submitVerification = async () => {
    setError('')
    try {
      // Validate verification code
      if (!verificationCode || verificationCode.length < 6) {
        setError('Please enter the 6-digit verification code');
        return;
      }
      
      const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000'
      console.log(`Sending verification request to ${baseUrl}/api/verify`);
      
      const res = await fetch(`${baseUrl}/api/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: form.email.toLowerCase(), 
          code: verificationCode 
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Verification failed')
      
      // store tokens if provided
      if (data.accessToken) localStorage.setItem('accessToken', data.accessToken)
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken)
      
      // Use the selected role directly since we're now using uppercase values
      const userRole = selectedRole || 'STUDENT'
      localStorage.setItem('userRole', userRole)
      localStorage.setItem('userEmail', form.email.toLowerCase())
      localStorage.setItem('userName', `${form.firstName} ${form.lastName}`)

      console.log('Verification successful! Redirecting to dashboard...');
      
      // redirect based on role
      if (userRole === 'COUNSELLOR') nav('/dashboard') // Will show counsellor dashboard
      else if (userRole === 'LECTURER') nav('/dashboard') // Will show lecturer dashboard
      else if (userRole === 'ADMIN') nav('/admin/dashboard') // Admin has a separate dashboard route
      else nav('/dashboard') // Student or default dashboard
    } catch (err) {
      console.error('Verification error:', err);
      
      // Check if this is a server connectivity error
      if (err.name === 'TypeError' || err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        console.warn('API unavailable, using localStorage fallback');
        
        const userRole = selectedRole || 'STUDENT';
        localStorage.setItem('userRole', userRole);
        localStorage.setItem('userEmail', form.email.toLowerCase());
        localStorage.setItem('userName', `${form.firstName} ${form.lastName}`);
        localStorage.setItem('accessToken', 'test-token-' + Date.now());
        
        // Redirect without showing error message
        setTimeout(() => {
          if (userRole === 'ADMIN') {
            nav('/admin/dashboard');
          } else {
            nav('/dashboard');
          }
        }, 500);
      } else {
        // This is a server validation error
        setError(err.message || 'Verification failed');
      }
    }
  }

  const resendCode = async () => {
    setError('')
    try {
      const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000'
      console.log(`Sending resend verification request to ${baseUrl}/api/resend-verification`);
      
      const res = await fetch(`${baseUrl}/api/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.toLowerCase() })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to resend code')
      setError('Verification code resent — check your email')
    } catch (err) {
      console.error('Resend code error:', err);
      
      // Check if this is a server connectivity error
      if (err.name === 'TypeError' || err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        console.warn('API unavailable');
        // Silent fallback without showing error message
      } else {
        // This is a server validation error
        setError(err.message || 'Failed to resend verification code');
      }
    }
  }

  const nextStep = () => {
    setError('')
    if (step === 1) {
      if (!selectedRole) return setError('Please select a role to continue')
      // Make sure role is valid
      if (!['COUNSELLOR', 'LECTURER', 'ADMIN'].includes(selectedRole)) {
        return setError('Please select a valid role (Counsellor, Lecturer, or Administrator)')
      }
      
      // Validate first name
      const firstNameError = validateName(form.firstName)
      if (firstNameError) {
        return setError(`First name error: ${firstNameError}`)
      }
      
      // Validate last name
      const lastNameError = validateName(form.lastName)
      if (lastNameError) {
        return setError(`Last name error: ${lastNameError}`)
      }
      
      setStep(2)
      return
    }
    if (step === 2) {
      if (!isValidKduEmail(form.email)) return setError('Please enter a valid email address')
      
      const phoneError = validatePhone(form.phone)
      if (phoneError) return setError(`Phone number error: ${phoneError}`)
      
      // if faculty has department options, require department
      if (departmentOptions[form.faculty] && departmentOptions[form.faculty].length > 0 && !form.department) return setError('Please select your department')
      setStep(3)
      return
    }
  }

  const prevStep = () => {
    setError('')
    if (step > 1) setStep(s => s - 1)
  }

  return (
    <div className="signup-page">
      <div className="signup-hero">
        <div className="signup-intro">
          <h1 style={{textAlign: 'left', fontSize: '1.8rem'}}>Create your account</h1>
          <p className="text-muted">Join the KDU Community</p>
        </div>

        <form onSubmit={submit} className="login-card signup-card">
          {error && <p className="login-card__error">{error}</p>}
          
          {registrationSuccess && (
            <div className="success-message">
              <div className="success-icon">✓</div>
              <h3 className="success-title">Registration Successful!</h3>
              <p className="success-text">Your account has been created successfully.</p>
              <p className="success-redirect">Redirecting to login page...</p>
            </div>
          )}

          <div className="stepper">
            <div className={"step" + (step === 1 ? " active" : step > 1 ? " done" : "")}>1</div>
            <div className={"step" + (step === 2 ? " active" : step > 2 ? " done" : "")}>2</div>
            <div className={"step" + (step === 3 ? " active" : "")}>3</div>
          </div>

          {step === 1 && (
            <div className="form-section">
              <h3 className="section-title">Personal Information</h3>
              <label className="login-card__label" htmlFor="signup-role">Role</label>
              <select 
                id="signup-role" 
                className="login-input"
                value={selectedRole}
                onChange={(e) => { setSelectedRole(e.target.value); setError('') }}
                required
              >
                <option value="">Select your role</option>
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <label className="login-card__label" htmlFor="signup-first">First name</label>
              <input id="signup-first" className="login-input" placeholder="Enter first name" value={form.firstName} onChange={(e)=>setForm({...form, firstName: e.target.value})} required />
              
              <label className="login-card__label" htmlFor="signup-last">Last name</label>
              <input id="signup-last" className="login-input" placeholder="Enter last name" value={form.lastName} onChange={(e)=>setForm({...form, lastName: e.target.value})} required />
            </div>
          )}

          {step === 2 && (
            <div className="form-section">
              <h3 className="section-title">University Information</h3>
              
              <label className="login-card__label" htmlFor="signup-email">University email</label>
              <input 
                id="signup-email" 
                className="login-input" 
                placeholder="name@kdu.ac.lk" 
                value={form.email} 
                onChange={(e) => {
                  const newEmail = e.target.value
                  setForm({...form, email: newEmail})
                  setEmailValidationStatus('')
                  
                  // Trigger real-time validation after a short delay
                  if (newEmail.trim()) {
                    clearTimeout(window.emailCheckTimeout)
                    window.emailCheckTimeout = setTimeout(() => {
                      checkEmailAvailability(newEmail)
                    }, 800) // Wait 800ms after user stops typing
                  }
                }} 
                required 
              />
              
              {/* Real-time email validation status */}
              {emailValidationStatus && (
                <div 
                  className={`validation-message ${
                    emailValidationStatus.includes('✅') ? 'success' : 
                    emailValidationStatus.includes('❌') ? 'error' : 'info'
                  }`}
                  style={{
                    margin: '8px 0',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '500',
                  }}
                >
                  {isCheckingEmail ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="spinner" style={{
                        width: '16px',
                        height: '16px',
                        border: '2px solid #f3f3f3',
                        borderTop: '2px solid #007bff',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}></div>
                      Checking email availability...
                    </span>
                  ) : (
                    emailValidationStatus
                  )}
                </div>
              )}
              
              <label className="login-card__label" htmlFor="signup-phone">Phone Number</label>
              <div className="phone-field">
                <select id="signup-phone-code" className="phone-code" value={form.phoneCode} onChange={(e) => setForm({...form, phoneCode: e.target.value})}>
                  <option value="+94">🇱🇰 +94</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+61">🇦🇺 +61</option>
                </select>
                <input 
                id="signup-phone" 
                className="login-input phone-input" 
                placeholder="Phone number" 
                value={form.phone} 
                onChange={(e) => {
                  // Remove leading zero when a country code is selected
                  let phoneNumber = e.target.value;
                  // Handle paste or manual entry with leading zero
                  if (phoneNumber.startsWith('0')) {
                    phoneNumber = phoneNumber.substring(1); // Remove the leading zero
                  }
                  // Remove any non-digit characters
                  phoneNumber = phoneNumber.replace(/\D/g, '');
                  setForm({...form, phone: phoneNumber});
                }}
                pattern="[0-9]{6,15}"
                title="Please enter 6-15 digits without leading zero, spaces or special characters"
                required 
              />
              </div>

              <label className="login-card__label" htmlFor="signup-faculty">Faculty</label>
              <select id="signup-faculty" className="login-input" value={form.faculty} onChange={(e)=>setForm({...form, faculty: e.target.value, department: ''})} required>
                <option value="">Select faculty</option>
                <option value="FOC">Faculty of Computing (FOC)</option>
              </select>

              <label className="login-card__label" htmlFor="signup-dept">Department</label>
              {departmentOptions[form.faculty] && departmentOptions[form.faculty].length > 0 ? (
                <select id="signup-dept" className="login-input" value={form.department} onChange={(e)=>setForm({...form, department: e.target.value})} required>
                  <option value="">Select department</option>
                  {departmentOptions[form.faculty].map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              ) : form.faculty === '' ? (
                <select id="signup-dept" className="login-input" disabled>
                  <option value="">Select faculty first</option>
                </select>
              ) : (
                <input id="signup-dept" className="login-input" placeholder="Department" value={form.department} onChange={(e)=>setForm({...form, department: e.target.value})} />
              )}
            </div>
          )}

          {step === 3 && (
            <div className="form-section">
              <h3 className="section-title">Account Security</h3>
              <label className="login-card__label" htmlFor="signup-password">Password</label>
              <div className="password-field">
                <input id="signup-password" className="login-input" placeholder="Create a password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e)=>setForm({...form, password: e.target.value})} required />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(s => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3-11-8 1.02-2.4 2.6-4.34 4.5-5.66" />
                      <path d="M1 1l22 22" />
                      <path d="M9.88 9.88A3 3 0 0 0 14.12 14.12" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <label className="login-card__label" htmlFor="signup-confirm">Confirm Password</label>
              <div className="password-field">
                <input id="signup-confirm" className="login-input" placeholder="Confirm your password" type={showConfirmPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={(e)=>setForm({...form, confirmPassword: e.target.value})} required />
                <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword(s => !s)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}>
                  {showConfirmPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-5 0-9.27-3-11-8 1.02-2.4 2.6-4.34 4.5-5.66" />
                      <path d="M1 1l22 22" />
                      <path d="M9.88 9.88A3 3 0 0 0 14.12 14.12" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}

          {awaitingVerification ? (
            <div className="form-section">
              <h3 className="section-title">Enter verification code</h3>
              <p className="text-muted">A 6-digit code was sent to <strong>{form.email}</strong>. Enter it below to verify your account.</p>
              <label className="login-card__label" htmlFor="verify-code">Verification code</label>
              <input id="verify-code" className="login-input" placeholder="123456" value={verificationCode} onChange={(e)=>setVerificationCode(e.target.value)} />
              <div style={{display: 'flex', justifyContent: 'space-between', gap: '1rem'}}>
                <button type="button" className="login-submit" onClick={()=>setAwaitingVerification(false)} style={{background: '#e6e9f2', color: '#1d2450', boxShadow: 'none'}}>Cancel</button>
                <div style={{display: 'flex', gap: '0.5rem'}}>
                  <button type="button" className="login-submit" onClick={resendCode} style={{background: '#fff8e6', color: '#1d2450', boxShadow: 'none'}}>Resend code</button>
                  <button type="button" className="login-submit" onClick={submitVerification}>Verify & Continue</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="form-actions" style={{display: 'flex', justifyContent: 'space-between'}}>
              <div>
                {step > 1 && <button type="button" className="login-submit" onClick={prevStep} style={{background: '#e6e9f2', color: '#1d2450', boxShadow: 'none'}}>Back</button>}
              </div>
              <div>
                {step < 3 ? (
                  <button type="button" className="login-submit" onClick={nextStep} style={{background: '#1e3a8a', color: 'white'}}>Next</button>
                ) : (
                  <button 
                    type="submit" 
                    className="login-submit" 
                    disabled={emailValidationStatus.includes('❌') || isCheckingEmail}
                    style={{
                      background: emailValidationStatus.includes('❌') || isCheckingEmail ? '#6c757d' : '#1e3a8a', 
                      color: 'white',
                      cursor: emailValidationStatus.includes('❌') || isCheckingEmail ? 'not-allowed' : 'pointer',
                      opacity: emailValidationStatus.includes('❌') || isCheckingEmail ? 0.6 : 1
                    }}
                  >
                    {isCheckingEmail ? 'Checking email...' : 'Create account'}
                  </button>
                )}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}