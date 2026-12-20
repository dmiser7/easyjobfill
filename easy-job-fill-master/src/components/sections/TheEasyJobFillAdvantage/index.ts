export interface JoinLink {
	text: string;
	href: string;
}

export interface TheEasyJobFillAdvantageProps {
	heading: string;
	advantages: string[];
	subheading: string;
	description: string;
	joinLinks: JoinLink[];
}
