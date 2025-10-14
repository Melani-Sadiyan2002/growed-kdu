import React from 'react'
import Section from '../components/Section.jsx'

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <div className="container py-16 md:py-24 grid md:grid-cols-2 items-center gap-10">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              Wireframe → Working UI
            </h1>
            <p className="text-gray-600 mt-4">
              Drop your Figma screenshots and map each block to React components.
            </p>
            <div className="mt-6 flex gap-3">
              <a href="/dashboard" className="btn-primary">Open Dashboard</a>
              <a href="/login" className="btn-ghost">Try Login</a>
            </div>
          </div>
          <div className="card p-6">
            <div className="aspect-video rounded-xl bg-gray-100 grid place-items-center">
              <span className="text-gray-500">Hero image / mockup</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <Section title="Features" subtitle="Replace these with blocks from your wireframe.">
        <div className="grid md:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="card p-6">
              <div className="h-10 w-10 rounded-lg bg-gray-100 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Feature {i}</h3>
              <p className="text-gray-600">Short description for a module or value prop.</p>
            </div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section className="bg-gray-900 text-white rounded-none">
        <div className="card bg-gray-800 text-white p-8 md:p-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-semibold">Ready to map your UI?</h3>
              <p className="text-gray-300 mt-1">We’ll convert your wireframes into clean React components.</p>
            </div>
            <a href="/login" className="btn bg-white text-gray-900 hover:bg-gray-100">Get Started</a>
          </div>
        </div>
      </Section>
    </div>
  )
}