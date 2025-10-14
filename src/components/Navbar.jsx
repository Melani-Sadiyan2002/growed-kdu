import React from 'react'
import { Link, NavLink } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="border-b bg-white/80 backdrop-blur">
      <div className="container flex items-center justify-between py-3">
        <Link to="/" className="text-xl font-semibold">YourBrand</Link>
        <nav className="hidden md:flex gap-6">
          <NavLink to="/" className="text-gray-700 hover:text-black">Home</NavLink>
          <NavLink to="/dashboard" className="text-gray-700 hover:text-black">Dashboard</NavLink>
        </nav>
        <div className="flex gap-2">
          <NavLink to="/login" className="btn-ghost">Log in</NavLink>
          <a href="#" className="btn-primary">Sign up</a>
        </div>
      </div>
    </header>
  )
}
