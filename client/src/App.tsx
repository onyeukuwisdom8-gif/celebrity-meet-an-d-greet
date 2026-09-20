import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Clipboard,
  CreditCard,
  Globe2,
  Headphones,
  Inbox,
  LayoutDashboard,
  LockKeyhole,
  Mail,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  UserRound,
  Users,
  WalletCards,
  X,
} from "lucide-react";

const HERO_IMAGE = "/manus-storage/celebrity-meet-hero_fbe82239.jpg";
const PORTRAIT_IMAGE = "/manus-storage/celebrity-meet-portrait_befd3208.jpg";
const LOUNGE_IMAGE = "/manus-storage/celebrity-meet-lounge_efd36be3.jpg";

const countries = [
  { name: "United States", code: "US", currency: "USD", symbol: "$", rate: 1 },
  { name: "United Kingdom", code: "GB", currency: "GBP", symbol: "£", rate: 0.79 },
  { name: "Canada", code: "CA", currency: "CAD", symbol: "CA$", rate: 1.36 },
  { name: "Australia", code: "AU", currency: "AUD", symbol: "A$", rate: 1.52 },
  { name: "France", code: "FR", currency: "EUR", symbol: "€", rate: 0.92 },
  { name: "Germany", code: "DE", currency: "EUR", symbol: "€", rate: 0.92 },
  { name: "Italy", code: "IT", currency: "EUR", symbol: "€", rate: 0.92 },
  { name: "Spain", code: "ES", currency: "EUR", symbol: "€", rate: 0.92 },
  { name: "Japan", code: "JP", currency: "JPY", symbol: "¥", rate: 149.2 },
  { name: "South Korea", code: "KR", currency: "KRW", symbol: "₩", rate: 1348 },
  { name: "Brazil", code: "BR", currency: "BRL", symbol: "R$", rate: 5.42 },
  { name: "Mexico", code: "MX", currency: "MXN", symbol: "MX$", rate: 18.7 },
  { name: "Nigeria", code: "NG", currency: "NGN", symbol: "₦", rate: 1530 },
  { name: "South Africa", code: "ZA", currency: "ZAR", symbol: "R", rate: 17.8 },
  { name: "India", code: "IN", currency: "INR", symbol: "₹", rate: 83.6 },
  { name: "United Arab Emirates", code: "AE", currency: "AED", symbol: "د.إ", rate: 3.67 },
  { name: "Singapore", code: "SG", currency: "SGD", symbol: "S$", rate: 1.34 },
  { name: "Philippines", code: "PH", currency: "PHP", symbol: "₱", rate: 56.5 },
];

const celebrities = [
  { name: "Avery Laurent", country: "United States", category: "Actor", specialty: "Screen & stage" },
  { name: "Maya Vale", country: "United States", category: "Musician", specialty: "Vocal performance" },
  { name: "Elena Rossi", country: "Italy", category: "Actress", specialty: "Film & television" },
  { name: "Noah Sterling", country: "United Kingdom", category: "TV personality", specialty: "Culture & lifestyle" },
  { name: "Sora Kim", country: "South Korea", category: "Musician", specialty: "Contemporary pop" },
  { name: "Camila Reyes", country: "Mexico", category: "Entertainer", specialty: "Live performance" },
  { name: "Liam Hart", country: "Australia", category: "Actor", specialty: "Film & stage" },
  { name: "Priya Sen", country: "India", category: "Actress", specialty: "Screen & streaming" },
  { name: "Dante Okoye", country: "Nigeria", category: "Musician", specialty: "Afro-fusion" },
  { name: "Amelia Laurent", country: "France", category: "Actress", specialty: "European cinema" },
  { name: "Diego Martins", country: "Brazil", category: "Entertainer", specialty: "Live & television" },
  { name: "Harper Chen", country: "Canada", category: "TV personality", specialty: "Entertainment" },
];

const tiers = [
  { name: "Premium", price: 200, descriptor: "A polished first hello", perks: ["Personalized greeting", "Digital keepsake", "Priority request review"] },
  { name: "Standard", price: 500, descriptor: "The full fan moment", perks: ["Private 10-minute meeting", "Signed keepsake option", "Priority scheduling"] },
  { name: "VIP", price: 700, descriptor: "A memory to keep", perks: ["Private 20-minute meeting", "Premium portrait moment", "Concierge coordination"] },
];

const cryptoOptions = [
  { label: "BTC", network: "Bitcoin network", address: "ADMIN PLACEHOLDER • VERIFY BEFORE USE" },
  { label: "ETH", network: "Ethereum network", address: "ADMIN PLACEHOLDER • VERIFY BEFORE USE" },
  { label: "SOL", network: "Solana network", address: "ADMIN PLACEHOLDER • VERIFY BEFORE USE" },
  { label: "POL", network: "Polygon network", address: "ADMIN PLACEHOLDER • VERIFY BEFORE USE" },
];

type Flow = "home" | "application" | "verify" | "fan-card" | "selection" | "pricing" | "payment";

function App() {
  const [admin] = useState(() => window.location.pathname.startsWith("/admin"));
  return admin ? <AdminDashboard /> : <PublicExperience />;
}

function PublicExperience() {
  const [flow, setFlow] = useState<Flow>(() => {
    const path = window.location.pathname.replace("/", "") as Flow;
    return ["application", "verify", "fan-card", "selection", "pricing", "payment"].includes(path) ? path : "home";
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [fanCardId, setFanCardId] = useState("");
  const [email, setEmail] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [country, setCountry] = useState("");
  const [celebrity, setCelebrity] = useState("");
  const [search, setSearch] = useState("");
  const [selectedTier, setSelectedTier] = useState<(typeof tiers)[number] | null>(null);
  const [toast, setToast] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { from: "admin", text: "Welcome to your private application space. Our team is here to help with verification or accessibility requests.", time: "Today · 10:42 AM" },
  ]);

  const selectedCountry = countries.find((item) => item.name === country) ?? countries[0];
  const filteredCelebrities = useMemo(() => celebrities.filter((item) => {
    const matchesCountry = !country || item.country === country;
    const query = search.toLowerCase();
    return matchesCountry && (!query || `${item.name} ${item.category} ${item.specialty}`.toLowerCase().includes(query));
  }), [country, search]);

  useEffect(() => {
    if (flow === "home") window.history.replaceState({}, "", "/");
    if (flow !== "home") window.history.replaceState({}, "", `/${flow}`);
  }, [flow]);

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 2600);
  };

  const go = (next: Flow) => {
    setFlow(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setMobileOpen(false);
  };

  const verify = () => {
    if (!fanCardId.trim() || !email.trim() || !email.includes("@")) {
      setVerifyError("Enter a valid Fan Card ID and email to continue.");
      return;
    }
    setVerifyError("");
    showToast("Fan Card verified for demo flow");
    go("selection");
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    setMessages((items) => [...items, { from: "visitor", text: message.trim(), time: "Just now" }]);
    setMessage("");
    showToast("Message sent to the event team");
  };

  if (flow === "home") {
    return <Landing onApply={() => go("application")} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />;
  }

  return (
    <div className="site-shell">
      <PublicHeader onHome={() => go("home")} onApply={() => go("application")} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main>
        {flow === "application" && <ApplicationPage onContinue={() => go("verify")} onBack={() => go("home")} />}
        {flow === "verify" && <VerificationPage fanCardId={fanCardId} setFanCardId={setFanCardId} email={email} setEmail={setEmail} error={verifyError} onVerify={verify} onBack={() => go("application")} onGetCard={() => go("fan-card")} />}
        {flow === "fan-card" && <FanCardPage email={email} setEmail={setEmail} onBack={() => go("verify")} onDone={() => { showToast("Request received — we will email you next steps"); go("verify"); }} />}
        {flow === "selection" && <SelectionPage country={country} setCountry={(value) => { setCountry(value); setCelebrity(""); }} celebrity={celebrity} setCelebrity={setCelebrity} search={search} setSearch={setSearch} filteredCelebrities={filteredCelebrities} onBack={() => go("verify")} onProceed={() => go("pricing")} />}
        {flow === "pricing" && <PricingPage country={selectedCountry} selectedTier={selectedTier} onBack={() => go("selection")} onSelect={(tier) => { setSelectedTier(tier); go("payment"); }} />}
        {flow === "payment" && <PaymentPage country={selectedCountry} tier={selectedTier ?? tiers[1]} email={email} messages={messages} message={message} setMessage={setMessage} sendMessage={sendMessage} showToast={showToast} onBack={() => go("pricing")} />}
      </main>
      <PublicFooter />
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}

function PublicHeader({ onHome, onApply, mobileOpen, setMobileOpen }: { onHome: () => void; onApply: () => void; mobileOpen: boolean; setMobileOpen: (value: boolean) => void }) {
  return (
    <header className="public-header">
      <button className="brand-lockup" onClick={onHome} aria-label="Return to CELEBRITY MEET home"><span className="brand-mark">CM</span><span>CELEBRITY <em>MEET</em></span></button>
      <nav className={mobileOpen ? "public-nav open" : "public-nav"}>
        <button onClick={onHome}>The experience</button>
        <button onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}>How it works</button>
        <button onClick={onApply} className="nav-cta">Apply now <ArrowUpRight /></button>
      </nav>
      <button className="menu-button" aria-label="Open navigation" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X /> : <Menu />}</button>
    </header>
  );
}

function Landing({ onApply, mobileOpen, setMobileOpen }: { onApply: () => void; mobileOpen: boolean; setMobileOpen: (value: boolean) => void }) {
  return (
    <div className="landing-page">
      <PublicHeader onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })} onApply={onApply} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <section className="hero-section">
        <div className="hero-image" style={{ backgroundImage: `url(${HERO_IMAGE})` }} />
        <div className="hero-vignette" />
        <div className="hero-content container">
          <div className="eyebrow light"><span className="eyebrow-line" />A considered way to meet</div>
          <h1>MEET<br /><span>&amp; GREET</span></h1>
          <p className="hero-copy">Where fans meet the stars.<br />Personal, polished, and made for the moment.</p>
          <button className="primary-button hero-cta" onClick={onApply}>Apply now <ArrowRight size={18} /></button>
          <div className="hero-note"><ShieldCheck size={15} />Built for legitimate, authorized entertainment experiences</div>
        </div>
        <div className="hero-rail"><span>CELEBRITY MEET</span><span className="rail-rule" /><span>PRIVATE ACCESS</span></div>
        <div className="scroll-hint"><span>Scroll to explore</span><span className="scroll-line" /></div>
      </section>
      <section className="intro-section container" id="how-it-works">
        <div className="intro-copy">
          <div className="eyebrow"><span className="eyebrow-line" />A better kind of access</div>
          <h2>It starts with<br /><i>one genuine moment.</i></h2>
          <p>CELEBRITY MEET is a thoughtful application experience for fans looking for a closer connection to the people who inspire them. Every request is reviewed, every detail is handled with care, and every participation must be properly authorized.</p>
          <button className="text-link" onClick={onApply}>Begin your application <ArrowRight size={16} /></button>
        </div>
        <div className="intro-image-wrap"><img src={LOUNGE_IMAGE} alt="Elegant private meet-and-greet lounge" /><div className="image-caption"><span>01 / THE SETTING</span><span>Thoughtful by design</span></div></div>
      </section>
      <section className="manifesto-section">
        <div className="container manifesto-grid">
          <div className="manifesto-number">02</div>
          <div><div className="eyebrow"><span className="eyebrow-line" />What to expect</div><h2>More than a photo.<br /><i>A memory.</i></h2></div>
          <div className="manifesto-details"><div className="detail-row"><span>01</span><div><strong>Curated</strong><p>Choose from demo records and authorized opportunities configured by the event team.</p></div></div><div className="detail-row"><span>02</span><div><strong>Personal</strong><p>Tell us who you are, who you admire, and what would make the moment meaningful.</p></div></div><div className="detail-row"><span>03</span><div><strong>Considered</strong><p>Updates, payment instructions, and support live together in a private application space.</p></div></div></div>
        </div>
      </section>
      <section className="final-cta-section container"><div><div className="eyebrow"><span className="eyebrow-line" />Your next chapter</div><h2>Make the moment<br /><i>worth remembering.</i></h2></div><button className="outline-button large" onClick={onApply}>Apply now <ArrowRight size={18} /></button></section>
      <PublicFooter />
    </div>
  );
}

function ApplicationPage({ onContinue, onBack }: { onContinue: () => void; onBack: () => void }) {
  return <FlowLayout eyebrow="01 / APPLICATION" title={<>A closer connection,<br /><i>made carefully.</i></>} lead="Start with a simple application. We’ll use a few details to help route your request to the right event team." onBack={onBack}>
    <div className="application-layout"><div className="application-art"><img src={PORTRAIT_IMAGE} alt="Non-identifiable performer portrait" /><div className="art-overlay"><span>PRIVATE ACCESS</span><span>01 — 03</span></div></div><div className="application-card"><div className="card-kicker"><Ticket size={16} />YOUR APPLICATION</div><h3>Ready when you are.</h3><p>Have your Fan Card details nearby. If you don’t have one yet, we’ll help you request access in the next step.</p><div className="feature-list"><div><Check size={15} />Secure application space</div><div><Check size={15} />Demo-safe records until authorized</div><div><Check size={15} />Support from the event team</div></div><button className="primary-button full" onClick={onContinue}>Apply for meet and greet <ArrowRight size={18} /></button><div className="micro-note"><LockKeyhole size={14} />Your details are used for application routing only.</div></div></div>
  </FlowLayout>;
}

function VerificationPage({ fanCardId, setFanCardId, email, setEmail, error, onVerify, onBack, onGetCard }: { fanCardId: string; setFanCardId: (value: string) => void; email: string; setEmail: (value: string) => void; error: string; onVerify: () => void; onBack: () => void; onGetCard: () => void }) {
  return <FlowLayout eyebrow="02 / FAN CARD VERIFICATION" title={<>Let’s make sure<br /><i>it’s really you.</i></>} lead="Enter the Fan Card ID and email associated with your application. This demo flow accepts any non-empty ID with a valid email format." onBack={onBack}>
    <div className="form-shell"><div className="step-rail"><div className="step-dot active">01</div><div className="step-rail-line" /><div className="step-dot">02</div><div className="step-rail-line" /><div className="step-dot">03</div></div><div className="form-card"><div className="card-kicker"><BadgeCheck size={16} />IDENTITY CHECK</div><div className="field-group"><label htmlFor="fan-card">Fan Card ID</label><div className="input-wrap"><CreditCard size={17} /><input id="fan-card" value={fanCardId} onChange={(event) => setFanCardId(event.target.value)} placeholder="e.g. CM-2048-118" /></div></div><div className="field-group"><label htmlFor="email">Email address</label><div className="input-wrap"><Mail size={17} /><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></div></div>{error && <div className="error-note"><X size={15} />{error}</div>}<button className="primary-button full" onClick={onVerify}>Verify and continue <ArrowRight size={18} /></button><button className="quiet-link" onClick={onGetCard}>Don’t have a fan card yet? <span>Click here</span></button></div></div>
  </FlowLayout>;
}

function FanCardPage({ email, setEmail, onBack, onDone }: { email: string; setEmail: (value: string) => void; onBack: () => void; onDone: () => void }) {
  return <FlowLayout eyebrow="FAN CARD REQUEST" title={<>Start your<br /><i>access story.</i></>} lead="Request a Fan Card to be notified when an authorized opportunity becomes available in your region." onBack={onBack}><div className="request-card"><div className="request-icon"><Sparkles size={23} /></div><div><div className="card-kicker">FIRST IN LINE</div><h3>Fan Card application</h3><p>We’ll use your email to create a demo request record. Real card issuance requires an authorized administrator and verified event.</p><div className="field-group"><label htmlFor="request-email">Email address</label><div className="input-wrap"><Mail size={17} /><input id="request-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></div></div><button className="primary-button" onClick={onDone}>Request a Fan Card <ArrowRight size={18} /></button></div></div></FlowLayout>;
}

function SelectionPage({ country, setCountry, celebrity, setCelebrity, search, setSearch, filteredCelebrities, onBack, onProceed }: { country: string; setCountry: (value: string) => void; celebrity: string; setCelebrity: (value: string) => void; search: string; setSearch: (value: string) => void; filteredCelebrities: typeof celebrities; onBack: () => void; onProceed: () => void }) {
  return <FlowLayout eyebrow="03 / CELEBRITY SELECTION" title={<>Choose the<br /><i>right moment.</i></>} lead="Browse demo records curated for this experience. Participation is only real when an authorized administrator marks it verified." onBack={onBack}><div className="selection-card"><div className="selection-top"><div><div className="card-kicker"><Globe2 size={16} />YOUR PREFERENCES</div><h3>Who would you like to meet?</h3></div><div className="demo-badge"><span />Demo directory</div></div><div className="selection-controls"><div className="field-group"><label htmlFor="country">Country</label><div className="select-wrap"><Globe2 size={17} /><select id="country" value={country} onChange={(event) => setCountry(event.target.value)}><option value="">Select a country</option>{countries.map((item) => <option key={item.code} value={item.name}>{item.name}</option>)}</select><ChevronDown size={16} /></div></div><div className="field-group"><label htmlFor="search">Search directory</label><div className="input-wrap"><Search size={17} /><input id="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or category" /></div></div></div><div className="directory-grid">{filteredCelebrities.map((item) => <button key={item.name} className={celebrity === item.name ? "directory-item selected" : "directory-item"} onClick={() => { setCelebrity(item.name); if (!country) setCountry(item.country); }}><div className="directory-avatar">{item.name.split(" ").map((part) => part[0]).join("")}</div><div className="directory-copy"><strong>{item.name}</strong><span>{item.category} · {item.specialty}</span><small>{item.country}</small></div>{celebrity === item.name && <CheckCircle2 className="selected-check" size={18} />}</button>)}{filteredCelebrities.length === 0 && <div className="empty-state">No demo records match that search. Try another name or country.</div>}</div><div className="selection-footer"><span>{celebrity ? `Selected: ${celebrity}` : "Select a country and a record to continue"}</span><button className="success-button" disabled={!country || !celebrity} onClick={onProceed}>Proceed <ArrowRight size={17} /></button></div></div></FlowLayout>;
}

function PricingPage({ country, selectedTier, onBack, onSelect }: { country: (typeof countries)[number]; selectedTier: (typeof tiers)[number] | null; onBack: () => void; onSelect: (tier: (typeof tiers)[number]) => void }) {
  const formatLocal = (price: number) => `${country.symbol}${Math.round(price * country.rate).toLocaleString()}`;
  return <FlowLayout eyebrow="04 / FAN CARD PRICING" title={<>Choose how<br /><i>you’ll arrive.</i></>} lead="Three ways to shape the experience. Local equivalents are calculated using administrator-configured demonstration rates, shown here for preview only." onBack={onBack}><div className="pricing-head"><div className="selected-context"><span className="context-label">YOUR SELECTION</span><strong>{country.name}</strong><span>Admin-configured demo rate · 1 USD = {country.rate} {country.currency}</span></div><div className="pricing-note"><ShieldCheck size={16} />No participation is implied until authorized</div></div><div className="pricing-grid">{tiers.map((tier, index) => <div key={tier.name} className={selectedTier?.name === tier.name ? "price-card selected" : index === 1 ? "price-card featured" : "price-card"}>{index === 1 && <div className="popular-ribbon">MOST REQUESTED</div>}<div className="price-top"><span className="tier-number">0{index + 1}</span><span className="tier-status">{index === 1 ? "Signature" : "Access"}</span></div><h3>{tier.name}</h3><p className="tier-desc">{tier.descriptor}</p><div className="price-line"><span className="base-price">${tier.price}</span><span className="local-price">≈ {formatLocal(tier.price)} {country.currency}</span></div><div className="price-divider" /><ul>{tier.perks.map((perk) => <li key={perk}><Check size={14} />{perk}</li>)}</ul><button className="outline-button get-started" onClick={() => onSelect(tier)}>Get started <ArrowRight size={16} /></button></div>)}</div></FlowLayout>;
}

function PaymentPage({ country, tier, email, messages, message, setMessage, sendMessage, showToast, onBack }: { country: (typeof countries)[number]; tier: (typeof tiers)[number]; email: string; messages: { from: string; text: string; time: string }[]; message: string; setMessage: (value: string) => void; sendMessage: () => void; showToast: (text: string) => void; onBack: () => void }) {
  const total = `${country.symbol}${Math.round(tier.price * country.rate).toLocaleString()}`;
  return <FlowLayout eyebrow="05 / YOUR PRIVATE SPACE" title={<>Details for your<br /><i>next chapter.</i></>} lead="Your selected experience is held here while the event team reviews your request. Use the support box for questions before any payment is made." onBack={onBack}><div className="payment-grid"><div className="payment-main"><div className="payment-summary"><div><span className="context-label">SELECTED EXPERIENCE</span><strong>{tier.name} · {country.name}</strong><span>Fan Card access request</span></div><div className="summary-total"><small>Demo total</small><strong>{total}</strong><span>Base ${tier.price} USD · admin rate</span></div></div><div className="payment-section"><div className="section-heading"><div><div className="card-kicker"><Banknote size={16} />BANK TRANSFER</div><h3>Instructions will appear here.</h3></div><span className="placeholder-pill">Placeholder</span></div><p className="payment-copy">Bank name, account / IBAN, routing / SWIFT, and verified payment instructions will be configured by an authorized administrator before any real request is actioned.</p><div className="instruction-box"><div><span>Bank name</span><strong>ADMIN PLACEHOLDER</strong></div><div><span>Reference</span><strong>{email || "your email"}</strong></div><div><span>Amount</span><strong>{total} {country.currency}</strong></div></div></div><div className="payment-section"><div className="section-heading"><div><div className="card-kicker"><WalletCards size={16} />CRYPTOCURRENCY</div><h3>Alternative transfer rails.</h3></div><span className="placeholder-pill">Admin configurable</span></div><p className="payment-copy">Addresses are intentionally placeholders until an authorized administrator verifies the destination and network.</p><div className="crypto-list">{cryptoOptions.map((option) => <div className="crypto-row" key={option.label}><div className="crypto-symbol">{option.label}</div><div><strong>{option.network}</strong><span>{option.address}</span></div><button className="icon-button" aria-label={`Copy ${option.label} address`} onClick={() => showToast(`${option.label} placeholder copied`)}><Clipboard size={16} /></button></div>)}</div></div></div><MessageBox messages={messages} message={message} setMessage={setMessage} sendMessage={sendMessage} /></div></FlowLayout>;
}

function MessageBox({ messages, message, setMessage, sendMessage }: { messages: { from: string; text: string; time: string }[]; message: string; setMessage: (value: string) => void; sendMessage: () => void }) {
  return <aside className="message-box"><div className="message-header"><div><div className="card-kicker"><MessageCircle size={16} />PRIVATE SUPPORT</div><h3>Ask the event team</h3></div><span className="online-dot"><span />Online</span></div><div className="message-thread">{messages.map((item, index) => <div key={`${item.time}-${index}`} className={item.from === "visitor" ? "message visitor" : "message admin"}><div className="message-avatar">{item.from === "visitor" ? <UserRound size={14} /> : <Sparkles size={14} />}</div><div><p>{item.text}</p><span>{item.time}</span></div></div>)}</div><div className="message-compose"><textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a message…" rows={3} /><button className="send-button" onClick={sendMessage} aria-label="Send message"><Send size={16} /></button></div><div className="message-foot"><LockKeyhole size={12} />Private, demo-only conversation</div></aside>;
}

function FlowLayout({ eyebrow, title, lead, onBack, children }: { eyebrow: string; title: ReactNode; lead: string; onBack: () => void; children: ReactNode }) {
  return <div className="flow-page"><div className="flow-top container"><button className="back-link" onClick={onBack}><ArrowLeft size={16} />Back</button><div className="progress-label">APPLICATION <span />PRIVATE EXPERIENCE</div></div><section className="flow-hero container"><div className="eyebrow"><span className="eyebrow-line" />{eyebrow}</div><h1>{title}</h1><p>{lead}</p></section><section className="flow-content container">{children}</section></div>;
}

function PublicFooter() {
  return <footer className="public-footer"><div className="container footer-inner"><div className="footer-brand"><span className="brand-mark">CM</span><span>CELEBRITY <em>MEET</em></span></div><div className="footer-right"><span>© 2026 CELEBRITY MEET</span><span className="footer-disclaimer">Celebrity participation or endorsement must be authorized by the celebrity or their representatives.</span></div></div></footer>;
}

function AdminDashboard() {
  const [section, setSection] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const nav = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Applications", icon: Inbox, count: 12 },
    { label: "Fan Card directory", icon: Users },
    { label: "Pricing & currency", icon: CreditCard },
    { label: "Payment settings", icon: Banknote },
    { label: "Celebrity directory", icon: Star },
    { label: "Messages", icon: MessageCircle, count: 3 },
    { label: "Activity log", icon: Clipboard },
  ];
  return <div className="admin-shell"><aside className={sidebarOpen ? "admin-sidebar open" : "admin-sidebar"}><div className="admin-brand"><span className="brand-mark">CM</span><div><strong>CELEBRITY MEET</strong><small>Operations workspace</small></div><button className="admin-close" onClick={() => setSidebarOpen(false)}><X size={16} /></button></div><div className="admin-nav-label">WORKSPACE</div><nav>{nav.map((item) => { const Icon = item.icon; return <button key={item.label} className={section === item.label ? "active" : ""} onClick={() => { setSection(item.label); setSidebarOpen(false); }}><Icon size={17} /><span>{item.label}</span>{item.count && <b>{item.count}</b>}</button>; })}</nav><div className="admin-sidebar-bottom"><div className="admin-user"><div className="admin-avatar">EC</div><div><strong>Event concierge</strong><span>Administrator</span></div><MoreHorizontal size={16} /></div><div className="admin-guard"><ShieldCheck size={15} /><span>Authorized records only</span></div></div></aside><main className="admin-main"><header className="admin-header"><button className="admin-menu" onClick={() => setSidebarOpen(true)}><Menu size={19} /></button><div className="admin-header-title"><span>Operations workspace</span><strong>{section}</strong></div><div className="admin-header-actions"><div className="admin-status"><span />All systems nominal</div><button className="notification-button"><Bell size={18} /><i /></button><button className="admin-profile">EC</button></div></header>{section === "Overview" && <OverviewSection setSection={setSection} />}{section === "Applications" && <ApplicationsSection />}{section === "Fan Card directory" && <DirectorySection />}{section === "Pricing & currency" && <PricingAdminSection />}{section === "Payment settings" && <PaymentAdminSection />}{section === "Celebrity directory" && <CelebrityAdminSection />}{section === "Messages" && <MessagesAdminSection />}{section === "Activity log" && <ActivityAdminSection />}</main></div>;
}

function AdminTitle({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy: string; action?: ReactNode }) { return <div className="admin-page-title"><div><div className="admin-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{copy}</p></div>{action}</div>; }

function OverviewSection({ setSection }: { setSection: (value: string) => void }) {
  const stats = [{ label: "Registered Fan Cards", value: "1,284", trend: "+8.4%", icon: WalletCards }, { label: "New applications", value: "36", trend: "+12 today", icon: Inbox }, { label: "Pending review", value: "12", trend: "Needs attention", icon: ShieldCheck }, { label: "Unread messages", value: "3", trend: "Respond today", icon: MessageCircle }];
  return <div className="admin-content"><AdminTitle eyebrow="GOOD EVENING, CONCIERGE" title="The room at a glance." copy="A calm view of verified fans, thoughtful applications, and the requests waiting for a response." action={<button className="admin-primary" onClick={() => setSection("Applications")}><Inbox size={16} />Review applications</button>} /><div className="stat-grid">{stats.map((stat) => { const Icon = stat.icon; return <div className="stat-card" key={stat.label}><div className="stat-icon"><Icon size={18} /></div><span>{stat.label}</span><strong>{stat.value}</strong><small>{stat.trend}</small></div>; })}</div><div className="overview-grid"><div className="admin-panel application-panel"><div className="panel-header"><div><span className="panel-kicker">APPLICATIONS</span><h2>Recent requests</h2></div><button className="panel-link" onClick={() => setSection("Applications")}>View all <ArrowRight size={14} /></button></div><div className="mini-table"><div className="mini-row mini-head"><span>Fan Card</span><span>Selection</span><span>Status</span></div>{[["CM-2048-118", "Avery Laurent", "Pending"], ["CM-2048-117", "Maya Vale", "Approved"], ["CM-2048-116", "Sora Kim", "Pending"], ["CM-2048-115", "Elena Rossi", "Approved"]].map((row) => <div className="mini-row" key={row[0]}><span><strong>{row[0]}</strong><small>Today · 09:42</small></span><span>{row[1]}</span><span className={`status ${row[2].toLowerCase()}`}><i />{row[2]}</span></div>)}</div></div><div className="admin-panel activity-panel"><div className="panel-header"><div><span className="panel-kicker">ACTIVITY</span><h2>Latest actions</h2></div><button className="icon-button"><MoreHorizontal size={17} /></button></div><div className="activity-list">{[["Application accepted", "CM-2048-117 · 8 min ago", CheckCircle2], ["Pricing updated", "Standard tier · 42 min ago", Pencil], ["New message", "CM-2048-112 · 1 hr ago", MessageCircle], ["Celebrity record edited", "Maya Vale · 2 hr ago", Star]].map(([title, detail, Icon]) => <div className="activity-item" key={title as string}><div className="activity-icon"><Icon size={15} /></div><div><strong>{title as string}</strong><span>{detail as string}</span></div><ArrowRight size={14} /></div>)}</div></div></div><div className="admin-panel trust-panel"><div className="trust-copy"><div className="trust-icon"><ShieldCheck size={20} /></div><div><span className="panel-kicker">TRUST & AUTHORIZATION</span><h2>Keep the experience worthy of the name.</h2><p>Only verified records should appear as live opportunities. Demo records remain visibly marked until an authorized administrator confirms participation.</p></div></div><div className="trust-metrics"><div><strong>100%</strong><span>records tagged</span></div><div><strong>0</strong><span>unverified live events</span></div><button className="admin-secondary" onClick={() => setSection("Celebrity directory")}>Review directory <ArrowRight size={14} /></button></div></div></div>;
}

function AdminSectionHeader({ title, count, button }: { title: string; count?: string; button?: string }) { return <div className="subsection-header"><div><h2>{title} {count && <span>{count}</span>}</h2></div>{button && <button className="admin-primary"><Sparkles size={15} />{button}</button>}</div>; }

function ApplicationsSection() {
  const rows = [["CM-2048-118", "Avery Laurent", "United States", "Premium", "Pending", "Sep 20, 2026 · 09:42"], ["CM-2048-117", "Maya Vale", "United States", "VIP", "Approved", "Sep 20, 2026 · 08:18"], ["CM-2048-116", "Sora Kim", "South Korea", "Standard", "Pending", "Sep 19, 2026 · 17:24"], ["CM-2048-115", "Elena Rossi", "Italy", "Standard", "Approved", "Sep 19, 2026 · 15:03"], ["CM-2048-114", "Noah Sterling", "United Kingdom", "Premium", "Denied", "Sep 19, 2026 · 13:48"]];
  return <div className="admin-content"><AdminTitle eyebrow="REQUESTS IN MOTION" title="Application requests." copy="New requests appear as pending. Accept, deny, and annotate with a clear record of why." action={<button className="admin-primary"><Inbox size={16} />Export view</button>} /><div className="toolbar"><div className="admin-search"><Search size={16} /><input placeholder="Search Fan Card, email, celebrity…" /></div><select><option>All statuses</option><option>Pending</option><option>Approved</option><option>Denied</option></select><select><option>All countries</option><option>United States</option><option>United Kingdom</option></select></div><div className="admin-table-panel"><AdminSectionHeader title="All application requests" count="36 total" button="Add note" /><div className="admin-table"><div className="admin-table-row admin-table-head"><span>Fan Card ID</span><span>Selection</span><span>Country</span><span>Tier</span><span>Status</span><span>Received</span><span /></div>{rows.map((row) => <div className="admin-table-row" key={row[0]}><span><strong>{row[0]}</strong><small>fan@example.com</small></span><span>{row[1]}</span><span>{row[2]}</span><span>{row[3]}</span><span className={`status ${row[4].toLowerCase()}`}><i />{row[4]}</span><span>{row[5]}</span><button className="row-action"><MoreHorizontal size={16} /></button></div>)}</div></div></div>;
}

function DirectorySection() { return <div className="admin-content"><AdminTitle eyebrow="FAN CARD DIRECTORY" title="The people behind the moments." copy="Search verified fan records and the application details associated with each request." action={<button className="admin-primary"><Users size={16} />New Fan Card</button>} /><div className="toolbar"><div className="admin-search"><Search size={16} /><input placeholder="Search by ID or email…" /></div><select><option>All payment statuses</option><option>Pending</option><option>Verified</option></select></div><div className="admin-table-panel"><AdminSectionHeader title="Registered Fan Cards" count="1,284 records" /><div className="admin-table"><div className="admin-table-row admin-table-head"><span>Fan Card ID</span><span>Email</span><span>Country</span><span>Celebrity</span><span>Tier</span><span>Payment</span><span /></div>{[["CM-2048-118", "alex.morgan@example.com", "United States", "Avery Laurent", "Premium", "Pending"], ["CM-2048-117", "sam.lee@example.com", "United States", "Maya Vale", "VIP", "Verified"], ["CM-2048-116", "taylor.park@example.com", "South Korea", "Sora Kim", "Standard", "Pending"], ["CM-2048-115", "c.dubois@example.com", "France", "Elena Rossi", "Standard", "Verified"]].map((row) => <div className="admin-table-row" key={row[0]}><span><strong>{row[0]}</strong><small>Sep 20, 2026</small></span><span>{row[1]}</span><span>{row[2]}</span><span>{row[3]}</span><span>{row[4]}</span><span className={`status ${row[5].toLowerCase()}`}><i />{row[5]}</span><button className="row-action"><MoreHorizontal size={16} /></button></div>)}</div></div></div>; }

function PricingAdminSection() { return <div className="admin-content"><AdminTitle eyebrow="PRICING & CURRENCY" title="Keep every number considered." copy="Base prices stay exact in USD. Local equivalents are previewed from administrator-configured exchange rates." action={<button className="admin-primary"><Settings2 size={16} />Edit settings</button>} /><div className="admin-tier-grid">{tiers.map((tier, index) => <div className="admin-tier-card" key={tier.name}><div className="tier-admin-top"><span>0{index + 1}</span><button className="row-action"><Pencil size={14} /></button></div><span className="panel-kicker">{tier.name.toUpperCase()}</span><strong>${tier.price}</strong><span>{tier.descriptor}</span><div className="tier-admin-footer"><span>USD base price</span><BadgeCheck size={15} /></div></div>)}</div><div className="admin-panel rates-panel"><AdminSectionHeader title="Country & currency mapping" count="18 active" button="Add country" /><div className="rates-grid">{countries.slice(0, 8).map((item) => <div className="rate-row" key={item.code}><span className="country-code">{item.code}</span><div><strong>{item.name}</strong><small>{item.currency} · {item.symbol}</small></div><span className="rate-value">{item.rate}</span><button className="row-action"><Pencil size={14} /></button></div>)}</div></div></div>; }

function PaymentAdminSection() { return <div className="admin-content"><AdminTitle eyebrow="PAYMENT SETTINGS" title="Only verified instructions go live." copy="Bank and digital asset destinations remain placeholders until a trusted administrator configures and reviews them." action={<button className="admin-primary"><Settings2 size={16} />Save changes</button>} /><div className="settings-grid"><div className="admin-panel settings-card"><div className="section-heading"><div><div className="card-kicker"><Banknote size={16} />BANK TRANSFER</div><h3>Primary instructions</h3></div><span className="placeholder-pill">Placeholder</span></div><div className="settings-fields"><label>Bank name<input value="ADMIN PLACEHOLDER" readOnly /></label><label>Account / IBAN<input value="ADMIN PLACEHOLDER" readOnly /></label><label>Routing / SWIFT<input value="ADMIN PLACEHOLDER" readOnly /></label><label>Instructions<textarea value="Payment instructions will be entered here after verification." readOnly rows={3} /></label></div></div><div className="admin-panel settings-card"><div className="section-heading"><div><div className="card-kicker"><WalletCards size={16} />CRYPTOCURRENCY</div><h3>Destination directory</h3></div><span className="placeholder-pill">4 networks</span></div><div className="settings-crypto">{cryptoOptions.map((item) => <div className="settings-crypto-row" key={item.label}><strong>{item.label}</strong><div><span>{item.network}</span><small>{item.address}</small></div><button className="row-action"><Pencil size={14} /></button></div>)}</div></div></div></div>; }

function CelebrityAdminSection() { return <div className="admin-content"><AdminTitle eyebrow="CELEBRITY DIRECTORY" title="Curate the room." copy="Manage demo records, availability, biographies, imagery, and the authorization flag that protects the experience." action={<button className="admin-primary"><Star size={16} />Add record</button>} /><div className="celebrity-admin-grid">{celebrities.slice(0, 6).map((item, index) => <div className="celebrity-admin-card" key={item.name}><div className="celebrity-admin-image" style={{ backgroundImage: `url(${index === 1 ? PORTRAIT_IMAGE : LOUNGE_IMAGE})` }}><span className={index < 2 ? "verified-tag" : "demo-tag"}>{index < 2 ? "Authorized" : "Demo"}</span><button className="row-action"><MoreHorizontal size={16} /></button></div><div className="celebrity-admin-copy"><div><strong>{item.name}</strong><span>{item.category} · {item.country}</span></div><BadgeCheck className={index < 2 ? "auth-icon" : "muted-icon"} size={16} /><p>{item.specialty}. Participation details remain private until confirmed.</p><div className="celebrity-admin-footer"><span>{index < 2 ? "Available to request" : "Record only"}</span><button className="panel-link">Edit <Pencil size={13} /></button></div></div></div>)}</div></div>; }

function MessagesAdminSection() { return <div className="admin-content"><AdminTitle eyebrow="PRIVATE SUPPORT" title="Keep the conversation warm." copy="Respond to visitor questions with context, timestamps, and a clear unread state." action={<button className="admin-primary"><MessageCircle size={16} />Mark all read</button>} /><div className="messages-admin-layout"><div className="conversation-list"><div className="conversation-list-head"><h3>Conversations <span>3 unread</span></h3><div className="admin-search"><Search size={15} /><input placeholder="Search" /></div></div>{([["alex.morgan@example.com", "Can you confirm the timing?", "2m", true], ["sam.lee@example.com", "Thank you for the update.", "1h", false], ["taylor.park@example.com", "I have a question about the Fan Card.", "3h", false]] as [string, string, string, boolean][]).map((item) => <button className={item[3] ? "conversation-row unread" : "conversation-row"} key={item[0]}><div className="admin-avatar">{item[0][0].toUpperCase()}</div><div><strong>{item[0]}</strong><span>{item[1]}</span></div><small>{item[2]}</small></button>)}</div><div className="admin-panel conversation-detail"><div className="conversation-detail-head"><div><span className="panel-kicker">CM-2048-118</span><h2>alex.morgan@example.com</h2></div><span className="status pending"><i />Pending</span></div><div className="admin-message-thread"><div className="admin-chat visitor-chat"><span>Visitor · 10:38 AM</span><p>Hi, can you confirm whether the meeting request is still under review?</p></div><div className="admin-chat reply-chat"><span>Event team · 10:42 AM</span><p>Absolutely — your request is safely in the review queue. We’ll update this space as soon as a verified response is available.</p></div><div className="admin-chat visitor-chat"><span>Visitor · 10:46 AM</span><p>Can you confirm the timing?</p></div></div><div className="admin-reply"><textarea placeholder="Write a reply…" rows={3} /><button className="admin-primary"><Send size={15} />Send reply</button></div></div></div></div>; }

function ActivityAdminSection() { return <div className="admin-content"><AdminTitle eyebrow="AUDIT TRAIL" title="A clear record of every change." copy="Approvals, denials, pricing edits, payment updates, and directory changes are logged for accountability." action={<button className="admin-secondary"><Clipboard size={15} />Export log</button>} /><div className="admin-panel activity-log-panel"><div className="activity-log-filter"><div className="admin-search"><Search size={15} /><input placeholder="Search activity…" /></div><select><option>All activity</option><option>Applications</option><option>Settings</option><option>Directory</option></select></div><div className="activity-log-list">{[["Application accepted", "CM-2048-117 · Maya Vale", "Event concierge", "8 minutes ago", "success"], ["Pricing updated", "Standard tier · $500 USD", "Event concierge", "42 minutes ago", "edit"], ["Message replied", "CM-2048-112 · Fan Card question", "Event concierge", "1 hour ago", "message"], ["Celebrity record edited", "Maya Vale · Biography updated", "Event concierge", "2 hours ago", "directory"], ["Application denied", "CM-2048-109 · Incomplete verification", "Event concierge", "4 hours ago", "denied"]].map((item) => <div className="activity-log-row" key={`${item[0]}-${item[1]}`}><div className={`log-icon ${item[4]}`}><Check size={15} /></div><div><strong>{item[0]}</strong><span>{item[1]}</span></div><div className="log-meta"><strong>{item[2]}</strong><span>{item[3]}</span></div></div>)}</div></div></div>; }

function ArrowUpRight() { return <ArrowRight size={15} className="arrow-up-right" />; }

export default App;
