export const profileData = {
  name: 'Ram Lokesh',
  fullName: 'Karri Phaneendra Ram Lokesh',
  handle: 'ramlokesh05',
  headline: "hi, i'm ram lokesh.",
  subtitle: 'cloud engineering & devops — graduating 2027',
  tagline: 'keeping servers alive via sheer willpower.',
  secondaryLine: 'cloud architecture, devops orchestration & backend api systems.',
  role: 'Cloud & DevOps Engineer',
  cardBio: 'dev & cloud architect ~ automating scalable ci/cd pipelines, containerized microservices & resilient cloud infrastructure.',
  email: 'karrilokesh2006@gmail.com',
  formspreeEndpoint: 'https://formspree.io/f/xdkrawjo',
  avatar: '/profile.jpg',
  resumeUrl: '/resume.pdf',
  resumeDownloadName: 'Ram_Lokesh_Resume.pdf',
  socials: {
    github: 'https://github.com/ramlokesh05',
    linkedin: 'https://linkedin.com/in/karri-lokesh',
    linkedinAlt: 'https://www.linkedin.com/in/ramlokesh05/',
    email: 'mailto:karrilokesh2006@gmail.com',
  },
  metrics: [
    { label: 'Graduation', value: '2027' },
    { label: 'Live Projects', value: '4+' },
    { label: 'Open source contributions', value: '150+' },
    { label: 'Certifications', value: '6' },
    { label: 'Status', value: 'Available' },
  ],
}

export const aboutData = {
  paragraphs: [
    'Computer Science Engineering student specializing in Cloud Architecture, DevOps orchestration, and backend API systems. Dedicated to automating scalable CI/CD pipelines, containerized microservices, and resilient cloud infrastructure.',
    'Focused across Cloud Infrastructure, CI/CD & Automation, and Kubernetes & APIs — designing multi-stage container builds, declarative Jenkins workflows, and production-ready full-stack platforms.',
    'Graduating in 2027 with 4+ live projects, 6 verified credentials across Microsoft Azure, Oracle Cloud Infrastructure, and Cipher Schools, and currently available for opportunities.',
  ],
  accordions: [
    {
      id: 'focus',
      title: '~ Core Focus Domains',
      items: [
        {
          label: 'Cloud Infrastructure — Multi-cloud compute, VPC networking & IAM across Azure, AWS, GCP & OCI',
          href: '#skills',
        },
        {
          label: 'CI/CD & Automation — Declarative Jenkins pipelines, GitHub Actions, webhooks & automated tests',
          href: '#projects',
        },
        {
          label: 'Kubernetes & APIs — Container orchestration, pod scaling & RESTful Node.js / Express backends',
          href: '#skills',
        },
      ],
    },
    {
      id: 'training',
      title: '~ Technical Training',
      items: [
        {
          label: 'Cipher Schools – C++: Advanced C++ programming with a focus on performance-critical data structures and algorithms.',
          href: '#certifications',
        },
        {
          label: 'Cipher Schools – DSA: Comprehensive coverage of data structures and algorithms, applied to real-world problem solving.',
          href: '#certifications',
        },
      ],
    },
  ],
}

export const educationData = [
  {
    id: 'btech',
    year: '2023 — Present',
    degree: 'Bachelor of Technology — Computer Science & Engineering',
    institution: 'Lovely Professional University, Phagwara',
    image: './images/lpu-university.jpg',
    score: 'CGPA: 6.6',
    highlights: [
      'Specializing in Cloud Computing & DevOps principles',
      'Building scalable infrastructure and automated CI/CD pipelines',
    ],
    tags: ['Cloud Computing', 'DevOps', 'CI/CD Pipelines', 'Computer Science', 'CGPA: 6.6'],
  },
  {
    id: 'intermediate',
    year: '2021 — 2023',
    degree: 'Intermediate (12th) — MPC (Maths, Physics, Chemistry)',
    institution: 'Aditya Junior College, Kakinada',
    image: './images/aditya-college.jpg',
    score: 'Percentage: 69%',
    highlights: [
      'Core focus on Mathematics, Physics, and Chemistry',
      'Developed strong analytical and problem-solving skills',
    ],
    tags: ['Mathematics', 'Physics', 'Chemistry', 'Percentage: 69%'],
  },
  {
    id: 'matriculation',
    year: '2020 — 2021',
    degree: 'Matriculation (10th) — General Academics',
    institution: 'Ashram Public School, Kakinada',
    image: './images/ashram-school.jpg',
    score: 'Percentage: 80%',
    highlights: [
      'Graduated with strong academic standing',
      'Solidified foundational logic and mathematical abilities',
    ],
    tags: ['Foundational Logic', 'Mathematics', 'Percentage: 80%'],
  },
]

export const skillGroupsData = [
  {
    id: 'programming',
    title: 'Languages I Actually Code In',
    subtitle: 'Code I Write That (Mostly) Compiles',
    skills: [
      {
        name: 'C++',
        tier: 'CORE SYSTEMS',
        desc: 'High-performance computing, memory pointers, and algorithmic DSA',
      },
      {
        name: 'Python',
        tier: 'AUTOMATION & AI',
        desc: 'Data pipelines, AI/ML scripting, and backend automation',
      },
      {
        name: 'Java',
        tier: 'ENTERPRISE OOP',
        desc: 'Robust object-oriented architectures, multithreading & JVM',
      },
      {
        name: 'C',
        tier: 'FOUNDATIONAL',
        desc: 'System calls, bitwise operations, and low-level memory allocation',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & Cloud Arsenal',
    subtitle: 'Infrastructure, DevOps & Orchestration',
    skills: [
      {
        name: 'Docker',
        tier: 'CONTAINERS',
        desc: 'Multi-stage container builds, microservices isolation, Docker Compose',
      },
      {
        name: 'Kubernetes',
        tier: 'ORCHESTRATION',
        desc: 'Cluster management, ingress controllers, pod scaling & rollout strategies',
      },
      {
        name: 'Jenkins',
        tier: 'CI/CD PIPELINE',
        desc: 'Declarative pipelines, automated triggers, build webhooks & tests',
      },
      {
        name: 'Microsoft Azure',
        tier: 'CERTIFIED CLOUD',
        desc: 'Virtual networks, compute VMs, Azure AD identity & governance',
      },
      {
        name: 'Amazon Web Services',
        tier: 'CLOUD INFRA',
        desc: 'EC2 instance compute, S3 object storage, IAM access control',
      },
      {
        name: 'Google Cloud Platform',
        tier: 'CLOUD SERVICES',
        desc: 'Cloud Run, VPC peering, cloud logging & container registry',
      },
      {
        name: 'MongoDB',
        tier: 'NOSQL DATABASE',
        desc: 'Document schemas, aggregation pipelines & Atlas cloud clusters',
      },
      {
        name: 'Git & GitHub',
        tier: 'VERSION CONTROL',
        desc: 'Branch workflows, rebase strategies, GitHub Actions & PR reviews',
      },
      {
        name: 'Linux',
        tier: 'SYSTEM ADMIN',
        desc: 'Bash scripting, cron jobs, systemd services & process monitoring',
      },
    ],
  },
  {
    id: 'softskills',
    title: 'Soft Skills & Powers',
    subtitle: 'Execution Mindset & Team Collaboration',
    skills: [
      {
        name: 'Problem-Solving',
        tier: 'ANALYTICAL',
        desc: 'Root-cause incident analysis, edge-case debugging & algorithmic logic',
      },
      {
        name: 'Time Management',
        tier: 'EXECUTION',
        desc: 'Sprint pacing, task prioritization & on-time milestone delivery',
      },
      {
        name: 'Leadership & Teamwork',
        tier: 'COLLABORATION',
        desc: 'Constructive code reviews, technical guidance & cross-functional alignment',
      },
      {
        name: 'Adaptability',
        tier: 'AGILITY',
        desc: 'Rapid tech stack adoption, shifting problem domains & continuous growth',
      },
    ],
  },
]

export const projectsData = [
  {
    id: 'forkline',
    code: 'PRJ-01',
    title: 'Forkline',
    heading: 'Forkline',
    color: '#ffae70',
    subtitle: 'DevOps integration workspace',
    description: 'I’m building Forkline to bring repository activity, build results and infrastructure health into one project workspace. Release controls are still in development.',
    tags: ['React', 'TypeScript', 'Spring Boot', 'Jenkins', 'Docker', 'Prometheus', 'Grafana'],
    image: './studio/editions/forkline.webp',
    complexity: 'High',
    status: 'In development',
    features: [
      {
        label: 'Projects', title: 'Project workspaces',
        description: 'Give each project its own team and set of integrations. When you switch projects, the repository, build and monitoring settings stay with the team that uses them.',
      },
      {
        label: 'Git activity', title: 'Git activity',
        description: 'Connect a Gitea or Forgejo repository to the workspace. Check what changed in the code alongside the build results for that project.',
      },
      {
        label: 'Pipelines', title: 'Build pipelines',
        description: 'Review Jenkins jobs from the project workspace. If a build fails, compare the result with recent repository changes to decide where to start investigating.',
      },
      {
        label: 'Checks', title: 'Connection checks',
        description: 'Saving an integration starts a server-side test. Forkline waits for a successful response from the provider before it shows the connection as active.',
      },
      {
        label: 'Monitoring', title: 'Service health',
        description: 'Review metrics and alerts from Prometheus, Grafana and Nagios. Compare a change in service health with recent builds to narrow down what happened.',
      },
      {
        label: 'Releases', title: 'Blue-green releases',
        description: 'Planned for Forkline. Test a candidate release alongside the current version, then switch traffic over. Keep the previous version ready in case the team needs to roll back.',
      },
    ],
  },
  {
    id: 'devops',
    code: 'PRJ-02',
    title: 'DevOps Learning Portal',
    heading: 'DevOps AI',
    color: '#93ccff',
    subtitle: 'AI-Integrated Learning Portal',
    description:
      'A full stack AI-powered DevOps learning portal designed for students to learn and practice core DevOps concepts through interactive modules and practical workflows.',
    active: true,
    bullets: [
      'Interactive Quizzes & Practicals powered by AI tutor v2',
      'Container Orchestration Workflows & CI/CD build simulation',
      'Automated Docker, Jenkins & Azure pipeline (99.98% uptime)',
    ],
    tags: ['React', 'Node.js', 'Express.js', 'Azure', 'Docker', 'Jenkins', 'Maven', 'AI Integration'],
    github: 'https://github.com/ramlokesh05/DevOps-Learning-Portal-.git',
    live: 'https://devopslearn.vercel.app',
    image: './studio/editions/devops.webp',
    features: [
      {
        label: 'AI tutor', title: 'AI tutor',
        description: 'Ask a question from the lesson you’re working on. For example, ask how a Docker image differs from a running container, then try the idea in a lab.',
      },
      {
        label: 'Paths', title: 'Learning paths',
        description: 'Start with the fundamentals and work toward a deployment. Each path puts lessons in order so students know which concepts to learn before tackling a practical exercise.',
      },
      {
        label: 'Terminal', title: 'Practice terminal',
        description: 'Type a command in the playground and inspect its output. Change a flag, run it again and compare the two results to see exactly what the option does.',
      },
      {
        label: 'Labs', title: 'Hands-on labs',
        description: 'Work through container exercises using Dockerfiles and YAML. Follow the steps of a simulated build to see how a code change moves through a pipeline.',
      },
      {
        label: 'Quizzes', title: 'Quizzes and vivas',
        description: 'Check your understanding with an interactive quiz. Then use the viva questions to practice explaining the same concepts aloud in your own words.',
      },
      {
        label: 'Progress', title: 'Learning progress',
        description: 'See completed lessons next to your quiz results. Use the two together to decide whether to revisit a topic or move on to the next practical exercise.',
      },
    ],
    complexity: 'High',
  },
  {
    id: 'expense-tracker',
    code: 'PRJ-03',
    title: 'Expense Tracker',
    heading: 'Expenses',
    color: '#d4ff3a',
    subtitle: 'Finance & AI Analytics Platform',
    description:
      'A full stack expense tracker with a user-friendly GUI for managing daily expenses, powered by AI analytics, secure MERN backend storage, and real-time updates.',
    active: false,
    bullets: [
      'Real-time expense logging backed by MongoDB Atlas Cluster',
      'Secure JWT token authentication & protected user routes',
      'AI spending trends, budgeting insights & responsive React UI',
    ],
    tags: ['React', 'Node.js', 'Express.js', 'MongoDB', 'AI Analytics', 'JWT'],
    github: 'https://github.com/ramlokesh05',
    live: null,
    image: './studio/editions/expenses.webp',
    features: [
      {
        label: 'Log costs', title: 'Expense logging',
        description: 'Record a purchase as soon as you make it. The total updates immediately, so you can see what that transaction added to your spending.',
      },
      {
        label: 'Categories', title: 'Spending categories',
        description: 'Group purchases by type to see what makes up your total. Separate recurring costs like transport from occasional purchases to understand where your money went.',
      },
      {
        label: 'Budget', title: 'Budget tracking',
        description: 'Compare what you’ve spent with your budget. Check how much room remains and which categories you could trim before your next purchase.',
      },
      {
        label: 'AI trends', title: 'Spending trends',
        description: 'AI analysis looks for patterns in your transaction history. Use those insights to spot recurring costs and decide which spending habits are worth changing.',
      },
      {
        label: 'Privacy', title: 'Private records',
        description: 'Each request to a protected account route needs a valid sign-in token. The server uses it to identify the account and keep its transactions separate from other users’ records.',
      },
      {
        label: 'Sync', title: 'One ledger',
        description: 'Add an expense on your phone and review it on a laptop. Both screens read from the same MongoDB ledger, so there’s no second copy to reconcile.',
      },
    ],
    complexity: 'Medium',
  },
  {
    id: 'university-management',
    code: 'PRJ-04',
    title: 'University Management System',
    heading: 'University',
    color: '#ffad46',
    subtitle: 'Academic & Records Core Engine',
    description:
      'A comprehensive university record management system engineered in C++ with advanced object-oriented design, dynamic memory allocation, and persistent file streaming.',
    active: false,
    bullets: [
      'Student enrollment & automated grade report generation',
      'Persistent binary disk storage via fstream (records.dat)',
      'Zero memory leaks with O(log N) record lookup efficiency',
    ],
    tags: ['C++', 'OOP', 'Data Structures', 'File I/O', 'Algorithm Design'],
    github: 'https://github.com/ramlokesh05',
    live: null,
    image: './studio/editions/university.webp',
    features: [
      {
        label: 'Enrollment', title: 'Student enrollment',
        description: 'Create a student’s record when they enroll. That entry becomes the starting point for recording grades, finding results and preparing reports.',
      },
      {
        label: 'Grades', title: 'Grade entry',
        description: 'Find the student’s record and enter their academic results. Keeping grades with the student’s details means the same information can feed directly into a report.',
      },
      {
        label: 'Search', title: 'Record lookup',
        description: 'Find a student without scanning the entire file. The lookup takes a logarithmic number of steps, so doubling the number of records adds very little search work.',
      },
      {
        label: 'Reports', title: 'Grade reports',
        description: 'Generate a report using the results already attached to the student’s record. Staff can reuse the enrollment details and grades without typing them again.',
      },
      {
        label: 'Storage', title: 'Persistent storage',
        description: 'C++ file streams write student records to a binary file called records.dat. Opening the system again loads those records so work can continue across sessions.',
      },
      {
        label: 'Records', title: 'Record management',
        description: 'C++ classes group a student’s information with their academic results. The program allocates memory as the collection grows and releases it when it’s no longer needed.',
      },
    ],
    complexity: 'Medium',
  },
]

export const certificationsData = [
  {
    id: 'azure-admin',
    code: 'CERT-01',
    title: 'Azure Administrator',
    fullTitle: 'Microsoft Certified: Azure Administrator Associate',
    issuer: 'Microsoft',
    date: "Jun'26",
    verifyId: '931C28C5AE64EB9A',
    verifyUrl:
      'https://learn.microsoft.com/api/credentials/share/en-in/KarriPhaneendraRamLokesh-3916/931C28C5AE64EB9A?sharingId=85BDC3F72463BB58',
    image: '/images/microsoft-certificate.png',
    desc: 'Implement, manage, and monitor identity, governance, storage, compute, and virtual networks in a cloud environment.',
  },
  {
    id: 'oci-foundations',
    code: 'CERT-02',
    title: 'OCI Foundations',
    fullTitle: 'Oracle Cloud Infrastructure 2025 Certified Foundations Associate',
    issuer: 'Oracle',
    date: "Mar'26",
    verifyId: '103440761OCI25FNDCFA',
    verifyUrl:
      'https://catalog-education.oracle.com/pls/certview/sharebadge?id=7912ADD0889956428E4AF62D9FC6CE015AAA808DB40BD79734E3CF1B088DF029',
    image: '/images/oracle-foundations-certificate.png',
    desc: 'Demonstrated fundamental knowledge of public cloud services provided by Oracle Cloud Infrastructure, including OCI core services, architecture, security, and pricing.',
  },
  {
    id: 'oci-ai',
    code: 'CERT-03',
    title: 'OCI AI Foundations',
    fullTitle: 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
    issuer: 'Oracle',
    date: "Mar'26",
    verifyId: '103440761OCI25AICFA',
    verifyUrl:
      'https://catalog-education.oracle.com/pls/certview/sharebadge?id=964782A83E3E208B41B1173ABD3ED0AA7C2915E69925135BACB9357487747F72',
    image: '/images/oracle-ai-certificate.png',
    desc: 'Demonstrated fundamental understanding of Artificial Intelligence (AI) and Machine Learning (ML) concepts and how they are implemented within Oracle Cloud Infrastructure (OCI).',
  },
  {
    id: 'oci-data',
    code: 'CERT-04',
    title: 'Oracle Data Platform',
    fullTitle: 'Oracle Data Platform 2025 Certified Foundations Associate',
    issuer: 'Oracle',
    date: "Mar'26",
    verifyId: '103440761OCI25DCFA',
    verifyUrl:
      'https://catalog-education.oracle.com/pls/certview/sharebadge?id=FA0B6C5A550EDF11857C67D88B963C70C3D80E90848E84D1987D7F6213D5475E',
    image: '/images/oracle-data-platform-certificate.png',
    desc: 'Demonstrated foundational knowledge of Oracle Data Platform services, cloud databases, warehouse integration, and data management design.',
  },
  {
    id: 'cipher-git',
    code: 'CERT-05',
    title: 'Git & GitHub',
    fullTitle: 'Git and GitHub Masterclass Certification',
    issuer: 'Cipher Schools',
    date: "Jun'25",
    verifyId: 'CSW2025-11405',
    verifyUrl: 'https://www.cipherschools.com/certificate/preview?id=684b03194f9ff73e6af313af',
    image: '/images/cipher-git-certificate.png',
    desc: 'Comprehensive training in Git and GitHub, version control systems, branch management, and collaborative development workflows.',
  },
  {
    id: 'cipher-dsa',
    code: 'CERT-06',
    title: 'DSA in C++',
    fullTitle: 'Data Structures and Algorithms in C++',
    issuer: 'Cipher Schools',
    date: "Aug'25",
    verifyId: 'CSW2025-13429',
    verifyUrl: 'https://www.cipherschools.com/certificate/preview?id=68921d7dcec61f8eee566987',
    image: '/images/dsa-certificate.png',
    desc: 'Advanced data structures, graph search algorithms, dynamic programming, and complexity mapping in C++.',
  },
]

export const contactTechCategories = [
  {
    id: 'frontend',
    label: 'Frontend',
    selected: '#AEFF00',
    selectedText: '#07221A',
    selectedBg: '#92D900',
    pillBg: 'rgba(174, 255, 0, 0.16)',
    pillText: '#AEFF00',
    items: [
      'React',
      'Next.js',
      'TypeScript',
      'JavaScript',
      'Tailwind CSS',
      'HTML / CSS',
    ],
  },
  {
    id: 'backend',
    label: 'Backend & Languages',
    selected: '#2EE6D6',
    selectedText: '#07221A',
    selectedBg: '#1EC2B3',
    pillBg: 'rgba(46, 230, 214, 0.16)',
    pillText: '#2EE6D6',
    items: [
      'Node.js',
      'Express.js',
      'Python',
      'C++',
      'Java',
      'C',
      'REST API',
      'JWT Auth',
    ],
  },
  {
    id: 'database',
    label: 'Database',
    selected: '#FFD23F',
    selectedText: '#07221A',
    selectedBg: '#E6B822',
    pillBg: 'rgba(255, 210, 63, 0.16)',
    pillText: '#FFD23F',
    items: [
      'MongoDB',
      'PostgreSQL',
      'MySQL',
      'Redis',
      'Oracle Data Platform',
      'File I/O',
    ],
  },
  {
    id: 'other',
    label: 'Cloud & DevOps',
    selected: '#FF6B35',
    selectedText: '#FFFFFF',
    selectedBg: '#DF501D',
    pillBg: 'rgba(255, 107, 53, 0.18)',
    pillText: '#FF6B35',
    items: [
      'Docker',
      'Kubernetes',
      'Jenkins',
      'Microsoft Azure',
      'AWS',
      'Google Cloud',
      'OCI',
      'Linux',
      'Git & GitHub',
      'GitHub Actions',
      'Maven',
      'Microservices',
    ],
  },
]
