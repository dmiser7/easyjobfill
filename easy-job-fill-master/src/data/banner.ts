import bannerImg from '@/assets/images/banner/easy-job-fill-banner.png';
import type { BannerProps } from '@/components/sections/Banner';
import { BOOK_DEMO_HREF, BOOK_FREE_CONSULTANT } from '@/constants/links';

const banner: BannerProps = {
	bannerImg,
	headingText: 'Simplified<br>Recruitment',
	btns: [
		{
			text: 'Book a Free Consult',
			href: BOOK_FREE_CONSULTANT,
		},
		{
			text: 'Book a Demo',
			href: BOOK_DEMO_HREF,
		},
	],
};

export default banner;
