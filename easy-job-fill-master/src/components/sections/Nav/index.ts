import type { ButtonLink } from '@/types/ButtonLink';

export interface AppStoreBtnProps {
	href: string;
	img: ImageMetadata;
}

export interface NavProps {
	logo: ImageMetadata;
	links: ButtonLink[];
	iStoreBtn: AppStoreBtnProps;
	playStoreBtn: AppStoreBtnProps;
}
