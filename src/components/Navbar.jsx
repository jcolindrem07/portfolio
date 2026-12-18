import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sun, Moon, ShieldCheck } from 'lucide-react';
import { useDarkMode } from '../hooks/useDarkMode';
import { useLanguage } from '../lang/LanguageContext';
import { usePortfolio } from '../context/portfolioStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeSectionVisibility } from '../lib/portfolioService';
import { Monogram } from './Monogram';

export function Navbar({ showNavLinks = true, extraActions = null }) {
	const { isDark, toggle } = useDarkMode();
	const { lang, toggleLang, t } = useLanguage();
	const { profile } = usePortfolio();
	const location = useLocation();
	const [hasAdminSession, setHasAdminSession] = useState(false);

	const visibility = normalizeSectionVisibility(profile?.section_visibility);
	const isAdminRoute = location.pathname.startsWith('/admin');

	useEffect(() => {
		if (!isSupabaseConfigured || !supabase || isAdminRoute) return;

		let mounted = true;
		supabase.auth
			.getSession()
			.then(({ data }) => {
				if (mounted) {
					setHasAdminSession(Boolean(data?.session));
				}
			})
			.catch(() => {
				if (mounted) setHasAdminSession(false);
			});

		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event, session) => {
			if (mounted) {
				setHasAdminSession(Boolean(session));
			}
		});

		return () => {
			mounted = false;
			subscription.unsubscribe();
		};
	}, [isAdminRoute]);

	return (
		<header className='sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-6 py-4 md:px-12'>
			<Link
				to='/'
				className='flex items-center gap-2.5 text-lg font-bold tracking-tight transition hover:opacity-80'
			>
				<Monogram className='h-8 w-8 shrink-0 text-text' />
				<span>{profile?.simple_name || 'Joseph Colindres'}</span>
			</Link>

			{showNavLinks && (
				<nav className='hidden gap-6 text-sm font-medium md:flex lg:gap-8'>
					{visibility.about && (
						<a href='#about' className='hover:opacity-70'>
							{t.nav.about}
						</a>
					)}
					{visibility.skills && (
						<a href='#skills' className='hover:opacity-70'>
							{t.nav.skills}
						</a>
					)}
					{visibility.experience && (
						<a href='#experience' className='hover:opacity-70'>
							{t.nav.experience}
						</a>
					)}
					{visibility.education && (
						<a href='#education' className='hover:opacity-70'>
							{t.nav.education}
						</a>
					)}
					{visibility.projects && (
						<a href='#projects' className='hover:opacity-70'>
							{t.nav.projects}
						</a>
					)}
					{visibility.certificates && (
						<a href='#certificates' className='hover:opacity-70'>
							{t.nav.certificates}
						</a>
					)}
					{visibility.contact && (
						<a href='#contact' className='hover:opacity-70'>
							{t.nav.contact}
						</a>
					)}
				</nav>
			)}

			<div className='flex items-center gap-3'>
				{!isAdminRoute && hasAdminSession && (
					<Link
						to='/admin'
						className='inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-bg transition hover:bg-accent-hover'
					>
						<ShieldCheck size={14} />
						<span className='hidden sm:inline'>
							{t.nav.adminPanel}
						</span>
					</Link>
				)}
				{extraActions}
				<button
					type='button'
					onClick={toggle}
					aria-label='Toggle dark mode'
					className='rounded-full p-2 transition hover:opacity-70'
				>
					{isDark ? <Sun size={20} /> : <Moon size={20} />}
				</button>
				<button
					type='button'
					onClick={toggleLang}
					aria-label='Toggle language'
					className='text-sm font-semibold hover:opacity-70'
				>
					{lang === 'en' ? 'ES' : 'EN'}
				</button>
			</div>
		</header>
	);
}
