import { useState, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import Shuffle from '../components/Shuffle'
import { SiCplusplus, SiPython, SiMongodb, SiDocker, SiKubernetes, SiJenkins, SiGit, SiLinux, SiGooglecloud, SiC } from 'react-icons/si'
import { FaJava, FaAws, FaBrain, FaClock, FaUsers, FaLightbulb } from 'react-icons/fa'
import { VscAzure } from 'react-icons/vsc'

export default function Skills() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' })

  const skillGroups = [
    {
      id: 'programming',
      title: 'Languages I Actually Code In',
      subtitle: 'Code I Write That (Mostly) Compiles',
      skills: [
        {
          name: 'C++',
          icon: <SiCplusplus className="text-[#00599c]" size={24} />,
          tier: 'CORE SYSTEMS',
          desc: 'High-performance computing, memory pointers, and algorithmic DSA',
          accent: '#00599c'
        },
        {
          name: 'Python',
          icon: <SiPython className="text-[#3776ab]" size={24} />,
          tier: 'AUTOMATION & AI',
          desc: 'Data pipelines, AI/ML scripting, and backend automation',
          accent: '#3776ab'
        },
        {
          name: 'Java',
          icon: <FaJava className="text-[#e76f00]" size={24} />,
          tier: 'ENTERPRISE OOP',
          desc: 'Robust object-oriented architectures, multithreading & JVM',
          accent: '#e76f00'
        },
        {
          name: 'C',
          icon: <SiC className="text-[#a8b9cc]" size={24} />,
          tier: 'FOUNDATIONAL',
          desc: 'System calls, bitwise operations, and low-level memory allocation',
          accent: '#a8b9cc'
        }
      ]
    },
    {
      id: 'tools',
      title: 'Tools & Cloud Arsenal',
      subtitle: 'Infrastructure, DevOps & Orchestration',
      skills: [
        {
          name: 'Docker',
          icon: <SiDocker className="text-[#2496ed]" size={24} />,
          tier: 'CONTAINERS',
          desc: 'Multi-stage container builds, microservices isolation, Docker Compose',
          accent: '#2496ed'
        },
        {
          name: 'Kubernetes',
          icon: <SiKubernetes className="text-[#326ce5]" size={24} />,
          tier: 'ORCHESTRATION',
          desc: 'Cluster management, ingress controllers, pod scaling & rollout strategies',
          accent: '#326ce5'
        },
        {
          name: 'Jenkins',
          icon: <SiJenkins className="text-[#d24939]" size={24} />,
          tier: 'CI/CD PIPELINE',
          desc: 'Declarative pipelines, automated triggers, build webhooks & tests',
          accent: '#d24939'
        },
        {
          name: 'Microsoft Azure',
          icon: <VscAzure className="text-[#0089d6]" size={24} />,
          tier: 'CERTIFIED CLOUD',
          desc: 'Virtual networks, compute VMs, Azure AD identity & governance',
          accent: '#0089d6'
        },
        {
          name: 'Amazon Web Services',
          icon: <FaAws className="text-[#ff9900]" size={24} />,
          tier: 'CLOUD INFRA',
          desc: 'EC2 instance compute, S3 object storage, IAM access control',
          accent: '#ff9900'
        },
        {
          name: 'Google Cloud Platform',
          icon: <SiGooglecloud className="text-[#4285f4]" size={24} />,
          tier: 'CLOUD SERVICES',
          desc: 'Cloud Run, VPC peering, cloud logging & container registry',
          accent: '#4285f4'
        },
        {
          name: 'MongoDB',
          icon: <SiMongodb className="text-[#47a248]" size={24} />,
          tier: 'NOSQL DATABASE',
          desc: 'Document schemas, aggregation pipelines & Atlas cloud clusters',
          accent: '#47a248'
        },
        {
          name: 'Git & GitHub',
          icon: <SiGit className="text-[#f05032]" size={24} />,
          tier: 'VERSION CONTROL',
          desc: 'Branch workflows, rebase strategies, GitHub Actions & PR reviews',
          accent: '#f05032'
        },
        {
          name: 'Linux',
          icon: <SiLinux className="text-[#fcc624]" size={24} />,
          tier: 'SYSTEM ADMIN',
          desc: 'Bash scripting, cron jobs, systemd services & process monitoring',
          accent: '#fcc624'
        }
      ]
    },
    {
      id: 'softskills',
      title: 'Soft Skills & Powers',
      subtitle: 'Execution Mindset & Team Collaboration',
      skills: [
        {
          name: 'Problem-Solving',
          icon: <FaBrain className="text-[#f43f5e]" size={24} />,
          tier: 'ANALYTICAL',
          desc: 'Root-cause incident analysis, edge-case debugging & algorithmic logic',
          accent: '#f43f5e'
        },
        {
          name: 'Time Management',
          icon: <FaClock className="text-[#eab308]" size={24} />,
          tier: 'EXECUTION',
          desc: 'Sprint pacing, task prioritization & on-time milestone delivery',
          accent: '#eab308'
        },
        {
          name: 'Leadership & Teamwork',
          icon: <FaUsers className="text-[#3b82f6]" size={24} />,
          tier: 'COLLABORATION',
          desc: 'Constructive code reviews, technical guidance & cross-functional alignment',
          accent: '#3b82f6'
        },
        {
          name: 'Adaptability',
          icon: <FaLightbulb className="text-[#10b981]" size={24} />,
          tier: 'AGILITY',
          desc: 'Rapid tech stack adoption, shifting problem domains & continuous growth',
          accent: '#10b981'
        }
      ]
    }
  ]

  const [selectedGroup, setSelectedGroup] = useState(skillGroups[0])

  return (
    <div ref={sectionRef} className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 md:py-8 flex flex-col items-center text-center">
      
      {/* Title (Shuffle Animation) */}
      <div className="mb-10 w-full flex justify-center">
        <Shuffle
          text="Things I Pretend to Understand"
          shuffleDirection="right"
          duration={0.38}
          animationMode="evenodd"
          shuffleTimes={1}
          ease="power3.out"
          stagger={0.025}
          threshold={0.1}
          triggerOnce
          triggerOnHover
          respectReducedMotion
          loop={false}
          className="font-wide font-black text-[5vw] md:text-[2.8vw] leading-none tracking-tighter text-[var(--color-fg)] uppercase text-center"
        />
      </div>

      {/* Dual Panel Layout */}
      <div className="grid lg:grid-cols-5 gap-8 items-stretch w-full text-left">
        
        {/* Left Column: Categories List (2 cols) */}
        <div className="lg:col-span-2 flex flex-col gap-2">
          <div className="font-mono text-[10px] mb-2 px-1 text-[var(--color-fg)] opacity-70 uppercase tracking-widest select-none flex justify-between">
            <span>Select Category</span>
            <span>{skillGroups.length} Groups</span>
          </div>
          
          <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-4 pb-4 lg:pb-0 scrollbar-none no-scrollbar w-full">
            {skillGroups.map((group, idx) => {
              const isSelected = selectedGroup?.id === group.id
              return (
                <motion.div
                  key={group.id}
                  onClick={() => setSelectedGroup(group)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: idx * 0.1, ease: "easeOut" }}
                  style={{
                    borderRadius: '12px',
                    background: isSelected ? 'rgba(255,16,42,0.1)' : 'rgba(10,4,6,0.52)',
                    borderColor: isSelected ? 'var(--color-red)' : 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(20px)'
                  }}
                  className={`border p-4 lg:p-5 cursor-pointer transition-all duration-300 group flex-shrink-0 w-[260px] lg:w-auto ${
                    isSelected ? 'border-[var(--color-red)] scale-[1.02] shadow-[0_0_20px_rgba(255,16,42,0.15)]' : 'hover:border-white/20 hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <h3 className={`font-wide text-base lg:text-lg font-bold tracking-wide transition-colors duration-300 ${
                      isSelected ? 'text-[var(--color-red)]' : 'text-[var(--color-fg)] group-hover:text-white'
                    }`}>
                      {group.title}
                    </h3>
                    {isSelected && (
                      <motion.div layoutId="indicator" className="w-2 h-2 rounded-full bg-[var(--color-red)] flex-shrink-0 shadow-[0_0_8px_rgba(255,16,42,0.8)]" />
                    )}
                  </div>
                  <p className="font-mono text-[9px] lg:text-[10px] text-[var(--color-fg)] opacity-60 uppercase tracking-wider">
                    {group.subtitle}
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-[9px] font-mono text-[var(--color-red)] font-bold">
                    <span>{group.skills.length} Capabilities</span>
                    <span>→</span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Right Column: Skills Showcase (3 cols) */}
        <div className="lg:col-span-3 flex flex-col">
          <div className="font-mono text-[10px] mb-2 px-1 text-[var(--color-fg)] opacity-70 uppercase tracking-widest flex justify-between">
            <span>Interactive Tech Cards</span>
            <span className="text-[var(--color-red)] font-bold">{selectedGroup.skills.length} Technologies Active</span>
          </div>

          <div 
            className="flex-1 border border-[var(--color-border)] p-6 lg:p-7 relative overflow-hidden flex flex-col"
            style={{ borderRadius: '14px', background: 'rgba(10,4,6,0.52)', backdropFilter: 'blur(20px)' }}
          >
            <AnimatePresence mode="wait">
              {selectedGroup && (
                <motion.div
                  key={selectedGroup.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="h-full flex flex-col"
                >
                  <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/10">
                    <div>
                      <h4 className="font-wide text-xl text-white font-extrabold tracking-tight">
                        {selectedGroup.title}
                      </h4>
                      <p className="font-mono text-[10px] text-white/50 uppercase tracking-wider mt-0.5">
                        {selectedGroup.subtitle}
                      </p>
                    </div>
                  </div>
                  
                  {/* Dynamic Tech Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1 overflow-y-auto max-h-[380px] pr-1 no-scrollbar">
                    {selectedGroup.skills.map((skill, sIdx) => (
                      <motion.div
                        key={skill.name}
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: sIdx * 0.03 }}
                        className="p-3.5 rounded-xl border border-white/10 bg-black/40 hover:border-[var(--color-red)] hover:bg-[rgba(255,16,42,0.04)] hover:shadow-[0_0_15px_rgba(255,16,42,0.15)] transition-all duration-200 group flex flex-col justify-between"
                      >
                        {/* Header: Icon + Name + Badge */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div 
                              className="w-9 h-9 rounded-lg border border-white/10 bg-black/60 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform"
                              style={{ boxShadow: `0 0 10px ${skill.accent}22` }}
                            >
                              {skill.icon}
                            </div>
                            <div>
                              <h5 className="font-wide text-sm font-black text-white group-hover:text-[var(--color-red)] transition-colors">
                                {skill.name}
                              </h5>
                            </div>
                          </div>

                          <span className="font-mono text-[8px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/60 whitespace-nowrap">
                            {skill.tier}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="font-body text-[11px] text-white/70 leading-relaxed">
                          {skill.desc}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Humorous footnote */}
      <div className="w-full text-right mt-4 opacity-50 hover:opacity-100 transition-opacity duration-300">
        <span className="font-mono text-[10px] tracking-wider italic text-[var(--color-fg)]">
          * (Engineered with zero warnings, reliable uptime &amp; continuous deployment.)
        </span>
      </div>

    </div>
  )
}
