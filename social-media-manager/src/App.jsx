import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, CalendarDays, Send, BarChart3, Users, Settings, Search, Bell,
  Plus, Instagram, Facebook, Linkedin, MoreHorizontal, ArrowUpRight, ArrowDownRight,
  Check, Image, Hash, Menu, X, Trash2, ListTodo, Sparkles
} from 'lucide-react';

const API = '/api';
const nav = [
  ['Overview', LayoutDashboard], ['Content planner', CalendarDays], ['Create post', Send],
  ['Analytics', BarChart3], ['Audience', Users], ['Settings', Settings]
];
const platforms = [
  { name: 'Instagram', icon: Instagram, color: '#e66b9a', handle: '@taskmania', followers: '24.8K', growth: '+12.8%' },
  { name: 'Facebook', icon: Facebook, color: '#6597f5', handle: 'Task Mania', followers: '18.2K', growth: '+8.2%' },
  { name: 'LinkedIn', icon: Linkedin, color: '#67a9d9', handle: 'Task Mania', followers: '8.4K', growth: '+16.4%' }
];
const platformUrls = {
  Instagram: 'https://www.instagram.com/',
  Facebook: 'https://www.facebook.com/',
  LinkedIn: 'https://www.linkedin.com/'
};
const countryCodes = [
  ['+1','United States / Canada'],['+7','Russia / Kazakhstan'],['+20','Egypt'],['+27','South Africa'],
  ['+30','Greece'],['+31','Netherlands'],['+32','Belgium'],['+33','France'],['+34','Spain'],['+39','Italy'],
  ['+40','Romania'],['+41','Switzerland'],['+43','Austria'],['+44','United Kingdom'],['+45','Denmark'],
  ['+46','Sweden'],['+47','Norway'],['+48','Poland'],['+49','Germany'],['+51','Peru'],['+52','Mexico'],
  ['+53','Cuba'],['+54','Argentina'],['+55','Brazil'],['+56','Chile'],['+57','Colombia'],['+58','Venezuela'],
  ['+60','Malaysia'],['+61','Australia'],['+62','Indonesia'],['+63','Philippines'],['+64','New Zealand'],
  ['+65','Singapore'],['+66','Thailand'],['+81','Japan'],['+82','South Korea'],['+84','Vietnam'],
  ['+86','China'],['+90','Turkey'],['+91','India'],['+92','Pakistan'],['+93','Afghanistan'],
  ['+94','Sri Lanka'],['+95','Myanmar'],['+98','Iran'],['+212','Morocco'],['+213','Algeria'],
  ['+216','Tunisia'],['+218','Libya'],['+254','Kenya'],['+255','Tanzania'],['+256','Uganda'],
  ['+234','Nigeria'],['+233','Ghana'],['+971','United Arab Emirates'],['+972','Israel'],['+973','Bahrain'],
  ['+974','Qatar'],['+975','Bhutan'],['+976','Mongolia'],['+977','Nepal'],['+880','Bangladesh'],
  ['+960','Maldives'],['+962','Jordan'],['+963','Syria'],['+964','Iraq'],['+966','Saudi Arabia'],
  ['+968','Oman'],['+970','Palestine'],['+994','Azerbaijan'],['+995','Georgia'],['+996','Kyrgyzstan'],
  ['+998','Uzbekistan']
];
const fmt = (date) => new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function App() {
  const [page, setPage] = useState('Overview');
  const [posts, setPosts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [mobile, setMobile] = useState(false);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [date, setDate] = useState('2026-12-20');
  const [time, setTime] = useState('11:00');
  const [filter, setFilter] = useState('All');
  const [taskText, setTaskText] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState('Last 7 days');
  const [workspaceName, setWorkspaceName] = useState(() => localStorage.getItem('taskmania-workspace') || 'Task Mania');
  const [timezone, setTimezone] = useState(() => localStorage.getItem('taskmania-timezone') || 'Asia/Kolkata');
  const [notifications, setNotifications] = useState(() => localStorage.getItem('taskmania-notifications') !== 'false');
  const [account, setAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('taskmania-account') || 'null');
    } catch {
      return null;
    }
  });
  const [authOpen, setAuthOpen] = useState(false);
  const [authName, setAuthName] = useState(account?.name || '');
  const [authEmail, setAuthEmail] = useState(account?.email || '');
  const [authMobile, setAuthMobile] = useState(account?.mobile || '');
  const [authCountryCode, setAuthCountryCode] = useState('+91');
  const [authPhoto, setAuthPhoto] = useState(account?.photo || '');
  const [otpStep, setOtpStep] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [demoEmailCode, setDemoEmailCode] = useState('');
  const [demoMobileCode, setDemoMobileCode] = useState('');
  const [authConfig, setAuthConfig] = useState({ emailConfigured: false, smsConfigured: false });
  const [today, setToday] = useState(() => new Date());

  async function api(path, options = {}) {
    const response = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    if (!response.ok) throw new Error((await response.json()).error || 'Request failed');
    return response.json();
  }

  async function refresh() {
    try {
      const [postData, taskData] = await Promise.all([api('/posts'), api('/tasks')]);
      setPosts(postData);
      setTasks(taskData);
    } catch (error) {
      setToast(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    api('/auth/config')
      .then(setAuthConfig)
      .catch(() => setAuthConfig({ emailConfigured: false, smsConfigured: false }));
  }, []);
  useEffect(() => {
    const updateToday = () => setToday(new Date());
    updateToday();
    const interval = setInterval(updateToday, 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setNotificationsOpen(false);
        setProfileOpen(false);
        setAuthOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll('.platform-choice, .account-card, .account-line');
    function openPlatform(event) {
      const text = event.currentTarget.textContent;
      const name = Object.keys(platformUrls).find((item) => text.includes(item));
      if (name) window.open(platformUrls[name], '_blank', 'noopener,noreferrer');
    }
    elements.forEach((element) => element.addEventListener('click', openPlatform));
    return () => elements.forEach((element) => element.removeEventListener('click', openPlatform));
  }, [page, posts]);

  async function createPost(event) {
    event?.preventDefault();
    try {
      const post = await api('/posts', {
        method: 'POST',
        body: JSON.stringify({ title, caption, platform, date, time, status: 'Scheduled' })
      });
      setPosts((current) => [post, ...current]);
      setTitle('');
      setCaption('');
      setPage('Content planner');
      setToast('Post saved to your planner');
    } catch (error) {
      setToast(error.message);
    }
  }

  async function removePost(id) {
    try {
      await api(`/posts/${id}`, { method: 'DELETE' });
      setPosts((current) => current.filter((post) => post.id !== id));
      setToast('Post deleted');
    } catch (error) {
      setToast(error.message);
    }
  }

  async function changePostStatus(post) {
    const statuses = ['Draft', 'Scheduled', 'Published'];
    const nextStatus = statuses[(statuses.indexOf(post.status) + 1) % statuses.length];
    try {
      const updated = await api(`/posts/${post.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      });
      setPosts((current) => current.map((item) => item.id === updated.id ? updated : item));
      setToast(`Post moved to ${nextStatus}`);
    } catch (error) {
      setToast(error.message);
    }
  }

  async function toggleTask(task) {
    try {
      const updated = await api(`/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ done: !task.done })
      });
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (error) {
      setToast(error.message);
    }
  }

  async function addTask(event) {
    event.preventDefault();
    if (!taskText.trim()) return;
    try {
      const task = await api('/tasks', {
        method: 'POST',
        body: JSON.stringify({ title: taskText })
      });
      setTasks((current) => [...current, task]);
      setTaskText('');
      setToast('Task added');
    } catch (error) {
      setToast(error.message);
    }
  }

  async function removeTask(id) {
    try {
      await api(`/tasks/${id}`, { method: 'DELETE' });
      setTasks((current) => current.filter((task) => task.id !== id));
      setToast('Task removed');
    } catch (error) {
      setToast(error.message);
    }
  }

  function openPage(nextPage) {
    setPage(nextPage);
    setMobile(false);
  }

  function saveSettings(event) {
    event.preventDefault();
    localStorage.setItem('taskmania-workspace', workspaceName.trim() || 'Task Mania');
    localStorage.setItem('taskmania-timezone', timezone);
    localStorage.setItem('taskmania-notifications', String(notifications));
    setWorkspaceName(workspaceName.trim() || 'Task Mania');
    setToast('Settings saved');
  }

  function signIn(event) {
    event.preventDefault();
    const name = authName.trim();
    const email = authEmail.trim();
    const mobile = authMobile.trim() ? `${authCountryCode} ${authMobile.trim()}` : '';
    if (!name) {
      setToast('Enter your name');
      return;
    }
    if (!email && !mobile) {
      setToast('Enter your email or mobile number');
      return;
    }
    const channels = [];
    if (email) channels.push(api('/auth/request-otp', { method: 'POST', body: JSON.stringify({ name, email, mobile, method: 'email' }) }));
    if (mobile) channels.push(api('/auth/request-otp', { method: 'POST', body: JSON.stringify({ name, email, mobile, method: 'mobile' }) }));
    Promise.all(channels).then((results) => {
      setOtpStep(true);
      setEmailOtp('');
      setMobileOtp('');
      let resultIndex = 0;
      setDemoEmailCode(authEmail.trim() ? (results[resultIndex++]?.code || '') : '');
      setDemoMobileCode(authMobile.trim() ? (results[resultIndex]?.code || '') : '');
      if (results.some((result) => result.demo)) {
        setToast('Demo verification code is shown below');
      } else {
        setToast(email && mobile ? 'Codes sent to your email and mobile number' : email ? 'Code sent to your email' : 'Code sent to your mobile number');
      }
    }).catch((error) => setToast(error.message));
  }

  async function verifySignIn(event) {
    event.preventDefault();
    try {
      let verifiedAccount = null;
      if (authEmail.trim()) {
        if (!emailOtp.trim()) {
          setToast('Enter the email verification code');
          return;
        }
        const emailResult = await api('/auth/verify-otp', {
          method: 'POST',
          body: JSON.stringify({ name: authName.trim(), email: authEmail.trim(), mobile: authMobile.trim() ? `${authCountryCode} ${authMobile.trim()}` : '', method: 'email', code: emailOtp })
        });
        verifiedAccount = emailResult.account;
      }
      if (authMobile.trim()) {
        if (!mobileOtp.trim()) {
          setToast('Enter the mobile verification code');
          return;
        }
        const mobileResult = await api('/auth/verify-otp', {
          method: 'POST',
          body: JSON.stringify({ name: authName.trim(), email: authEmail.trim(), mobile: `${authCountryCode} ${authMobile.trim()}`, method: 'mobile', code: mobileOtp })
        });
        verifiedAccount = { ...(verifiedAccount || {}), ...mobileResult.account, photo: authPhoto };
      }
      if (!verifiedAccount) return;
      const nextAccount = { ...verifiedAccount, photo: authPhoto };
      localStorage.setItem('taskmania-account', JSON.stringify(nextAccount));
      setAccount(nextAccount);
      setOtpStep(false);
      setAuthOpen(false);
      setProfileOpen(false);
      setToast(`Signed in as ${nextAccount.name}`);
    } catch (error) {
      setToast(error.message);
    }
  }

  function signOut() {
    localStorage.removeItem('taskmania-account');
    setAccount(null);
    setAuthName('');
    setAuthEmail('');
    setAuthMobile('');
    setAuthCountryCode('+91');
    setAuthPhoto('');
    setProfileOpen(false);
    setToast('Signed out');
  }

  function addHashtag() {
    setCaption((current) => `${current}${current && !current.endsWith(' ') ? ' ' : ''}#TaskMania`);
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setToast('Please choose an image file');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setToast('Profile photo must be smaller than 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAuthPhoto(String(reader.result));
    reader.readAsDataURL(file);
  }

  const scheduled = posts.filter((post) => post.status === 'Scheduled').length;
  const searchResults = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const entries = [
      ...nav.map(([name]) => ({ label: name, type: 'Page', action: () => openPage(name) })),
      ...posts.map((post) => ({ label: post.title, type: 'Post', action: () => openPage('Content planner') })),
      ...tasks.map((task) => ({ label: task.title, type: 'Task', action: () => openPage('Overview') }))
    ];
    if (!query) return entries.slice(0, 8);
    return entries.filter((entry) => entry.label.toLowerCase().includes(query)).slice(0, 8);
  }, [searchText, posts, tasks]);

  const content = () => {
    if (page === 'Create post') return (
      <div className="page-grid">
        <section className="panel compose">
          <div className="section-head">
            <div><span className="eyebrow">CONTENT STUDIO</span><h2>Create a post</h2><p>Draft your next update and add it to your planner.</p></div>
            <span className="draft-pill">● Draft workspace</span>
          </div>
          <form onSubmit={createPost}>
            <label>Post title</label>
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give your post a name" required />
            <label>Choose platform</label>
            <div className="platform-choices">
              {platforms.map((item) => (
                <button type="button" key={item.name} className={`platform-choice ${platform === item.name ? 'selected' : ''}`} onClick={() => setPlatform(item.name)}>
                  <item.icon size={18} />{item.name}
                </button>
              ))}
            </div>
            <label>Caption</label>
            <textarea value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="What would you like to share with your audience?" rows="6" />
            <div className="caption-tools">
              <button type="button" onClick={addHashtag}><Hash size={15} />Hashtags</button>
              <button type="button" onClick={() => setToast('AI assistant is ready for a future integration')}><Sparkles size={15} />AI assistant</button>
              <button type="button" onClick={() => setToast('Media upload is ready for a future integration')}><Image size={15} />Media</button>
            </div>
            <div className="form-row">
              <div><label>Publish date</label><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></div>
              <div><label>Publish time</label><input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></div>
            </div>
            <button className="primary-btn submit-btn"><Send size={16} />Schedule post</button>
          </form>
        </section>
        <aside className="panel preview">
          <span className="eyebrow">LIVE PREVIEW</span><h3>{platform} preview</h3>
          <div className="preview-card">
            <div className="preview-user">
              <div className="avatar">T</div><div><b>{workspaceName}</b><small>Sponsored · Just now</small></div>
              <button className="icon-btn" title="Preview menu" onClick={() => setToast('Preview menu opened')}><MoreHorizontal size={19} /></button>
            </div>
            <div className="preview-image"><Sparkles size={34} /><span>Your creative goes here</span></div>
            <div className="preview-copy"><b>{title || 'Your post title'}</b><p>{caption || 'Your caption will appear here as you write.'}</p></div>
          </div>
          <p className="helper">Preview is illustrative. Posts are saved in this demo workspace.</p>
        </aside>
      </div>
    );

    if (page === 'Content planner') return (
      <section className="panel">
        <div className="section-head">
          <div><span className="eyebrow">PUBLISHING</span><h2>Content planner</h2><p>Keep every post organised in one place.</p></div>
          <button className="primary-btn" onClick={() => openPage('Create post')}><Plus size={16} />New post</button>
        </div>
        <div className="filters">
          {['All', 'Scheduled', 'Published', 'Draft'].map((item) => (
            <button className={filter === item ? 'active' : ''} onClick={() => setFilter(item)} key={item}>{item}</button>
          ))}
        </div>
        <div className="post-list">
          {posts.filter((post) => filter === 'All' || post.status === filter).map((post) => (
            <div className="post-row" key={post.id}>
              <div className={`post-icon ${post.platform.toLowerCase()}`}>
                {post.platform === 'Instagram' ? <Instagram /> : post.platform === 'Facebook' ? <Facebook /> : <Linkedin />}
              </div>
              <div className="post-info"><b>{post.title}</b><p>{post.caption}</p><small>{post.platform} · {fmt(post.date)} at {post.time}</small></div>
              <button className={`status ${post.status.toLowerCase()}`} title="Click to change status" onClick={() => changePostStatus(post)}>{post.status}</button>
              <button className="icon-btn" title="Delete post" onClick={() => removePost(post.id)}><Trash2 size={16} /></button>
            </div>
          ))}
          {!posts.length && <div className="empty">No posts yet. Create your first post.</div>}
        </div>
      </section>
    );

    if (page === 'Analytics') return (
      <>
        <div className="stats-grid">
          {[
            ['Total reach', '128.4K', '+18.6%', ArrowUpRight],
            ['Engagement rate', '6.82%', '+2.4%', ArrowUpRight],
            ['New followers', '2,840', '+12.8%', ArrowUpRight],
            ['Link clicks', '4,291', '-1.2%', ArrowDownRight]
          ].map(([label, value, change, Icon]) => (
            <button className="stat-card analytics-stat" key={label} onClick={() => setToast(`${label}: ${value}`)}>
              <span>{label}</span><strong>{value}</strong>
              <small className={change.startsWith('-') ? 'negative' : 'positive'}><Icon size={14} />{change}<em>vs last period</em></small>
            </button>
          ))}
        </div>
        <section className="panel chart-panel">
          <div className="section-head">
            <div><span className="eyebrow">PERFORMANCE</span><h2>Reach overview</h2><p>Your audience reach for the selected period.</p></div>
            <select className="range" value={analyticsRange} onChange={(event) => setAnalyticsRange(event.target.value)}>
              <option>Last 7 days</option><option>Last 30 days</option><option>This quarter</option>
            </select>
          </div>
          <div className="chart">
            <div className="y-labels"><span>40k</span><span>30k</span><span>20k</span><span>10k</span><span>0</span></div>
            <div className="chart-main">
              <div className="grid-lines"><i /><i /><i /><i /><i /></div>
              <svg viewBox="0 0 700 220" preserveAspectRatio="none">
                <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8775f5" stopOpacity=".3" /><stop offset="1" stopColor="#8775f5" stopOpacity="0" /></linearGradient></defs>
                <path d="M0 170 C45 150 55 165 100 135 S170 145 200 105 S270 125 300 95 S370 105 400 75 S470 95 500 65 S570 80 600 45 S660 58 700 20 L700 220 L0 220Z" fill="url(#fill)" />
                <path d="M0 170 C45 150 55 165 100 135 S170 145 200 105 S270 125 300 95 S370 105 400 75 S470 95 500 65 S570 80 600 45 S660 58 700 20" fill="none" stroke="#8876f6" strokeWidth="3" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="x-labels"><span>{analyticsRange === 'This quarter' ? 'Oct' : 'Mon'}</span><span>{analyticsRange === 'This quarter' ? 'Nov' : 'Tue'}</span><span>{analyticsRange === 'This quarter' ? 'Dec' : 'Wed'}</span><span>{analyticsRange === 'This quarter' ? 'Jan' : 'Thu'}</span><span>{analyticsRange === 'This quarter' ? 'Feb' : 'Fri'}</span><span>{analyticsRange === 'This quarter' ? 'Mar' : 'Sat'}</span><span>{analyticsRange === 'This quarter' ? 'Apr' : 'Sun'}</span></div>
            </div>
          </div>
        </section>
        <section className="panel">
          <h3>Performance by platform</h3>
          {platforms.map((item, index) => (
            <button className="platform-bar" key={item.name} onClick={() => setToast(`${item.name}: ${['58.2K', '42.6K', '27.6K'][index]} reach`)}>
              <span>{item.name}</span><div><i style={{ width: `${[88, 64, 47][index]}%`, background: item.color }} /></div><b>{['58.2K', '42.6K', '27.6K'][index]}</b>
            </button>
          ))}
        </section>
      </>
    );

    if (page === 'Audience') return (
      <section className="panel">
        <div className="section-head"><div><span className="eyebrow">COMMUNITY</span><h2>Your audience</h2><p>Connected profiles and audience growth at a glance.</p></div></div>
        <div className="account-grid">
          {platforms.map((item) => (
            <button className="account-card" key={item.name} onClick={() => setToast(`${item.name} account selected`)}>
              <div className="account-top"><div className="post-icon" style={{ color: item.color }}><item.icon /></div><span className="connected">● Demo data</span></div>
              <h3>{item.name}</h3><p>{item.handle}</p><strong>{item.followers}</strong><small>Followers <em>{item.growth}</em></small>
            </button>
          ))}
        </div>
        <p className="helper">These are sample figures for the demo dashboard, not live platform data.</p>
      </section>
    );

    if (page === 'Settings') return (
      <form className="panel settings" onSubmit={saveSettings}>
        <span className="eyebrow">PREFERENCES</span><h2>Workspace settings</h2><p>Manage your workspace and connected social channels.</p>
        <div className="setting-row">
          <div><b>Workspace name</b><small>Your organisation or brand name</small></div>
          <input value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} />
        </div>
        <div className="setting-row">
          <div><b>Timezone</b><small>Used for scheduled content</small></div>
          <select value={timezone} onChange={(event) => setTimezone(event.target.value)}>
            <option>Asia/Kolkata</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option>
          </select>
        </div>
        <div className="setting-row">
          <div><b>Notifications</b><small>Receive reminders for scheduled posts</small></div>
          <input type="checkbox" checked={notifications} onChange={(event) => setNotifications(event.target.checked)} />
        </div>
        <div className="notice"><b>Social account integrations</b><p>Real publishing requires official platform developer apps, OAuth authentication and approved API permissions. Posts are stored in this app's JSON database.</p></div>
        <button className="primary-btn settings-save" type="submit"><Check size={16} />Save settings</button>
      </form>
    );

    return (
      <>
        <div className="welcome">
          <div><span className="eyebrow">{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}</span><h2>Good morning, {account?.name?.split(' ')[0] || 'Guest'}</h2><p>Here's what's happening with your social channels today.</p></div>
          <button className="primary-btn" onClick={() => openPage('Create post')}><Plus size={16} />Create post</button>
        </div>
        <div className="stats-grid">
          {[
            ['Total followers', '51.4K', '+12.8%', Users, 'Audience'],
            ['Total impressions', '128.4K', '+18.6%', BarChart3, 'Analytics'],
            ['Engagement rate', '6.82%', '+2.4%', Sparkles, 'Analytics'],
            ['Scheduled posts', String(scheduled), 'This week', CalendarDays, 'Content planner']
          ].map(([label, value, change, Icon, target]) => (
            <button className="stat-card dashboard-stat" key={label} onClick={() => openPage(target)}>
              <div className="stat-top"><span>{label}</span><Icon size={18} /></div><strong>{value}</strong>
              <small className="positive"><ArrowUpRight size={14} />{change}</small>
            </button>
          ))}
        </div>
        <div className="dashboard-grid">
          <section className="panel accounts">
            <div className="section-head"><div><h3>Connected accounts</h3><p>Your social channels in one place.</p></div><button className="text-btn" onClick={() => openPage('Audience')}>View all</button></div>
            {platforms.map((item) => (
              <button className="account-line" key={item.name} onClick={() => openPage('Audience')}>
                <div className="post-icon" style={{ color: item.color }}><item.icon /></div>
                <div className="account-name"><b>{item.name}</b><small>{item.handle}</small></div>
                <div className="account-followers"><b>{item.followers}</b><small>{item.growth}</small></div><span className="live-dot" />
              </button>
            ))}
          </section>
          <section className="panel tasks">
            <div className="section-head"><div><h3>To-do list</h3><p>Small steps, big momentum.</p></div><ListTodo size={19} /></div>
            {tasks.map((task) => (
              <div className="task-row" key={task.id}>
                <label className="task"><input type="checkbox" checked={task.done} onChange={() => toggleTask(task)} /><span className={task.done ? 'done' : ''}>{task.title}</span></label>
                <button className="icon-btn task-delete" title="Delete task" onClick={() => removeTask(task.id)}><Trash2 size={14} /></button>
              </div>
            ))}
            <form className="add-task" onSubmit={addTask}><input value={taskText} onChange={(event) => setTaskText(event.target.value)} placeholder="Add a task..." /><button aria-label="Add task"><Plus size={17} /></button></form>
          </section>
        </div>
        <section className="panel upcoming">
          <div className="section-head"><div><h3>Upcoming content</h3><p>Your next posts, ready to go.</p></div><button className="text-btn" onClick={() => openPage('Content planner')}>View planner <ArrowUpRight size={14} /></button></div>
          {posts.filter((post) => post.status !== 'Published').slice(0, 3).map((post) => (
            <button className="upcoming-row" key={post.id} onClick={() => openPage('Content planner')}>
              <div className="date-box"><b>{new Date(`${post.date}T00:00:00`).getDate()}</b><small>{new Date(`${post.date}T00:00:00`).toLocaleDateString('en-US', { month: 'short' })}</small></div>
              <div className="upcoming-info"><b>{post.title}</b><small>{post.platform} · {post.time}</small></div><span className={`status ${post.status.toLowerCase()}`}>{post.status}</span>
            </button>
          ))}
        </section>
      </>
    );
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? 'open' : ''}`}>
        <div className="brand"><span>{workspaceName}</span><button className="close-mobile" onClick={() => setMobile(false)}><X /></button></div>
        <button className="workspace" onClick={() => openPage('Settings')}>
          <div className="workspace-avatar">T</div><div><b>{workspaceName}</b><small>Free workspace</small></div><MoreHorizontal size={18} />
        </button>
        <span className="nav-label">WORKSPACE</span>
        <nav>{nav.map(([name, Icon]) => (
          <button key={name} className={page === name ? 'nav-active' : ''} onClick={() => openPage(name)}>
            <Icon size={18} />{name}{name === 'Content planner' && <span className="nav-count">{scheduled}</span>}
          </button>
        ))}</nav>
        <div className="sidebar-bottom">
          <div className="upgrade"><div className="upgrade-icon"><Sparkles size={17} /></div><b>Make more of your socials</b><p>Upgrade your workflow with smarter tools.</p><button onClick={() => setToast('You are already using the full demo workspace.')}>Explore plans <ArrowUpRight size={13} /></button></div>
          <button className="profile" onClick={() => account ? openPage('Settings') : setAuthOpen(true)}>
            <div className="profile-avatar">
              {account?.photo ? <img src={account.photo} alt={account.name} /> : (account ? account.name.charAt(0).toUpperCase() : '?')}
            </div>
            <div><b>{account?.name || 'Guest'}</b><small>{account ? 'Workspace admin' : 'Sign in to your account'}</small></div><MoreHorizontal size={18} />
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setMobile(true)}><Menu /></button>
          <div className="breadcrumb">
            <button type="button" onClick={() => openPage('Overview')}>Workspace</button>
            <span>/</span>
            <button type="button" className="breadcrumb-current" onClick={() => openPage(page)}><b>{page}</b></button>
          </div>
          <div className="top-actions">
            <button className="search" onClick={() => setSearchOpen(true)}><Search size={16} /><span>Search anything...</span></button>
            <div className="popover-anchor">
              <button className="bell" onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }}><Bell size={18} />{notifications && <i />}</button>
              {notificationsOpen && <div className="popover notification-popover"><b>Notifications</b><p>{posts.length ? `${scheduled} post${scheduled === 1 ? '' : 's'} scheduled this week.` : 'No new notifications.'}</p><button onClick={() => { setNotifications(false); setNotificationsOpen(false); setToast('Notifications turned off'); }}>Mark as read</button></div>}
            </div>
            <div className="popover-anchor">
              <button className="top-avatar" onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }}>
                {account?.photo ? <img src={account.photo} alt={account.name} /> : (account?.name?.charAt(0).toUpperCase() || '?')}
              </button>
              {profileOpen && (
                <div className="popover profile-popover">
                  {account ? (
                    <>
                      <b>{account.name}</b><small>{account.email}</small><small>{account.mobile || ''}</small>
                      <button onClick={() => openPage('Settings')}>Open settings</button>
                      <button onClick={() => { setAuthName(account.name); setAuthEmail(account.email || ''); setAuthMobile(account.mobile ? account.mobile.replace(/^\+\d+\s*/, '') : ''); setAuthPhoto(account.photo || ''); setProfileOpen(false); setAuthOpen(true); }}>Change profile picture</button>
                      <button className="signout-button" onClick={signOut}>Sign out</button>
                    </>
                  ) : (
                    <>
                      <b>Guest account</b><small>Sign in to personalise Task Mania</small>
                      <button onClick={() => { setProfileOpen(false); setAuthOpen(true); }}>Sign in</button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="content">{loading ? <div className="loading">Loading workspace...</div> : content()}<footer>© 2026 {workspaceName}<span>Made for thoughtful social growth.</span></footer></div>
      </main>

      {searchOpen && (
        <div className="search-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
          <div className="search-dialog" role="dialog" aria-label="Search workspace">
            <div className="search-input-row"><Search size={18} /><input autoFocus value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search pages, posts, and tasks..." /><button onClick={() => setSearchOpen(false)}><X size={16} /></button></div>
            <div className="search-results">
              {searchResults.map((result) => (
                <button key={`${result.type}-${result.label}`} onClick={() => { result.action(); setSearchOpen(false); setSearchText(''); }}><div><b>{result.label}</b><small>{result.type}</small></div><ArrowUpRight size={14} /></button>
              ))}
              {!searchResults.length && <div className="search-empty">No matching results</div>}
            </div>
          </div>
        </div>
      )}
      {authOpen && (
        <div className="search-overlay auth-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthOpen(false); }}>
          <form className="auth-dialog" onSubmit={otpStep ? verifySignIn : signIn}>
            <button type="button" className="auth-close" onClick={() => setAuthOpen(false)} aria-label="Close sign in"><X size={16} /></button>
            <div className="auth-photo-picker">
              {authPhoto ? <img src={authPhoto} alt="Profile preview" /> : <div className="auth-icon">{account ? account.name.charAt(0).toUpperCase() : '?'}</div>}
              <label htmlFor="profile-photo">Choose profile picture</label>
              <input id="profile-photo" type="file" accept="image/*" onChange={handlePhoto} />
            </div>
            {otpStep ? (
              <>
                <h2>Enter verification code</h2>
                <p>Enter the code sent to {authEmail.trim() && authMobile.trim() ? 'your email and mobile number' : authEmail.trim() ? 'your email' : 'your mobile number'}.</p>
                {(demoEmailCode || demoMobileCode) && (
                  <div className="demo-code-box">
                    <small>Local demo code</small>
                    {demoEmailCode && <b>{demoEmailCode}</b>}
                    {demoMobileCode && <b>{demoMobileCode}</b>}
                  </div>
                )}
                {authEmail.trim() && (
                  <><label>Email code</label><input className="otp-input" inputMode="numeric" maxLength="6" value={emailOtp} onChange={(event) => setEmailOtp(event.target.value.replace(/\D/g,''))} placeholder="6-digit code" required /></>
                )}
                {authMobile.trim() && (
                  <><label>Mobile code</label><input className="otp-input" inputMode="numeric" maxLength="6" value={mobileOtp} onChange={(event) => setMobileOtp(event.target.value.replace(/\D/g,''))} placeholder="6-digit code" required /></>
                )}
                <button type="button" className="otp-back" onClick={() => setOtpStep(false)}>Back to sign-in details</button>
                <button type="button" className="otp-back" onClick={() => signIn({ preventDefault() {} })}>Resend code</button>
                <button className="primary-btn auth-submit" type="submit">Verify and sign in</button>
              </>
            ) : (
              <>
                <h2>{account ? 'Switch account' : 'Sign in to Task Mania'}</h2>
                <p>Sign in with name and email or mobile number.</p>
                <div className="auth-provider-status">
                  <span className={authConfig.emailConfigured ? 'configured' : ''}>Email {authConfig.emailConfigured ? 'ready' : 'demo'}</span>
                  <span className={authConfig.smsConfigured ? 'configured' : ''}>SMS {authConfig.smsConfigured ? 'ready' : 'demo'}</span>
                </div>
                <label>Name</label>
                <input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Enter your name" required />
                <label>Email</label>
                <input type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" />
                <div className="auth-or"><span>OR</span></div>
                <label>Mobile number</label>
                <div className="mobile-input-row">
                  <select aria-label="Country code" value={authCountryCode} onChange={(event) => setAuthCountryCode(event.target.value)}>
                    {countryCodes.map(([code, country]) => <option key={`${code}-${country}`} value={code}>{code} {country}</option>)}
                  </select>
                  <input type="tel" value={authMobile} onChange={(event) => setAuthMobile(event.target.value)} placeholder="98765 43210" />
                </div>
                <button className="primary-btn auth-submit" type="submit">Send verification code</button>
              </>
            )}
          </form>
        </div>
      )}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  );
}

export default App;
