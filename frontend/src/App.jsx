import { useDeferredValue, useEffect, useState, startTransition } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from "react-router-dom";
import {
  continents,
  creativeServices,
  featuredStays,
  gatewayCards,
  heroStats,
  mediaIndustries,
  mediaWorkflow,
  navItems,
  portfolioProjects,
  testimonials,
  travelExperienceHighlights,
  travelOffers,
  travelQuickTabs,
  tripPurposes,
  visaDestinations
} from "./data/siteContent";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

const portfolioCategories = [
  "All",
  ...new Set(portfolioProjects.map((project) => project.category))
];

function App() {
  return (
    <div className="app-shell">
      <SiteChrome>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/creative-studio" element={<CreativeStudioPage />} />
          <Route path="/global-travel" element={<GlobalTravelPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/about-us" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/admin" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SiteChrome>
    </div>
  );
}

function SiteChrome({ children }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className="site-header">
        <div className="container nav-shell">
          <Link to="/" className="brand-mark" aria-label="The Luminous Creation House">
            <span className="brand-kicker">You imagine, we create.</span>
            <span className="brand-name">The Luminous Creation House</span>
          </Link>
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
          >
            <span />
            <span />
            <span />
          </button>
          <nav className={`site-nav ${menuOpen ? "open" : ""}`}>
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link to="/contact" className="button nav-cta">
              Get a Quote
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <p className="footer-brand">The Luminous Creation House</p>
            <p className="footer-copy">
              From luminous brand stories to seamless global mobility, we build
              journeys that move people.
            </p>
          </div>
          <div>
            <p className="footer-heading">Explore</p>
            <div className="footer-links">
              {navItems.map((item) => (
                <Link key={item.path} to={item.path}>
                  {item.label}
                </Link>
              ))}
              <Link to="/privacy-policy">Privacy Policy</Link>
            </div>
          </div>
          <div>
            <p className="footer-heading">Contact</p>
            <p className="footer-copy">admin@luminouscreationhouse.com</p>
            <p className="footer-copy">+256 700 000 000</p>
            <p className="footer-copy">Join 500+ clients who imagined, and saw it created.</p>
          </div>
        </div>
      </footer>
    </>
  );
}

function HomePage() {
  const [travelPreviewTab, setTravelPreviewTab] = useState("accommodation");
  const featuredMediaProjects = portfolioProjects.slice(0, 3);

  return (
    <>
      <section className="hero-section home-hero">
        <div className="container home-hero-grid">
          <div className="hero-copy glass-panel hero-copy-clean">
            <p className="eyebrow">Where vision meets horizon</p>
            <h1>You Imagine, We Create.</h1>
            <p className="lede">
              From breathtaking visual storytelling to seamless global journeys.
              We are your all-in-one house for creative mastery and world
              exploration.
            </p>
            <div className="hero-actions">
              <Link to="/creative-studio" className="button button-primary">
                Start a Creative Project
              </Link>
              <Link to="/global-travel" className="button button-secondary">
                Plan Your Next Trip
              </Link>
            </div>
            <div className="stat-strip">
              {heroStats.map((stat) => (
                <div key={stat.label} className="stat-card">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="home-lane-grid">
            {gatewayCards.map((card, index) => (
              <article
                key={card.title}
                className={`lane-summary ${index === 0 ? "lane-summary-media" : "lane-summary-travel"}`}
              >
                <span className="gateway-label">{card.eyebrow}</span>
                <h2>{card.title}</h2>
                <p>{card.description}</p>
                <Link to={card.path} className="button button-secondary">
                  Open {card.title}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section lane-section lane-section-media">
        <div className="container lane-layout">
          <div>
            <SectionHeading
              kicker="Media Lane"
              title="A dedicated creative floor for graphics, video, audio, and photography."
              description="The media side now stands on its own, with a cleaner agency flow built for briefs, campaigns, production, and portfolio-led trust."
            />
            <div className="workflow-grid">
              {mediaWorkflow.map((step) => (
                <article key={step.title} className="service-card lane-card">
                  <p className="card-kicker">Media Workflow</p>
                  <h3>{step.title}</h3>
                  <p>{step.summary}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="editorial-spotlight">
            {featuredMediaProjects.map((project, index) => (
              <article
                key={project.title}
                className={`portfolio-card ${index === 0 ? "editorial-feature-card" : ""}`}
              >
                <img loading="lazy" src={project.image} alt={project.title} />
                <div className="portfolio-body">
                  <span>{project.category}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                </div>
              </article>
            ))}
            <div className="industry-pill-row">
              {mediaIndustries.map((industry) => (
                <span key={industry} className="industry-pill">
                  {industry}
                </span>
              ))}
            </div>
            <Link to="/creative-studio" className="button button-primary">
              Explore the Media Lane
            </Link>
          </div>
        </div>
      </section>

      <section className="section lane-section lane-section-travel">
        <div className="container lane-layout">
          <SectionHeading
            kicker="Travel and Hotel Lane"
            title="Hotels, flights, and visa support in a clearer booking flow."
            description="The travel side now feels more like a dedicated booking desk, with a hotel-first search rhythm and travel actions grouped in one lane."
          />
          <TravelPlanningDock
            activeTab={travelPreviewTab}
            onTabChange={setTravelPreviewTab}
            actionHref="/global-travel#travel-forms"
          />
          <div className="offer-grid">
            {travelOffers.map((offer) => (
              <article key={offer.title} className="service-card lane-card">
                <p className="card-kicker">Travel Desk</p>
                <h3>{offer.title}</h3>
                <p>{offer.summary}</p>
              </article>
            ))}
          </div>
          <div className="travel-highlight-grid">
            {travelExperienceHighlights.map((item) => (
              <article key={item.title} className="continent-card">
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
              </article>
            ))}
          </div>
          <div className="stay-grid">
            {featuredStays.map((stay) => (
              <article key={stay.name} className="stay-card">
                <img loading="lazy" src={stay.image} alt={stay.name} />
                <div className="stay-body">
                  <h3>{stay.name}</h3>
                  <p>{stay.location}</p>
                  <span>{stay.price}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            kicker="Client Confidence"
            title="Bold, visionary, trustworthy."
            description="Everything in the experience is designed to feel polished, reassuring, and ready for action."
          />
          <div className="testimonial-grid">
            {testimonials.map((item) => (
              <blockquote key={item.name} className="testimonial-card">
                <p>{item.quote}</p>
                <footer>{item.name}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function CreativeStudioPage() {
  const studioProjects = portfolioProjects.slice(0, 6);

  return (
    <>
      <section className="page-hero media-hero">
        <div className="container media-hero-grid">
          <div className="page-hero-shell glass-panel">
            <p className="eyebrow">Creative Studio</p>
            <h1>Media built like a dedicated agency lane.</h1>
            <p className="lede">
              The graphics and media division now stands apart from travel, with
              an editorial structure that feels closer to a focused production
              house.
            </p>
            <div className="hero-actions">
              <Link to="/contact" className="button button-primary">
                Request a Creative Quote
              </Link>
              <Link to="/portfolio" className="button button-secondary">
                View Our Work
              </Link>
            </div>
            <div className="stat-strip">
              <div className="stat-card">
                <strong>4</strong>
                <span>core creative service lines</span>
              </div>
              <div className="stat-card">
                <strong>1</strong>
                <span>unified studio flow from brief to delivery</span>
              </div>
              <div className="stat-card">
                <strong>500+</strong>
                <span>luminous outcomes delivered to clients</span>
              </div>
            </div>
          </div>
          <div className="media-board">
            {mediaWorkflow.map((step) => (
              <article key={step.title} className="service-card media-board-card">
                <p className="card-kicker">Studio Structure</p>
                <h3>{step.title}</h3>
                <p>{step.summary}</p>
              </article>
            ))}
            <div className="media-board-card media-board-industries">
              <p className="card-kicker">Industries</p>
              <div className="industry-pill-row">
                {mediaIndustries.map((industry) => (
                  <span key={industry} className="industry-pill">
                    {industry}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container editorial-layout">
          <div>
            <SectionHeading
              kicker="Media Services"
              title="A cleaner creative setup for graphics and production."
              description="Service areas are presented with more agency structure so visitors can understand the creative offer without crossing into travel content."
            />
            <div className="editorial-service-list">
              {creativeServices.map((service) => (
                <article key={service.title} className="service-card editorial-service-card">
                  <p className="card-kicker">Creative Service</p>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <span>{service.accent}</span>
                </article>
              ))}
            </div>
          </div>
          <div className="editorial-feature-stack">
            <div className="video-shell">
              <iframe
                src="https://www.youtube.com/embed/ScMzIvxBSi4"
                title="Creative showreel placeholder"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="wave-stack">
              {["Brand Sting", "Podcast Mastering", "Event Soundscape"].map((label) => (
                <div key={label} className="wave-card">
                  <div className="wave-bars" aria-hidden="true">
                    {Array.from({ length: 20 }, (_, index) => (
                      <span
                        key={`${label}-${index}`}
                        style={{ animationDelay: `${index * 0.08}s` }}
                      />
                    ))}
                  </div>
                  <div className="wave-meta">
                    <strong>{label}</strong>
                    <span>Available on proposal request</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-quiet">
        <div className="container">
          <SectionHeading
            kicker="Selected Work"
            title="Recent releases from the media lane."
            description="Portfolio blocks lead the page so the creative side feels like a studio site, not a mixed-services listing."
          />
          <div className="portfolio-grid">
            {studioProjects.map((project) => (
              <article key={project.title} className="portfolio-card">
                <img loading="lazy" src={project.image} alt={project.title} />
                <div className="portfolio-body">
                  <span>{project.category}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            kicker="Industries We Serve"
            title="Creative support across business, lifestyle, and destination brands."
            description="This keeps the media page closer to an agency presentation, with sectors and outcomes spelled out clearly."
          />
          <div className="industry-grid">
            {mediaIndustries.map((industry) => (
              <article key={industry} className="continent-card">
                <h3>{industry}</h3>
                <p>
                  Tailored media output for campaigns, launches, storytelling,
                  and polished brand presentation.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-quiet">
        <div className="container">
          <CreativeProjectForm />
        </div>
      </section>
    </>
  );
}

function GlobalTravelPage() {
  const [activeTab, setActiveTab] = useState("accommodation");

  const travelTabs = {
    visa: <VisaInquiryForm />,
    flight: <FlightInquiryForm />,
    accommodation: <AccommodationInquiryForm />
  };

  return (
    <>
      <section className="page-hero travel-hero">
        <div className="container travel-hero-layout">
          <div className="page-hero-shell glass-panel">
            <p className="eyebrow">Global Travel</p>
            <h1>Hotels, flights, and visa support arranged in one travel lane.</h1>
            <p className="lede">
              The travel side now follows a clearer booking-style rhythm, with
              hotel search behavior leading the page and flight plus visa
              actions grouped underneath.
            </p>
            <TravelPlanningDock
              activeTab={activeTab}
              onTabChange={(tab) => startTransition(() => setActiveTab(tab))}
              actionHref="#travel-forms"
            />
          </div>
          <div className="travel-side-panel">
            <article className="service-card travel-note-card">
              <p className="card-kicker">Travel Desk</p>
              <h3>Separate hotel and booking support from the media division.</h3>
              <p>
                Travelers now land in a dedicated journey flow with clearer
                hotel, flight, and visa actions.
              </p>
            </article>
            <article className="service-card travel-note-card">
              <p className="card-kicker">Continents We Cover</p>
              <div className="industry-pill-row">
                {continents.map((continent) => (
                  <span key={continent.title} className="industry-pill">
                    {continent.title}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            kicker="Travel Offers"
            title="A booking-style flow with a human follow-up."
            description="Instead of blending with graphics and media, the travel area now focuses on planning, booking, documents, and stay coordination."
          />
          <div className="offer-grid">
            {travelOffers.map((offer) => (
              <article key={offer.title} className="service-card lane-card">
                <p className="card-kicker">Travel Service</p>
                <h3>{offer.title}</h3>
                <p>{offer.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="travel-forms" className="section section-quiet">
        <div className="container booking-layout">
          <aside className="booking-sidebar">
            <SectionHeading
              kicker="Travel Flow"
              title="Everything stays in the travel and hotel lane."
              description="Use the tabs to move between hotels, flights, and visa support while keeping the rest of the page focused on travel planning."
            />
            <div className="travel-highlight-grid">
              {travelExperienceHighlights.map((item) => (
                <article key={item.title} className="continent-card">
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                </article>
              ))}
            </div>
            <div className="step-grid compact-grid">
              <article className="step-card">
                <span>1</span>
                <h3>Choose a lane</h3>
                <p>Start with hotels, flights, or visa support depending on the travel need.</p>
              </article>
              <article className="step-card">
                <span>2</span>
                <h3>Submit the brief</h3>
                <p>Enter travel details once and include the preferences that matter most.</p>
              </article>
              <article className="step-card">
                <span>3</span>
                <h3>Receive follow-up</h3>
                <p>Your inquiry is logged with a reference number for quick confirmation and handling.</p>
              </article>
            </div>
          </aside>
          <div className="booking-main">
            <div className="travel-tab-header">
              <SectionHeading
                kicker="Booking and Inquiry Forms"
                title="Switch between hotel, flight, and visa requests."
                description="The layout mirrors a travel desk: selection at the top, detailed submission underneath."
              />
              <div className="tab-switcher">
                {travelQuickTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`tab-button ${activeTab === tab.key ? "active" : ""}`}
                    onClick={() => startTransition(() => setActiveTab(tab.key))}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            {travelTabs[activeTab]}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            kicker="Featured Stays"
            title="Hotel options stay inside the travel lane."
            description="Accommodation cards sit below the booking desk so the experience remains hotel-first when needed."
          />
          <div className="stay-grid">
            {featuredStays.map((stay) => (
              <article key={stay.name} className="stay-card">
                <img loading="lazy" src={stay.image} alt={stay.name} />
                <div className="stay-body">
                  <h3>{stay.name}</h3>
                  <p>{stay.location}</p>
                  <span>{stay.price}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function PortfolioPage() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const filteredProjects = portfolioProjects.filter((project) => {
    const matchesCategory = category === "All" || project.category === category;
    const matchesQuery =
      !normalizedQuery ||
      project.title.toLowerCase().includes(normalizedQuery) ||
      project.summary.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  return (
    <>
      <PageHero
        kicker="Portfolio"
        title="Work that makes ambition visible"
        description="A cross-disciplinary showcase of branding, film, sound, and photography projects designed to build trust fast."
        primaryAction={{ label: "Start a Creative Project", path: "/contact" }}
        secondaryAction={{ label: "Creative Studio", path: "/creative-studio" }}
      />

      <section className="section">
        <div className="container">
          <div className="portfolio-toolbar">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
            />
            <div className="tab-switcher">
              {portfolioCategories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`tab-button ${category === item ? "active" : ""}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="portfolio-grid">
            {filteredProjects.map((project) => (
              <article key={project.title} className="portfolio-card">
                <img loading="lazy" src={project.image} alt={project.title} />
                <div className="portfolio-body">
                  <span>{project.category}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function AboutPage() {
  return (
    <>
      <PageHero
        kicker="About Us"
        title="Light Up Your Ambitions"
        description="Founded on the principle of limitless creation, The Luminous Creation House was built to solve two human desires: the need to express and the need to explore."
        primaryAction={{ label: "Contact Us", path: "/contact" }}
        secondaryAction={{ label: "Our Work", path: "/portfolio" }}
      />

      <section className="section">
        <div className="container section-grid split-two">
          <div>
            <SectionHeading
              kicker="Our Story"
              title="Built to carry ideas and people further."
              description="We combine creative strategy and global mobility so one trusted team can help clients launch campaigns, produce media, and move confidently across borders."
            />
          </div>
          <div className="pillars-panel">
            <div className="pillar-card">
              <span>Mission</span>
              <p>To empower individuals and businesses with world-class creative content and effortless global mobility.</p>
            </div>
            <div className="pillar-card">
              <span>Why us</span>
              <p>Versatility, global reach, and reliability across all continents and every client touchpoint.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section surface-muted">
        <div className="container service-grid">
          <article className="service-card">
            <p className="card-kicker">Versatility</p>
            <h3>We handle the art so you can focus on the vision.</h3>
            <p>From identity systems to logistics, the experience stays clear and coordinated.</p>
          </article>
          <article className="service-card">
            <p className="card-kicker">Global Reach</p>
            <h3>Services that span all continents.</h3>
            <p>Travel services are designed for regional, intercontinental, and study-based movement.</p>
          </article>
          <article className="service-card">
            <p className="card-kicker">Reliability</p>
            <h3>Precision in design and precision in travel logistics.</h3>
            <p>Every interaction is structured to reduce friction and strengthen confidence.</p>
          </article>
        </div>
      </section>
    </>
  );
}

function ContactPage() {
  return (
    <>
      <PageHero
        kicker="Contact"
        title="Let's Start Something Luminous"
        description="Route your inquiry to the right department with one unified intake form built for fast follow-up."
        primaryAction={{ label: "Creative Studio", path: "/creative-studio" }}
        secondaryAction={{ label: "Global Travel", path: "/global-travel" }}
      />

      <section className="section">
        <div className="container section-grid split-two">
          <div className="glass-panel contact-card">
            <p className="world-tag">Contact Info</p>
            <h3>What can we help you with today?</h3>
            <p>Use the selector in the form to route your request to Creative Studio or Global Travel.</p>
            <ul className="check-list">
              <li>I need a Creative Solution (Design, Video, Audio, Photo)</li>
              <li>I'm ready to Travel (Visa, Flights, Hotels)</li>
            </ul>
            <p className="footer-copy">Email: admin@luminouscreationhouse.com</p>
            <p className="footer-copy">Phone: +256 700 000 000</p>
            <p className="footer-copy">Join 500+ clients who imagined, and saw it created.</p>
          </div>
          <UnifiedContactForm />
        </div>
      </section>
    </>
  );
}

function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        kicker="Privacy Policy"
        title="How travel documents and client data are protected"
        description="This policy page is linked from all sensitive forms so travelers can review document handling before submitting passport details."
        primaryAction={{ label: "Back to Contact", path: "/contact" }}
        secondaryAction={{ label: "Global Travel", path: "/global-travel" }}
      />

      <section className="section">
        <div className="container legal-panel">
          <h3>Data handling commitments</h3>
          <ul className="check-list">
            <li>All production deployments should run behind HTTPS with valid SSL/TLS certificates.</li>
            <li>Uploaded travel documents are stored only for operational processing and follow-up.</li>
            <li>Access to inquiry data is restricted to authorized administrative staff.</li>
            <li>Retention and destruction practices should align with the Uganda Data Protection and Privacy Act and equivalent regional laws.</li>
            <li>Clients may request status updates or deletion subject to legal and operational obligations.</li>
          </ul>
          <h3>Operational notes</h3>
          <p>
            Confirmation emails are sent automatically when SMTP credentials are
            configured. Until then, the backend records the inquiry reference so
            the team can still track every request reliably.
          </p>
        </div>
      </section>
    </>
  );
}

function AdminLoginPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to sign in.");
      }

      localStorage.setItem("lch-admin-token", data.token);
      setStatus({ type: "success", message: "Admin access granted." });
      navigate("/admin/dashboard");
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHero
        kicker="Admin"
        title="Secure admin access"
        description="Use the configured administrator credentials to review incoming inquiries and confirmation status."
      />
      <section className="section">
        <div className="container narrow">
          <form className="quote-form" onSubmit={handleSubmit}>
            <StatusBanner status={status} />
            <div className="field-grid">
              <label>
                <span>Email</span>
                <input type="email" name="email" required />
              </label>
              <label>
                <span>Password</span>
                <input type="password" name="password" required />
              </label>
            </div>
            <button type="submit" className="button button-primary" disabled={submitting}>
              {submitting ? "Signing in..." : "Open Dashboard"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("lch-admin-token");
    if (!token) {
      navigate("/admin");
      return undefined;
    }

    let cancelled = false;

    async function loadDashboard() {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.status === 401) {
          localStorage.removeItem("lch-admin-token");
          navigate("/admin");
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load dashboard.");
        }

        if (!cancelled) {
          setDashboard(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <>
      <PageHero
        kicker="Admin Dashboard"
        title="Inquiry visibility for both departments"
        description="Track reference numbers, submission types, destination data, and confirmation status in one place."
      />
      <section className="section">
        <div className="container">
          {loading ? (
            <div className="glass-panel">Loading dashboard...</div>
          ) : error ? (
            <StatusBanner status={{ type: "error", message: error }} />
          ) : (
            <>
              <div className="dashboard-grid">
                {dashboard.summary.map((item) => (
                  <article key={item.label} className="stat-card">
                    <strong>{item.value}</strong>
                    <span>{item.label}</span>
                  </article>
                ))}
              </div>
              <div className="admin-table">
                <div className="table-head">
                  <span>Reference</span>
                  <span>Type</span>
                  <span>Client</span>
                  <span>Status</span>
                  <span>Created</span>
                </div>
                {dashboard.inquiries.map((inquiry) => (
                  <article key={inquiry.referenceNumber} className="table-row">
                    <span>{inquiry.referenceNumber}</span>
                    <span>{inquiry.inquiryType}</span>
                    <span>
                      <strong>{inquiry.fullName}</strong>
                      <small>{inquiry.email}</small>
                    </span>
                    <span>{inquiry.confirmationStatus}</span>
                    <span>{new Date(inquiry.createdAt).toLocaleString()}</span>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

function CreativeProjectForm() {
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await fetch(`${API_BASE_URL}/inquiries/creative`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Creative inquiry failed.");
      }

      event.currentTarget.reset();
      setStatus({
        type: "success",
        message: `Creative inquiry received. Reference: ${data.referenceNumber}`
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="quote-form" onSubmit={handleSubmit}>
      <SectionHeading
        kicker="Creative Inquiry"
        title="Tell us what you want to build."
        description="Share your brief and we will route it directly to the creative team."
      />
      <StatusBanner status={status} />
      <div className="field-grid">
        <label>
          <span>Full name</span>
          <input type="text" name="fullName" required />
        </label>
        <label>
          <span>Email</span>
          <input type="email" name="email" required />
        </label>
        <label>
          <span>Phone</span>
          <input type="tel" name="phone" required />
        </label>
        <label>
          <span>Company or brand</span>
          <input type="text" name="company" />
        </label>
        <label>
          <span>Creative focus</span>
          <select name="serviceInterest" required defaultValue="">
            <option value="" disabled>
              Select a service
            </option>
            {creativeServices.map((service) => (
              <option key={service.title} value={service.title}>
                {service.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Budget range</span>
          <input type="text" name="budgetRange" placeholder="e.g. $1,000 - $3,000" />
        </label>
      </div>
      <label>
        <span>Project brief</span>
        <textarea
          name="message"
          rows="5"
          placeholder="Describe the story, scope, or deliverables you need."
          required
        />
      </label>
      <label className="checkbox-row">
        <input type="checkbox" name="privacyAccepted" required />
        <span>
          I agree to the <Link to="/privacy-policy">privacy policy</Link>.
        </span>
      </label>
      <button type="submit" className="button button-primary" disabled={submitting}>
        {submitting ? "Sending..." : "Submit Creative Inquiry"}
      </button>
    </form>
  );
}

function UnifiedContactForm() {
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await fetch(`${API_BASE_URL}/inquiries/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Contact inquiry failed.");
      }

      event.currentTarget.reset();
      setStatus({
        type: "success",
        message: `Thank you. Your request has been routed. Reference: ${data.referenceNumber}`
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="quote-form" onSubmit={handleSubmit}>
      <StatusBanner status={status} />
      <div className="field-grid">
        <label>
          <span>What can we help you with today?</span>
          <select name="requestType" required defaultValue="">
            <option value="" disabled>
              Select an option
            </option>
            <option value="creative">I need a Creative Solution</option>
            <option value="travel">I'm ready to Travel</option>
          </select>
        </label>
        <label>
          <span>Full name</span>
          <input type="text" name="fullName" required />
        </label>
        <label>
          <span>Email</span>
          <input type="email" name="email" required />
        </label>
        <label>
          <span>Phone</span>
          <input type="tel" name="phone" required />
        </label>
      </div>
      <label>
        <span>How can we help?</span>
        <textarea name="message" rows="5" required />
      </label>
      <label className="checkbox-row">
        <input type="checkbox" name="privacyAccepted" required />
        <span>
          I agree to the <Link to="/privacy-policy">privacy policy</Link>.
        </span>
      </label>
      <button type="submit" className="button button-primary" disabled={submitting}>
        {submitting ? "Sending..." : "Submit Contact Request"}
      </button>
    </form>
  );
}

function VisaInquiryForm() {
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(visaDestinations[0].country);
  const [selectedPurpose, setSelectedPurpose] = useState(tripPurposes[0]);

  const destinationRule =
    visaDestinations.find((item) => item.country === selectedCountry) || visaDestinations[0];
  const purposeChecklist = destinationRule.purposeDocuments[selectedPurpose] || [];

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch(`${API_BASE_URL}/travel/visa`, {
        method: "POST",
        body: new FormData(event.currentTarget)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Visa inquiry failed.");
      }

      event.currentTarget.reset();
      setSelectedCountry(visaDestinations[0].country);
      setSelectedPurpose(tripPurposes[0]);
      setStatus({
        type: "success",
        message: `Visa intake received. Reference: ${data.referenceNumber}`
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="travel-form-layout">
      <form className="quote-form" onSubmit={handleSubmit}>
        <StatusBanner status={status} />
        <div className="field-grid">
          <label>
            <span>Full legal name</span>
            <input type="text" name="fullName" required />
          </label>
          <label>
            <span>Email</span>
            <input type="email" name="email" required />
          </label>
          <label>
            <span>Phone</span>
            <input type="tel" name="phone" required />
          </label>
          <label>
            <span>Current nationality</span>
            <input type="text" name="nationality" required />
          </label>
          <label>
            <span>Father's name</span>
            <input type="text" name="fatherName" required />
          </label>
          <label>
            <span>Mother's name</span>
            <input type="text" name="motherName" required />
          </label>
          <label>
            <span>Destination country</span>
            <select
              name="destinationCountry"
              value={selectedCountry}
              onChange={(event) => setSelectedCountry(event.target.value)}
            >
              {visaDestinations.map((item) => (
                <option key={item.country} value={item.country}>
                  {item.country}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Trip purpose</span>
            <select
              name="tripPurpose"
              value={selectedPurpose}
              onChange={(event) => setSelectedPurpose(event.target.value)}
            >
              {tripPurposes.map((purpose) => (
                <option key={purpose} value={purpose}>
                  {purpose}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Passport number</span>
            <input type="text" name="passportNumber" required />
          </label>
          <label>
            <span>Issuing country</span>
            <input type="text" name="passportIssuingCountry" required />
          </label>
          <label>
            <span>Issue date</span>
            <input type="date" name="passportIssueDate" required />
          </label>
          <label>
            <span>Expiry date</span>
            <input type="date" name="passportExpiryDate" required />
          </label>
        </div>

        <label>
          <span>Previous travel history (last 3-5 years)</span>
          <textarea
            name="previousTravelHistory"
            rows="4"
            placeholder="List countries visited and approximate travel dates."
            required
          />
        </label>

        <div className="field-grid">
          <label>
            <span>Passport bio-page</span>
            <input type="file" name="passportBioPage" accept=".pdf,.jpg,.jpeg,.png" required />
          </label>
          <label>
            <span>Passport-sized photo</span>
            <input type="file" name="passportPhoto" accept=".jpg,.jpeg,.png" required />
          </label>
          <label>
            <span>Yellow fever certificate</span>
            <input type="file" name="yellowFeverCertificate" accept=".pdf,.jpg,.jpeg,.png" />
          </label>
          <label>
            <span>Supporting documents</span>
            <input
              type="file"
              name="supportingDocuments"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
            />
          </label>
        </div>

        <label className="checkbox-row">
          <input type="checkbox" name="privacyAccepted" required />
          <span>
            I agree to the <Link to="/privacy-policy">privacy policy</Link>.
          </span>
        </label>
        <button type="submit" className="button button-primary" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Visa Intake"}
        </button>
      </form>

      <aside className="requirement-panel glass-panel">
        <p className="world-tag">{destinationRule.continent}</p>
        <h3>{destinationRule.country} visa guidance</h3>
        <p>Estimated processing time: {destinationRule.processingTime}</p>
        <p>{destinationRule.photoRequirement}</p>
        <ul className="check-list">
          {purposeChecklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {destinationRule.requiresYellowFever && (
          <p className="notice-text">
            Yellow fever documentation is strongly recommended for this destination.
          </p>
        )}
      </aside>
    </div>
  );
}

function FlightInquiryForm() {
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await fetch(`${API_BASE_URL}/travel/flight`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Flight inquiry failed.");
      }

      event.currentTarget.reset();
      setStatus({
        type: "success",
        message: `Flight inquiry received. Reference: ${data.referenceNumber}`
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="quote-form" onSubmit={handleSubmit}>
      <StatusBanner status={status} />
      <div className="field-grid">
        <label>
          <span>Full name</span>
          <input type="text" name="fullName" required />
        </label>
        <label>
          <span>Email</span>
          <input type="email" name="email" required />
        </label>
        <label>
          <span>Phone</span>
          <input type="tel" name="phone" required />
        </label>
        <label>
          <span>Departure city</span>
          <input type="text" name="departureCity" required />
        </label>
        <label>
          <span>Destination city</span>
          <input type="text" name="destinationCity" required />
        </label>
        <label>
          <span>Departure date</span>
          <input type="date" name="departureDate" required />
        </label>
        <label>
          <span>Return date</span>
          <input type="date" name="returnDate" />
        </label>
        <label>
          <span>Adults</span>
          <input type="number" min="1" name="adults" defaultValue="1" required />
        </label>
        <label>
          <span>Children</span>
          <input type="number" min="0" name="children" defaultValue="0" />
        </label>
        <label>
          <span>Infants</span>
          <input type="number" min="0" name="infants" defaultValue="0" />
        </label>
        <label>
          <span>Class of service</span>
          <select name="classOfService" defaultValue="Economy">
            <option>Economy</option>
            <option>Business</option>
            <option>First</option>
          </select>
        </label>
        <label>
          <span>Preferred airline</span>
          <input type="text" name="preferredAirline" />
        </label>
      </div>
      <label>
        <span>Budget range</span>
        <input type="text" name="budgetRange" placeholder="e.g. $800 - $1,500" />
      </label>
      <label className="checkbox-row">
        <input type="checkbox" name="privacyAccepted" required />
        <span>
          I agree to the <Link to="/privacy-policy">privacy policy</Link>.
        </span>
      </label>
      <button type="submit" className="button button-primary" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Flight Inquiry"}
      </button>
    </form>
  );
}

function AccommodationInquiryForm() {
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await fetch(`${API_BASE_URL}/travel/accommodation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Accommodation inquiry failed.");
      }

      event.currentTarget.reset();
      setStatus({
        type: "success",
        message: `Accommodation inquiry received. Reference: ${data.referenceNumber}`
      });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="quote-form" onSubmit={handleSubmit}>
      <StatusBanner status={status} />
      <div className="field-grid">
        <label>
          <span>Full name</span>
          <input type="text" name="fullName" required />
        </label>
        <label>
          <span>Email</span>
          <input type="email" name="email" required />
        </label>
        <label>
          <span>Phone</span>
          <input type="tel" name="phone" required />
        </label>
        <label>
          <span>Destination city</span>
          <input type="text" name="destinationCity" required />
        </label>
        <label>
          <span>Check-in</span>
          <input type="date" name="checkInDate" required />
        </label>
        <label>
          <span>Check-out</span>
          <input type="date" name="checkOutDate" required />
        </label>
        <label>
          <span>Number of rooms</span>
          <input type="number" min="1" name="roomCount" defaultValue="1" required />
        </label>
        <label>
          <span>Room type</span>
          <select name="roomType" defaultValue="Double">
            <option>Single</option>
            <option>Double</option>
            <option>Twin</option>
            <option>Suite</option>
          </select>
        </label>
      </div>
      <label>
        <span>Special requests</span>
        <textarea
          name="specialRequests"
          rows="4"
          placeholder="Dietary needs, airport pickup, accessibility support, or other requests."
        />
      </label>
      <label className="checkbox-row">
        <input type="checkbox" name="privacyAccepted" required />
        <span>
          I agree to the <Link to="/privacy-policy">privacy policy</Link>.
        </span>
      </label>
      <button type="submit" className="button button-primary" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Accommodation Inquiry"}
      </button>
    </form>
  );
}

function TravelPlanningDock({ activeTab, onTabChange, actionHref }) {
  const activeTabConfig =
    travelQuickTabs.find((tab) => tab.key === activeTab) || travelQuickTabs[0];

  const previewValues = {
    accommodation: ["Kampala", "Check-in date", "Check-out date", "2 adults / 1 room"],
    flight: ["Entebbe", "London", "Departure + return", "1 adult"],
    visa: ["Canada", "Tourist", "6+ months valid", "Upload required files"]
  };

  const values = previewValues[activeTabConfig.key] || previewValues.accommodation;

  return (
    <div className="booking-dock">
      <div className="booking-tab-row">
        {travelQuickTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`travel-top-tab ${activeTab === tab.key ? "active" : ""}`}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="booking-field-grid">
        {activeTabConfig.fields.map((field, index) => (
          <div key={field} className="booking-field">
            <span>{field}</span>
            <strong>{values[index]}</strong>
          </div>
        ))}
        <a href={actionHref} className="button button-primary booking-action">
          {activeTabConfig.actionLabel}
        </a>
      </div>
      <div className="booking-meta-strip">
        {activeTabConfig.highlights.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </div>
  );
}

function PageHero({ kicker, title, description, primaryAction, secondaryAction }) {
  return (
    <section className="page-hero">
      <div className="container page-hero-shell glass-panel">
        <p className="eyebrow">{kicker}</p>
        <h1>{title}</h1>
        <p className="lede">{description}</p>
        {(primaryAction || secondaryAction) && (
          <div className="hero-actions">
            {primaryAction ? (
              <Link to={primaryAction.path} className="button button-primary">
                {primaryAction.label}
              </Link>
            ) : null}
            {secondaryAction ? (
              <Link to={secondaryAction.path} className="button button-secondary">
                {secondaryAction.label}
              </Link>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}

function SectionHeading({ kicker, title, description }) {
  return (
    <div className="section-heading">
      {kicker ? <p className="eyebrow">{kicker}</p> : null}
      <h2>{title}</h2>
      {description ? <p className="section-description">{description}</p> : null}
    </div>
  );
}

function StatusBanner({ status }) {
  if (!status) {
    return null;
  }

  return <div className={`status-banner ${status.type}`}>{status.message}</div>;
}

export default App;
