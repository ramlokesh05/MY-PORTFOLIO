import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import StarBorder from '../components/StarBorder'
import { SiGithub, SiMongodb, SiCplusplus } from 'react-icons/si'
import { FaCode, FaGraduationCap, FaEye, FaDownload, FaExternalLinkAlt } from 'react-icons/fa'
import { GrOracle } from 'react-icons/gr'
import ShinyText from '../components/ShinyText'

export default function Certifications() {
  const sectionRef = useRef(null)
  const isSectionInView = useInView(sectionRef, { once: true, margin: '-100px' })

  const getCertIcon = (id, isBig = false) => {
    const size = isBig ? 30 : 22
    switch (id) {
      case 'dsa':
        return <SiCplusplus size={size} className="text-[#00599c]" />
      case 'microsoft':
        return (
          <svg viewBox="0 0 23 23" style={{ width: size, height: size }}>
            <rect x="0" y="0" width="10" height="10" fill="#f25022" />
            <rect x="11" y="0" width="10" height="10" fill="#7fba00" />
            <rect x="0" y="11" width="10" height="10" fill="#00a4ef" />
            <rect x="11" y="11" width="10" height="10" fill="#ffb900" />
          </svg>
        )
      case 'github':
        return <SiGithub size={size} className="text-white" />
      case 'nptel':
        return <FaGraduationCap size={size} className="text-[#f39c12]" />
      case 'oracle':
        return <GrOracle size={size} className="text-[#f80000]" />
      case 'mongodb':
        return <SiMongodb size={size} className="text-[#47a248]" />
      default:
        return <FaCode size={size} className="text-slate-400" />
    }
  }

  const getBrandColor = (id) => {
    switch (id) {
      case 'dsa':
        return '#00599c'
      case 'microsoft':
        return '#00a4ef'
      case 'github':
        return '#24292e'
      case 'nptel':
        return '#f39c12'
      case 'oracle':
        return '#f80000'
      case 'mongodb':
        return '#47a248'
      default:
        return '#ff102a'
    }
  }

  const certData = [
    {
      id: 'azure-admin',
      brand: 'microsoft',
      code: 'CERT-01',
      title: 'Azure Administrator',
      fullTitle: 'Microsoft Certified: Azure Administrator Associate',
      issuer: 'Microsoft',
      date: "Jun'26",
      verifyId: '931C28C5AE64EB9A',
      verifyUrl: 'https://learn.microsoft.com/api/credentials/share/en-in/KarriPhaneendraRamLokesh-3916/931C28C5AE64EB9A?sharingId=85BDC3F72463BB58',
      image: '/images/microsoft-certificate.png',
      desc: 'Implement, manage, and monitor identity, governance, storage, compute, and virtual networks in a cloud environment.'
    },
    {
      id: 'oci-foundations',
      brand: 'oracle',
      code: 'CERT-02',
      title: 'OCI Foundations',
      fullTitle: 'Oracle Cloud Infrastructure 2025 Certified Foundations Associate',
      issuer: 'Oracle',
      date: "Mar'26",
      verifyId: '103440761OCI25FNDCFA',
      verifyUrl: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=7912ADD0889956428E4AF62D9FC6CE015AAA808DB40BD79734E3CF1B088DF029',
      image: '/images/oracle-foundations-certificate.png',
      desc: 'Demonstrated fundamental knowledge of public cloud services provided by Oracle Cloud Infrastructure, including OCI core services, architecture, security, and pricing.'
    },
    {
      id: 'oci-ai',
      brand: 'oracle',
      code: 'CERT-03',
      title: 'OCI AI Foundations',
      fullTitle: 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
      issuer: 'Oracle',
      date: "Mar'26",
      verifyId: '103440761OCI25AICFA',
      verifyUrl: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=964782A83E3E208B41B1173ABD3ED0AA7C2915E69925135BACB9357487747F72',
      image: '/images/oracle-ai-certificate.png',
      desc: 'Demonstrated fundamental understanding of Artificial Intelligence (AI) and Machine Learning (ML) concepts and how they are implemented within Oracle Cloud Infrastructure (OCI).'
    },
    {
      id: 'oci-data',
      brand: 'oracle',
      code: 'CERT-04',
      title: 'Oracle Data Platform',
      fullTitle: 'Oracle Data Platform 2025 Certified Foundations Associate',
      issuer: 'Oracle',
      date: "Mar'26",
      verifyId: '103440761OCI25DCFA',
      verifyUrl: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=FA0B6C5A550EDF11857C67D88B963C70C3D80E90848E84D1987D7F6213D5475E',
      image: '/images/oracle-data-platform-certificate.png',
      desc: 'Demonstrated foundational knowledge of Oracle Data Platform services, cloud databases, warehouse integration, and data management design.'
    },
    {
      id: 'cipher-git',
      brand: 'github',
      code: 'CERT-05',
      title: 'Git & GitHub',
      fullTitle: 'Git and GitHub Masterclass Certification',
      issuer: 'Cipher Schools',
      date: "Jun'25",
      verifyId: 'CSW2025-11405',
      verifyUrl: 'https://www.cipherschools.com/certificate/preview?id=684b03194f9ff73e6af313af',
      image: '/images/cipher-git-certificate.png',
      desc: 'Comprehensive training in Git and GitHub, version control systems, branch management, and collaborative development workflows.'
    },
    {
      id: 'cipher-dsa',
      brand: 'dsa',
      code: 'CERT-06',
      title: 'DSA in C++',
      fullTitle: 'Data Structures and Algorithms in C++',
      issuer: 'Cipher Schools',
      date: "Aug'25",
      verifyId: 'CSW2025-13429',
      verifyUrl: 'https://www.cipherschools.com/certificate/preview?id=68921d7dcec61f8eee566987',
      image: '/images/dsa-certificate.png',
      desc: 'Advanced data structures, graph search algorithms, dynamic programming, and complexity mapping in C++.'
    }
  ]

  const [selectedCert, setSelectedCert] = useState(certData[0])
  const [modalOpen, setModalOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setIsMobile(window.innerWidth < 1024)
    const handleResize = () => setIsMobile(window.innerWidth < 1024)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div ref={sectionRef} className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 md:py-8 relative flex flex-col justify-start">

      {/* ─── TITLE ─── */}
      <div style={{ marginBottom: '32px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
        <div style={{ position: 'absolute', bottom: '-1px', left: 0, width: '48px', height: '2px', background: 'var(--color-red)', borderRadius: '2px' }} />
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.3em', color: 'var(--color-red)', marginBottom: '6px', textTransform: 'uppercase' }}>Receipts of my patience</div>
        <h2 style={{ fontFamily: 'var(--font-wide)', fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 800, margin: 0, lineHeight: 1.1 }}>
          <ShinyText
            text="Shiny Badges I Collected"
            speed={2.5}
            delay={0}
            color="#f0dede"
            shineColor="#cc1133"
            spread={145}
            direction="left"
            yoyo={false}
            pauseOnHover
          />
        </h2>
      </div>

      {/* ─── WORKSPACE DUAL-PANEL LAYOUT (Fully Populated 3x2 Grid) ─── */}
      <div className="grid lg:grid-cols-5 gap-8 items-stretch">

        {/* Left Column: Certifications Grid (3 cols, 6 items = completely filled) */}
        <div className="lg:col-span-3 flex flex-col">
          <div className="flex items-center justify-between font-mono text-[10px] mb-2 px-1 text-[var(--color-fg)] opacity-70">
            <span>Select a credential to inspect details</span>
            <span className="text-[var(--color-red)] font-bold">{certData.length} of {certData.length} Badges Verified</span>
          </div>

          <div 
            className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 border border-[var(--color-border)] p-3.5 flex-1" 
            style={{ borderRadius: '14px', background: 'rgba(10,4,6,0.52)', backdropFilter: 'blur(20px)' }}
          >
            {certData.map((cert, idx) => {
              const isSelected = selectedCert?.id === cert.id
              return (
                <StarBorder
                  as={motion.div}
                  key={cert.id}
                  onClick={() => {
                    setSelectedCert(cert)
                    if (isMobile) {
                      setModalOpen(true);
                    }
                  }}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  color={isSelected ? "#ff102a" : "transparent"}
                  speed="3s"
                  style={{ borderRadius: '10px' }}
                  className="cursor-pointer aspect-square relative select-none"
                  innerClassName="flex flex-col justify-between items-center text-center p-3 w-full h-full border hover:border-[var(--color-red)] transition-all duration-150"
                  innerStyle={{
                    background: isSelected ? 'rgba(255,16,42,0.12)' : 'rgba(0,0,0,0.3)',
                    borderColor: isSelected ? 'var(--color-red)' : 'rgba(255,255,255,0.08)'
                  }}
                >
                  <div className="w-full flex justify-between items-center">
                    <span className="font-mono text-[8px] opacity-60 tracking-wider uppercase">
                      {cert.date}
                    </span>
                    <span className="font-mono text-[8px] text-[var(--color-red)] font-bold">
                      {cert.code}
                    </span>
                  </div>

                  <div
                    className={`w-11 h-11 rounded-full border flex flex-col items-center justify-center transition-transform duration-200 my-1 ${isSelected ? 'border-[var(--color-red)] scale-110 shadow-[0_0_12px_rgba(255,16,42,0.4)]' : 'border-[rgba(255,255,255,0.15)] bg-black/40'
                      }`}
                  >
                    {getCertIcon(cert.brand)}
                  </div>

                  <div className="w-full text-center">
                    <div className="font-wide text-[11px] tracking-tight font-black text-white truncate max-w-full">
                      {cert.title}
                    </div>
                    <span className="font-mono text-[8px] text-white/50 truncate block mt-0.5">
                      {cert.issuer}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="absolute top-1.5 left-1.5 text-[var(--color-red)] font-mono text-[9px] animate-pulse">
                      ●
                    </div>
                  )}
                </StarBorder>
              )
            })}
          </div>
        </div>

        {/* Right Column: Certification Detail (2 cols) */}
        <div className="hidden lg:flex lg:col-span-2 flex-col justify-between">
          <div className="flex-1 flex flex-col min-h-[360px]">
            <AnimatePresence mode="wait">
              {selectedCert ? (
                <motion.div
                  key={selectedCert.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.22 }}
                  className="flex-1 border border-[var(--color-border)] flex flex-col justify-between p-5 relative"
                  style={{ borderRadius: '14px', background: 'rgba(10,4,6,0.52)', backdropFilter: 'blur(20px)' }}
                >
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-mono text-[9px] text-[var(--color-red)] tracking-[0.25em] block text-transform uppercase font-bold">
                        {selectedCert.code} · Credential Details
                      </span>
                      <span className="font-mono text-[9px] text-white/60 bg-white/5 border border-white/10 px-2 py-0.5 rounded">
                        Issued: {selectedCert.date}
                      </span>
                    </div>

                    <h3 className="font-wide text-[16px] text-[var(--color-fg)] font-black mb-2 leading-tight">
                      {selectedCert.fullTitle}
                    </h3>
                    <p className="font-mono text-[10px] text-white/50 mb-3">
                      Issuer: <span className="text-white font-bold">{selectedCert.issuer}</span>
                    </p>

                    {/* Certificate Document Mock or Image */}
                    <div className="w-full border border-[rgba(255,255,255,0.1)] p-2 font-mono text-center flex flex-col justify-center items-center relative mb-3 overflow-hidden rounded-lg bg-black/40">
                      {selectedCert.image ? (
                        <div className="w-full flex items-center justify-center relative group p-1 min-h-[170px]">
                          <img
                            src={selectedCert.image}
                            alt={selectedCert.fullTitle}
                            className="w-full h-auto max-h-[180px] object-contain rounded border border-white/10 group-hover:scale-[1.02] transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded">
                            <span className="font-mono text-[9px] text-white tracking-widest uppercase border border-white/20 px-3 py-1 bg-black/60">
                              Verified Official Credential
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full min-h-[180px] flex flex-col justify-between items-center p-4 relative overflow-hidden bg-gradient-to-br from-neutral-950/80 to-neutral-900/80 rounded border border-white/5">
                          <div className="text-center">
                            <h4 className="font-wide text-[11px] font-bold text-white mb-1">
                              Karri Phaneendra Ram Lokesh
                            </h4>
                            <p className="font-mono text-[9px] text-white/70 italic">
                              {selectedCert.desc}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <p className="font-body text-[11px] text-white/70 leading-relaxed mb-3">
                      {selectedCert.desc}
                    </p>

                    <div className="font-mono text-[9px] text-[var(--color-fg)] opacity-60 text-center uppercase tracking-wider">
                      Verification ID: <span className="text-white font-bold">{selectedCert.verifyId}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex justify-center gap-4">
                    {selectedCert.verifyUrl && (
                      <a
                        href={selectedCert.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-[var(--color-red)] rounded-lg text-white font-mono text-[10px] font-bold tracking-wider uppercase hover:shadow-[0_0_15px_rgba(255,16,42,0.4)] transition-all cursor-pointer hover:scale-105 active:scale-95"
                        title="Verify Credential"
                      >
                        <FaExternalLinkAlt size={12} />
                        <span>Verify Credential</span>
                      </a>
                    )}
                    <a
                      href={selectedCert.image || '#'}
                      download={selectedCert.image ? `${selectedCert.title.toLowerCase().replace(/\s+/g, '-')}-certificate.png` : undefined}
                      onClick={(e) => {
                        if (!selectedCert.image) {
                          e.preventDefault();
                        }
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-[10px] tracking-wider uppercase font-bold transition-all ${selectedCert.image
                          ? 'bg-neutral-800 hover:bg-neutral-700 hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] cursor-pointer hover:scale-105 active:scale-95 border border-white/10 text-white'
                          : 'bg-neutral-900/50 text-white/20 border border-white/5 cursor-not-allowed'
                        }`}
                      title={selectedCert.image ? 'Download Certificate Image' : 'No image file available'}
                    >
                      <FaDownload size={12} />
                      <span>Download</span>
                    </a>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Mobile Modal Overlay */}
      <AnimatePresence>
        {isMobile && modalOpen && selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[600] flex items-center justify-center bg-black/85 px-4 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-[#0c0508] border border-white/10 p-6 rounded-2xl relative shadow-2xl overflow-y-auto max-h-[85vh] text-[var(--color-fg)] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white text-base font-mono bg-transparent border-0 cursor-pointer z-40"
              >
                ✕
              </button>

              <div className="flex justify-between items-center mb-2 pr-6">
                <span className="font-mono text-[9px] text-[var(--color-red)] tracking-[0.25em] block text-transform uppercase font-bold">
                  {selectedCert.code} · Credential Details
                </span>
                <span className="font-mono text-[9px] text-white/50 bg-white/5 border border-white/10 px-2 py-0.5 rounded">
                  {selectedCert.date}
                </span>
              </div>
              
              <h3 className="font-wide text-[16px] text-[var(--color-fg)] font-bold mb-3 leading-tight">
                {selectedCert.fullTitle}
              </h3>

              {/* Certificate image or layout */}
              <div className="border border-[rgba(255,255,255,0.1)] p-2 font-mono text-center flex flex-col justify-center items-center relative mb-4 overflow-hidden rounded-lg bg-black/40 min-h-[200px]">
                {selectedCert.image ? (
                  <div className="w-full h-full flex items-center justify-center relative p-2">
                    <img
                      src={selectedCert.image}
                      alt={selectedCert.fullTitle}
                      className="w-full h-auto max-h-[200px] object-contain rounded border border-white/10"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col justify-between items-center p-4 relative overflow-hidden bg-gradient-to-br from-neutral-950/80 to-neutral-900/80 rounded border border-white/5 min-h-[200px] w-full">
                    <div className="text-center my-2 z-10 px-1 flex flex-col items-center">
                      <h4 className="font-wide text-[10px] font-bold text-white tracking-wide mb-1.5">
                        Karri Phaneendra Ram Lokesh
                      </h4>
                      <h3
                        className="font-wide text-[9px] font-extrabold tracking-tight uppercase leading-snug max-w-[200px] text-[var(--color-red)]"
                      >
                        {selectedCert.fullTitle}
                      </h3>
                      <p className="font-body text-[8px] text-white/60 max-w-[190px] leading-relaxed mt-2 italic">
                        &ldquo;{selectedCert.desc}&rdquo;
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-1 font-mono text-[9px] text-[var(--color-fg)] opacity-60 text-center uppercase tracking-wider">
                Verification ID: <span className="text-white font-bold">{selectedCert.verifyId}</span>
              </div>

              <div className="mt-4 flex justify-center gap-4">
                {selectedCert.verifyUrl && (
                  <a
                    href={selectedCert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center bg-[var(--color-red)] rounded-lg text-white font-bold hover:scale-105 active:scale-95 transition-transform"
                    title="Verify Credential"
                  >
                    <FaExternalLinkAlt size={14} />
                  </a>
                )}
                <a
                  href={selectedCert.image || '#'}
                  download={selectedCert.image ? `${selectedCert.title.toLowerCase().replace(/\s+/g, '-')}-certificate.png` : undefined}
                  onClick={(e) => {
                    if (!selectedCert.image) e.preventDefault()
                  }}
                  className={`w-10 h-10 flex items-center justify-center rounded-lg text-white font-bold transition-transform ${selectedCert.image ? 'bg-neutral-800 border border-white/10 hover:scale-105 active:scale-95' : 'bg-neutral-900/50 text-white/20 border border-white/5 cursor-not-allowed'}`}
                  title="Download Certificate"
                >
                  <FaDownload size={14} />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
