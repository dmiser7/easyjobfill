export interface RequestDemo {
	text: string;
	href: string;
}

export interface ContactUs {
	heading: string;
	emailAddress: string;
	phoneNumber: string;
}

export interface Legal {
	heading: string;
	privacyPolicyText: string;
	privacyPolicyLink: string;
	employerTermsText: string;
	employerTermsLink: string;
	searchFirmText: string;
	searchFirmLink: string;
}

export interface FooterProps {
	img: ImageMetadata;
	contactUs: ContactUs;
	legal: Legal;
	requestDemo: RequestDemo;
	copyrightText: string;
}
