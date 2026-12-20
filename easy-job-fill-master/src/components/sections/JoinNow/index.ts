export interface PackageOptionProps {
	name: string;
	currency?: string;
	price?: number;
	description: string;
	btnLink?: string;
}

export interface JoinNowProps {
	heading: string;
	description: string;
	packages: PackageOptionProps[];
}
