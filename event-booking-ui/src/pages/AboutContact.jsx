import React from 'react';
import { ShieldCheck, Database, Server, Star, HelpCircle } from 'lucide-react';

export default function AboutContact() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Project Documentation</h1>
          <p className="page-subtitle">Architecture design & technical stack details</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Tech Stack Summary */}
        <div className="glass-panel" style={{ padding: '2.5rem' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Server size={20} style={{ color: '#a855f7' }} />
            Tech Stack Overview
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            This application is built in compliance with the <strong>"Advanced C# Project Guideline & Requirements 2026"</strong>. Data integrity and client-server validation are prioritized across all layers.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
              <h3 style={{ fontSize: '0.9rem', color: '#f3f4f6', fontWeight: 600 }}>Frontend React</h3>
              <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                Vite-powered Single Page Application. Form validation, dynamic seat allocation check, and API endpoints communication via Axios.
              </p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
              <h3 style={{ fontSize: '0.9rem', color: '#f3f4f6', fontWeight: 600 }}>ASP.NET Core API</h3>
              <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                RESTful API built on .NET 10. Separation of concerns with repositories injecting SQL clients. CORS-enabled and Swagger documented.
              </p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
              <h3 style={{ fontSize: '0.9rem', color: '#f3f4f6', fontWeight: 600 }}>ADO.NET & SQL</h3>
              <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                Pure ADO.NET connection protocols. Direct SQL query scripts execution using commands. No EF Core or ORM abstraction.
              </p>
            </div>
          </div>
        </div>

        {/* Transaction Highlight */}
        <div className="glass-panel" style={{ padding: '2.5rem', background: 'rgba(16, 185, 129, 0.03)', borderColor: 'rgba(16, 185, 129, 0.15)' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981' }}>
            <ShieldCheck size={20} />
            Seat Locking & Transaction Logic
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1rem' }}>
            To prevent ticket double-selling or overbooking under high-load parallel request scenarios, ticket purchase runs inside an isolated SQL transaction:
          </p>
          <ol style={{ paddingLeft: '1.5rem', fontSize: '0.9rem', color: '#9ca3af', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li>
              <strong>Update Lock (`WITH (UPDLOCK)`)</strong>: When selecting available seats for the event, a write-intent row lock is placed to queue any parallel checks on the same event.
            </li>
            <li>
              <strong>Server-side Verification</strong>: The backend checks the actual DB state of seats. If available seats are insufficient, the transaction immediately throws an exception and rolls back.
            </li>
            <li>
              <strong>Seat Reduction</strong>: The event's available seats are subtracted before creating the booking entry.
            </li>
            <li>
              <strong>Atomic Insertion</strong>: The booking record and the payment receipt are inserted within the same commit boundary. Any unexpected failure rollbacks all tables back to their original states.
            </li>
          </ol>
        </div>

        {/* Contact/Credits */}
        <div className="glass-panel" style={{ padding: '2.5rem' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HelpCircle size={20} style={{ color: '#a855f7' }} />
            Submission & Evaluation Context
          </h2>
          <div style={{ color: '#9ca3af', fontSize: '0.95rem', lineHeight: '1.6' }}>
            <p style={{ marginBottom: '1rem' }}>
              This prototype completes the full-stack grading components, including database tables design (5 tables total including Payments), ADO.NET repositories, Swagger UI APIs, and React views.
            </p>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.25rem', marginTop: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block' }}>Course Assessment:</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f3f4f6' }}>Advanced Programming Project</span>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block' }}>Project Weight:</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f3f4f6' }}>15 Marks Total</span>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block' }}>Timeline:</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f3f4f6' }}>25 Days Sprint</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
