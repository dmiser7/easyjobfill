export interface SolutionsForYourGrowthTileProps {
	img: ImageMetadata;
	title: string;
	points: string[];
	btn: IamButton;
}

export interface IamButton {
	href?: string;
	text: string;
}

export interface SolutionsForYourGrowthProps {
	heading: string;
	solutionsForYourGrowthTiles: SolutionsForYourGrowthTileProps[];
}
