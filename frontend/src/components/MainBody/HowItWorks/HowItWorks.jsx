import { Send, Upload, ListTodo, Calendar, CloudUpload, ScrollText } from 'lucide-react';
import './HowItWorks.css';

export default function HowItWorks() {
  const steps = [
    { id: 1, icon: <Send size={16} />, title: 'Submission Opens', desc: 'VP opens the portal and sets the submission window & deadline.', theme: 'step-blue' },
    { id: 2, icon: <Upload size={16} />, title: 'Submit Agendas', desc: 'GS, Senators and Campus Janta submit their agendas.', theme: 'step-green' },
    { id: 3, icon: <ListTodo size={16} />, title: 'Review & Finalize', desc: 'VP reviews all submissions and finalizes the senate agenda.', theme: 'step-purple' },
    { id: 4, icon: <Calendar size={16} />, title: 'Senate Meeting', desc: 'Senate meets and discusses the finalized agendas.', theme: 'step-orange' },
    { id: 5, icon: <CloudUpload size={16} />, title: 'Upload Discussions', desc: 'Upload discussion/notes for each agenda after the meeting.', theme: 'step-lightblue' },
    { id: 6, icon: <ScrollText size={16} />, title: 'Generate Minutes', desc: 'System generates minutes in a structured format.', theme: 'step-red' }
  ];

  return (
    <div className="how-it-works-container">
      <h2 className="how-it-works-title">How it works?</h2>
      <div className="steps-wrapper">
        {steps.map((step, index) => (
          <div key={step.id} className="step-item">
            <div className={`step-header-row ${step.theme}`}>
              <span className="step-badge">{step.id}</span>
              <div className="step-icon-circle">{step.icon}</div>
              {index < steps.length - 1 && <span className="step-arrow">→</span>}
            </div>
            <h3 className="step-heading">{step.title}</h3>
            <p className="step-desc">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}