import type {
	SolutionsForYourGrowthProps,
	SolutionsForYourGrowthTileProps,
} from '@/components/sections/SolutionsForYourGrowth';
import {
	EMPLOYER_SIGNUP_HREF,
	RECRUITER_SIGNUP_HREF,
	SEARCH_FIRM_SIGNUP_HREF,
} from '@/constants/links';
import employersImg from '@/images/solutionsDesignedForGrowth/employers.png';
import recruitersImg from '@/images/solutionsDesignedForGrowth/recruiters.png';
import searchFirmsImg from '@/images/solutionsDesignedForGrowth/search-firms.png';

const solutionsForYourGrowthTiles: SolutionsForYourGrowthTileProps[] = [
	{
		img: employersImg,
		title: 'For Employers',
		points: [
			'<strong>No upfront costs</strong> – Post as many jobs as you need, no limits.',
			'<strong>Access a powerful recruiter network</strong> – Tap into our vast community of sourcing experts.',
			'<strong>Only quality candidates</strong> – Every applicant is pre-screened to meet your criteria.',
			'<strong>Pay only when you hire</strong> – Flexible pricing designed around results.',
		],
		btn: {
			text: "I'm an Employer",
			href: EMPLOYER_SIGNUP_HREF,
		},
	},
	{
		img: recruitersImg,
		title: 'For Recruiters',
		points: [
			'<strong>Browse active job listings</strong> – Find openings that match your recruiting niche.',
			'<strong>Pick your subscription plan</strong> – Flexible tiers to suit every stage of your business.',
			'<strong>Earn generous commissions</strong> – Competitive payouts for every successful placement.',
			'<strong>Grow your business</strong> – Enjoy uncapped earning potential and scale on your terms.',
		],
		btn: {
			text: "I'm a Recruiter",
			href: RECRUITER_SIGNUP_HREF,
		},
	},
	{
		img: searchFirmsImg,
		title: 'For Search Firms',
		points: [
			'<strong>No upfront costs</strong> – Post as many jobs as you need, no limits.',
			'<strong>Access a powerful recruiter network</strong> – Tap into our vast community of sourcing.',
			'<strong>Only quality candidates</strong> – Every applicant is pre-screened to meet your criteria.',
			'<strong>Split your client fee</strong> – 50/50 split with us only when you place a candidate',
		],
		btn: {
			text: "I'm a Search Firm",
			href: SEARCH_FIRM_SIGNUP_HREF,
		},
	},
];

const solutionsDesignForGrowth: SolutionsForYourGrowthProps = {
	heading: 'Solutions Designed For Your Growth',
	solutionsForYourGrowthTiles,
};

export default solutionsDesignForGrowth;
