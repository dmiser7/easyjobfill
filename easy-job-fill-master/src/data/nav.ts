import type { NavProps } from '@/components/sections/Nav';
import {
	BOOK_DEMO_HREF,
	ISTORE_HREF,
	LOGIN_HREF,
	PLAY_STORE_HREF,
} from '@/constants/links';
import logo from '@/images/nav/easyjobfill-text-dark.png';
import iStoreImg from '@/images/nav/istore.png';
import playStoreImg from '@/images/nav/playstore.png';
import type { ButtonLink } from '@/types/ButtonLink';

const links: ButtonLink[] = [
	{
		text: 'Home',
		href: '#home',
	},
	{
		text: 'Sign Up/Login',
		href: LOGIN_HREF,
	},
	{
		text: 'About Us',
		href: '#about',
	},
	{
		text: 'Team',
		href: '#team',
	},
	{
		text: 'Plans',
		href: '#plans',
	},
	{
		text: 'Book Demo',
		href: BOOK_DEMO_HREF,
	},
];

const iStoreBtn = {
	href: ISTORE_HREF,
	img: iStoreImg,
};

const playStoreBtn = {
	href: PLAY_STORE_HREF,
	img: playStoreImg,
};

const navProps: NavProps = {
	logo,
	links,
	iStoreBtn,
	playStoreBtn,
};

export default navProps;
