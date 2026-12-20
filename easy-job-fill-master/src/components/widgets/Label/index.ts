export interface LabelProps {
	color?:
		| 'blue'
		| 'white'
		| 'grey'
		| 'action'
		| 'accent'
		| 'outline-brand'
		| 'outline-white';
	class?: string;
	'class:list'?: Record<string, string>;
}
