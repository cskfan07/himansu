import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  LockKeyhole,
  Mail,
  MapPin,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, db } from "./firebase";
import "./App.css";

const defaultProfile = {
  name: "Ankit Kumar Gupta",
  role: "MCA Student | Java Developer | Web Developer",
  location: "India",
  email: "ga8774040@gmail.com",
  github: "https://github.com/cskfan07",
  linkedin:
    "https://www.linkedin.com/in/ankit-gupta2201?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  resumeUrl: "",
  profileImageUrl: "",
  summary:
    "I design and build reliable web applications with Java, React, Django, MySQL, and MongoDB, with a focus on clean interfaces and maintainable implementation.",
  about:
    "I am an MCA student focused on full-stack development, database-driven systems, and practical software projects. I enjoy building complete products with clear user flows, authentication, dashboards, and deployable architecture.",
};

const defaultSkills = [
  { id: "default-java", name: "Java" },
  { id: "default-servlet", name: "Servlet/JSP" },
  { id: "default-react", name: "React" },
  { id: "default-js", name: "JavaScript" },
  { id: "default-python", name: "Python" },
  { id: "default-django", name: "Django" },
  { id: "default-mysql", name: "MySQL" },
  { id: "default-mongodb", name: "MongoDB" },
  { id: "default-github", name: "GitHub" },
  { id: "default-powerbi", name: "Power BI" },
];

const defaultProjects = [
  {
    id: "default-alumni",
    title: "MCA Alumni Connect",
    description:
      "A role-based alumni portal with student, alumni, and admin dashboards for notifications, jobs, and community updates.",
    stack: "Django, MongoDB Atlas, HTML, CSS, JavaScript",
    demo: "https://mca-alumni-connect.onrender.com",
    github: "#",
    imageUrl:
      "https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "default-driving",
    title: "Smart E-Driving Licence System",
    description:
      "A licence application platform with document verification, slot booking, exam flow, and QR-based validation.",
    stack: "Java Servlet, JSP, MySQL, Tomcat",
    demo: "#",
    github: "#",
    imageUrl:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "default-gud",
    title: "Gud-Madhur AI",
    description:
      "A jaggery e-commerce project with product listings, cart, orders, payments, and an AI FAQ assistant.",
    stack: "Servlet, JSP, MySQL, JavaScript",
    demo: "#",
    github: "#",
    imageUrl:
      "https://images.unsplash.com/photo-1606787366850-de6330128bfc?q=80&w=1200&auto=format&fit=crop",
  },
];

const defaultCertificates = [
  { id: "default-ai", title: "Generative AI 101", provider: "Learning Program", year: "2026", imageUrl: "" },
  { id: "default-edge", title: "Digital Edge Program", provider: "Learning Program", year: "2026", imageUrl: "" },
  { id: "default-java-cert", title: "Java Development Practice", provider: "Practice Certificate", year: "2026", imageUrl: "" },
  { id: "default-powerbi-cert", title: "Power BI Basics", provider: "Learning Program", year: "2026", imageUrl: "" },
];

function safeLink(url) {
  return url && url !== "#" ? url : undefined;
}

function formatImageUrl(url) {
  const value = (url || "").trim();
  if (!value) return "";

  const driveMatch =
    value.match(/drive\.google\.com\/file\/d\/([^/]+)/i) ||
    value.match(/drive\.google\.com\/open\?id=([^&]+)/i) ||
    value.match(/drive\.google\.com\/uc\?id=([^&]+)/i);

  if (driveMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
  }

  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

async function getCollection(name, defaults) {
  try {
    const snap = await getDocs(query(collection(db, name), orderBy("createdAt", "desc")));
    return snap.empty ? defaults : snap.docs.map((item) => ({ id: item.id, ...item.data() }));
  } catch {
    return defaults;
  }
}

function App() {
  const [adminOpen, setAdminOpen] = useState(false);
  const [profile, setProfile] = useState(defaultProfile);
  const [skills, setSkills] = useState(defaultSkills);
  const [projects, setProjects] = useState(defaultProjects);
  const [certificates, setCertificates] = useState(defaultCertificates);
  const [messages, setMessages] = useState([]);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactStatus, setContactStatus] = useState("");

  const loadData = async () => {
    const [profileSnap, skillData, projectData, certificateData, messageData] =
      await Promise.all([
        getDocs(collection(db, "profile")),
        getCollection("skills", defaultSkills),
        getCollection("projects", defaultProjects),
        getCollection("certificates", defaultCertificates),
        getCollection("messages", []),
      ]);

    const mainProfile = profileSnap.docs.find((item) => item.id === "main");
    setProfile(mainProfile ? { ...defaultProfile, ...mainProfile.data() } : defaultProfile);
    setSkills(skillData);
    setProjects(projectData);
    setCertificates(certificateData);
    setMessages(messageData);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, []);

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      setContactStatus("Please fill all contact fields.");
      return;
    }

    try {
      await addDoc(collection(db, "messages"), {
        ...contactForm,
        status: "new",
        createdAt: serverTimestamp(),
      });
      setContactForm({ name: "", email: "", message: "" });
      setContactStatus("Thank you. Your message has been sent.");
      await loadData();
    } catch {
      setContactStatus("Sorry, your message could not be sent right now.");
    }
  };

  return (
    <main className="portfolio-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Go to top">
          H
        </a>
        <nav className="site-nav" aria-label="Portfolio navigation">
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="admin-button" onClick={() => setAdminOpen(true)}>
          <LockKeyhole size={16} /> Admin
        </button>
      </header>

      <section id="top" className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{profile.role}</p>
          <p className="hero-highlight">Full-stack developer focused on production-ready projects.</p>
          <h1>{profile.name}</h1>
          <p className="hero-summary">{profile.summary}</p>
          <div className="hero-actions">
            <a className="button primary" href="#work">
              View work <ArrowUpRight size={18} />
            </a>
            <a className="button secondary" href={`mailto:${profile.email}`}>
              Contact me <Mail size={18} />
            </a>
            {safeLink(profile.resumeUrl) ? (
              <a
                className="button secondary"
                href={formatImageUrl(profile.resumeUrl)}
                target="_blank"
                rel="noreferrer"
                download
              >
                Resume <ArrowUpRight size={18} />
              </a>
            ) : (
              <span className="button disabled" title="Resume not added">Resume</span>
            )}
          </div>
        </div>

        <aside className="profile-panel" aria-label="Profile overview">
          <ProfilePhoto src={profile.profileImageUrl} name={profile.name} />
          <div className="profile-meta">
            <span>
              <MapPin size={16} /> {profile.location}
            </span>
            <span>
              <BriefcaseBusiness size={16} /> Open to opportunities
            </span>
          </div>
        </aside>
      </section>

      <section className="section about-section">
        <div>
          <p className="section-kicker">About</p>
          <h2>Focused on practical software and clean user experiences.</h2>
        </div>
        <p>{profile.about}</p>
      </section>

      <section id="skills" className="section">
        <div className="section-heading">
          <p className="section-kicker">Skills</p>
          <h2>Technologies I work with</h2>
        </div>
        <div className="skill-list">
          {skills.map((skill) => (
            <span key={skill.id}>{skill.name}</span>
          ))}
        </div>
      </section>

      <section id="work" className="section">
        <div className="section-heading">
          <p className="section-kicker">Projects</p>
          <h2>Selected work</h2>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.id}>
              <ProjectImage src={project.imageUrl} title={project.title} />
              <div className="project-card-body">
                <p className="project-stack">{project.stack}</p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="project-links">
                  {safeLink(project.demo) ? (
                    <a href={project.demo} target="_blank" rel="noreferrer">
                      Live demo <ArrowUpRight size={16} />
                    </a>
                  ) : (
                  <span>Demo coming soon</span>
                  )}
                  {safeLink(project.github) ? (
                    <a href={project.github} target="_blank" rel="noreferrer">
                      Source <ArrowUpRight size={16} />
                    </a>
                  ) : (
                  <span>Source private</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <p className="section-kicker">Certificates</p>
          <h2>Certifications and learning milestones</h2>
        </div>
        <div className="certificate-list">
          {certificates.map((certificate) => (
            <div className="certificate-item" key={certificate.id}>
              <CertificateImage src={certificate.imageUrl} title={certificate.title} />
              <div>
                <CheckCircle2 size={18} />
                <span>{certificate.title}</span>
                <small>{[certificate.provider, certificate.year].filter(Boolean).join(" | ")}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="contact-section-final">
        <div>
          <p className="section-kicker">Contact</p>
          <h2>Let us discuss your next project.</h2>
        </div>
        <form className="contact-form" onSubmit={sendMessage}>
          <input
            value={contactForm.name}
            onChange={(event) => setContactForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Your name"
          />
          <input
            value={contactForm.email}
            onChange={(event) => setContactForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="Your email"
            type="email"
          />
          <textarea
            value={contactForm.message}
            onChange={(event) => setContactForm((prev) => ({ ...prev, message: event.target.value }))}
            placeholder="Your message"
          />
          <button type="submit">Send message</button>
          {contactStatus && <p className="form-status">{contactStatus}</p>}
        </form>
      </section>

      {adminOpen && (
        <AdminPanel
          profile={profile}
          skills={skills}
          projects={projects}
          certificates={certificates}
          messages={messages}
          onClose={() => setAdminOpen(false)}
          onRefresh={loadData}
        />
      )}
    </main>
  );
}

function ProjectImage({ src, title }) {
  const imageUrl = formatImageUrl(src);
  return imageUrl ? (
    <img className="project-image" src={imageUrl} alt={`${title} preview`} loading="lazy" />
  ) : (
    <div className="project-image project-image-fallback">{title?.slice(0, 2) || "PR"}</div>
  );
}

function CertificateImage({ src, title }) {
  const imageUrl = formatImageUrl(src);
  return imageUrl ? (
    <img className="certificate-image" src={imageUrl} alt={`${title} certificate`} loading="lazy" />
  ) : (
    <div className="certificate-image certificate-image-fallback">
      <CheckCircle2 size={22} />
    </div>
  );
}

function ProfilePhoto({ src, name }) {
  const imageUrl = formatImageUrl(src);
  const initials = (name || "AG")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return imageUrl ? (
    <img className="avatar profile-photo" src={imageUrl} alt={`${name} profile`} />
  ) : (
    <div className="avatar">{initials || "AG"}</div>
  );
}

function AdminPanel({ profile, skills, projects, certificates, messages, onClose, onRefresh }) {
  const [user, setUser] = useState(null);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [tab, setTab] = useState("profile");
  const [profileForm, setProfileForm] = useState(profile);
  const [skillName, setSkillName] = useState("");
  const [projectForm, setProjectForm] = useState({ title: "", stack: "", description: "", demo: "", github: "", imageUrl: "" });
  const [certForm, setCertForm] = useState({ title: "", provider: "", year: "", imageUrl: "" });

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  const run = async (action, success = "Saved.") => {
    try {
      setError("");
      await action();
      await onRefresh();
      setError(success);
    } catch {
      setError("Action failed. Please check your permissions and try again.");
    }
  };

  const loginAdmin = async (event) => {
    event.preventDefault();
    await run(
      () => signInWithEmailAndPassword(auth, login.email.trim(), login.password),
      "Logged in."
    );
  };

  const isDefault = (id) => String(id).startsWith("default-");

  if (!user) {
    return (
      <div className="admin-overlay" role="dialog" aria-modal="true">
        <form className="admin-panel admin-login-panel" onSubmit={loginAdmin}>
          <div className="admin-panel-header">
            <div>
              <p className="section-kicker">Admin panel</p>
              <h2>Login</h2>
            </div>
            <button className="admin-close" type="button" onClick={onClose} aria-label="Close admin panel">
              <X size={20} />
            </button>
          </div>
          <input value={login.email} onChange={(event) => setLogin((prev) => ({ ...prev, email: event.target.value }))} placeholder="Admin email" type="email" />
          <input value={login.password} onChange={(event) => setLogin((prev) => ({ ...prev, password: event.target.value }))} placeholder="Password" type="password" />
          <button className="admin-submit" type="submit">Login</button>
          {error && <p className="admin-message">{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <div className="admin-overlay" role="dialog" aria-modal="true">
      <div className="admin-panel admin-dashboard">
        <div className="admin-panel-header">
          <div>
            <p className="section-kicker">Admin panel</p>
            <h2>Portfolio dashboard</h2>
          </div>
          <button className="admin-close" onClick={onClose} aria-label="Close admin panel">
            <X size={20} />
          </button>
        </div>

        <div className="admin-tabs">
          {["profile", "skills", "projects", "certificates", "messages"].map((item) => (
            <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>
              {item}
            </button>
          ))}
        </div>

        {tab === "profile" && (
          <div className="admin-stack">
            {["name", "role", "location", "email", "github", "linkedin", "resumeUrl", "profileImageUrl"].map((key) => (
              <input key={key} value={profileForm[key] || ""} onChange={(event) => setProfileForm((prev) => ({ ...prev, [key]: event.target.value }))} placeholder={key} />
            ))}
            {profileForm.profileImageUrl && <img className="admin-profile-preview" src={formatImageUrl(profileForm.profileImageUrl)} alt="Profile preview" />}
            <textarea value={profileForm.summary || ""} onChange={(event) => setProfileForm((prev) => ({ ...prev, summary: event.target.value }))} placeholder="summary" />
            <textarea value={profileForm.about || ""} onChange={(event) => setProfileForm((prev) => ({ ...prev, about: event.target.value }))} placeholder="about" />
            <button className="admin-submit" onClick={() => run(() => setDoc(doc(db, "profile", "main"), { ...profileForm, updatedAt: serverTimestamp() }, { merge: true }))}>Save profile</button>
          </div>
        )}

        {tab === "skills" && (
          <div className="admin-stack">
            <div className="admin-row">
              <input value={skillName} onChange={(event) => setSkillName(event.target.value)} placeholder="Skill name" />
              <button className="admin-submit" onClick={() => run(async () => {
                if (!skillName.trim()) return;
                await addDoc(collection(db, "skills"), { name: skillName.trim(), createdAt: serverTimestamp() });
                setSkillName("");
              })}>Add</button>
            </div>
            {skills.map((skill) => (
              <AdminItem key={skill.id} title={skill.name} locked={isDefault(skill.id)} onDelete={() => run(() => deleteDoc(doc(db, "skills", skill.id)), "Deleted.")} />
            ))}
          </div>
        )}

        {tab === "projects" && (
          <div className="admin-stack">
            {["title", "stack", "demo", "github", "imageUrl"].map((key) => (
              <input key={key} value={projectForm[key]} onChange={(event) => setProjectForm((prev) => ({ ...prev, [key]: event.target.value }))} placeholder={key} />
            ))}
            <textarea value={projectForm.description} onChange={(event) => setProjectForm((prev) => ({ ...prev, description: event.target.value }))} placeholder="description" />
            {projectForm.imageUrl && <img className="admin-preview-image" src={formatImageUrl(projectForm.imageUrl)} alt="Project preview" />}
            <button className="admin-submit" onClick={() => run(async () => {
              if (!projectForm.title.trim()) return;
              await addDoc(collection(db, "projects"), { ...projectForm, createdAt: serverTimestamp() });
              setProjectForm({ title: "", stack: "", description: "", demo: "", github: "", imageUrl: "" });
            })}>Add project</button>
            {projects.map((project) => (
              <AdminItem key={project.id} title={project.title} detail={project.stack} imageUrl={project.imageUrl} locked={isDefault(project.id)} onDelete={() => run(() => deleteDoc(doc(db, "projects", project.id)), "Deleted.")} />
            ))}
          </div>
        )}

        {tab === "certificates" && (
          <div className="admin-stack">
            {["title", "provider", "year", "imageUrl"].map((key) => (
              <input key={key} value={certForm[key]} onChange={(event) => setCertForm((prev) => ({ ...prev, [key]: event.target.value }))} placeholder={key} />
            ))}
            {certForm.imageUrl && <img className="admin-preview-image" src={formatImageUrl(certForm.imageUrl)} alt="Certificate preview" />}
            <button className="admin-submit" onClick={() => run(async () => {
              if (!certForm.title.trim()) return;
              await addDoc(collection(db, "certificates"), { ...certForm, createdAt: serverTimestamp() });
              setCertForm({ title: "", provider: "", year: "", imageUrl: "" });
            })}>Add certificate</button>
            {certificates.map((certificate) => (
              <AdminItem key={certificate.id} title={certificate.title} detail={`${certificate.provider || ""} ${certificate.year || ""}`} imageUrl={certificate.imageUrl} locked={isDefault(certificate.id)} onDelete={() => run(() => deleteDoc(doc(db, "certificates", certificate.id)), "Deleted.")} />
            ))}
          </div>
        )}

        {tab === "messages" && (
          <div className="admin-stack">
            {messages.length === 0 && <p>No messages yet.</p>}
            {messages.map((message) => (
              <AdminItem key={message.id} title={`${message.name} - ${message.email}`} detail={message.message} onDelete={() => run(() => deleteDoc(doc(db, "messages", message.id)), "Deleted.")} />
            ))}
          </div>
        )}

        <div className="admin-footer">
          {error && <p className="admin-message">{error}</p>}
          <button onClick={() => signOut(auth)}>Logout</button>
        </div>
      </div>
    </div>
  );
}

function AdminItem({ title, detail, imageUrl, locked, onDelete }) {
  return (
    <div className="admin-item">
      {imageUrl && <img className="admin-item-image" src={formatImageUrl(imageUrl)} alt="" />}
      <div>
        <strong>{title}</strong>
        {detail && <p>{detail}</p>}
      </div>
      <button disabled={locked} onClick={onDelete}>{locked ? "Default" : "Delete"}</button>
    </div>
  );
}

export default App;
