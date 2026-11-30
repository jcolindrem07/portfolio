import { Mail, Phone } from 'lucide-react';
import { Github, Linkedin } from '@thesvg/react';
import { useLanguage } from '../lang/LanguageContext';
import { usePortfolio } from '../context/portfolioStore';

export function Footer() {
	const { lang, t } = useLanguage();
	const { profile } = usePortfolio();

	const title =
		(lang === 'es' ? profile?.contact_title_es : profile?.contact_title_en) ||
		t.contact.title;
	const body =
		(lang === 'es' ? profile?.contact_body_es : profile?.contact_body_en) ||
		t.contact.body;

	return (
		<footer
			id='contact'
			className='border-t border-border flex flex-col justify-center gap-7 bg-surface px-6 py-12 text-center md:px-12 md:flex-row'
		>
			<div className='flex flex-col'>
				<h2 className='mb-4 text-2xl font-bold'>{title}</h2>
				<p className='mb-6 text-text-muted'>{body}</p>
			</div>
			<div className='flex flex-col justify-center gap-3'>
				{profile?.email && (
					<a
						href={`mailto:${profile.email}`}
						aria-label='Email'
						className='hover:opacity-70'
					>
						<span className='flex items-center justify-center gap-x-2 md:justify-start'>
							<Mail className='h-6 w-6' />
							<span>{profile.email}</span>
						</span>
					</a>
				)}
				{profile?.phone && (
					<a
						href={profile.whatsapp_link || `tel:${profile.phone}`}
						target={profile.whatsapp_link ? '_blank' : undefined}
						rel={profile.whatsapp_link ? 'noreferrer' : undefined}
						aria-label='Whatsapp'
						className='hover:opacity-70'
					>
						<span className='flex items-center justify-center gap-x-2 md:justify-start'>
							<Phone className='h-6 w-6' />
							<span>{profile.phone}</span>
						</span>
					</a>
				)}
				{profile?.github_url && (
					<a
						href={profile.github_url}
						target='_blank'
						rel='noreferrer'
						aria-label='GitHub'
						className='hover:opacity-70'
					>
						<span className='flex items-center justify-center gap-x-2 md:justify-start'>
							<Github className='h-6 w-6' />
							<span>{profile.github_handle || profile.github_url}</span>
						</span>
					</a>
				)}
				{profile?.linkedin_url && (
					<a
						href={profile.linkedin_url}
						target='_blank'
						rel='noreferrer'
						aria-label='LinkedIn'
						className='hover:opacity-70'
					>
						<span className='flex items-center justify-center gap-x-2 md:justify-start'>
							<Linkedin className='h-6 w-6' />
							<span>{profile.linkedin_handle || profile.linkedin_url}</span>
						</span>
					</a>
				)}
			</div>
		</footer>
	);
}
