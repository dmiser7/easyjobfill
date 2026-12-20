import PropTypes from 'prop-types';
import useMediaQuery from '@mui/material/useMediaQuery';
import { styled, useTheme } from '@mui/material/styles';

import { MobileNav } from '../mobile-nav';
import {
  SideNav,
  SIDE_NAV_WIDTH_COLLAPSED,
  SIDE_NAV_WIDTH_EXPANDED,
} from './side-nav';
import { TopNav } from './top-nav';
import { useMobileNav } from './use-mobile-nav';
import { useSidebarCollapsed } from './use-sidebar-collapsed';

const VerticalLayoutRoot = styled('div', {
  shouldForwardProp: (prop) => prop !== 'sideNavWidth',
})(({ theme, sideNavWidth }) => ({
  display: 'flex',
  flex: '1 1 auto',
  maxWidth: '100%',
  [theme.breakpoints.up('lg')]: {
    paddingLeft: sideNavWidth,
    transition: theme.transitions.create('padding-left', {
      easing: theme.transitions.easing.easeInOut,
      duration: 220,
    }),
  },
}));

const VerticalLayoutContainer = styled('div')({
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
  width: '100%',
});

export const VerticalLayout = (props) => {
  const { children, sections, navColor } = props;
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const mobileNav = useMobileNav();
  const { collapsed, toggle } = useSidebarCollapsed();

  const sideNavWidth = collapsed ? SIDE_NAV_WIDTH_COLLAPSED : SIDE_NAV_WIDTH_EXPANDED;

  return (
    <>
      <TopNav
        onMobileNavOpen={mobileNav.handleOpen}
        sideNavWidth={sideNavWidth}
      />
      {lgUp && (
        <SideNav
          collapsed={collapsed}
          color={navColor}
          onToggleCollapsed={toggle}
          sections={sections}
        />
      )}
      {!lgUp && (
        <MobileNav
          color={navColor}
          onClose={mobileNav.handleClose}
          open={mobileNav.open}
          sections={sections}
        />
      )}
      <VerticalLayoutRoot sideNavWidth={sideNavWidth}>
        <VerticalLayoutContainer>{children}</VerticalLayoutContainer>
      </VerticalLayoutRoot>
    </>
  );
};

VerticalLayout.propTypes = {
  children: PropTypes.node,
  navColor: PropTypes.oneOf(['blend-in', 'discrete', 'evident']),
  sections: PropTypes.array,
};
