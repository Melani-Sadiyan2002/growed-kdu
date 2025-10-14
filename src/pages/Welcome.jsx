import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Welcome() {
  const nav = useNavigate()
  
  console.log('Welcome component is rendering!')
  
  // Clear any old localStorage data from previous user table structure
  React.useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    if (userRole === 'STUDENT') {
      console.log('Clearing old STUDENT role data');
      localStorage.clear();
    }
  }, []);

  return (
    <section className="welcome-hero">
      <div className="welcome-hero__background" aria-hidden="true">
        <img src="/img/back2.jpg" alt="" className="welcome-hero__image" />
        <div className="welcome-hero__scrim" />
      </div>



      <div className="welcome-hero__content">
        <div className="welcome-hero__brand">
          <img src="/img/logo plain.png" alt="GrowED KDU" className="welcome-hero__brand-mark" />
          <span className="welcome-hero__brand-name">GrowED KDU</span>
        </div>

        <h1 className="welcome-hero__headline">
          Together we learn,
          <br />
          together we achieve,
          <br />
          together we grow stronger.
        </h1>

        <p className="welcome-hero__subcopy">
          Empowering KDU students and mentors with a dedicated space to connect, guide, and grow stronger together.
        </p>

        <div className="welcome-hero__cta-row">
          <button
            type="button"
            className="welcome-hero__cta"
            onClick={() => nav('/login')}
          >
            Let's Start
            <span className="welcome-hero__cta-icon" aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </div>
    </section>
  )
}
