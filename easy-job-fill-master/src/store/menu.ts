import { atom } from 'nanostores';

export const $menuOpen = atom(false);

export const isMenuOpen = () => {
	return $menuOpen.get() === true;
};

export const openMenu = () => {
	$menuOpen.set(true);
};

export const closeMenu = () => {
	$menuOpen.set(false);
};
