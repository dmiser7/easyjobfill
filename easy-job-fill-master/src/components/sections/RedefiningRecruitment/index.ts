export interface RedefiningRecruitmentTileProps {
	img: ImageMetadata;
	title: string;
	description: string;
}

export interface RedefiningRecruitmentProps {
	heading: string;
	description: string;
	redefiningRecruitmentTiles: RedefiningRecruitmentTileProps[];
}
