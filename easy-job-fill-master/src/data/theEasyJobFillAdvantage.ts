import type {
	JoinLink,
	TheEasyJobFillAdvantageProps,
} from '@/components/sections/TheEasyJobFillAdvantage';
import {
	EMPLOYER_SIGNUP_HREF,
	RECRUITER_SIGNUP_HREF,
	SEARCH_FIRM_SIGNUP_HREF,
} from '@/constants/links';

const joinLinks: JoinLink[] = [
	{
		text: "I'm an Employer",
		href: EMPLOYER_SIGNUP_HREF,
	},
	{
		text: "I'm a Recruiter",
		href: RECRUITER_SIGNUP_HREF,
	},
	{
		text: "I'm a Search Firm",
		href: SEARCH_FIRM_SIGNUP_HREF,
	},
];

const theEasyJobFillAdvantage: TheEasyJobFillAdvantageProps = {
	heading: 'The Easyjobfill Advantage',
	advantages: [
		'No Retainers',
		'Transparent Fees',
		'Various payout options for recruiters',
		'Direct Employer Access',
	],
	subheading: 'Get Started in Minutes',
	description:
		'Whether you’re hiring or placing, easyJOBFILL helps you move faster and earn more',
	joinLinks,
};

export default theEasyJobFillAdvantage;
