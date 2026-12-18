import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
	ArrowRight,
	MessageCircleMore,
	FileDown,
	MapPin,
	MonitorSmartphone,
} from 'lucide-react';
import { useLanguage } from '../lang/LanguageContext';
import { usePortfolio } from '../context/portfolioStore';
import { useToast } from '../context/toastStore';
import { resolveAssetUrl } from '../lib/supabase';
import { normalizeSectionVisibility } from '../lib/portfolioService';
import { downloadWithToast } from '../lib/downloadFile';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/Button';
import { ProjectsGrid } from '../components/ProjectsGrid';
import { SkillsGrid } from '../components/SkillsGrid';
import { ExperienceList } from '../components/ExperienceList';
import { EducationList } from '../components/EducationList';
import { LanguagesList } from '../components/LanguagesList';
import { CertificatesGrid } from '../components/CertificatesGrid';
import { QuickGuide } from '../components/QuickGuide';
import { SectionHeading } from '../components/SectionHeading';
import { Monogram } from '../components/Monogram';

export default function PortfolioHome() {
	const { t, lang } = useLanguage();
	const location = useLocation();
	const toast = useToast();
	const {
		profile,
		skills,
		languages,
		experiences,
		education,
		projects,
		certificates,
	} = usePortfolio();

	const isEs = lang === 'es';
	const visibility = normalizeSectionVisibility(profile?.section_visibility);

	const simpleName = profile?.simple_name || 'Joseph Colindres';
	const heroRole = (isEs ? profile?.role_es : profile?.role_en) || t.hero.role;
	const pageTitle =
		(isEs ? profile?.page_title_es : profile?.page_title_en) ||
		`${simpleName} | ${heroRole}`;
	const profileImageUrl = resolveAssetUrl(profile?.profile_image_url);
	const heroHeading =
		(isEs ? profile?.hero_heading_es : profile?.hero_heading_en) ||
		t.hero.heading;
	const heroTagline =
		(isEs ? profile?.tagline_es : profile?.tagline_en) || t.hero.tagline;
	const aboutTitle =
		(isEs ? profile?.about_title_es : profile?.about_title_en) ||
		t.about.title;
	const aboutBody =
		(isEs ? profile?.about_body_es : profile?.about_body_en) || t.about.body;
	const locationText =
		(isEs ? profile?.location_es : profile?.location_en) || '';
	const availabilityText =
		(isEs ? profile?.availability_es : profile?.availability_en) ||
		t.about.availability;

	const rawResumeUrl = isEs
		? profile?.resume_es_url || './resume/resume-es.pdf'
		: profile?.resume_en_url || './resume/resume-en.pdf';
	const resumeHref = resolveAssetUrl(rawResumeUrl);
	const resumeFilename = `${simpleName.replace(/\s+/g, '-')}-${t.resume}-${lang.toUpperCase()}.pdf`;

	const visibleSkills = skills.filter((skill) => skill.is_visible);
	const visibleLanguages = languages.filter(
		(language) => language.is_visible !== false,
	);
	const visibleExperiences = experiences.filter((job) => job.is_visible);
	const visibleEducation = education.filter((edu) => edu.is_visible);
	const visibleProjects = projects.filter((project) => project.is_visible);
	const visibleCertificates = certificates.filter((cert) => cert.is_visible);

	useEffect(() => {
		document.title = pageTitle;
	}, [pageTitle]);

	useEffect(() => {
		if (!location.hash) return;
		const id = location.hash.slice(1);
		const target = document.getElementById(id);
		if (target) {
			target.scrollIntoView({ behavior: 'smooth' });
		}
	}, [location.hash]);

	const handleResumeDownload = () => {
		downloadWithToast({
			url: resumeHref,
			filename: resumeFilename,
			toast,
			labels: t.toast,
		});
	};

	return (
		<div className='min-h-screen bg-bg font-sans text-text transition-colors duration-300 dark:bg-bg dark:text-text'>
			<Navbar />
			<QuickGuide
				message={t.quickGuide.message}
				dismissLabel={t.quickGuide.dismiss}
			/>
			<div className='flex flex-col md:flex-row'>
				{/* ---------- Hero ---------- */}
				<section
					className={`flex w-full flex-col justify-items-center gap-6 px-6 pb-16 pt-10 md:justify-start md:px-12 md:py-20 ${
						visibility.about ? 'md:w-2/3' : 'mx-auto max-w-4xl'
					}`}
				>
					<div className='mx-auto md:mx-0'>
						{profileImageUrl ? (
							<img
								src={profileImageUrl}
								alt={simpleName}
								className='h-28 w-28 rounded-full border-2 border-border bg-surface object-cover shadow-sm sm:h-36 sm:w-36'
							/>
						) : (
							<Monogram
								className='h-28 w-28 text-text sm:h-36 sm:w-36'
								label={simpleName}
							/>
						)}
					</div>
					<p className='text-center text-sm font-semibold uppercase tracking-widest text-text-muted md:text-start'>
						{heroRole}
					</p>
					<h1 className='text-center text-4xl font-extrabold leading-tight md:text-start md:text-6xl'>
						{heroHeading}
					</h1>
					<p className='w-full text-center text-lg text-text-muted md:text-start'>
						{heroTagline}
					</p>
					<div className='flex w-full flex-row flex-wrap justify-center gap-x-2 overflow-x-hidden md:justify-start'>
						{visibility.projects && (
							<Button
								as='a'
								href='#projects'
								variant='primary'
								className='mt-2'
							>
								{t.hero.cta} <ArrowRight size={18} />
							</Button>
						)}
						{visibility.contact && (
							<Button
								as='a'
								href='#contact'
								variant='primary'
								className='mt-2'
							>
								{t.hero.contact_btn}{' '}
								<MessageCircleMore size={18} />
							</Button>
						)}
						{resumeHref && (
							<Button
								type='button'
								onClick={handleResumeDownload}
								variant='secondary'
								className='mt-2 cursor-pointer'
							>
								{t.hero.resume_btn} <FileDown size={18} />
							</Button>
						)}
					</div>
				</section>

				{/* ---------- About ---------- */}
				{visibility.about && (
					<section
						id='about'
						className='w-full px-6 pb-16 pt-0 md:w-1/3 md:pl-6 md:pr-12 md:pt-20'
					>
						<h2 className='mb-4 text-2xl font-bold'>
							{aboutTitle}
						</h2>
						<p className='leading-relaxed text-text-muted'>
							{aboutBody}
						</p>
						<div className='mt-10'>
							<h3 className='mb-4 text-sm font-semibold uppercase tracking-widest text-text-muted'>
								{t.about.location_title}
							</h3>
							<div className='flex flex-wrap gap-3'>
								{locationText && (
									<span className='flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm'>
										<MapPin size={18} />
										<span className='font-semibold'>
											{locationText}
										</span>
									</span>
								)}

								<span className='flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm'>
									<MonitorSmartphone size={18} />
									<span className='text-text-muted'>
										{t.about.availability_title}:{' '}
										<strong className='font-semibold'>
											{availabilityText}
										</strong>
									</span>
								</span>
							</div>
						</div>
					</section>
				)}
			</div>

			{/* ---------- Skills ---------- */}
			{visibility.skills && (
				<section
					id='skills'
					className='mx-auto max-w-6xl px-6 pb-16 md:px-12 md:py-16'
				>
					<SectionHeading
						title={t.skills.title}
						count={visibleSkills.length}
					/>
					<SkillsGrid
						skills={visibleSkills.map((skill) => ({
							id: skill.id,
							title: isEs ? skill.title_es : skill.title_en,
							icon: skill.icon,
						}))}
						previousLabel={isEs ? 'Anterior' : 'Previous'}
						nextLabel={isEs ? 'Siguiente' : 'Next'}
					/>
					{visibility.languages && (
						<LanguagesList
							title={t.languages.title}
							labels={t.languages}
							languages={visibleLanguages.map((language) => ({
								index: language.id,
								name: isEs
									? language.name_es
									: language.name_en,
								level: isEs
									? language.level_es
									: language.level_en,
								certificateFileUrl:
									language.certificate_file_url,
								certificateUrl: language.certificate_url,
								flagCode: language.flag_code,
							}))}
						/>
					)}
				</section>
			)}

			{/* ---------- Experience ---------- */}
			{visibility.experience && (
				<section
					id='experience'
					className='mx-auto max-w-6xl px-6 pb-16 md:px-12 md:py-16'
				>
					<SectionHeading
						title={t.jobs.title}
						count={visibleExperiences.length}
					/>
					<ExperienceList
						jobs={visibleExperiences.map((job) => ({
							index: job.id,
							title: isEs ? job.title_es : job.title_en,
							organization: isEs
								? job.organization_es
								: job.organization_en,
							start_date: isEs
								? job.start_date_es
								: job.start_date_en,
							end_date: isEs ? job.end_date_es : job.end_date_en,
							type: isEs ? job.type_es : job.type_en,
							list: (isEs ? job.bullets_es : job.bullets_en) || [],
							image: job.image_url,
							imageAlt: isEs
								? job.image_alt_es
								: job.image_alt_en,
							tags: job.tags || [],
						}))}
					/>
				</section>
			)}

			{/* ---------- Education ---------- */}
			{visibility.education && (
				<section
					id='education'
					className='mx-auto max-w-6xl px-6 pb-16 md:px-12 md:py-16'
				>
					<SectionHeading
						title={t.education.title}
						count={visibleEducation.length}
					/>
					<EducationList
						emptyLabel={t.education.empty}
						items={visibleEducation.map((edu) => ({
							id: edu.id,
							institution: isEs
								? edu.institution_es
								: edu.institution_en,
							degree: isEs ? edu.degree_es : edu.degree_en,
							fieldOfStudy: isEs
								? edu.field_of_study_es
								: edu.field_of_study_en,
							level: isEs ? edu.level_es : edu.level_en,
							startDate: isEs
								? edu.start_date_es
								: edu.start_date_en,
							endDate: isEs ? edu.end_date_es : edu.end_date_en,
							status: isEs ? edu.status_es : edu.status_en,
							location: isEs ? edu.location_es : edu.location_en,
							description: isEs
								? edu.description_es
								: edu.description_en,
							highlights:
								(isEs
									? edu.highlights_es
									: edu.highlights_en) || [],
							image: edu.image_url,
							imageAlt: isEs
								? edu.image_alt_es
								: edu.image_alt_en,
						}))}
					/>
				</section>
			)}

			{/* ---------- Projects ---------- */}
			{visibility.projects && (
				<section
					id='projects'
					className='mx-auto max-w-6xl px-6 pb-16 md:px-12 md:py-16'
				>
					<ProjectsGrid
						title={t.projects.title}
						previousLabel={isEs ? 'Anterior' : 'Previous'}
						nextLabel={isEs ? 'Siguiente' : 'Next'}
						projects={visibleProjects.map((project) => ({
							id: project.id,
							title: isEs ? project.title_es : project.title_en,
							description: isEs
								? project.description_es
								: project.description_en,
							image: project.image_url,
							imageAlt: isEs
								? project.image_alt_es
								: project.image_alt_en,
							logo: project.logo_url,
							logoAlt: isEs
								? project.logo_alt_es
								: project.logo_alt_en,
							organization: isEs
								? project.organization_es
								: project.organization_en,
							tags: project.tags || [],
							live_url: project.live_url,
							repo_url: project.repo_url,
							galleryCount: (project.gallery_images || []).length,
							hasVideo: Boolean(project.video_url),
							hasDocument: Boolean(project.document_url),
							viewDetailsLabel: t.projects.viewDetails,
							liveDemoLabel: t.projects.liveDemo,
							sourceCodeLabel: t.projects.sourceCode,
						}))}
					/>
				</section>
			)}

			{/* ---------- Certificates ---------- */}
			{visibility.certificates && (
				<section
					id='certificates'
					className='mx-auto max-w-6xl px-6 pb-16 md:px-12 md:py-16'
				>
					<CertificatesGrid
						previousLabel={isEs ? 'Anterior' : 'Previous'}
						nextLabel={isEs ? 'Siguiente' : 'Next'}
						certificates={visibleCertificates.map((cert) => ({
							id: cert.id,
							title: isEs ? cert.title_es : cert.title_en,
							issuer: isEs ? cert.issuer_es : cert.issuer_en,
							issueDate: isEs
								? cert.issue_date_es
								: cert.issue_date_en,
							expiryDate: isEs
								? cert.expiry_date_es
								: cert.expiry_date_en,
							credentialId: cert.credential_id,
							description: isEs
								? cert.description_es
								: cert.description_en,
							image: cert.image_url,
							imageAlt: isEs
								? cert.image_alt_es
								: cert.image_alt_en,
							pdfUrl: cert.pdf_url,
							credentialUrl: cert.credential_url,
							tags: cert.tags || [],
						}))}
						labels={t.certificates}
					/>
				</section>
			)}

			{/* ---------- Contact / Footer ---------- */}
			<Footer />
		</div>
	);
}
