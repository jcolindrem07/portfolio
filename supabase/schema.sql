-- ============================================================================
-- Portfolio Supabase Schema, RLS Policies, Storage Bucket & Initial Seed Data
-- Run this script in the Supabase SQL Editor.
-- Safe to re-run: uses IF NOT EXISTS and ON CONFLICT DO NOTHING.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper trigger to automatically keep updated_at current
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
	NEW.updated_at = timezone('utc', now());
	RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. Site Profile (Personal info, Hero, About, Resume PDFs, Contact info)
-- Single-row table (id = 1)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_profile (
	id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
	simple_name text NOT NULL DEFAULT '',
	full_name text NOT NULL DEFAULT '',
	first_name text NOT NULL DEFAULT '',
	initials_sm text NOT NULL DEFAULT '',
	initials_full text NOT NULL DEFAULT '',
	page_title_en text NOT NULL DEFAULT '',
	page_title_es text NOT NULL DEFAULT '',
	profile_image_url text NOT NULL DEFAULT '',

	role_en text NOT NULL DEFAULT '',
	role_es text NOT NULL DEFAULT '',
	hero_heading_en text NOT NULL DEFAULT '',
	hero_heading_es text NOT NULL DEFAULT '',
	tagline_en text NOT NULL DEFAULT '',
	tagline_es text NOT NULL DEFAULT '',

	about_title_en text NOT NULL DEFAULT '',
	about_title_es text NOT NULL DEFAULT '',
	about_body_en text NOT NULL DEFAULT '',
	about_body_es text NOT NULL DEFAULT '',
	location_en text NOT NULL DEFAULT '',
	location_es text NOT NULL DEFAULT '',
	availability_en text NOT NULL DEFAULT '',
	availability_es text NOT NULL DEFAULT '',

	resume_en_url text NOT NULL DEFAULT '',
	resume_es_url text NOT NULL DEFAULT '',

	contact_title_en text NOT NULL DEFAULT '',
	contact_title_es text NOT NULL DEFAULT '',
	contact_body_en text NOT NULL DEFAULT '',
	contact_body_es text NOT NULL DEFAULT '',
	email text NOT NULL DEFAULT '',
	phone text NOT NULL DEFAULT '',
	whatsapp_link text NOT NULL DEFAULT '',
	linkedin_handle text NOT NULL DEFAULT '',
	linkedin_url text NOT NULL DEFAULT '',
	github_handle text NOT NULL DEFAULT '',
	github_url text NOT NULL DEFAULT '',
	section_visibility jsonb NOT NULL DEFAULT '{"about":true,"skills":true,"languages":true,"experience":true,"education":true,"projects":true,"certificates":true,"contact":true}'::jsonb,

	created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
	updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.site_profile
	ADD COLUMN IF NOT EXISTS page_title_en text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS page_title_es text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS profile_image_url text NOT NULL DEFAULT '',
	ADD COLUMN IF NOT EXISTS section_visibility jsonb NOT NULL DEFAULT '{"about":true,"skills":true,"languages":true,"experience":true,"education":true,"projects":true,"certificates":true,"contact":true}'::jsonb;

DROP TRIGGER IF EXISTS trg_site_profile_updated_at ON public.site_profile;
CREATE TRIGGER trg_site_profile_updated_at
	BEFORE UPDATE ON public.site_profile
	FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Technologies / Skills
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	sort_order integer NOT NULL DEFAULT 0,
	is_visible boolean NOT NULL DEFAULT true,
	title_en text NOT NULL,
	title_es text NOT NULL,
	icon text NOT NULL,
	created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
	updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_skills_updated_at ON public.skills;
CREATE TRIGGER trg_skills_updated_at
	BEFORE UPDATE ON public.skills
	FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Spoken Languages
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.languages (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	sort_order integer NOT NULL DEFAULT 0,
	is_visible boolean NOT NULL DEFAULT true,
	name_en text NOT NULL,
	name_es text NOT NULL,
	level_en text NOT NULL,
	level_es text NOT NULL,
	certificate_file_url text DEFAULT '',
	certificate_url text DEFAULT '',
	flag_code text DEFAULT '',
	created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
	updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.languages
	ADD COLUMN IF NOT EXISTS certificate_file_url text DEFAULT '',
	ADD COLUMN IF NOT EXISTS certificate_url text DEFAULT '',
	ADD COLUMN IF NOT EXISTS flag_code text DEFAULT '';

DROP TRIGGER IF EXISTS trg_languages_updated_at ON public.languages;
CREATE TRIGGER trg_languages_updated_at
	BEFORE UPDATE ON public.languages
	FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Professional Experience
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experiences (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	sort_order integer NOT NULL DEFAULT 0,
	is_visible boolean NOT NULL DEFAULT true,
	title_en text NOT NULL,
	title_es text NOT NULL,
	organization_en text NOT NULL,
	organization_es text NOT NULL,
	start_date_en text NOT NULL,
	start_date_es text NOT NULL,
	end_date_en text NOT NULL,
	end_date_es text NOT NULL,
	type_en text NOT NULL,
	type_es text NOT NULL,
	bullets_en text[] NOT NULL DEFAULT '{}',
	bullets_es text[] NOT NULL DEFAULT '{}',
	image_url text DEFAULT '',
	image_alt_en text DEFAULT '',
	image_alt_es text DEFAULT '',
	tags text[] NOT NULL DEFAULT '{}',
	created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
	updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_experiences_updated_at ON public.experiences;
CREATE TRIGGER trg_experiences_updated_at
	BEFORE UPDATE ON public.experiences
	FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Projects
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	sort_order integer NOT NULL DEFAULT 0,
	is_visible boolean NOT NULL DEFAULT true,
	title_en text NOT NULL,
	title_es text NOT NULL,
	description_en text NOT NULL,
	description_es text NOT NULL,
	detailed_description_en text DEFAULT '',
	detailed_description_es text DEFAULT '',
	bullets_en text[] NOT NULL DEFAULT '{}',
	bullets_es text[] NOT NULL DEFAULT '{}',
	organization_en text DEFAULT '',
	organization_es text DEFAULT '',
	image_url text DEFAULT '',
	image_alt_en text DEFAULT '',
	image_alt_es text DEFAULT '',
	logo_url text DEFAULT '',
	logo_alt_en text DEFAULT '',
	logo_alt_es text DEFAULT '',
	tags text[] NOT NULL DEFAULT '{}',
	live_url text DEFAULT '',
	repo_url text DEFAULT '',
	gallery_images text[] NOT NULL DEFAULT '{}',
	video_url text DEFAULT '',
	document_url text DEFAULT '',
	document_name text DEFAULT '',
	created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
	updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.projects
	ADD COLUMN IF NOT EXISTS gallery_images text[] NOT NULL DEFAULT '{}',
	ADD COLUMN IF NOT EXISTS video_url text DEFAULT '',
	ADD COLUMN IF NOT EXISTS document_url text DEFAULT '',
	ADD COLUMN IF NOT EXISTS document_name text DEFAULT '';

ALTER TABLE public.projects
	DROP CONSTRAINT IF EXISTS projects_gallery_max_10;
ALTER TABLE public.projects
	ADD CONSTRAINT projects_gallery_max_10 CHECK (cardinality(gallery_images) <= 10);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
	BEFORE UPDATE ON public.projects
	FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Certificates (New Section)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificates (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	sort_order integer NOT NULL DEFAULT 0,
	is_visible boolean NOT NULL DEFAULT true,
	title_en text NOT NULL,
	title_es text NOT NULL,
	issuer_en text NOT NULL,
	issuer_es text NOT NULL,
	issue_date_en text DEFAULT '',
	issue_date_es text DEFAULT '',
	expiry_date_en text DEFAULT '',
	expiry_date_es text DEFAULT '',
	credential_id text DEFAULT '',
	description_en text DEFAULT '',
	description_es text DEFAULT '',
	image_url text DEFAULT '',
	image_alt_en text DEFAULT '',
	image_alt_es text DEFAULT '',
	pdf_url text DEFAULT '',
	credential_url text DEFAULT '',
	tags text[] NOT NULL DEFAULT '{}',
	created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
	updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
	BEFORE UPDATE ON public.certificates
	FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Education (Academic Studies: High School, University, etc.)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	sort_order integer NOT NULL DEFAULT 0,
	is_visible boolean NOT NULL DEFAULT true,
	institution_en text NOT NULL,
	institution_es text NOT NULL,
	degree_en text NOT NULL,
	degree_es text NOT NULL,
	field_of_study_en text DEFAULT '',
	field_of_study_es text DEFAULT '',
	level_en text DEFAULT '',
	level_es text DEFAULT '',
	start_date_en text DEFAULT '',
	start_date_es text DEFAULT '',
	end_date_en text DEFAULT '',
	end_date_es text DEFAULT '',
	status_en text DEFAULT '',
	status_es text DEFAULT '',
	location_en text DEFAULT '',
	location_es text DEFAULT '',
	description_en text DEFAULT '',
	description_es text DEFAULT '',
	highlights_en text[] NOT NULL DEFAULT '{}',
	highlights_es text[] NOT NULL DEFAULT '{}',
	image_url text DEFAULT '',
	image_alt_en text DEFAULT '',
	image_alt_es text DEFAULT '',
	created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
	updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_education_updated_at ON public.education;
CREATE TRIGGER trg_education_updated_at
	BEFORE UPDATE ON public.education
	FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Table Grants & Row Level Security (RLS)
-- Public (anon): read-only access to visible items + site_profile
-- Authenticated: full CRUD access (for the registered admin user)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON TABLE
	public.site_profile,
	public.skills,
	public.languages,
	public.experiences,
	public.projects,
	public.certificates,
	public.education
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
	public.site_profile,
	public.skills,
	public.languages,
	public.experiences,
	public.projects,
	public.certificates,
	public.education
TO authenticated;

GRANT ALL ON TABLE
	public.site_profile,
	public.skills,
	public.languages,
	public.experiences,
	public.projects,
	public.certificates,
	public.education
TO service_role;

ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;

-- site_profile policies
DROP POLICY IF EXISTS "Public read site_profile" ON public.site_profile;
CREATE POLICY "Public read site_profile"
	ON public.site_profile FOR SELECT
	TO anon, authenticated
	USING (true);

DROP POLICY IF EXISTS "Authenticated manage site_profile" ON public.site_profile;
CREATE POLICY "Authenticated manage site_profile"
	ON public.site_profile FOR ALL
	TO authenticated
	USING (true)
	WITH CHECK (true);

-- skills policies
DROP POLICY IF EXISTS "Public read visible skills" ON public.skills;
CREATE POLICY "Public read visible skills"
	ON public.skills FOR SELECT
	TO anon
	USING (is_visible = true);

DROP POLICY IF EXISTS "Authenticated manage skills" ON public.skills;
CREATE POLICY "Authenticated manage skills"
	ON public.skills FOR ALL
	TO authenticated
	USING (true)
	WITH CHECK (true);

-- languages policies
DROP POLICY IF EXISTS "Public read visible languages" ON public.languages;
CREATE POLICY "Public read visible languages"
	ON public.languages FOR SELECT
	TO anon
	USING (is_visible = true);

DROP POLICY IF EXISTS "Authenticated manage languages" ON public.languages;
CREATE POLICY "Authenticated manage languages"
	ON public.languages FOR ALL
	TO authenticated
	USING (true)
	WITH CHECK (true);

-- experiences policies
DROP POLICY IF EXISTS "Public read visible experiences" ON public.experiences;
CREATE POLICY "Public read visible experiences"
	ON public.experiences FOR SELECT
	TO anon
	USING (is_visible = true);

DROP POLICY IF EXISTS "Authenticated manage experiences" ON public.experiences;
CREATE POLICY "Authenticated manage experiences"
	ON public.experiences FOR ALL
	TO authenticated
	USING (true)
	WITH CHECK (true);

-- projects policies
DROP POLICY IF EXISTS "Public read visible projects" ON public.projects;
CREATE POLICY "Public read visible projects"
	ON public.projects FOR SELECT
	TO anon
	USING (is_visible = true);

DROP POLICY IF EXISTS "Authenticated manage projects" ON public.projects;
CREATE POLICY "Authenticated manage projects"
	ON public.projects FOR ALL
	TO authenticated
	USING (true)
	WITH CHECK (true);

-- certificates policies
DROP POLICY IF EXISTS "Public read visible certificates" ON public.certificates;
CREATE POLICY "Public read visible certificates"
	ON public.certificates FOR SELECT
	TO anon
	USING (is_visible = true);

DROP POLICY IF EXISTS "Authenticated manage certificates" ON public.certificates;
CREATE POLICY "Authenticated manage certificates"
	ON public.certificates FOR ALL
	TO authenticated
	USING (true)
	WITH CHECK (true);

-- education policies
DROP POLICY IF EXISTS "Public read visible education" ON public.education;
CREATE POLICY "Public read visible education"
	ON public.education FOR SELECT
	TO anon
	USING (is_visible = true);

DROP POLICY IF EXISTS "Authenticated manage education" ON public.education;
CREATE POLICY "Authenticated manage education"
	ON public.education FOR ALL
	TO authenticated
	USING (true)
	WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- Storage Bucket for Resumes, Images, Logos & Certificate Attachments
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('portfolio-assets', 'portfolio-assets', true, 52428800)
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 52428800;

DROP POLICY IF EXISTS "Public read portfolio assets" ON storage.objects;
CREATE POLICY "Public read portfolio assets"
	ON storage.objects FOR SELECT
	TO anon, authenticated
	USING (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Authenticated upload portfolio assets" ON storage.objects;
CREATE POLICY "Authenticated upload portfolio assets"
	ON storage.objects FOR INSERT
	TO authenticated
	WITH CHECK (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Authenticated update portfolio assets" ON storage.objects;
CREATE POLICY "Authenticated update portfolio assets"
	ON storage.objects FOR UPDATE
	TO authenticated
	USING (bucket_id = 'portfolio-assets')
	WITH CHECK (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Authenticated delete portfolio assets" ON storage.objects;
CREATE POLICY "Authenticated delete portfolio assets"
	ON storage.objects FOR DELETE
	TO authenticated
	USING (bucket_id = 'portfolio-assets');

-- ============================================================================
-- Seed Data: Current Portfolio Content
-- ============================================================================

INSERT INTO public.site_profile (
	id,
	simple_name,
	full_name,
	first_name,
	initials_sm,
	initials_full,
	page_title_en,
	page_title_es,
	profile_image_url,
	role_en,
	role_es,
	hero_heading_en,
	hero_heading_es,
	tagline_en,
	tagline_es,
	about_title_en,
	about_title_es,
	about_body_en,
	about_body_es,
	location_en,
	location_es,
	availability_en,
	availability_es,
	resume_en_url,
	resume_es_url,
	contact_title_en,
	contact_title_es,
	contact_body_en,
	contact_body_es,
	email,
	phone,
	whatsapp_link,
	linkedin_handle,
	linkedin_url,
	github_handle,
	github_url
)
VALUES (
	1,
	'Joseph Colindres',
	'Joseph Arnaldo Colindres Molina',
	'Joseph',
	'JC',
	'JACM',
	'Joseph Colindres | Frontend & Web Developer',
	'Joseph Colindres | Desarrollador Frontend y Web',
	'',
	'Software Developer',
	'Desarrollador de Software',
	'Hi, I''m Joseph Colindres.',
	'Hola, soy Joseph Colindres.',
	'Systems engineer with experience building web applications and software quality assurance (QA).',
	'Ingeniero en sistemas con experiencia en el desarrollo de aplicaciones web y aseguramiento de calidad de software (QA).',
	'About Me',
	'Sobre mí',
	'Systems Engineer with experience in web application development and software quality assurance (QA), including Front-End development and test automation as a Junior SDET. Experienced in working with technologies such as Angular, React, Next.js, and TypeScript, as well as designing and executing automated tests using Playwright and the BDD (Behavior-Driven Development) approach. Knowledgeable in databases, Agile methodologies, and CI/CD processes. Additional background in technical support and bilingual customer service, with a B2 level of English proficiency.',
	'Ingeniero en Sistemas con experiencia en desarrollo de aplicaciones web y aseguramiento de calidad de software (QA), incluyendo desarrollo Front-End y automatización de pruebas en el rol de SDET Jr. Experiencia trabajando con tecnologías como Angular, React, Next.js y TypeScript, así como en diseño y ejecución de pruebas automatizadas con Playwright bajo el enfoque BDD. Conocimientos en bases de datos, metodologías ágiles y procesos de CI/CD. Trayectoria complementaria en soporte técnico y servicio al cliente bilingüe, con nivel de inglés B2.',
	'Tegucigalpa, Honduras',
	'Tegucigalpa, Honduras',
	'Remote / On-site',
	'Remoto / Presencial',
	'./resume/resume-en.pdf',
	'./resume/resume-es.pdf',
	'Get in touch',
	'Contáctame',
	'Available for full-time software engineering roles and web development projects.',
	'Disponible para roles a tiempo completo de desarrollo de software y proyectos de desarrollo web.',
	'jcolindrem07@outlook.es',
	'+504 8804-4372',
	'https://wa.me/50488044372',
	'joseph-colindres',
	'https://www.linkedin.com/in/joseph-colindres',
	'jcolindrem07',
	'https://github.com/jcolindrem07'
)
ON CONFLICT (id) DO NOTHING;

UPDATE public.site_profile
SET
	page_title_en = CASE WHEN COALESCE(page_title_en, '') = '' THEN 'Joseph Colindres | Frontend & Web Developer' ELSE page_title_en END,
	page_title_es = CASE WHEN COALESCE(page_title_es, '') = '' THEN 'Joseph Colindres | Desarrollador Frontend y Web' ELSE page_title_es END
WHERE id = 1;

-- Seed Skills (Technologies)
INSERT INTO public.skills (id, sort_order, is_visible, title_en, title_es, icon)
VALUES
	('11111111-1111-4111-8111-000000000001', 1, true, 'JavaScript', 'JavaScript', 'javascript'),
	('11111111-1111-4111-8111-000000000002', 2, true, 'TypeScript', 'TypeScript', 'typescript'),
	('11111111-1111-4111-8111-000000000003', 3, true, 'Java', 'Java', 'java'),
	('11111111-1111-4111-8111-000000000004', 4, true, 'Python', 'Python', 'python'),
	('11111111-1111-4111-8111-000000000005', 5, true, 'HTML 5', 'HTML 5', 'html5'),
	('11111111-1111-4111-8111-000000000006', 6, true, 'CSS 3', 'CSS 3', 'css3'),
	('11111111-1111-4111-8111-000000000007', 7, true, 'TailwindCSS', 'TailwindCSS', 'tailwindcss'),
	('11111111-1111-4111-8111-000000000008', 8, true, 'BootStrap', 'BootStrap', 'bootstrap'),
	('11111111-1111-4111-8111-000000000009', 9, true, 'Angular', 'Angular', 'angular'),
	('11111111-1111-4111-8111-000000000010', 10, true, 'React', 'React', 'react'),
	('11111111-1111-4111-8111-000000000011', 11, true, 'NodeJS', 'NodeJS', 'nodejs'),
	('11111111-1111-4111-8111-000000000012', 12, true, 'PostgreSQL', 'PostgreSQL', 'postgresql'),
	('11111111-1111-4111-8111-000000000013', 13, true, 'MySQL', 'MySQL', 'mysql'),
	('11111111-1111-4111-8111-000000000014', 14, true, 'Git/Github', 'Git/Github', 'git'),
	('11111111-1111-4111-8111-000000000015', 15, true, 'Postman', 'Postman', 'postman'),
	('11111111-1111-4111-8111-000000000016', 16, true, 'Jira', 'Jira', 'jira'),
	('11111111-1111-4111-8111-000000000017', 17, true, 'Playwright', 'Playwright', 'playwright'),
	('11111111-1111-4111-8111-000000000018', 18, true, 'Vercel', 'Vercel', 'vercel'),
	('11111111-1111-4111-8111-000000000019', 19, true, 'Next.js', 'Next.js', 'nextjs'),
	('11111111-1111-4111-8111-000000000020', 20, true, 'Neon', 'Neon', 'neon'),
	('11111111-1111-4111-8111-000000000021', 21, true, 'DrizzleORM', 'DrizzleORM', 'drizzle')
ON CONFLICT (id) DO NOTHING;

-- Seed Spoken Languages
INSERT INTO public.languages (id, sort_order, is_visible, name_en, name_es, level_en, level_es, flag_code)
VALUES
	('22222222-2222-4222-8222-000000000001', 1, true, 'Spanish', 'Español', 'Native', 'Nativo', 'ES'),
	('22222222-2222-4222-8222-000000000002', 2, true, 'English', 'Inglés', 'B2', 'B2', 'US')
ON CONFLICT (id) DO NOTHING;

UPDATE public.languages SET flag_code = 'ES' WHERE id = '22222222-2222-4222-8222-000000000001' AND COALESCE(flag_code, '') = '';
UPDATE public.languages SET flag_code = 'US' WHERE id = '22222222-2222-4222-8222-000000000002' AND COALESCE(flag_code, '') = '';

-- Seed Experience
INSERT INTO public.experiences (
	id,
	sort_order,
	is_visible,
	title_en,
	title_es,
	organization_en,
	organization_es,
	start_date_en,
	start_date_es,
	end_date_en,
	end_date_es,
	type_en,
	type_es,
	bullets_en,
	bullets_es,
	image_url,
	image_alt_en,
	image_alt_es,
	tags
)
VALUES
	(
		'33333333-3333-4333-8333-000000000001',
		1,
		true,
		'Junior SDET',
		'SDET Jr.',
		'Under Control',
		'Under Control',
		'September 2026',
		'Septiembre 2026',
		'Present',
		'Actualidad',
		'Full-time job',
		'Trabajo a tiempo completo',
		ARRAY[
			'Design, develop, and execute automated tests using Playwright and the BDD (Behavior-Driven Development) approach.',
			'Develop web applications using Next.js and TypeScript, integrating PostgreSQL databases through Neon and Drizzle ORM.',
			'Configure and automate Continuous Integration and Continuous Deployment (CI/CD) workflows using GitHub Actions and Vercel.'
		],
		ARRAY[
			'Diseño, desarrollo y ejecución de pruebas automatizadas utilizando Playwright bajo el enfoque BDD (Behavior-Driven Development).',
			'Desarrollo de aplicaciones web utilizando Next.js y TypeScript, con integración de bases de datos PostgreSQL mediante Neon y Drizzle ORM.',
			'Configuración y automatización de flujos de integración y despliegue continuo (CI/CD) utilizando GitHub Actions y Vercel.'
		],
		'./images/logos/under-control-logo.webp',
		'Under Control logo',
		'Logo Under Control',
		ARRAY['QA', 'Playwright', 'Next.js', 'PostgreSQL', 'Neon', 'Drizzle', 'Typescript']
	),
	(
		'33333333-3333-4333-8333-000000000002',
		2,
		true,
		'Front-End Developer',
		'Desarrollador Front-End',
		'UNAH',
		'UNAH',
		'March 2026',
		'Marzo 2026',
		'August 2026',
		'Agosto 2026',
		'Internship',
		'Práctica profesional',
		ARRAY[
			'Design of modern, interactive, and responsive user interfaces.',
			'Development and implementation of reusable, modular components, optimizing client-side performance and load times.',
			'Consuming REST APIs to handle large volumes of data.',
			'Technical coordination and guidance for the Front-End team, issue resolution, and collaborative workflows.'
		],
		ARRAY[
			'Diseño de interfaces de usuario modernas, interactivas y responsivas',
			'Desarrollo e implentación de componentes modulares reutilizables y optimización del rendimiento y tiempos de carga en el cliente.',
			'Consumo de REST APIs gestionando grandes volúmenes de datos.',
			'Coordinación y orientación técnica del equipo de Front-End, resolución de incidencias y flujos de trabajo colaborativos.'
		],
		'./images/logos/UNAH-version-horizontal.png',
		'UNAH logo',
		'Logo UNAH',
		ARRAY['Angular', 'TypeScript', 'Material Design', 'Rest APIs']
	)
ON CONFLICT (id) DO NOTHING;

-- Seed Projects
INSERT INTO public.projects (
	id,
	sort_order,
	is_visible,
	title_en,
	title_es,
	description_en,
	description_es,
	detailed_description_en,
	detailed_description_es,
	bullets_en,
	bullets_es,
	organization_en,
	organization_es,
	image_url,
	image_alt_en,
	image_alt_es,
	tags
)
VALUES
	(
		'44444444-4444-4444-8444-000000000001',
		1,
		true,
		'Academic Management System Modernization',
		'Modernización de Sistema de Gestión Académica',
		'Technology upgrade and redesign of the university''s institutional academic management system.',
		'Actualización tecnológica y rediseño del sistema institucional de gestión académica de la universidad.',
		'Migration and modernization of the academic management system (Registro V5), participating in the development and Front-End coordination in Angular for the redesign of user interfaces and the implementation of new functionalities using current web technologies.',
		'Migración y modernización del sistema de gestión académica (Registro V5), participando en el desarrollo y la coordinación del Front-End en Angular para el rediseño de interfaces de usuario y la implementación de nuevas funcionalidades con tecnologías web actuales.',
		ARRAY[
			'Modular Front-End architecture built around reusable components in Angular 21, maximizing maintainability and visual consistency across all system flows.',
			'Structured with TypeScript under strict typing, dependency injection, and decoupled interfaces to ensure stability and scalability in complex business logic.',
			'Centralized HTTP communication layer via Angular services for REST API consumption, uniform error handling, and optimized asynchronous requests.',
			'Responsive and accessible design system implemented with Material Design.',
			'Performed functional and component testing to validate module behavior and ensure proper functionality before handing off code to the testing team.',
			'Technical coordination and guidance for the Front-End team, issue resolution, and collaborative workflows.'
		],
		ARRAY[
			'Arquitectura Front-End modular orientada a componentes reutilizables en Angular 21, maximizando la mantenibilidad y consistencia visual en todos los flujos del sistema.',
			'Estructuración con TypeScript bajo tipado estricto, inyección de dependencias e interfaces desacopladas para garantizar estabilidad y escalabilidad en lógica de negocio compleja.',
			'Capa de comunicación HTTP centralizada mediante servicios Angular para el consumo de APIs REST, manejo uniforme de errores y optimización de peticiones asíncronas.',
			'Sistema de diseño responsivo y accesible implementado con Material Design.',
			'Ejecución de pruebas funcionales y de componentes para validar el comportamiento de los módulos y garantizar su correcto funcionamiento antes de su entrega al equipo de testing.',
			'Coordinación y orientación técnica del equipo de Front-End, resolución de incidencias y flujos de trabajo colaborativos.'
		],
		'Executive Directorate of Technology Management (DEGT) - UNAH',
		'Dirección Ejecutiva de Gestión de Tecnología (DEGT) - UNAH',
		'./images/projects/gestion-academica-unah.jpg',
		'Screenshot of the Academic Management System login',
		'Captura de pantalla del login del Sistema de Gestión Académica',
		ARRAY['Angular', 'TypeScript', 'Material Design', 'Rest APIs']
	),
	(
		'44444444-4444-4444-8444-000000000002',
		2,
		true,
		'Inventory Management System',
		'Sistema de Inventario',
		'Front-End for a web-based inventory management system for the Physics Department, built with React and integrated with a Python and PostgreSQL backend.',
		'Front-End para un sistema web de inventario del Departamento de Física, desarrollado con React e integrado con un backend en Python y PostgreSQL.',
		'Developed the Front-End of a web-based inventory management system for the Physics Department at UNAH. Integrated the React Front-End with Python backend services. Delivered the application for institutional use and future maintenance.',
		'Desarrollo de Front-End para un sistema web de inventario, trabajando bajo una metodología ágil con sprints de dos semanas y utilizando roles SCRUM (Product Owner y Scrum Máster); Integración del Front-End con un backend desarrollado en Python y base de datos PostgreSQL, culminando con la entrega del proyecto al departamento para garantizar su continuidad y futuras mejoras.',
		ARRAY[
			'Front-End built with ReactJS.',
			'Relational database design using PostgreSQL.',
			'Integration of the Front-End with a backend developed in Python.',
			'SCRUM implementation with two-week sprints.',
			'Requirements gathering and follow-up with the client.'
		],
		ARRAY[
			'Front-End en ReactJS.',
			'Diseño de base de datos relacional usando PostgreSQL.',
			'Integración del Front-End con Backend desarrollado en Python.',
			'Implementación de SCRUM con sprints de dos semanas.',
			'Levantamiento y seguimiento de requisitos con el cliente.'
		],
		'Physics Department - UNAH',
		'Departamento de Física - UNAH',
		'./images/projects/physistock.png',
		'Screenshot of the Inventory Management System login',
		'Captura de pantalla del login del Sistema Gestor de Inventario',
		ARRAY['React', 'Python', 'PostgreSQL', 'SCRUM']
	)
ON CONFLICT (id) DO NOTHING;
