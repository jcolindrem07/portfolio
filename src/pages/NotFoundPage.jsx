import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useLanguage } from '../lang/LanguageContext';
import { usePortfolio } from '../context/portfolioStore';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export default function NotFoundPage() {
	const { t } = useLanguage();
	const { profile } = usePortfolio();

	useEffect(() => {
		document.title = `404 | ${profile?.simple_name || 'Portfolio'}`;
	}, [profile?.simple_name]);

	return (
		<div className='flex min-h-screen flex-col bg-bg font-sans text-text transition-colors duration-300 dark:bg-bg dark:text-text'>
			<Navbar showNavLinks={false} />

			<main className='mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-6 py-16'>
				<div className='flex w-full flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-8 text-center shadow-sm md:p-12'>
					<div className='flex h-14 w-14 items-center justify-center rounded-full bg-accent text-bg'>
						<Compass size={26} />
					</div>
					<p className='font-display text-6xl font-bold tracking-tight text-accent'>
						{t.notFound.code}
					</p>
					<h1 className='text-2xl font-extrabold md:text-3xl'>
						{t.notFound.heading}
					</h1>
					<p className='max-w-md text-sm leading-relaxed text-text-muted md:text-base'>
						{t.notFound.body}
					</p>
					<Link
						to='/'
						className='mt-2 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-bg transition hover:bg-accent-hover'
					>
						<ArrowLeft size={16} />
						{t.notFound.backHome}
					</Link>
				</div>
			</main>

			<Footer />
		</div>
	);
}
