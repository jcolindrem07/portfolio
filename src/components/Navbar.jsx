import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, ShieldCheck, Menu, X } from 'lucide-react';
import { useDarkMode } from '../hooks/useDarkMode';
import { useLanguage } from '../lang/LanguageContext';
import { usePortfolio } from '../context/portfolioStore';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { normalizeSectionVisibility } from '../lib/portfolioService';
import { scrollToSection } from '../lib/scrollToSection';
import { Monogram } from './Monogram';

export function Navbar({ showNavLinks = true, extraActions = null }) {
	const { isDark, toggle } = useDarkMode();
	const { lang, toggleLang, t } = useLanguage();
	const { profile } = usePortfolio();
	const location = useLocation();
	const navigate = useNavigate();
	const [hasAdminSession, setHasAdminSession] = useState(false);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	const visibility = normalizeSectionVisibility(profile?.section_visibility);
	const isAdminRoute = location.pathname.startsWith('/admin');

	const handleSectionNavigation = (event, id) => {
		if (
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}

		event.preventDefault();
		setMobileMenuOpen(false);

		const hash = `#${id}`;
		if (location.hash === hash) {
			scrollToSection(id);
			return;
		}

		navigate(
			{
				pathname: location.pathname,
				search: location.search,
				hash,
			},
			{ preventScrollReset: true },
		);
	};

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
						<a
							href='#about'
							onClick={(event) =>
								handleSectionNavigation(event, 'about')
							}
							className='hover:opacity-70'
						>
							{t.nav.about}
						</a>
					)}
					{visibility.projects && (
						<a
							href='#projects'
							onClick={(event) =>
								handleSectionNavigation(event, 'projects')
							}
							className='hover:opacity-70'
						>
							{t.nav.projects}
						</a>
					)}
					{visibility.skills && (
						<a
							href='#skills'
							onClick={(event) =>
								handleSectionNavigation(event, 'skills')
							}
							className='hover:opacity-70'
						>
							{t.nav.skills}
						</a>
					)}
					{visibility.experience && (
						<a
							href='#experience'
							onClick={(event) =>
								handleSectionNavigation(event, 'experience')
							}
							className='hover:opacity-70'
						>
							{t.nav.experience}
						</a>
					)}
					{visibility.education && (
						<a
							href='#education'
							onClick={(event) =>
								handleSectionNavigation(event, 'education')
							}
							className='hover:opacity-70'
						>
							{t.nav.education}
						</a>
					)}
					{visibility.certificates && (
						<a
							href='#certificates'
							onClick={(event) =>
								handleSectionNavigation(event, 'certificates')
							}
							className='hover:opacity-70'
						>
							{t.nav.certificates}
						</a>
					)}
					{visibility.contact && (
						<a
							href='#contact'
							onClick={(event) =>
								handleSectionNavigation(event, 'contact')
							}
							className='hover:opacity-70'
						>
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
					className='hidden rounded-full p-2 transition hover:opacity-70 md:inline-flex'
				>
					{isDark ? <Sun size={20} /> : <Moon size={20} />}
				</button>
				<button
					type='button'
					onClick={toggleLang}
					aria-label='Toggle language'
					className='hidden text-sm font-semibold hover:opacity-70 md:inline-flex'
				>
					{lang === 'en' ? 'ES' : 'EN'}
				</button>
			</div>

			{showNavLinks && (
				<div className='fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden'>
					{mobileMenuOpen && (
						<nav
							aria-label={t.nav.menu || 'Navigation'}
							className='grid grid-cols-2 gap-1 border-b border-border p-3 text-sm font-medium'
						>
							{visibility.about && (
								<a
									href='#about'
									onClick={(event) =>
										handleSectionNavigation(event, 'about')
									}
									className='rounded-lg px-3 py-2 hover:bg-bg'
								>
									{t.nav.about}
								</a>
							)}
							{visibility.skills && (
								<a
									href='#skills'
									onClick={(event) =>
										handleSectionNavigation(event, 'skills')
									}
									className='rounded-lg px-3 py-2 hover:bg-bg'
								>
									{t.nav.skills}
								</a>
							)}
							{visibility.experience && (
								<a
									href='#experience'
									onClick={(event) =>
										handleSectionNavigation(
											event,
											'experience',
										)
									}
									className='rounded-lg px-3 py-2 hover:bg-bg'
								>
									{t.nav.experience}
								</a>
							)}
							{visibility.education && (
								<a
									href='#education'
									onClick={(event) =>
										handleSectionNavigation(
											event,
											'education',
										)
									}
									className='rounded-lg px-3 py-2 hover:bg-bg'
								>
									{t.nav.education}
								</a>
							)}
							{visibility.projects && (
								<a
									href='#projects'
									onClick={(event) =>
										handleSectionNavigation(
											event,
											'projects',
										)
									}
									className='rounded-lg px-3 py-2 hover:bg-bg'
								>
									{t.nav.projects}
								</a>
							)}
							{visibility.certificates && (
								<a
									href='#certificates'
									onClick={(event) =>
										handleSectionNavigation(
											event,
											'certificates',
										)
									}
									className='rounded-lg px-3 py-2 hover:bg-bg'
								>
									{t.nav.certificates}
								</a>
							)}
							{visibility.contact && (
								<a
									href='#contact'
									onClick={(event) =>
										handleSectionNavigation(
											event,
											'contact',
										)
									}
									className='rounded-lg px-3 py-2 hover:bg-bg'
								>
									{t.nav.contact}
								</a>
							)}
						</nav>
					)}
					<div className='flex h-14 items-center justify-between px-6'>
						<button
							type='button'
							onClick={() =>
								setMobileMenuOpen((isOpen) => !isOpen)
							}
							aria-expanded={mobileMenuOpen}
							aria-label={
								mobileMenuOpen
									? t.nav.closeMenu || 'Close navigation'
									: t.nav.openMenu || 'Open navigation'
							}
							className='rounded-full p-2 transition hover:bg-bg'
						>
							{mobileMenuOpen ? (
								<X size={21} />
							) : (
								<Menu size={21} />
							)}
						</button>
						<div className='flex items-center gap-5'>
							<button
								type='button'
								onClick={toggle}
								aria-label='Toggle dark mode'
								className='rounded-full p-2 transition hover:bg-bg'
							>
								{isDark ? (
									<Sun size={20} />
								) : (
									<Moon size={20} />
								)}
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
					</div>
				</div>
			)}
		</header>
	);
}
