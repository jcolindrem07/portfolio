import { useId } from 'react';

export function Monogram({ className = 'h-10 w-10', label = 'Monogram JC' }) {
	const uid = useId().replace(/:/g, '');
	const pathId = `monogram-path-${uid}`;
	const filterId = `monogram-warp-${uid}`;

	return (
		<svg
			viewBox='0 0 240 240'
			role='img'
			aria-label={label}
			xmlns='http://www.w3.org/2000/svg'
			className={className}
			style={{ fontFamily: "'Montserrat', sans-serif" }}
		>
			<defs>
				<path
					id={pathId}
					d='M 120,25 A 95,95 0 1,1 119.9,25 Z'
					fill='none'
				/>
				<filter
					id={filterId}
					x='-15%'
					y='-15%'
					width='130%'
					height='130%'
				>
					<feTurbulence
						type='fractalNoise'
						baseFrequency='0.012'
						numOctaves='2'
						seed='42'
						result='noise'
					/>
					<feDisplacementMap
						in='SourceGraphic'
						in2='noise'
						scale='0'
						xChannelSelector='R'
						yChannelSelector='G'
					/>
				</filter>
			</defs>

			<g filter={`url(#${filterId})`}>
				<circle
					cx='120'
					cy='120'
					r='108'
					fill='none'
					stroke='currentColor'
					strokeWidth='2.5'
				/>

				<text fill='currentColor'>
					<textPath href={`#${pathId}`} startOffset='0%'>
						||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//||-//
					</textPath>
				</text>

				<circle
					cx='120'
					cy='120'
					r='82'
					fill='none'
					stroke='currentColor'
					strokeWidth='1.25'
					strokeDasharray='4 4'
					opacity='0.65'
				/>

				<text
					x='100'
					y='122'
					textAnchor='middle'
					dominantBaseline='central'
					style={{ fontFamily: "'Imperial Script', cursive" }}
					fontSize='180'
					fontWeight='500'
					fill='currentColor'
					opacity='0.27'
				>
					7
				</text>

				<text
					x='120'
					y='122'
					textAnchor='middle'
					dominantBaseline='central'
					fill='currentColor'
					fontSize='70'
					fontWeight='300'
				>
					JC
				</text>
			</g>
		</svg>
	);
}
