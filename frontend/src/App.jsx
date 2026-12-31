import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle, ArrowRight, Backpack, Bell, CheckCircle2, ChevronDown, ClipboardCheck,
  FileText, LayoutDashboard, LogOut, Menu, PackageSearch, Search, Settings, ShieldCheck,
  Trash2, User, Users, X
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { itemService } from './services/itemService';
import { claimService } from './services/claimService';
import { adminService } from './services/adminService';
import { mockUsers } from './data/mockData';

const categories = ['Accessories', 'Bags', 'Books', 'Documents', 'Electronics', 'Personal Items', 'Other'];

function ProtectedRoute({ admin = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  if (!admin && user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  return <Outlet />;
}

function Logo({ dark = false }) {
  return <Link className={`logo ${dark ? 'logo-dark' : ''}`} to="/" aria-label="FindIt home">
    <img className="logo-image" src="/findit-logo.png" alt="" />
    <span className="logo-wordmark">Find<span>It.</span></span>
  </Link>;
}

function StatusBadge({ status }) {
  const cls = String(status).toLowerCase();
  return <span className={`badge badge-${cls}`}>{status}</span>;
}

function EmptyState({ title, text }) {
  return <div className="empty-state"><PackageSearch size={38} /><h3>{title}</h3><p>{text}</p></div>;
}

function Loading() {
  return <div className="loading"><span className="spinner" /><p>Loading...</p></div>;
}

function useItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    itemService.getItems().then(setItems).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);
  return { items, setItems, loading, error };
}

function PublicLayout({ children }) {
  const { user } = useAuth();
  return <>
    <header className="topbar">
      <Logo />
      <nav className="public-nav">
        <Link to="/">Home</Link>
      </nav>
      <div className="top-actions">
        {user ? <Link className="btn btn-primary" to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'}>Open Dashboard</Link> :
          <><Link className="btn btn-ghost" to="/login">Log in</Link><Link className="btn btn-primary" to="/register">Create account</Link></>}
      </div>
    </header>
    {children || <Outlet />}
  </>;
}

function Landing() {
  const { user } = useAuth();
  const dashboard = user?.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
  return <>
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">SMART CAMPUS LOST & FOUND</div>
          <h1>Lost something?<br /><span>Let’s find it.</span></h1>
          <p>Report missing belongings, browse campus finds, and reconnect items with their rightful owners.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-lg" to={user ? dashboard : '/register'}>Get started <ArrowRight size={18} /></Link>
            <a className="btn btn-outline btn-lg" href="#how">How it works</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="search-visual"><div className="search-ring"><Search size={38} /></div><h3>Campus-wide search</h3><p>Find belongings faster</p></div>
        </div>
      </section>
      <section className="stats-strip">
        {[['120+', 'Lost reports'], ['85+', 'Found items'], ['65+', 'Items returned'], ['500+', 'Campus members']].map(([n, l]) =>
          <div key={l}><strong>{n}</strong><span>{l}</span></div>)}
      </section>
      <section className="section" id="how">
        <div className="section-heading"><span>HOW IT WORKS</span><h2>A simple path back to your belongings</h2></div>
        <div className="steps-grid">
          {[['01', 'Report an item', 'Post a lost or found report with location and details.'], ['02', 'Search and match', 'Browse reports and use search and category filters.'], ['03', 'Claim and recover', 'Submit private ownership details for secure verification.']].map(([n,t,p]) =>
            <div className="step-card" key={n}><b>{n}</b><h3>{t}</h3><p>{p}</p></div>)}
        </div>
      </section>
    </main>
    <footer><div><Logo dark /><p>Making campus life easier, one found item at a time.</p></div><span>© 2026 FindIt</span></footer>
  </>;
}

function AuthPage({ mode }) {
  const { login, register, loading, user } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  if (user) return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;

  const submit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!values.email || !values.password) return setError('Email and password are required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return setError('Enter a valid email address.');
    if (mode === 'register') {
      if (!values.name.trim()) return setError('Full name is required.');
      if (values.password.length < 8) return setError('Password must be at least 8 characters.');
      if (values.password !== values.confirmPassword) return setError('Passwords do not match.');
    }
    try {
      const result = mode === 'login' ? await login(values.email, values.password) : await register(values);
      setSuccess(mode === 'login' ? 'Signed in successfully.' : 'Account created successfully.');
      setTimeout(() => navigate(result.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'), 250);
    } catch (e) { setError(e.message); }
  };
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <Logo />
    <div className="auth-heading"><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p>{mode === 'login' ? 'Sign in to continue to FindIt.' : 'Join the campus community.'}</p></div>
    {error && <div className="alert alert-error"><AlertCircle size={17} />{error}</div>}
    {success && <div className="alert alert-success"><CheckCircle2 size={17} />{success}</div>}
    {mode === 'register' && <label>Full name<input value={values.name} onChange={e => setValues({...values, name:e.target.value})} placeholder="Your full name" /></label>}
    <label>Email address<input type="email" value={values.email} onChange={e => setValues({...values, email:e.target.value})} placeholder="you@campus.edu" /></label>
    <label>Password<div className="password-field"><input type={show ? 'text' : 'password'} value={values.password} onChange={e => setValues({...values, password:e.target.value})} placeholder="Enter password" /><button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div></label>
    {mode === 'register' && <label>Confirm password<input type={show ? 'text' : 'password'} value={values.confirmPassword} onChange={e => setValues({...values, confirmPassword:e.target.value})} placeholder="Confirm password" /></label>}
    <button className="btn btn-primary btn-full" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}</button>
    <p className="auth-switch">{mode === 'login' ? 'New to FindIt?' : 'Already have an account?'} <Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create account' : 'Log in'}</Link></p>
  </form></main>;
}

function UserLayout({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const doLogout = () => { logout(); navigate('/'); };
  const nav = [
    ['/dashboard', LayoutDashboard, 'Dashboard'],
    ['/items', Search, 'Browse Items'],
    ['/report/lost', FileText, 'Report Lost'],
    ['/report/found', ClipboardCheck, 'Report Found'],
    ['/my-reports', PackageSearch, 'My Reports'],
    ['/my-claims', ShieldCheck, 'My Claims']
  ];
  return <div className="app-shell">
    <aside className={open ? 'sidebar open' : 'sidebar'}>
      <div className="sidebar-head"><Logo /><button className="icon-btn close-menu" onClick={() => setOpen(false)}><X /></button></div>
      <nav>{nav.map(([to, Icon, label]) => <Link key={to} to={to} onClick={() => setOpen(false)}><Icon size={18} />{label}</Link>)}</nav>
      <button className="logout-btn" onClick={doLogout}><LogOut size={18} />Log out</button>
    </aside>
    {open && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}
    <div className="main-shell">
      <header className="app-header">
        <button className="icon-btn menu-btn" onClick={() => setOpen(true)}><Menu /></button>
        <div className="header-search"><Search size={17} /><span>Search campus reports</span></div>
        <div className="profile-chip"><div className="avatar">{user.name.charAt(0)}</div><div><b>{user.name}</b><span>Student account</span></div><ChevronDown size={15} /></div>
      </header>
      <main className="page">{children || <Outlet />}</main>
    </div>
  </div>;
}

function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const doLogout = () => { logout(); navigate('/'); };
  const nav = [
    ['/admin/dashboard', LayoutDashboard, 'Dashboard'],
    ['/items', Search, 'Browse Items'],
    ['/admin/items', PackageSearch, 'Manage Items'],
    ['/admin/claims', ClipboardCheck, 'Manage Claims'],
    ['/admin/users', Users, 'Manage Users']
  ];
  return <div className="app-shell admin-shell">
    <aside className={open ? 'sidebar open' : 'sidebar'}>
      <div className="sidebar-head"><Logo /><button className="icon-btn close-menu" onClick={() => setOpen(false)}><X /></button></div>
      <div className="side-label">ADMINISTRATION</div>
      <nav>{nav.map(([to, Icon, label]) => <Link key={to} to={to} onClick={() => setOpen(false)}><Icon size={18} />{label}</Link>)}</nav>
      <button className="logout-btn" onClick={doLogout}><LogOut size={18} />Log out</button>
    </aside>
    {open && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}
    <div className="main-shell"><header className="app-header">
      <button className="icon-btn menu-btn" onClick={() => setOpen(true)}><Menu /></button>
      <div className="header-title">Administrator</div>
      <div className="profile-chip"><div className="avatar admin-avatar">{user.name.charAt(0)}</div><div><b>{user.name}</b><span>Administrator</span></div></div>
    </header><main className="page">{children || <Outlet />}</main></div>
  </div>;
}

function PageHeader({ title, subtitle, action }) {
  return <div className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

function Dashboard() {
  const { user } = useAuth();
  const { items, loading } = useItems();
  const [claims, setClaims] = useState([]);
  useEffect(() => { claimService.getMyClaims().then(setClaims).catch(() => setClaims([])); }, []);
  const mine = items.filter(i => i.reporterId === user.id);
  const stats = [
    ['Total reports', mine.length, PackageSearch, 'blue'],
    ['Lost items', mine.filter(i => i.reportType === 'LOST').length, Search, 'orange'],
    ['Found items', mine.filter(i => i.reportType === 'FOUND').length, Backpack, 'green'],
    ['Pending claims', claims.filter(c => c.status === 'PENDING').length, ClipboardCheck, 'purple']
  ];
  return <>
    <PageHeader title={`Welcome back, ${user.name.split(' ')[0]}`} subtitle="Here’s what’s happening with your campus reports." />
    {loading ? <Loading /> : <>
      <div className="stat-grid">{stats.map(([label, value, Icon, color]) => <div className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={20} /></div><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
      <div className="quick-actions">
        <Link className="quick-card" to="/report/lost"><div className="quick-icon orange"><Search size={20} /></div><div><h3>Report lost item</h3><p>Add a new lost report</p></div><ArrowRight size={18} /></Link>
        <Link className="quick-card" to="/report/found"><div className="quick-icon green"><Backpack size={20} /></div><div><h3>Report found item</h3><p>Help return a found item</p></div><ArrowRight size={18} /></Link>
        <Link className="quick-card" to="/items"><div className="quick-icon blue"><PackageSearch size={20} /></div><div><h3>Browse items</h3><p>Search campus reports</p></div><ArrowRight size={18} /></Link>
      </div>
      <section className="panel"><div className="panel-head"><h2>Recent reports</h2><Link to="/my-reports">View all</Link></div>
        {mine.length ? <div className="table-wrap"><table><thead><tr><th>ID</th><th>Item</th><th>Type</th><th>Category</th><th>Status</th><th>Date</th></tr></thead><tbody>{mine.slice(0,5).map(item => <tr key={item.id}><td>#{item.id}</td><td><b>{item.title}</b></td><td>{item.reportType}</td><td>{item.category}</td><td><StatusBadge status={item.status} /></td><td>{item.createdAt}</td></tr>)}</tbody></table></div> : <EmptyState title="No reports yet" text="Create your first lost or found report." />}
      </section>
    </>}
  </>;
}

function ItemCard({ item, user, pendingClaim, isAdmin, onClaim, onRemove }) {
  const icons = { Accessories: '💳', Bags: '🎒', Books: '📚', Documents: '🪪', Electronics: '🎧', 'Personal Items': '🍶', Other: '📦' };
  const canClaim = item.reportType === 'FOUND' && item.status === 'ACTIVE';
  return <article className="item-card"><div className="item-card-image">{item.image ? <img src={item.image} alt={item.title} /> : <span>{icons[item.category] || '📦'}</span>}<StatusBadge status={item.reportType} /></div><div className="item-card-body"><div className="item-meta">{item.category}</div><h3>{item.title}</h3><p>{item.location}</p><div className="item-card-foot"><span>{item.createdAt}</span><Link className="text-link" to={`/items/${item.id}`}>View details <ArrowRight size={14} /></Link></div>
    {isAdmin ? <div className="card-claim-action"><button className="btn btn-danger btn-full" onClick={() => onRemove(item)}>Remove report</button></div> :
      canClaim && <div className="card-claim-action">
      {!user ? <Link className="btn btn-outline btn-full" to="/login">Sign in to claim</Link> :
        item.reporterId === user.id ? <span className="muted">Your found report</span> :
          pendingClaim ? <span className="claim-pending-label"><StatusBadge status="PENDING" /> Claim submitted</span> :
            <button className="btn btn-primary btn-full" onClick={() => onClaim(item)}>Raise a claim</button>}
    </div>}
  </div></article>;
}

function BrowseItems() {
  const { items, setItems, loading, error } = useItems();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [sort, setSort] = useState('NEWEST');
  const [claims, setClaims] = useState([]);
  const [claimingItem, setClaimingItem] = useState(null);
  const [notice, setNotice] = useState('');
  const [claimError, setClaimError] = useState('');
  const [operationError, setOperationError] = useState('');
  const isAdmin = user?.role === 'ADMIN';
  useEffect(() => {
    if (user) claimService.getMyClaims().then(setClaims).catch(e => setClaimError(e.message));
    else setClaims([]);
  }, [user]);
  const filtered = useMemo(() => items.filter(i =>
    (!search || `${i.title} ${i.description}`.toLowerCase().includes(search.toLowerCase())) &&
    i.status === 'ACTIVE' &&
    (type === 'ALL' || i.reportType === type) && (category === 'ALL' || i.category === category)
  ).sort((a,b) => sort === 'NEWEST' ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)), [items, search, type, category, sort]);
  const removeReport = async item => {
    if (!window.confirm(`Remove "${item.title}" from campus reports?`)) return;
    setOperationError('');
    try {
      await itemService.deleteItem(item.id);
      setItems(current => current.filter(value => value.id !== item.id));
      setNotice('The report was removed from Browse Items.');
    } catch (e) { setOperationError(e.message); }
  };
  return <>
    <PageHeader title="Browse items" subtitle="Search lost and found reports across campus." />
    {error && <div className="alert alert-error"><AlertCircle size={17} />{error}</div>}
    {claimError && <div className="alert alert-error"><AlertCircle size={17} />Could not check your existing claims: {claimError}</div>}
    {operationError && <div className="alert alert-error"><AlertCircle size={17} />{operationError}</div>}
    {notice && <div className="alert alert-success"><CheckCircle2 size={17} />{notice}</div>}
    <div className="claim-guidance">See your belongings in an active FOUND listing? Select <b>Raise a claim</b> and provide private details for verification. LOST listings are reports of missing items and cannot be claimed.</div>
    <div className="filter-bar">
      <div className="search-field"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search title or description" /></div>
      <select value={type} onChange={e => setType(e.target.value)}><option value="ALL">All types</option><option>LOST</option><option>FOUND</option></select>
      <select value={category} onChange={e => setCategory(e.target.value)}><option value="ALL">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
      <select value={sort} onChange={e => setSort(e.target.value)}><option value="NEWEST">Newest first</option><option value="OLDEST">Oldest first</option></select>
    </div>
    {loading ? <Loading /> : filtered.length ? <div className="item-grid">{filtered.map(item => <ItemCard item={item} user={user} isAdmin={isAdmin} onRemove={removeReport} pendingClaim={claims.some(claim => claim.itemId === item.id && claim.status === 'PENDING')} onClaim={setClaimingItem} key={item.id} />)}</div> : <EmptyState title="No active reports found" text="Claimed, returned, and removed reports are hidden from Browse Items." />}
    {claimingItem && <ClaimTicketDialog item={claimingItem} onClose={() => setClaimingItem(null)} onSubmitted={claim => { setClaims(current => [claim, ...current]); setNotice('Your claim ticket was submitted and is awaiting review.'); }} />}
  </>;
}

function ClaimTicketDialog({ item, onClose, onSubmitted }) {
  const [lostReports, setLostReports] = useState([]);
  const [lostItemId, setLostItemId] = useState('');
  const [loadingReports, setLoadingReports] = useState(true);
  const [ownershipDescription, setOwnershipDescription] = useState('');
  const [privateDetails, setPrivateDetails] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    itemService.getMyItems()
      .then(reports => setLostReports(reports.filter(report => report.reportType === 'LOST' && report.status === 'ACTIVE')))
      .catch(e => setError(e.message))
      .finally(() => setLoadingReports(false));
  }, []);
  const submit = async event => {
    event.preventDefault();
    setError('');
    if (!lostReports.some(report => report.id === Number(lostItemId))) {
      setError('Enter the ID of one of your active lost reports.');
      return;
    }
    if (!ownershipDescription.trim() || !privateDetails.trim()) {
      setError('Both fields are required to submit a claim.');
      return;
    }
    if (!window.confirm(`Submit a claim ticket for "${item.title}"?`)) return;
    setSaving(true);
    try {
      const claim = await claimService.submitClaim({
        itemId: item.id,
        lostItemId: Number(lostItemId),
        ownershipDescription: ownershipDescription.trim(),
        privateDetails: privateDetails.trim()
      });
      onSubmitted(claim);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };
  return <div className="modal-backdrop"><form className="modal" onSubmit={submit}>
    <div className="modal-head"><h2>Raise a claim</h2><button type="button" className="icon-btn" onClick={onClose}><X /></button></div>
    <p>Claim ticket for found item <b>#{item.id} · {item.title}</b>. You must link one of your own active lost reports.</p>
    {error && <div className="alert alert-error"><AlertCircle size={17} />{error}</div>}
    {loadingReports ? <Loading /> : lostReports.length ? <label>Your lost report ID<input type="number" min="1" list="claimant-lost-reports" value={lostItemId} onChange={e => setLostItemId(e.target.value)} placeholder="Enter your lost report ID" /><datalist id="claimant-lost-reports">{lostReports.map(report => <option key={report.id} value={report.id}>{report.title}</option>)}</datalist><span className="field-help">Your active lost reports: {lostReports.map(report => `#${report.id} ${report.title}`).join(' · ')}</span></label> : <div className="claim-guidance">You need an active lost report before raising a claim. <Link to="/report/lost">Report your lost item</Link> first.</div>}
    <label>Why do you believe this item is yours?<textarea rows="3" value={ownershipDescription} onChange={e => setOwnershipDescription(e.target.value)} placeholder="Describe why you believe this item belongs to you." /></label>
    <label>Private identifying details<textarea rows="4" value={privateDetails} onChange={e => setPrivateDetails(e.target.value)} placeholder="Share unique marks, contents, or details only the owner would know." /></label>
    <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={saving || loadingReports || lostReports.length === 0}>{saving ? 'Submitting...' : 'Submit claim ticket'}</button></div>
  </form></div>;
}

function BrowseItemsRoute() {
  const { user } = useAuth();
  if (user?.role === 'USER') return <UserLayout><BrowseItems /></UserLayout>;
  if (user?.role === 'ADMIN') return <AdminLayout><BrowseItems /></AdminLayout>;
  return <Navigate to="/login" replace />;
}

function ItemDetailsRoute() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <AdminLayout><ItemDetails /></AdminLayout>;
  return <UserLayout><ItemDetails /></UserLayout>;
}

function ReportItem({ type }) {
  const isLost = type === 'LOST';
  const { user } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ title: '', category: 'Accessories', description: '', location: '', date: '', image: null });
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async e => {
    e.preventDefault(); setError('');
    if (!values.title.trim() || !values.description.trim() || !values.location.trim() || !values.date) return setError('Please complete all required fields.');
    setSaving(true);
    try {
      await itemService.createItem({ title: values.title, category: values.category, description: values.description, location: values.location, reportType: type, reporterId: user.id, eventDate: values.date, image: preview });
      navigate('/my-reports');
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };
  const imageChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return setError('Please choose an image smaller than 4 MB.');
    const reader = new FileReader();
    reader.onload = () => { setPreview(reader.result); setValues(v => ({ ...v, image: reader.result })); };
    reader.readAsDataURL(file);
  };
  return <>
    <PageHeader title={isLost ? 'Report a lost item' : 'Report a found item'} subtitle={isLost ? 'Share where and when you last saw the item.' : 'Help an item find its rightful owner.'} />
    <form className="form-layout" onSubmit={submit}>
      <section className="panel form-panel">
        {error && <div className="alert alert-error"><AlertCircle size={17} />{error}</div>}
        <div className="form-grid">
          <label className="full">Item title<input value={values.title} onChange={e => setValues({...values,title:e.target.value})} placeholder="e.g. Black leather wallet" /></label>
          <label>Category<select value={values.category} onChange={e => setValues({...values,category:e.target.value})}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
          <label>{isLost ? 'Date lost' : 'Date found'}<input type="date" value={values.date} onChange={e => setValues({...values,date:e.target.value})} /></label>
          <label className="full">{isLost ? 'Last seen location' : 'Found location'}<input value={values.location} onChange={e => setValues({...values,location:e.target.value})} placeholder="e.g. Central Library, 2nd floor" /></label>
          <label className="full">Description<textarea rows="5" value={values.description} onChange={e => setValues({...values,description:e.target.value})} placeholder="Add color, brand, markings, and other useful details." /></label>
        </div>
      </section>
      <section className="panel image-panel"><h3>Item image <span>Optional</span></h3><label className="image-upload">{preview ? <img src={preview} alt="Preview" /> : <><PackageSearch size={34} /><b>Choose an image</b><p>PNG or JPG up to 4 MB</p></>}<input type="file" accept="image/png,image/jpeg" onChange={imageChange} /></label></section>
      <div className="form-actions"><Link className="btn btn-ghost" to="/dashboard">Cancel</Link><button className="btn btn-primary" disabled={saving}>{saving ? 'Submitting...' : isLost ? 'Report lost item' : 'Report found item'}</button></div>
    </form>
  </>;
}

function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimOpen, setClaimOpen] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    Promise.all([itemService.getItem(id), claimService.getMyClaims()]).then(([i,c]) => { setItem(i); setClaims(c); }).finally(() => setLoading(false));
  }, [id]);
  if (loading) return <Loading />;
  if (!item) return <EmptyState title="Item not found" text="This report may have been removed." />;
  const hasPending = claims.some(c => c.itemId === item.id && c.status === 'PENDING');
  const canClaim = user.role === 'USER' && item.reportType === 'FOUND' && item.status === 'ACTIVE' && item.reporterId !== user.id && !hasPending;
  return <>
    <Link className="back-link" to="/items">← Back to browse</Link>
    {message && <div className="alert alert-success"><CheckCircle2 size={17} />{message}</div>}
    <article className="detail-card"><div className="detail-image">{item.image ? <img src={item.image} alt={item.title} /> : <span>{item.category === 'Bags' ? '🎒' : item.category === 'Accessories' ? '💳' : item.category === 'Electronics' ? '🎧' : '📦'}</span>}</div>
      <div className="detail-info"><div className="detail-badges"><StatusBadge status={item.reportType} /><StatusBadge status={item.status} /></div><h1>{item.title}</h1><p className="detail-description">{item.description}</p>
        <dl><div><dt>Category</dt><dd>{item.category}</dd></div><div><dt>{item.reportType === 'LOST' ? 'Last seen' : 'Found location'}</dt><dd>{item.location}</dd></div><div><dt>Reported</dt><dd>{item.createdAt}</dd></div></dl>
        {canClaim ? <button className="btn btn-primary" onClick={() => setClaimOpen(true)}>Raise claim ticket</button> :
          item.reporterId === user.id ? <div className="note">This is your reported item.</div> :
          hasPending ? <div className="note">You already have a pending claim for this item.</div> :
          item.status !== 'ACTIVE' ? <div className="note">This item is no longer active.</div> : null}
      </div>
    </article>
    {claimOpen && <ClaimTicketDialog item={item} onClose={() => setClaimOpen(false)} onSubmitted={claim => { setClaims(current => [claim, ...current]); setMessage('Your claim ticket was submitted and is awaiting review.'); }} />}
  </>;
}

function MyReports() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    itemService.getMyItems().then(setItems).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);
  const remove = async item => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setError('');
    try {
      await itemService.deleteItem(item.id);
      setItems(await itemService.getMyItems());
    } catch (e) { setError(e.message); }
  };
  return <>
    <PageHeader title="My reports" subtitle="Manage items you have reported." action={<Link className="btn btn-primary" to="/report/lost">Report item</Link>} />
    {error && <div className="alert alert-error"><AlertCircle size={17} />{error}</div>}
    {loading ? <Loading /> : items.length ? <div className="table-wrap panel"><table><thead><tr><th>ID</th><th>Item</th><th>Report type</th><th>Category</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td>#{item.id}</td><td><b>{item.title}</b></td><td>{item.reportType}</td><td>{item.category}</td><td>{item.createdAt}</td><td><StatusBadge status={item.status} /></td><td><div className="row-actions"><Link className="icon-btn" to={`/items/${item.id}`} title="View"><Search size={16} /></Link><button className="icon-btn danger" onClick={() => remove(item)} title="Delete"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No reports yet" text="Report a lost or found item to see it here." />}
  </>;
}

function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState(null);
  useEffect(() => { claimService.getMyClaims().then(setClaims).finally(() => setLoading(false)); }, []);
  return <>
    <PageHeader title="My claims" subtitle="Track ownership claims you have submitted." />
    {loading ? <Loading /> : claims.length ? <div className="claims-list">{claims.map(claim => <article className="claim-card" key={claim.id}><div className="claim-icon"><ShieldCheck size={20} /></div><div className="claim-main"><h3>Claim #{claim.id} · Found item #{claim.itemId}</h3><p>Linked lost report #{claim.lostItemId ?? '—'} · {claim.ownershipDescription}</p><span>Submitted {claim.createdAt}</span></div><StatusBadge status={claim.status} /><button className="btn btn-sm btn-outline" onClick={() => setSelectedClaim(claim)}>View details</button></article>)}</div> : <EmptyState title="No claims submitted" text="Browse found items and submit a claim linked to one of your active lost reports." />}
    {selectedClaim && <MyClaimDetailsDialog claim={selectedClaim} onClose={() => setSelectedClaim(null)} />}
  </>;
}

function MyClaimDetailsDialog({ claim, onClose }) {
  return <div className="modal-backdrop"><section className="modal claim-detail-modal">
    <div className="modal-head"><h2>Claim #{claim.id} details</h2><button className="icon-btn" onClick={onClose}><X /></button></div>
    <StatusBadge status={claim.status} />
    <h3 className="modal-section-title">Found item</h3>
    <div className="admin-detail-grid">
      <div><dt>Item</dt><dd>#{claim.itemId} · {claim.itemTitle || 'Found item'}</dd></div>
      <div><dt>Category</dt><dd>{claim.itemCategory || '—'}</dd></div>
      <div><dt>Location</dt><dd>{claim.itemLocation || '—'}</dd></div>
      <div><dt>Status</dt><dd>{claim.itemStatus || '—'}</dd></div>
    </div>
    <p className="admin-detail-description">{claim.itemDescription || 'No item description available.'}</p>
    <h3 className="modal-section-title">Your linked lost report</h3>
    <div className="admin-detail-grid">
      <div><dt>Report</dt><dd>{claim.lostItemId ? `#${claim.lostItemId} · ${claim.lostItemTitle}` : 'No linked lost report'}</dd></div>
      <div><dt>Category</dt><dd>{claim.lostItemCategory || '—'}</dd></div>
      <div><dt>Location</dt><dd>{claim.lostItemLocation || '—'}</dd></div>
      <div><dt>Status</dt><dd>{claim.lostItemStatus || '—'}</dd></div>
    </div>
    {claim.lostItemDescription && <p className="admin-detail-description">{claim.lostItemDescription}</p>}
    <div className="claim-description-block"><b>Ownership description</b><p>{claim.ownershipDescription}</p></div>
    <div className="claim-description-block private-details"><b>Your private identifying details</b><p>{claim.privateDetails}</p></div>
    {claim.adminComment && <div className="claim-description-block"><b>Admin decision</b><p>{claim.adminComment}</p></div>}
    <div className="modal-actions"><button className="btn btn-primary" onClick={onClose}>Close</button></div>
  </section></div>;
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  useEffect(() => { Promise.all([adminService.getDashboard(), adminService.getItems(), adminService.getClaims()]).then(([s,i,c]) => { setStats(s); setItems(i); setClaims(c); }); }, []);
  if (!stats) return <Loading />;
  const cards = [
    ['Total users', stats.totalUsers, Users, 'blue'],
    ['Reported items', stats.totalItems, PackageSearch, 'purple'],
    ['Lost items', stats.lostItems, Search, 'orange'],
    ['Found items', stats.foundItems, Backpack, 'green'],
    ['Pending claims', stats.pendingClaims, ClipboardCheck, 'purple'],
    ['Returned items', stats.returnedItems, CheckCircle2, 'green']
  ];
  return <>
    <PageHeader title="Admin dashboard" subtitle="Overview of campus lost and found activity." />
    <div className="stat-grid admin-stats">{cards.map(([label,value,Icon,color]) => <div className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={20} /></div><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
    <div className="admin-grid">
      <section className="panel"><div className="panel-head"><h2>Recent reports</h2><Link to="/admin/items">Manage</Link></div>{items.length ? <div className="table-wrap"><table><thead><tr><th>Item</th><th>Type</th><th>Status</th></tr></thead><tbody>{items.slice(0,5).map(i => <tr key={i.id}><td><b>{i.title}</b></td><td>{i.reportType}</td><td><StatusBadge status={i.status} /></td></tr>)}</tbody></table></div> : <EmptyState title="No reports" text="No reports have been submitted." />}</section>
      <section className="panel"><div className="panel-head"><h2>Pending claims</h2><Link to="/admin/claims">Review</Link></div>{claims.filter(c => c.status === 'PENDING').length ? <div className="mini-list">{claims.filter(c => c.status === 'PENDING').slice(0,5).map(c => <div key={c.id}><div className="avatar">C</div><div><b>Claim #{c.id}</b><span>Item #{c.itemId}</span></div><StatusBadge status={c.status} /></div>)}</div> : <EmptyState title="No pending claims" text="All claims have been reviewed." />}</section>
    </div>
  </>;
}

function AdminItems() {
  const [items,setItems] = useState([]); const [search,setSearch] = useState('');
  const [type,setType] = useState('ALL'); const [loading,setLoading] = useState(true); const [error,setError] = useState('');
  const [selectedItem,setSelectedItem] = useState(null);
  useEffect(() => { adminService.getItems().then(setItems).finally(() => setLoading(false)); }, []);
  const remove = async item => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setError('');
    try { await itemService.deleteItem(item.id); setItems(await adminService.getItems()); }
    catch (e) { setError(e.message); }
  };
  const filtered = items.filter(i => (type === 'ALL' || i.reportType === type) && (!search || i.title.toLowerCase().includes(search.toLowerCase())));
  return <>
    <PageHeader title="Manage items" subtitle="Review and maintain all submitted reports." />
    {error && <div className="alert alert-error"><AlertCircle size={17} />{error}</div>}
    <div className="filter-bar"><div className="search-field"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search item title" /></div><select value={type} onChange={e => setType(e.target.value)}><option value="ALL">All types</option><option>LOST</option><option>FOUND</option></select></div>
    {loading ? <Loading /> : filtered.length ? <div className="table-wrap panel"><table><thead><tr><th>ID</th><th>Item title</th><th>Type</th><th>Category</th><th>Reporter</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map(i => <tr key={i.id}><td>#{i.id}</td><td><b>{i.title}</b></td><td>{i.reportType}</td><td>{i.category}</td><td>{i.reporterName || `User #${i.reporterId}`}</td><td>{i.createdAt}</td><td><StatusBadge status={i.status} /></td><td><div className="row-actions"><button className="icon-btn" title="View description and report details" onClick={() => setSelectedItem(i)}><FileText size={16} /></button><button className="icon-btn danger" onClick={() => remove(i)} title="Remove report"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No matching items" text="Try another search or filter." />}
    {selectedItem && <AdminItemDetailsDialog item={selectedItem} onClose={() => setSelectedItem(null)} />}
  </>;
}

function AdminItemDetailsDialog({ item, onClose }) {
  return <div className="modal-backdrop"><section className="modal">
    <div className="modal-head"><h2>{item.title}</h2><button className="icon-btn" onClick={onClose}><X /></button></div>
    <div className="detail-badges"><StatusBadge status={item.reportType} /><StatusBadge status={item.status} /></div>
    <p className="admin-detail-description">{item.description}</p>
    <dl className="admin-detail-grid">
      <div><dt>Category</dt><dd>{item.category}</dd></div>
      <div><dt>Location</dt><dd>{item.location}</dd></div>
      <div><dt>Posted by</dt><dd>{item.reporterName || `User #${item.reporterId}`}</dd></div>
      <div><dt>Reporter email</dt><dd>{item.reporterEmail || 'Not available'}</dd></div>
      <div><dt>Report date</dt><dd>{item.createdAt}</dd></div>
    </dl>
    <div className="modal-actions"><button className="btn btn-primary" onClick={onClose}>Close</button></div>
  </section></div>;
}

function AdminClaims() {
  const [claims,setClaims] = useState([]);
  const [search,setSearch] = useState('');
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [selectedClaim,setSelectedClaim] = useState(null);
  const refresh = () => adminService.getClaims().then(setClaims);
  useEffect(() => { refresh().finally(() => setLoading(false)); }, []);
  const action = async (claim, approve) => {
    if (!window.confirm(`${approve ? 'Approve' : 'Reject'} claim #${claim.id}?`)) return;
    setError('');
    try {
      if (approve) await adminService.approveClaim(claim.id); else await adminService.rejectClaim(claim.id);
      await refresh();
      if (selectedClaim?.id === claim.id) setSelectedClaim(null);
    } catch (e) { setError(e.message); }
  };
  const clearPending = async () => {
    const pendingCount = claims.filter(claim => claim.status === 'PENDING').length;
    if (!pendingCount) return;
    const confirmed = window.confirm(
      `Clear ${pendingCount} pending claim ticket(s)? The tickets will be deleted, their linked lost reports will be removed from Browse, and found reports will remain active.`
    );
    if (!confirmed) return;
    setError('');
    setNotice('');
    try {
      const result = await adminService.clearPendingClaims();
      setClaims(current => current.filter(claim => claim.status !== 'PENDING'));
      if (selectedClaim?.status === 'PENDING') setSelectedClaim(null);
      setNotice(`Cleared ${result.clearedClaims} pending claim(s) and removed ${result.removedLostReports} linked lost report(s).`);
    } catch (e) { setError(e.message); }
  };
  const pendingCount = claims.filter(claim => claim.status === 'PENDING').length;
  const filtered = claims.filter(claim =>
    `${claim.id} ${claim.itemTitle} ${claim.lostItemTitle} ${claim.claimantName} ${claim.claimantEmail} ${claim.ownershipDescription}`
      .toLowerCase().includes(search.toLowerCase())
  );
  return <>
    <PageHeader title="Manage claims" subtitle="Review claimant and item details before deciding." action={<button className="btn btn-danger" onClick={clearPending} disabled={loading || pendingCount === 0}>Clear pending ({pendingCount})</button>} />
    {error && <div className="alert alert-error"><AlertCircle size={17} />{error}</div>}
    {notice && <div className="alert alert-success"><CheckCircle2 size={17} />{notice}</div>}
    <div className="filter-bar"><div className="search-field"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search claimant name, email, item, or claim" /></div></div>
    {loading ? <Loading /> : filtered.length ? <div className="table-wrap panel"><table><thead><tr><th>Claim ID</th><th>Item</th><th>Claimant</th><th>Ownership description</th><th>Submitted</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map(claim => <tr key={claim.id}><td>#{claim.id}</td><td><b>{claim.itemTitle || `Item #${claim.itemId}`}</b></td><td><div className="claimant-cell"><b>{claim.claimantName || `User #${claim.claimantId}`}</b><span>{claim.claimantEmail}</span></div></td><td className="description-cell">{claim.ownershipDescription}</td><td>{claim.createdAt}</td><td><StatusBadge status={claim.status} /></td><td><div className="row-actions"><button className="btn btn-sm btn-outline" onClick={() => setSelectedClaim(claim)}>View details</button>{claim.status === 'PENDING' && <><button className="btn btn-sm btn-success" onClick={() => action(claim,true)}>Approve</button><button className="btn btn-sm btn-danger" onClick={() => action(claim,false)}>Reject</button></>}</div></td></tr>)}</tbody></table></div> : <EmptyState title={claims.length ? 'No matching claims' : 'No claims'} text={claims.length ? 'Try another claimant name, email, or item search.' : 'Ownership claims will appear here.'} />}
    {selectedClaim && <AdminClaimDetailsDialog claim={selectedClaim} onClose={() => setSelectedClaim(null)} />}
  </>;
}

function AdminClaimDetailsDialog({ claim, onClose }) {
  return <div className="modal-backdrop"><section className="modal claim-detail-modal">
    <div className="modal-head"><h2>Claim #{claim.id} details</h2><button className="icon-btn" onClick={onClose}><X /></button></div>
    <div className="detail-badges"><StatusBadge status={claim.status} /><StatusBadge status={claim.itemReportType} /></div>
    <h3 className="modal-section-title">Reported item</h3>
    <div className="admin-detail-grid">
      <div><dt>Item</dt><dd>{claim.itemTitle}</dd></div>
      <div><dt>Category</dt><dd>{claim.itemCategory}</dd></div>
      <div><dt>Location</dt><dd>{claim.itemLocation}</dd></div>
      <div><dt>Current status</dt><dd><StatusBadge status={claim.itemStatus} /></dd></div>
      <div><dt>Posted by</dt><dd>{claim.reporterName || `User #${claim.reporterId}`}</dd></div>
      <div><dt>Reporter email</dt><dd>{claim.reporterEmail}</dd></div>
    </div>
    <p className="admin-detail-description">{claim.itemDescription}</p>
    <h3 className="modal-section-title">Claimant's lost report</h3>
    <div className="admin-detail-grid">
      <div><dt>Lost report</dt><dd>{claim.lostItemId ? `#${claim.lostItemId} · ${claim.lostItemTitle}` : 'No linked lost report (legacy claim)'}</dd></div>
      <div><dt>Category</dt><dd>{claim.lostItemCategory || '—'}</dd></div>
      <div><dt>Last seen</dt><dd>{claim.lostItemLocation || '—'}</dd></div>
      <div><dt>Status</dt><dd>{claim.lostItemStatus || '—'}</dd></div>
      <div><dt>Reported by</dt><dd>{claim.lostReporterName || claim.claimantName || `User #${claim.claimantId}`}</dd></div>
      <div><dt>Report description</dt><dd>{claim.lostItemDescription || 'No description available.'}</dd></div>
    </div>
    <h3 className="modal-section-title">Claimant</h3>
    <div className="admin-detail-grid">
      <div><dt>Name</dt><dd>{claim.claimantName || `User #${claim.claimantId}`}</dd></div>
      <div><dt>Email</dt><dd>{claim.claimantEmail}</dd></div>
      <div><dt>Submitted</dt><dd>{claim.createdAt}</dd></div>
    </div>
    <div className="claim-description-block"><b>Ownership description</b><p>{claim.ownershipDescription}</p></div>
    <div className="claim-description-block private-details"><b>Private identifying details</b><p>{claim.privateDetails}</p></div>
    {claim.adminComment && <div className="claim-description-block"><b>Admin decision</b><p>{claim.adminComment}</p></div>}
    <div className="modal-actions"><button className="btn btn-primary" onClick={onClose}>Close</button></div>
  </section></div>;
}

function AdminUsers() {
  const [users,setUsers] = useState([]); const [search,setSearch] = useState(''); const [role,setRole] = useState('ALL');
  useEffect(() => { adminService.getUsers().then(setUsers); }, []);
  const filtered = users.filter(u => (role === 'ALL' || u.role === role) && (!search || `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())));
  return <>
    <PageHeader title="Manage users" subtitle="View registered campus accounts." />
    <div className="filter-bar"><div className="search-field"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email" /></div><select value={role} onChange={e => setRole(e.target.value)}><option value="ALL">All roles</option><option>USER</option><option>ADMIN</option></select></div>
    <div className="table-wrap panel"><table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Registered</th><th>Status</th></tr></thead><tbody>{filtered.map(u => <tr key={u.id}><td>#{u.id}</td><td><div className="name-cell"><div className="avatar">{u.name.charAt(0)}</div><b>{u.name}</b></div></td><td>{u.email}</td><td><StatusBadge status={u.role} /></td><td>{u.createdAt}</td><td><StatusBadge status={u.status} /></td></tr>)}</tbody></table></div>
  </>;
}

export default function App() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
    </Route>
    <Route path="/items" element={<BrowseItemsRoute />} />
    <Route path="/items/:id" element={<ItemDetailsRoute />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<UserLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/report/lost" element={<ReportItem type="LOST" />} />
        <Route path="/report/found" element={<ReportItem type="FOUND" />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/my-claims" element={<MyClaims />} />
      </Route>
    </Route>
    <Route element={<ProtectedRoute admin />}>
      <Route element={<AdminLayout />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/items" element={<AdminItems />} />
        <Route path="/admin/claims" element={<AdminClaims />} />
        <Route path="/admin/users" element={<AdminUsers />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
