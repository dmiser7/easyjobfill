import type {
	ContactUs,
	FooterProps,
	Legal,
	RequestDemo,
} from '@/components/sections/Footer';
import {
	BOOK_DEMO_HREF,
	PRIVACY_POLICY_URL,
	TEMRS_SEARCH_FIRM_URL,
	TERMS_EMPLOYER_URL,
} from '@/constants/links';
import easyjobfillImg from '@/images/footer/easyjobfill-text-and-slogan-white.png';

const requestDemo: RequestDemo = {
	href: BOOK_DEMO_HREF,
	text: 'Request a Demo',
};

const contactUs: ContactUs = {
	heading: 'Get in Touch',
	emailAddress: 'info@easyjobfill.com',
	phoneNumber: '+1 (260) 296 2821',
};

const legal: Legal = {
	heading: 'The Fine Print',
	privacyPolicyText: 'Privacy Policy',
	privacyPolicyLink: PRIVACY_POLICY_URL,
	employerTermsText: 'Terms for Employer',
	employerTermsLink: TERMS_EMPLOYER_URL,
	searchFirmText: 'Terms for Search Firm',
	searchFirmLink: TEMRS_SEARCH_FIRM_URL,
};

const footer: FooterProps = {
	img: easyjobfillImg,
	contactUs,
	legal,
	requestDemo,
	copyrightText: 'Copyright © EasyJOBFILL 2025. All rights reserved',
};

export default footer;
