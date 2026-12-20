import type {
	JoinNowProps,
	PackageOptionProps,
} from '@/components/sections/JoinNow';
import {
	EMPLOYER_SIGNUP_HREF,
	RECRUITER_SIGNUP_HREF,
	SEARCH_FIRM_SIGNUP_HREF,
} from '@/constants/links';

const packages: PackageOptionProps[] = [
	{
		name: 'Basic',
		price: 49,
		description:
			'Best for those getting started - freelancers & new recruiters',
		btnLink: RECRUITER_SIGNUP_HREF,
	},
	{
		name: 'Semi Pro',
		price: 199,
		description: 'Best for more experienced recruiters with an added budget',
		btnLink: RECRUITER_SIGNUP_HREF,
	},
	{
		name: 'Pro',
		price: 549,
		description:
			'Best for super experienced recruiters with demonstrated success',
		btnLink: RECRUITER_SIGNUP_HREF,
	},
	{
		name: 'Employer',
		description: 'No upfront cost, pay only when you hire.',
		btnLink: EMPLOYER_SIGNUP_HREF,
	},
	{
		name: 'Search Firms',
		description: 'No upfront cost, pay only when you hire.',
		btnLink: SEARCH_FIRM_SIGNUP_HREF,
	},
];

const joinNow: JoinNowProps = {
	heading: 'Recruiter Plans',
	description:
		"Whether you're just getting started or already established, easyJOBFILL has a plan for you.",
	packages,
};

export default joinNow;
