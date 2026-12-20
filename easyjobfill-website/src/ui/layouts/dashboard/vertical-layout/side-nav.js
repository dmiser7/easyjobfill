import { useMemo } from 'react';
import PropTypes from 'prop-types';
import ChevronsLeftIcon from '@untitled-ui/icons-react/build/esm/ChevronLeftDouble';
import ChevronsRightIcon from '@untitled-ui/icons-react/build/esm/ChevronRightDouble';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '@mui/material/styles';

import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as colors from 'src/ui/theme/colors';
import { Scrollbar } from 'src/ui/components/scrollbar';
import { usePathname } from 'src/ui/hooks/use-pathname';
import { TenantSwitch } from '../tenant-switch';
import { SideNavSection } from './side-nav-section';

export const SIDE_NAV_WIDTH_EXPANDED = 260;
export const SIDE_NAV_WIDTH_COLLAPSED = 76;

const useCssVars = (color) => {
  const theme = useTheme();

  return useMemo(() => {
    switch (color) {
      case 'blend-in':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.background.default,
            '--nav-color': theme.palette.neutral[100],
            '--nav-border-color': theme.palette.neutral[700],
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.neutral[400],
            '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.06)',
            '--nav-item-active-bg': theme.palette.accent.alpha12,
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[600],
            '--nav-item-icon-color': theme.palette.neutral[500],
            '--nav-item-icon-active-color': theme.palette.accent.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[700],
            '--nav-item-chevron-color': theme.palette.neutral[700],
            '--nav-scrollbar-color': theme.palette.neutral[400],
          };
        } else {
          return {
            '--nav-bg': theme.palette.background.default,
            '--nav-color': theme.palette.text.primary,
            '--nav-border-color': theme.palette.neutral[100],
            '--nav-logo-border': theme.palette.neutral[100],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.text.secondary,
            '--nav-item-hover-bg': theme.palette.action.hover,
            '--nav-item-active-bg': theme.palette.action.selected,
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[400],
            '--nav-item-icon-color': theme.palette.neutral[400],
            '--nav-item-icon-active-color': theme.palette.primary.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[400],
            '--nav-item-chevron-color': theme.palette.neutral[400],
            '--nav-scrollbar-color': theme.palette.neutral[900],
          };
        }

      case 'discrete':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.neutral[900],
            '--nav-color': theme.palette.neutral[100],
            '--nav-border-color': theme.palette.neutral[700],
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.neutral[400],
            '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.06)',
            '--nav-item-active-bg': theme.palette.accent.alpha12,
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[600],
            '--nav-item-icon-color': theme.palette.neutral[500],
            '--nav-item-icon-active-color': theme.palette.accent.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[700],
            '--nav-item-chevron-color': theme.palette.neutral[700],
            '--nav-scrollbar-color': theme.palette.neutral[400],
          };
        } else {
          return {
            '--nav-bg': theme.palette.neutral[50],
            '--nav-color': theme.palette.text.primary,
            '--nav-border-color': theme.palette.divider,
            '--nav-logo-border': theme.palette.neutral[200],
            '--nav-section-title-color': theme.palette.neutral[500],
            '--nav-item-color': theme.palette.neutral[500],
            '--nav-item-hover-bg': theme.palette.action.hover,
            '--nav-item-active-bg': theme.palette.action.selected,
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[400],
            '--nav-item-icon-color': theme.palette.neutral[400],
            '--nav-item-icon-active-color': theme.palette.primary.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[400],
            '--nav-item-chevron-color': theme.palette.neutral[400],
            '--nav-scrollbar-color': theme.palette.neutral[900],
          };
        }

      case 'evident':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.neutral[800],
            '--nav-color': theme.palette.common.white,
            '--nav-border-color': 'transparent',
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.neutral[400],
            '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.06)',
            '--nav-item-active-bg': theme.palette.accent.alpha12,
            '--nav-item-active-color': theme.palette.common.white,
            '--nav-item-disabled-color': theme.palette.neutral[500],
            '--nav-item-icon-color': theme.palette.neutral[400],
            '--nav-item-icon-active-color': theme.palette.accent.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[500],
            '--nav-item-chevron-color': theme.palette.neutral[600],
            '--nav-scrollbar-color': theme.palette.neutral[400],
          };
        } else {
          return {
            '--nav-bg': colors.brand.main,
            '--nav-color': theme.palette.common.white,
            '--nav-border-color': 'transparent',
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': 'rgba(255, 255, 255, 0.6)',
            '--nav-item-color': 'rgba(255, 255, 255, 0.72)',
            '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.06)',
            '--nav-item-active-bg': theme.palette.accent.alpha12,
            '--nav-item-active-color': theme.palette.common.white,
            '--nav-item-disabled-color': 'rgba(255, 255, 255, 0.32)',
            '--nav-item-icon-color': 'rgba(255, 255, 255, 0.72)',
            '--nav-item-icon-active-color': theme.palette.accent.main,
            '--nav-item-icon-disabled-color': 'rgba(255, 255, 255, 0.32)',
            '--nav-item-chevron-color': 'rgba(255, 255, 255, 0.4)',
            '--nav-scrollbar-color': 'rgba(255, 255, 255, 0.4)',
          };
        }

      default:
        return {};
    }
  }, [theme, color]);
};

export const SideNav = (props) => {
  const { collapsed = false, color = 'evident', onToggleCollapsed, sections = [] } = props;
  const pathname = usePathname();
  const cssVars = useCssVars(color);
  const theme = useTheme();

  const userJsonObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;

  const showTenantSwitch =
    userJsonObje.accountType === 'admin' ||
    userJsonObje.accountType === 'employee' ||
    userJsonObje.accountType === 'searchFirm';

  const width = collapsed ? SIDE_NAV_WIDTH_COLLAPSED : SIDE_NAV_WIDTH_EXPANDED;

  return (
    <Drawer
      anchor="left"
      open
      PaperProps={{
        sx: {
          ...cssVars,
          backgroundColor: 'var(--nav-bg)',
          borderRightColor: 'var(--nav-border-color)',
          borderRightStyle: 'solid',
          borderRightWidth: 1,
          color: 'var(--nav-color)',
          width,
          overflowX: 'hidden',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.easeInOut,
            duration: 220,
          }),
        },
      }}
      variant="permanent"
    >
      <Scrollbar
        sx={{
          height: '100%',
          '& .simplebar-content': { height: '100%' },
          '& .simplebar-scrollbar:before': { background: 'var(--nav-scrollbar-color)' },
        }}
      >
        <Stack sx={{ height: '100%' }}>
          <Stack direction="column">
            {!collapsed ? (
              <Box
                alt="easyJOBFILL"
                component="img"
                src="/assets/images/easyjobfill-text-and-slogan-light.png"
                sx={{
                  height: 34,
                  maxWidth: '100%',
                  width: 140,
                  ml: 3,
                  mt: 2.5,
                }}
              />
            ) : (
              <Box sx={{ height: 34, mt: 2.5 }} />
            )}
            {showTenantSwitch && !collapsed ? (
              <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{ ml: 2.75, mt: 3, mb: 4 }}
              >
                <TenantSwitch sx={{ flexGrow: 1 }} />
              </Stack>
            ) : (
              <Box sx={{ height: collapsed ? 24 : 37 }} />
            )}
          </Stack>
          <Stack
            component="nav"
            spacing={2}
            sx={{
              flexGrow: 1,
              px: collapsed ? 1 : 2,
            }}
          >
            {sections.map((section, index) => (
              <SideNavSection
                collapsed={collapsed}
                items={section.items}
                key={index}
                pathname={pathname}
                subheader={section.subheader}
              />
            ))}
          </Stack>

          {/* Collapse / expand toggle at the bottom */}
          {onToggleCollapsed && (
            <Box
              sx={{
                px: collapsed ? 1 : 2,
                pb: 2,
                pt: 1.5,
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <Tooltip
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                placement="right"
                arrow
              >
                <ButtonBase
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  onClick={onToggleCollapsed}
                  sx={{
                    width: '100%',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'flex-end',
                    color: 'var(--nav-item-icon-color)',
                    py: 1,
                    px: collapsed ? 0 : 1.5,
                    '&:hover': {
                      backgroundColor: 'var(--nav-item-hover-bg)',
                      color: 'var(--nav-color)',
                    },
                  }}
                >
                  <SvgIcon sx={{ fontSize: 20 }}>
                    {collapsed ? <ChevronsRightIcon /> : <ChevronsLeftIcon />}
                  </SvgIcon>
                </ButtonBase>
              </Tooltip>
            </Box>
          )}
        </Stack>
      </Scrollbar>
    </Drawer>
  );
};

SideNav.propTypes = {
  collapsed: PropTypes.bool,
  color: PropTypes.oneOf(['blend-in', 'discrete', 'evident']),
  onToggleCollapsed: PropTypes.func,
  sections: PropTypes.array,
};
