import { AboutScene } from './Scene';

const milestones = [
  { date: '2026', title: 'Paytm AI Ideathon finalist', place: 'AI-powered payment reconciliation and MDR recovery' },
  { date: 'Jun 2026', title: 'E-Commerce Microservices Platform', place: 'Spring Boot, Docker and Kubernetes', link: '#project-2' },
  { date: 'May–Jun 2025', title: 'Full Stack Web Developer Intern', place: 'Kogniti Minds Private Limited' },
  { date: 'Expected 2027', title: 'B.E. Electronics and Communication', place: 'Nitte Meenakshi Institute of Technology, Bengaluru' },
  { date: 'Achievement', title: 'Code Conspiracy Hackathon · 1st place', place: 'NMIT ASE Club' },
];

export default function Journey() {
  return <section className="journey-page">
    <div className="journey-art" aria-hidden="true">
      <div className="journey-moon" />
      <div className="journey-symbols"><span>{'{ }'}</span><span>✦</span><span>{'</>'}</span><span>∑</span></div>
      <div className="journey-character"><AboutScene /></div>
    </div>
    <div className="journey-content">
      <span className="eyebrow">Ujjwal Singh</span><h1>My journey</h1>
      <ol className="milestones">{milestones.map(item => <li key={item.title}>
        <span className="milestone-date">{item.date}</span>
        <div>{item.link ? <a href={item.link}>{item.title} ↗</a> : <strong>{item.title}</strong>}<small>{item.place}</small></div>
      </li>)}</ol>
    </div>
  </section>;
}
