import { supabase, isSupabaseConfigured } from './supabase';
import {
	SIMPLE_NAME,
	FULL_NAME,
	FIRST_NAME,
	INITIALS_SM,
	INITIALS_FULL,
	contact_info,
} from '../assets/data/contact';
import { skills as staticSkills, languages as staticLanguages } from '../assets/data/skills';
import { experience as staticExperience } from '../assets/data/experience';
import { projects as staticProjects } from '../assets/data/projects';
import { translations } from '../lang/translations';

export const DEFAULT_PORTFOLIO_DATA = {
	profile: {
		id: 1,
		simple_name: SIMPLE_NAME,
		full_name: FULL_NAME,
		first_name: FIRST_NAME,
		initials_sm: INITIALS_SM,
		initials_full: INITIALS_FULL,
		role_en: translations.en.hero.role,
		role_es: translations.es.hero.role,
		hero_heading_en: translations.en.hero.heading,
		hero_heading_es: translations.es.hero.heading,
		tagline_en: translations.en.hero.tagline,
		tagline_es: translations.es.hero.tagline,
		about_title_en: translations.en.about.title,
		about_title_es: translations.es.about.title,
		about_body_en: translations.en.about.body,
		about_body_es: translations.es.about.body,
		location_en: contact_info.location,
		location_es: contact_info.location,
		availability_en: translations.en.about.availability,
		availability_es: translations.es.about.availability,
		resume_en_url: './resume/resume-en.pdf',
		resume_es_url: './resume/resume-es.pdf',
		contact_title_en: translations.en.contact.title,
		contact_title_es: translations.es.contact.title,
		contact_body_en: translations.en.contact.body,
		contact_body_es: translations.es.contact.body,
		email: contact_info.email,
		phone: contact_info.phone,
		whatsapp_link: contact_info.whatsapp_link,
		linkedin_handle: contact_info.linkedin_handle,
		linkedin_url: contact_info.linkedin_url,
		github_handle: contact_info.github_handle,
		github_url: contact_info.github_url,
	},
	skills: staticSkills.map((item, idx) => ({
		id: `fallback-skill-${item.index}`,
		sort_order: idx + 1,
		is_visible: item.isVisible,
		title_en: item.title.en,
		title_es: item.title.es,
		icon: item.icon,
	})),
	languages: staticLanguages.map((item, idx) => ({
		id: `fallback-lang-${item.index}`,
		sort_order: idx + 1,
		is_visible: true,
		name_en: item.name.en,
		name_es: item.name.es,
		level_en: item.level.en,
		level_es: item.level.es,
		certificate_file_url: '',
		certificate_url: '',
		flag_code: item.name.en === 'Spanish' ? 'ES' : item.name.en === 'English' ? 'US' : '',
	})),
	experiences: staticExperience.map((item, idx) => ({
		id: `fallback-exp-${item.index}`,
		sort_order: idx + 1,
		is_visible: item.isVisible,
		title_en: item.title.en,
		title_es: item.title.es,
		organization_en: item.organization.en,
		organization_es: item.organization.es,
		start_date_en: item.start_date.en,
		start_date_es: item.start_date.es,
		end_date_en: item.end_date.en,
		end_date_es: item.end_date.es,
		type_en: item.type.en,
		type_es: item.type.es,
		bullets_en: item.list.en,
		bullets_es: item.list.es,
		image_url: item.image || '',
		image_alt_en: item.imageAlt?.en || '',
		image_alt_es: item.imageAlt?.es || '',
		tags: item.tags || [],
	})),
	projects: staticProjects.map((item, idx) => ({
		id: `fallback-proj-${item.index}`,
		sort_order: idx + 1,
		is_visible: item.isVisible,
		title_en: item.title.en,
		title_es: item.title.es,
		description_en: item.description.en,
		description_es: item.description.es,
		detailed_description_en: item.detailed_description?.en || '',
		detailed_description_es: item.detailed_description?.es || '',
		bullets_en: item.bulleted_list?.en || [],
		bullets_es: item.bulleted_list?.es || [],
		organization_en: item.organization?.en || '',
		organization_es: item.organization?.es || '',
		image_url: item.image || '',
		image_alt_en: item.imageAlt?.en || '',
		image_alt_es: item.imageAlt?.es || '',
		logo_url: item.logo || '',
		logo_alt_en: item.logoAlt?.en || '',
		logo_alt_es: item.logoAlt?.es || '',
		tags: item.tags || [],
		live_url: '',
		repo_url: '',
		gallery_images: [],
		video_url: '',
		document_url: '',
		document_name: '',
	})),
	certificates: [],
};

export async function fetchPortfolioData({ includeHidden = false } = {}) {
	if (!isSupabaseConfigured || !supabase) {
		return {
			data: DEFAULT_PORTFOLIO_DATA,
			isFallback: true,
			error: null,
		};
	}

	try {
		let skillsQuery = supabase
			.from('skills')
			.select('*')
			.order('sort_order', { ascending: true });
		let languagesQuery = supabase
			.from('languages')
			.select('*')
			.order('sort_order', { ascending: true });
		let experiencesQuery = supabase
			.from('experiences')
			.select('*')
			.order('sort_order', { ascending: true });
		let projectsQuery = supabase
			.from('projects')
			.select('*')
			.order('sort_order', { ascending: true });
		let certificatesQuery = supabase
			.from('certificates')
			.select('*')
			.order('sort_order', { ascending: true });

		if (!includeHidden) {
			skillsQuery = skillsQuery.eq('is_visible', true);
			languagesQuery = languagesQuery.eq('is_visible', true);
			experiencesQuery = experiencesQuery.eq('is_visible', true);
			projectsQuery = projectsQuery.eq('is_visible', true);
			certificatesQuery = certificatesQuery.eq('is_visible', true);
		}

		const [
			profileRes,
			skillsRes,
			languagesRes,
			experiencesRes,
			projectsRes,
			certificatesRes,
		] = await Promise.all([
			supabase.from('site_profile').select('*').eq('id', 1).maybeSingle(),
			skillsQuery,
			languagesQuery,
			experiencesQuery,
			projectsQuery,
			certificatesQuery,
		]);

		const firstError =
			profileRes.error ||
			skillsRes.error ||
			languagesRes.error ||
			experiencesRes.error ||
			projectsRes.error ||
			certificatesRes.error;

		if (firstError) {
			return {
				data: DEFAULT_PORTFOLIO_DATA,
				isFallback: true,
				error: firstError,
			};
		}

		return {
			data: {
				profile: profileRes.data || DEFAULT_PORTFOLIO_DATA.profile,
				skills: skillsRes.data || [],
				languages: languagesRes.data || [],
				experiences: experiencesRes.data || [],
				projects: projectsRes.data || [],
				certificates: certificatesRes.data || [],
			},
			isFallback: false,
			error: null,
		};
	} catch (error) {
		return {
			data: DEFAULT_PORTFOLIO_DATA,
			isFallback: true,
			error,
		};
	}
}
