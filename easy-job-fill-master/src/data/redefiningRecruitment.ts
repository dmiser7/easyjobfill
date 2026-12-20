import ourMissonImg from '../assets/images/redefiningRecruitment/our-mission.png';
import ourModelImg from '../assets/images/redefiningRecruitment/our-model.png';
import ourVisionImg from '../assets/images/redefiningRecruitment/our-vision.png';
import type {
	RedefiningRecruitmentProps,
	RedefiningRecruitmentTileProps,
} from '../components/sections/RedefiningRecruitment';

const redefiningRecruitmentTiles: RedefiningRecruitmentTileProps[] = [
	{
		img: ourMissonImg,
		title: 'Our Mission',
		description: 'Smarter, Fairer Recruiting',
	},
	{
		img: ourVisionImg,
		title: 'Our Vision',
		description: 'Empowering Recruiters. Delivering Quality. Faster.',
	},
	{
		img: ourModelImg,
		title: 'Our Model',
		description: 'Agency Quality with Competitive Pricing',
	},
];

const redefiningRecruitment: RedefiningRecruitmentProps = {
	heading: 'Redefining Recruitment — For Everyone',
	description:
		'Recruitment is overdue for a transformation. easyJOBFILL bridges the gap between cost and quality, offering a scalable, tech-powered platform that meets the demands of today’s competitive job market. Built for recruiters, loved by employers — easyJOBFILL removes friction from every step of the hiring journey.',
	redefiningRecruitmentTiles,
};

export default redefiningRecruitment;
