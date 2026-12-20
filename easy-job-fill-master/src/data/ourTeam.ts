import type {
	OurTeamProps,
	TeamMemberProps,
} from '@/components/sections/OurTeam';
import Aaron from '@/images/teamMembers/Aaron.png';
import Cindy from '@/images/teamMembers/Cindy.png';
import Darrin from '@/images/teamMembers/Darrin.png';

const teamMembers: TeamMemberProps[] = [
	{
		img: Darrin,
		name: 'Darrin Miser',
		position: 'Founder & CEO',
		description:
			'Darrin is a seasoned entrepreneur and recruiting industry thought leader with hands-on experience. In addition to leading his company, he has authored several books and is an active member of the Indiana business community.',
	},
	{
		img: Aaron,
		name: 'Aaron Stahl',
		position: 'Vice President',
		description:
			'Aaron oversees operations and client care at DLM Professional, leveraging his extensive background in operations and relationship management. He is a University of Kentucky graduate and lives in Louisville, KY.',
	},
	{
		img: Cindy,
		name: 'Cindy-Anne Lewis',
		position: 'Investor Relations',
		description:
			'Cindy-Anne brings a proven track record in global market expansion across America. She specialises in ROI-driven brand strategy, demand generation, and marketing automation to accelerate business growth.',
	},
];

const joinNow: OurTeamProps = {
	heading: 'Our Teams',
	teamMembers,
};

export default joinNow;
