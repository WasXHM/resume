import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Layers3,
  Menu,
  MonitorSmartphone,
  Printer,
  ServerCog,
  X,
} from 'lucide-react'
import {
  capabilities,
  facts,
  navigation,
  principles,
  profile,
  profileIndex,
  projects,
  workExperiences,
  workflow,
} from './data/resume.js'

const capabilityIcons = [MonitorSmartphone, Layers3, Code2, ServerCog]
const workProjectIds = workExperiences.flatMap((experience) => experience.projects.map((project) => project.id))

function BrandMark({ compact = false }) {
  return (
    <div className={`brand-mark${compact ? ' brand-mark--compact' : ''}`} aria-hidden="true">
      <span>{profile.initials}</span>
    </div>
  )
}

function Navigation({ activeSection, onNavigate, mobile = false }) {
  return (
    <nav className="site-nav" aria-label={mobile ? '移动端页面导航' : '页面导航'}>
      <p className="nav-label">INDEX / 内容索引</p>
      <ul>
        {navigation.map((item) => {
          const isActive = item.id === activeSection

          return (
            <li key={item.id}>
              <a
                className={isActive ? 'nav-link is-active' : 'nav-link'}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={onNavigate}
              >
                <span className="nav-index">{item.index}</span>
                <span>{item.label}</span>
                <ChevronRight size={16} strokeWidth={1.7} aria-hidden="true" />
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function Sidebar({ activeSection, inert = false }) {
  return (
    <aside className="sidebar" aria-label="个人档案侧栏" inert={inert || undefined}>
      <div className="sidebar-brand">
        <BrandMark />
        <div>
          <p className="brand-name">{profile.displayName}</p>
          <p className="brand-role">{profile.role}</p>
        </div>
      </div>

      <Navigation activeSection={activeSection} />

      <div className="sidebar-note">
        <div className="availability-line">
          <span className="status-dot" aria-hidden="true" />
          <span>{profile.status}</span>
        </div>
        <p>{profile.location}</p>
        <a href={profile.github} target="_blank" rel="noreferrer">
          GitHub / WasXHM
          <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
        </a>
      </div>
    </aside>
  )
}

function MobileDrawer({ activeSection, isOpen, onClose, triggerRef }) {
  const drawerRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const drawer = drawerRef.current
    const focusable = drawer?.querySelectorAll('a[href], button:not([disabled])') ?? []
    focusable[0]?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab' || focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      triggerRef.current?.focus()
    }
  }, [isOpen, onClose, triggerRef])

  if (!isOpen) return null

  return (
    <div className="mobile-nav-layer">
      <button
        className="drawer-backdrop"
        type="button"
        aria-label="关闭导航"
        tabIndex={-1}
        onClick={onClose}
      />
      <aside
        id="mobile-navigation"
        className="mobile-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="页面导航"
      >
        <div className="drawer-header">
          <div className="sidebar-brand">
            <BrandMark compact />
            <div>
              <p className="brand-name">{profile.displayName}</p>
              <p className="brand-role">个人档案</p>
            </div>
          </div>
          <button className="icon-button" type="button" aria-label="关闭导航" onClick={onClose}>
            <X size={20} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
        <Navigation activeSection={activeSection} onNavigate={onClose} mobile />
        <div className="drawer-footer">
          <span className="status-dot" aria-hidden="true" />
          {profile.status}
        </div>
      </aside>
    </div>
  )
}

function Topbar({ isMenuOpen, onMenuOpen, menuButtonRef }) {
  return (
    <header className="topbar">
      <div className="topbar-context">
        <button
          className="icon-button menu-button"
          type="button"
          aria-label="打开导航"
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={onMenuOpen}
          ref={menuButtonRef}
        >
          <Menu size={20} strokeWidth={1.7} aria-hidden="true" />
        </button>
        <div>
          <p className="topbar-eyebrow">PERSONAL ARCHIVE</p>
          <p className="topbar-title">个人档案 / {profile.updatedAt}</p>
        </div>
      </div>
      <div className="topbar-actions">
        <button className="button button--secondary button--compact" type="button" onClick={() => window.print()}>
          <Printer size={17} strokeWidth={1.7} aria-hidden="true" />
          <span className="topbar-action-label">打印档案</span>
        </button>
        <a className="button button--primary button--compact" href={profile.github} target="_blank" rel="noreferrer">
          <Github size={17} strokeWidth={1.7} aria-hidden="true" />
          <span className="topbar-action-label">查看 GitHub</span>
        </a>
      </div>
    </header>
  )
}

function SectionHeading({ eyebrow, headingId, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={headingId}>{title}</h2>
        {description ? <p className="section-description">{description}</p> : null}
      </div>
      {action ? <div className="section-action">{action}</div> : null}
    </div>
  )
}

function HeroSection() {
  return (
    <section className="hero section-reveal" id="profile" aria-labelledby="profile-title">
      <div className="hero-copy">
        <p className="eyebrow">{profile.eyebrow}</p>
        <h1 id="profile-title">{profile.headline}</h1>
        <p className="hero-introduction">{profile.introduction}</p>
        <div className="hero-actions">
          <a className="button button--primary" href="#experience">
            查看工作经历
            <ArrowDown size={18} strokeWidth={1.7} aria-hidden="true" />
          </a>
          <a className="button button--secondary" href={profile.github} target="_blank" rel="noreferrer">
            GitHub 主页
            <ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" />
          </a>
        </div>
      </div>

      <aside className="identity-panel" aria-label="个人档案索引">
        <div className="identity-visual" aria-hidden="true">
          <span className="axis axis--horizontal" />
          <span className="axis axis--vertical" />
          <span className="corner corner--top-left" />
          <span className="corner corner--bottom-right" />
          <strong>{profile.initials}</strong>
          <small>WAS / XHM</small>
        </div>
        <div className="identity-header">
          <div>
            <p className="identity-kicker">PROFILE INDEX</p>
            <h2>{profile.displayName}</h2>
          </div>
          <span className="status-label">
            <span className="status-dot" aria-hidden="true" />
            {profile.statusEn}
          </span>
        </div>
        <dl className="identity-list">
          {profileIndex.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <dl className="fact-strip" aria-label="个人信息摘要">
        {facts.map((fact) => (
          <div className="fact-item" key={fact.label}>
            <dt>{fact.label}</dt>
            <dd className="fact-value">{fact.value}</dd>
            <dd className="fact-note">{fact.note}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function ExperienceSection() {
  const [expandedProjects, setExpandedProjects] = useState(() => new Set(workProjectIds.slice(0, 1)))
  const areAllExpanded = workProjectIds.every((projectId) => expandedProjects.has(projectId))

  function toggleProject(projectId) {
    setExpandedProjects((current) => {
      const next = new Set(current)

      if (next.has(projectId)) {
        next.delete(projectId)
      } else {
        next.add(projectId)
      }

      return next
    })
  }

  function toggleAllProjects() {
    setExpandedProjects(areAllExpanded ? new Set() : new Set(workProjectIds))
  }

  return (
    <section className="page-section section-reveal" id="experience" aria-labelledby="experience-title">
      <SectionHeading
        eyebrow="PROFESSIONAL EXPERIENCE / 02"
        headingId="experience-title"
        title="工作经历"
        description="任职经历按就职时间由近及远排列；同一公司内优先呈现近期与持续负责的核心平台，并补充代表性客户交付。所有技术描述均以实际职责和架构边界为依据。"
        action={
          <button
            className="text-link experience-expand-all"
            type="button"
            aria-expanded={areAllExpanded}
            aria-controls={workProjectIds.map((projectId) => `experience-${projectId}-details`).join(' ')}
            onClick={toggleAllProjects}
          >
            {areAllExpanded ? '收起全部成果' : '展开全部成果'}
            <ChevronDown
              className={areAllExpanded ? 'is-rotated' : undefined}
              size={17}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </button>
        }
      />

      <div className="experience-list">
        {workExperiences.map((experience, experienceIndex) => (
          <article className="experience-record" key={experience.company}>
            <header className="experience-company">
              <div className="experience-company-mark" aria-hidden="true">
                <Building2 size={22} strokeWidth={1.55} />
                <span>{String(experienceIndex + 1).padStart(2, '0')}</span>
              </div>
              <div className="experience-company-main">
                <p className="experience-company-kicker">
                  {experience.status} / {experience.brand}
                </p>
                <h3>{experience.company}</h3>
                <p className="experience-position">
                  <BriefcaseBusiness size={15} strokeWidth={1.7} aria-hidden="true" />
                  <span>{experience.position}</span>
                  {experience.department ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{experience.department}</span>
                    </>
                  ) : null}
                  {experience.location ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{experience.location}</span>
                    </>
                  ) : null}
                  {experience.period ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <time>{experience.period}</time>
                    </>
                  ) : null}
                </p>
                {experience.summary ? (
                  <p className="experience-company-summary">{experience.summary}</p>
                ) : null}
              </div>
              {experience.website ? (
                <>
                  <a
                    className="text-link experience-company-link"
                    href={experience.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    公司官网
                    <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
                  </a>
                  <p className="print-only experience-company-print-url">
                    {experience.brand}: {experience.website}
                  </p>
                </>
              ) : null}
            </header>

            <div className="experience-project-list">
              {experience.projects.map((project, projectIndex) => {
                const isExpanded = expandedProjects.has(project.id)
                const detailId = `experience-${project.id}-details`
                const titleId = `experience-${project.id}-title`

                return (
                  <article
                    className={isExpanded ? 'experience-project is-expanded' : 'experience-project'}
                    key={project.id}
                  >
                    <div className="experience-project-summary">
                      <div className="experience-project-index" aria-hidden="true">
                        <span>{String(projectIndex + 1).padStart(2, '0')}</span>
                        <i />
                      </div>
                      <div className="experience-project-main">
                        <p className="experience-project-kicker">
                          {project.client ? `${project.client} / ` : null}
                          {project.stage}
                          {project.period ? (
                            <>
                              {' / '}
                              <time>{project.period}</time>
                            </>
                          ) : null}
                          {' · '}
                          {project.role}
                        </p>
                        <h4 id={titleId}>
                          {project.name}
                          <span>｜{project.subtitle}</span>
                        </h4>
                        <p>{project.description}</p>
                      </div>
                      <button
                        className="experience-project-toggle"
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={detailId}
                        onClick={() => toggleProject(project.id)}
                      >
                        <span>{isExpanded ? '收起成果' : '查看成果'}</span>
                        <ChevronDown size={18} strokeWidth={1.7} aria-hidden="true" />
                      </button>
                    </div>

                    <dl className="experience-project-facts">
                      <div>
                        <dt>项目角色</dt>
                        <dd>{project.role}</dd>
                      </div>
                      <div>
                        <dt>架构边界</dt>
                        <dd>{project.architecture}</dd>
                      </div>
                      <div className="experience-project-stack">
                        <dt>技术栈</dt>
                        <dd>{project.stack.join(' · ')}</dd>
                      </div>
                    </dl>

                    <div
                      className={
                        isExpanded
                          ? 'experience-project-details'
                          : 'experience-project-details is-collapsed'
                      }
                      id={detailId}
                      role="region"
                      aria-labelledby={titleId}
                    >
                      {project.scale ? (
                        <p className="experience-scale">
                          <span>规模证据</span>
                          {project.scale}
                        </p>
                      ) : null}

                      <div className="experience-highlights">
                        <p className="experience-detail-label">CORE CONTRIBUTIONS / 核心工作</p>
                        <ul>
                          {project.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                      </div>

                      {project.extensions ? (
                        <aside className="experience-extensions" aria-label={`${project.name} 延伸能力`}>
                          <p className="experience-detail-label">EXTENDED WORK / 延伸能力</p>
                          <ul>
                            {project.extensions.map((extension) => (
                              <li key={extension}>{extension}</li>
                            ))}
                          </ul>
                        </aside>
                      ) : null}
                    </div>
                  </article>
                )
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ProjectsSection() {
  return (
    <section className="page-section section-reveal" id="projects" aria-labelledby="projects-title">
      <SectionHeading
        eyebrow="SELECTED WORK / 03"
        headingId="projects-title"
        title="公开项目记录"
        description="以下项目均附公开仓库，项目说明以其中的代码与文档为依据，重点呈现问题、边界与工程质量。"
        action={
          <a className="text-link" href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer">
            全部仓库
            <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
          </a>
        }
      />

      <div className="project-list">
        {projects.map((project, index) => (
          <article className="project-row" key={project.name}>
            <div className="project-meta">
              <span className="project-number">{String(index + 1).padStart(2, '0')}</span>
              <p>{project.type}</p>
              <time>{project.year}</time>
            </div>
            <div className="project-main">
              <h3>{project.name}</h3>
              <p className="project-description">{project.description}</p>
              <p className="project-contribution">{project.contribution}</p>
              <ul className="tag-list" aria-label={`${project.name} 技术栈`}>
                {project.stack.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
              <div className="print-only project-print-url">
                <span>Source: {project.href}</span>
                {project.demoHref ? <span>Demo: {project.demoHref}</span> : null}
              </div>
            </div>
            <div className="project-links" role="group" aria-label={`${project.name} 项目链接`}>
              <a
                className="project-link"
                href={project.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`查看 ${project.name} 源码仓库`}
              >
                <Github size={17} strokeWidth={1.7} aria-hidden="true" />
                <span>源码</span>
              </a>
              {project.demoHref ? (
                <a
                  className="project-link"
                  href={project.demoHref}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`查看 ${project.name} 在线展示`}
                >
                  <ExternalLink size={17} strokeWidth={1.7} aria-hidden="true" />
                  <span>展示</span>
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function CapabilitiesSection() {
  return (
    <section className="page-section section-reveal" id="capabilities" aria-labelledby="capabilities-title">
      <SectionHeading
        eyebrow="CAPABILITY MAP / 04"
        headingId="capabilities-title"
        title="能力边界"
        description="跨端不意味着堆叠名词。这里把工作经历与公开项目中实际使用过的能力，按它们解决的问题重新组织。"
      />

      <div className="capability-layout">
        <div className="capability-intro">
          <p className="capability-index">01 — 04</p>
          <h3>从界面到交付，保持同一套判断标准。</h3>
          <p>
            我更关心技术是否让产品更清楚、更稳定、更容易继续演进，而不是为了展示复杂度引入复杂度。
          </p>
        </div>
        <div className="capability-list">
          {capabilities.map((capability, index) => {
            const Icon = capabilityIcons[index]

            return (
              <article className="capability-row" key={capability.title}>
                <div className="capability-icon" aria-hidden="true">
                  <Icon size={21} strokeWidth={1.6} />
                </div>
                <div>
                  <div className="capability-title-line">
                    <h3>{capability.title}</h3>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <p>{capability.description}</p>
                  <ul className="skill-list" aria-label={`${capability.title} 相关能力`}>
                    {capability.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ApproachSection() {
  return (
    <section className="page-section section-reveal" id="approach" aria-labelledby="approach-title">
      <SectionHeading
        eyebrow="WORKING METHOD / 05"
        headingId="approach-title"
        title="工作方法"
        description="把模糊任务变成可交付结果，需要连续完成判断、结构、实现与验证，而不是只完成其中一段。"
      />

      <div className="approach-layout">
        <ol className="workflow-list">
          {workflow.map((step) => (
            <li key={step.index}>
              <span className="workflow-index">{step.index}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>

        <aside className="principles-panel" aria-label="工程原则">
          <div className="principles-header">
            <FileText size={20} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <p>ENGINEERING NOTE</p>
              <h3>三个持续原则</h3>
            </div>
          </div>
          <ul>
            {principles.map((principle) => (
              <li key={principle}>
                <Check size={17} strokeWidth={1.8} aria-hidden="true" />
                <span>{principle}</span>
              </li>
            ))}
          </ul>
          <p className="principles-footnote">原则不是口号；它们应该能在代码、状态和交付方式里被检查。</p>
        </aside>
      </div>
    </section>
  )
}

function ContactSection() {
  const [copyState, setCopyState] = useState('idle')
  const timerRef = useRef(null)

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current)
    },
    [],
  )

  async function copyGitHubUrl() {
    try {
      await navigator.clipboard.writeText(profile.github)
      setCopyState('success')
    } catch {
      setCopyState('error')
    }

    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 2200)
  }

  const copyLabel = copyState === 'success' ? '已复制地址' : copyState === 'error' ? '复制失败' : '复制 GitHub 地址'

  return (
    <section className="contact-section section-reveal" id="contact" aria-labelledby="contact-title">
      <div className="contact-copy">
        <p className="eyebrow">CONTACT / 06</p>
        <h2 id="contact-title">从一个具体问题开始交流。</h2>
        <p>
          如果你正在寻找能够同时理解产品语境与工程约束的开发者，欢迎先从公开项目了解我的工作方式。
        </p>
      </div>
      <div className="contact-actions">
        <a className="button button--primary" href={profile.github} target="_blank" rel="noreferrer">
          前往 GitHub
          <ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" />
        </a>
        <button className="button button--secondary" type="button" onClick={copyGitHubUrl}>
          {copyState === 'success' ? (
            <Check size={18} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Copy size={18} strokeWidth={1.7} aria-hidden="true" />
          )}
          {copyLabel}
        </button>
        <p className="copy-status" role="status" aria-live="polite">
          {copyState === 'success' ? 'GitHub 地址已复制到剪贴板。' : null}
          {copyState === 'error' ? '暂时无法访问剪贴板，你可以直接打开 GitHub。' : null}
        </p>
      </div>
      <p className="print-only contact-print-url">GitHub: {profile.github}</p>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <BrandMark compact />
        <p>
          <strong>{profile.displayName}</strong>
          <span>{profile.role}</span>
        </p>
      </div>
      <p className="footer-meta">
        <span>STATIC ARCHIVE</span>
        <span>VERSION {profile.updatedAt}</span>
      </p>
    </footer>
  )
}

export default function App() {
  const [activeSection, setActiveSection] = useState(navigation[0].id)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const sectionIds = useMemo(() => navigation.map((item) => item.id), [])
  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]

        if (visibleEntry) setActiveSection(visibleEntry.target.id)
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
    )

    sectionIds.forEach((id) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [sectionIds])

  return (
    <>
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>
      <Sidebar activeSection={activeSection} inert={isMenuOpen} />
      <div className="app-main" inert={isMenuOpen || undefined}>
        <Topbar
          isMenuOpen={isMenuOpen}
          onMenuOpen={() => setIsMenuOpen(true)}
          menuButtonRef={menuButtonRef}
        />
        <main className="page-content" id="main-content">
          <HeroSection />
          <ExperienceSection />
          <ProjectsSection />
          <CapabilitiesSection />
          <ApproachSection />
          <ContactSection />
          <Footer />
        </main>
      </div>
      <MobileDrawer
        activeSection={activeSection}
        isOpen={isMenuOpen}
        onClose={closeMenu}
        triggerRef={menuButtonRef}
      />
    </>
  )
}
