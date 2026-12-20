export interface TeamMemberProps {
	img: ImageMetadata;
	name: string;
	position: string;
	description: string;
}

export interface OurTeamProps {
	heading: string;
	teamMembers: TeamMemberProps[];
}
