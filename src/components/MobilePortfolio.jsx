import { useState } from 'react'
import {
  Download,
  ExternalLink,
  Monitor,
  GraduationCap,
  Award,
  Layers,
  Cpu,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
} from 'lucide-react'
import { GithubIcon, LinkedinIcon, KaggleIcon } from './BrandIcons'
import useOSStore from '../store/useOSStore'

const CHANNEL_ICONS = {
  email: Mail,
  github: GithubIcon,
  linkedin: LinkedinIcon,
  kaggle: KaggleIcon,
}

export default function MobilePortfolio({ onSwitchToDesktop }) {
  const portfolioData = useOSStore((s) => s.portfolioData)
  const theme = useOSStore((s) => s.theme)
  const toggleTheme = useOSStore((s) => s.toggleTheme)

  const aboutData = portfolioData.about
  const projectsData = portfolioData.projects
  const skillsData = portfolioData.skills
  const educationData = portfolioData.education
  const achievementsData = portfolioData.achievements
  const contactData = portfolioData.contact
  const customResumeBase64 = portfolioData.customResumeBase64
  const customResumeName = portfolioData.customResumeName

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [formStatus, setFormStatus] = useState('idle')
  const [formError, setFormError] = useState(null)

  const formspreeEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormStatus('sending')
    setFormError(null)

    if (formspreeEndpoint) {
      try {
        const res = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(formData),
        })
        if (res.ok) {
          setFormStatus('sent')
        } else {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.error || 'Failed to deliver message.')
        }
      } catch (err) {
        setFormStatus('error')
        setFormError(err.message || 'Network transmission error.')
      }
    } else {
      setTimeout(() => {
        setFormStatus('sent')
      }, 1200)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[var(--bg-base)] text-[var(--text-primary)] font-sans overflow-x-hidden transition-colors duration-300">
      {/* 1. Desktop Experience Recommendation Banner */}
      <div className="sticky top-0 z-50 bg-[var(--menubar-bg)] backdrop-blur-md border-b border-[var(--border)] px-4 py-2.5 flex items-center justify-between gap-2 text-xs shadow-sm">
        <div className="flex items-center gap-2 text-[var(--text-muted)] truncate">
          <Monitor className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span className="truncate">Full experience available on desktop</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleTheme}
            title="Toggle theme"
            className="p-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)]"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--accent)]" />
            )}
          </button>
          <button
            onClick={onSwitchToDesktop}
            className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-[11px] font-mono font-medium transition-colors"
          >
            Desktop OS
          </button>
        </div>
      </div>

      <main className="max-w-xl mx-auto px-4 py-8 space-y-10">
        {/* 2. Hero Profile Card */}
        <section className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-3xl p-6 text-center space-y-4 shadow-xl relative overflow-hidden">
          <div className="relative inline-block mx-auto">
            {aboutData.avatarBase64 ? (
              <img
                src={aboutData.avatarBase64}
                alt={aboutData.name || 'Profile'}
                className="w-20 h-20 rounded-full object-cover border-2 border-[var(--accent-border)] shadow-xl"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[var(--bg-elevated)] border-2 border-[var(--accent-border)] flex items-center justify-center text-xl font-bold font-mono text-[var(--accent)] shadow-xl">
                {aboutData.initials || 'AM'}
              </div>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
              {aboutData.name}
            </h1>
            <p className="text-xs text-[var(--accent)] font-medium mt-1 leading-relaxed">
              {aboutData.title}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-elevated)] border border-emerald-500/30 text-[11px] font-medium text-[var(--status-success)]">
            <span>{aboutData.status || '🟢 Open to Opportunities'}</span>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
            {aboutData.bio}
          </p>

          <div className="flex items-center justify-center gap-2 pt-2">
            {aboutData.socialLinks?.github && (
              <a
                href={aboutData.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                title="GitHub"
                className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent)] flex items-center justify-center transition-colors"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            )}
            {aboutData.socialLinks?.linkedin && (
              <a
                href={aboutData.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                title="LinkedIn"
                className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent)] flex items-center justify-center transition-colors"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
            )}
            {aboutData.socialLinks?.kaggle && (
              <a
                href={aboutData.socialLinks.kaggle}
                target="_blank"
                rel="noopener noreferrer"
                title="Kaggle"
                className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent)] flex items-center justify-center transition-colors"
              >
                <KaggleIcon className="w-4 h-4" />
              </a>
            )}
            {aboutData.socialLinks?.email && (
              <a
                href={aboutData.socialLinks.email}
                title="Email"
                className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent)] flex items-center justify-center transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            )}
          </div>

          <div className="pt-2">
            <a
              href={customResumeBase64 || '/resume.pdf'}
              download={customResumeName || 'Afsal_Resume.pdf'}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md no-underline"
            >
              <Download className="w-4 h-4" />
              <span>Download Resume</span>
            </a>
          </div>
        </section>

        {/* 3. Stats Section */}
        <section className="grid grid-cols-3 gap-2.5">
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-3 text-center">
            <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">
              Projects
            </div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-1">
              {aboutData.stats?.projectsCompleted || '12+'}
            </div>
          </div>
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-3 text-center">
            <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">
              Tech Stack
            </div>
            <div className="text-xl font-bold font-mono text-[var(--accent)] mt-1">
              {aboutData.stats?.technologies || '24+'}
            </div>
          </div>
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-3 text-center">
            <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase">
              Status
            </div>
            <div className="text-xs font-semibold font-mono text-[var(--status-success)] mt-2 truncate">
              Available
            </div>
          </div>
        </section>

        {/* 4. Projects Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-[var(--border)]">
            <Layers className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Featured Projects
            </h2>
          </div>

          <div className="space-y-3">
            {(projectsData.projects || []).map((project) => (
              <div
                key={project.id}
                className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {project.title}
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--accent)] shrink-0 border border-[var(--border)]">
                    {project.category}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {project.shortDescription || project.fullDescription}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(project.technologies || []).map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[10px] font-mono text-[var(--text-primary)] border border-[var(--border)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 pt-1">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[var(--accent)] hover:underline flex items-center gap-1"
                    >
                      <GithubIcon className="w-3 h-3" />
                      <span>Code</span>
                    </a>
                  )}
                  {project.liveDemoUrl && (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[var(--status-success)] hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Skills Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-[var(--border)]">
            <Cpu className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Technical Skills
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(skillsData.categories || {}).map(
              ([categoryName, skillsList]) => (
                <div
                  key={categoryName}
                  className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-2.5"
                >
                  <h3 className="text-xs font-mono text-[var(--accent)] uppercase tracking-wider font-semibold">
                    {categoryName}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {skillsList.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-primary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {/* 6. Education Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-[var(--border)]">
            <GraduationCap className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Education &amp; Certifications
            </h2>
          </div>

          <div className="space-y-3">
            {(educationData.timeline || educationData.education || []).map((edu, idx) => (
              <div
                key={edu.id || idx}
                className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-bold text-[var(--text-primary)]">
                    {edu.institution}
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--accent)] shrink-0">
                    {edu.yearRange || edu.period}
                  </span>
                </div>
                <div className="text-xs text-[var(--accent)] font-medium">
                  {edu.degree}
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
                  {edu.details || edu.description}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">
              Certificates
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(educationData.certifications || []).slice(0, 6).map((cert) => (
                <div
                  key={cert.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {cert.name}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {cert.issuer} • {cert.year}
                    </div>
                  </div>
                  {cert.link && (
                    <a
                      href={cert.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent)] shrink-0 p-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Achievements Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-[var(--border)]">
            <Award className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Achievements &amp; Honors
            </h2>
          </div>

          <div className="space-y-2.5">
            {(achievementsData.achievements || []).map((ach) => (
              <div
                key={ach.id}
                className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    {ach.title}
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--accent)]">
                    {ach.year}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">
                  {ach.organization}
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-0.5">
                  {ach.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Contact Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-[var(--border)]">
            <Mail className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Get in Touch
            </h2>
          </div>

          <div className="space-y-2">
            {(contactData.links || []).map((link) => {
              const Icon = CHANNEL_ICONS[link.id] || ExternalLink
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-3 flex items-center justify-between hover:border-[var(--accent-border)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--accent)]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {link.name}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">
                        {link.handle}
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                </a>
              )
            })}
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-semibold text-[var(--text-primary)]">
              Send a Quick Message
            </h3>

            {formStatus === 'sent' ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[var(--status-success)] mx-auto" />
                <div className="text-xs font-bold text-[var(--text-primary)]">
                  Message Sent!
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Afsal will get back to you shortly.
                </p>
                <button
                  onClick={() => setFormStatus('idle')}
                  className="text-xs text-[var(--accent)] font-mono underline pt-2"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] font-mono"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] font-mono"
                />
                <input
                  type="text"
                  required
                  placeholder="Subject"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] font-mono"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Your Message..."
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] resize-none font-mono"
                />

                {formStatus === 'error' && (
                  <div className="flex items-center gap-1.5 text-xs text-[var(--status-danger)] font-mono">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{formError || 'Failed to send message.'}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={formStatus === 'sending'}
                  className="w-full py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {formStatus === 'sending' ? 'Sending...' : 'Send Message'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center py-6 border-t border-[var(--border)] space-y-2 text-[var(--text-muted)] text-[11px] font-mono">
          <div>AFSAL OS • Portfolio Edition</div>
          <div>Built with React, Vite &amp; Tailwind CSS</div>
          <div>
            <button
              onClick={onSwitchToDesktop}
              className="text-[var(--accent)] hover:underline"
            >
              Launch Desktop OS Mode
            </button>
          </div>
        </footer>
      </main>
    </div>
  )
}
