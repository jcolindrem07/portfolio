import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
	Lock,
	LogOut,
	ArrowLeft,
	Eye,
	EyeOff,
	Loader2,
	User,
	FileText,
	Cpu,
	Briefcase,
	FolderKanban,
	Award,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { fetchPortfolioData, DEFAULT_PORTFOLIO_DATA } from '../lib/portfolioService';
import { usePortfolio } from '../context/portfolioStore';
import { useLanguage } from '../lang/LanguageContext';
import { Navbar } from '../components/Navbar';
import { adminLabels } from '../components/admin/adminLabels';
import { Field, StatusBanner, TextInput } from '../components/admin/AdminFormControls';
import { ProfileAndAboutTab } from '../components/admin/ProfileAndAboutTab';
import { ResumeAndContactTab } from '../components/admin/ResumeAndContactTab';
import { SkillsAndLanguagesTab } from '../components/admin/SkillsAndLanguagesTab';
import { ExperienceTab } from '../components/admin/ExperienceTab';
import { ProjectsTab } from '../components/admin/ProjectsTab';
import { CertificatesTab } from '../components/admin/CertificatesTab';

const TAB_CONFIG = [
	{ id: 'profile', icon: User },
	{ id: 'resumeContact', icon: FileText },
	{ id: 'skills', icon: Cpu },
	{ id: 'experience', icon: Briefcase },
	{ id: 'projects', icon: FolderKanban },
	{ id: 'certificates', icon: Award },
];

export default function AdminPage() {
	const { lang } = useLanguage();
	const labels = adminLabels[lang] || adminLabels.en;
	const { refresh: refreshPublicPortfolio } = usePortfolio();

	const [session, setSession] = useState(null);
	const [authLoading, setAuthLoading] = useState(
		isSupabaseConfigured && Boolean(supabase),
	);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [loginError, setLoginError] = useState('');
	const [signingIn, setSigningIn] = useState(false);

	const [activeTab, setActiveTab] = useState('profile');
	const [adminData, setAdminData] = useState(DEFAULT_PORTFOLIO_DATA);
	const [dataLoading, setDataLoading] = useState(false);
	const [status, setStatus] = useState(null);

	useEffect(() => {
		document.title = `${labels.loginTitle} | ${labels.badge}`;
	}, [labels.loginTitle, labels.badge]);

	const loadAdminData = useCallback(async () => {
		setDataLoading(true);
		const result = await fetchPortfolioData({ includeHidden: true });
		setAdminData(result.data);
		if (result.error) {
			setStatus({ type: 'error', message: result.error.message });
		}
		setDataLoading(false);
	}, []);

	const handleSaved = useCallback(async () => {
		await loadAdminData();
		await refreshPublicPortfolio({ includeHidden: false });
	}, [loadAdminData, refreshPublicPortfolio]);

	useEffect(() => {
		if (!isSupabaseConfigured || !supabase) return;

		supabase.auth.getSession().then(({ data }) => {
			setSession(data.session ?? null);
			setAuthLoading(false);
		});

		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event, nextSession) => {
			setSession(nextSession ?? null);
		});

		return () => subscription.unsubscribe();
	}, []);

	useEffect(() => {
		if (!session) return;
		let cancelled = false;
		fetchPortfolioData({ includeHidden: true }).then((result) => {
			if (cancelled) return;
			setAdminData(result.data);
			if (result.error) {
				setStatus({ type: 'error', message: result.error.message });
			}
			setDataLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [session]);

	const handleLogin = async (e) => {
		e.preventDefault();
		if (!supabase) return;
		setLoginError('');
		setSigningIn(true);
		try {
			const { error } = await supabase.auth.signInWithPassword({
				email: email.trim(),
				password,
			});
			if (error) throw error;
			setPassword('');
		} catch (err) {
			setLoginError(err.message);
		} finally {
			setSigningIn(false);
		}
	};

	const handleSignOut = async () => {
		if (!supabase) return;
		await supabase.auth.signOut();
		setStatus(null);
	};

	const navbarActions = (
		<div className='flex items-center gap-2'>
			<Link
				to='/'
				className='inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3.5 py-1.5 text-xs font-semibold text-text transition hover:opacity-80'
			>
				<ArrowLeft size={14} />
				<span className='hidden sm:inline'>{labels.backToSite}</span>
			</Link>
			{session && (
				<button
					type='button'
					onClick={handleSignOut}
					className='inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-bg transition hover:bg-accent-hover'
				>
					<LogOut size={14} />
					<span className='hidden sm:inline'>{labels.signOut}</span>
				</button>
			)}
		</div>
	);

	return (
		<div className='min-h-screen bg-bg font-sans text-text transition-colors duration-300 dark:bg-bg dark:text-text'>
			<Navbar showNavLinks={false} extraActions={navbarActions} />

			{authLoading ? (
				<div className='flex min-h-[75vh] items-center justify-center'>
					<Loader2 size={28} className='animate-spin text-accent' />
				</div>
			) : !isSupabaseConfigured ? (
				<main className='mx-auto flex min-h-[75vh] max-w-md items-center px-6'>
					<div className='w-full rounded-2xl border border-border bg-surface p-8 text-center'>
						<Lock
							size={32}
							className='mx-auto mb-4 text-accent'
						/>
						<h1 className='mb-2 text-2xl font-bold'>
							{labels.loginTitle}
						</h1>
						<p className='text-sm text-text-muted'>
							{labels.supabaseMissing}
						</p>
					</div>
				</main>
			) : !session ? (
				<main className='mx-auto flex min-h-[78vh] max-w-md items-center px-6 py-12'>
					<form
						onSubmit={handleLogin}
						className='flex w-full flex-col gap-5 rounded-2xl border border-border bg-surface p-8 shadow-sm'
					>
						<div className='flex flex-col items-center gap-2 text-center'>
							<div className='flex h-12 w-12 items-center justify-center rounded-full bg-accent text-bg'>
								<Lock size={22} />
							</div>
							<h1 className='text-2xl font-bold'>
								{labels.loginTitle}
							</h1>
							<p className='text-sm text-text-muted'>
								{labels.loginSubtitle}
							</p>
						</div>

						{loginError && (
							<div className='rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-text'>
								{loginError}
							</div>
						)}

						<Field label={labels.email}>
							<TextInput
								type='email'
								value={email}
								onChange={setEmail}
								autoComplete='email'
								required
							/>
						</Field>

						<Field label={labels.password}>
							<div className='relative'>
								<TextInput
									type={showPassword ? 'text' : 'password'}
									value={password}
									onChange={setPassword}
									autoComplete='current-password'
									required
								/>
								<button
									type='button'
									onClick={() =>
										setShowPassword((prev) => !prev)
									}
									aria-label='Toggle password visibility'
									className='absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text'
								>
									{showPassword ? (
										<EyeOff size={16} />
									) : (
										<Eye size={16} />
									)}
								</button>
							</div>
						</Field>

						<button
							type='submit'
							disabled={signingIn}
							className='mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-bg transition hover:bg-accent-hover disabled:opacity-60'
						>
							{signingIn && (
								<Loader2 size={16} className='animate-spin' />
							)}
							{signingIn ? labels.signingIn : labels.signIn}
						</button>
					</form>
				</main>
			) : (
				<main className='mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8 md:px-12'>
					<div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
						<div>
							<div className='flex items-center gap-2'>
								<h1 className='text-2xl font-extrabold md:text-3xl'>
									{labels.loginTitle}
								</h1>
								<span className='rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-bg'>
									{labels.badge}
								</span>
							</div>
							<p className='text-xs text-text-muted'>
								{session.user?.email}
							</p>
						</div>
					</div>

					<StatusBanner
						status={status}
						onDismiss={() => setStatus(null)}
					/>

					{/* Tabs */}
					<div className='flex flex-wrap gap-2 border-b border-border pb-4'>
						{TAB_CONFIG.map((tab) => {
							const Icon = tab.icon;
							const isActive = activeTab === tab.id;
							return (
								<button
									key={tab.id}
									type='button'
									onClick={() => {
										setActiveTab(tab.id);
										setStatus(null);
									}}
									className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
										isActive
											? 'bg-accent text-bg'
											: 'border border-border bg-surface text-text hover:opacity-85'
									}`}
								>
									<Icon size={15} />
									{labels.tabs[tab.id]}
								</button>
							);
						})}
					</div>

					{dataLoading ? (
						<div className='flex min-h-[40vh] items-center justify-center'>
							<Loader2
								size={28}
								className='animate-spin text-accent'
							/>
						</div>
					) : (
						<>
							{activeTab === 'profile' && (
								<ProfileAndAboutTab
									key={
										adminData.profile?.updated_at ||
										'profile'
									}
									profile={adminData.profile}
									labels={labels}
									onSaved={handleSaved}
									onStatus={setStatus}
								/>
							)}
							{activeTab === 'resumeContact' && (
								<ResumeAndContactTab
									key={
										adminData.profile?.updated_at ||
										'resume-contact'
									}
									profile={adminData.profile}
									labels={labels}
									onSaved={handleSaved}
									onStatus={setStatus}
								/>
							)}
							{activeTab === 'skills' && (
								<SkillsAndLanguagesTab
									skills={adminData.skills}
									languages={adminData.languages}
									lang={lang}
									labels={labels}
									onSaved={handleSaved}
									onStatus={setStatus}
								/>
							)}
							{activeTab === 'experience' && (
								<ExperienceTab
									experiences={adminData.experiences}
									lang={lang}
									labels={labels}
									onSaved={handleSaved}
									onStatus={setStatus}
								/>
							)}
							{activeTab === 'projects' && (
								<ProjectsTab
									projects={adminData.projects}
									lang={lang}
									labels={labels}
									onSaved={handleSaved}
									onStatus={setStatus}
								/>
							)}
							{activeTab === 'certificates' && (
								<CertificatesTab
									certificates={adminData.certificates}
									lang={lang}
									labels={labels}
									onSaved={handleSaved}
									onStatus={setStatus}
								/>
							)}
						</>
					)}
				</main>
			)}
		</div>
	);
}
