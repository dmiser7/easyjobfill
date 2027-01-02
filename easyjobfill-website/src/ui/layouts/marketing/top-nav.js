import PropTypes from 'prop-types';
import Menu01Icon from '@untitled-ui/icons-react/build/esm/Menu01';
import { alpha } from '@mui/system/colorManipulator';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import useMediaQuery from '@mui/material/useMediaQuery';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';

const navItems = [
  { title: 'Audiences', href: '/#audiences' },
  { title: 'How it works', href: '/#how-it-works' },
  { title: 'Team', href: '/#team' },
  { title: 'Pricing', href: '/#pricing' },
  { title: 'For recruiters', href: '/recruiters' },
];

const TOP_NAV_HEIGHT = 64;

export const TopNav = (props) => {
  const { onMobileNavOpen } = props;
  const mdUp = useMediaQuery((theme) => theme.breakpoints.up('md'));

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        backdropFilter: 'blur(8px)',
        backgroundColor: (theme) => alpha(theme.palette.background.default, 0.85),
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{ height: TOP_NAV_HEIGHT }}
        >
          <Box
            alt="easyJOBFILL"
            component="a"
            href="#hero"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              textDecoration: 'none',
            }}
          >
            <Box
              alt="easyJOBFILL"
              component="img"
              src="/assets/images/easyjobfill-text-and-slogan-dark.png"
              sx={{ height: 32, width: 'auto' }}
            />
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {mdUp && (
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              component="nav"
            >
              {navItems.map((item) => (
                <Button
                  key={item.title}
                  component="a"
                  href={item.href}
                  color="inherit"
                  sx={{
                    color: 'text.primary',
                    fontWeight: 500,
                    px: 2,
                    '&:hover': { color: 'primary.main', backgroundColor: 'transparent' },
                  }}
                >
                  {item.title}
                </Button>
              ))}
            </Stack>
          )}

          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
          >
            <Button
              component={RouterLink}
              href={paths.auth.login}
              variant="outlined"
              color="primary"
              size={mdUp ? 'medium' : 'small'}
              sx={{ fontWeight: 600 }}
            >
              Log in
            </Button>
            {!mdUp && (
              <IconButton onClick={onMobileNavOpen}>
                <SvgIcon fontSize="small">
                  <Menu01Icon />
                </SvgIcon>
              </IconButton>
            )}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};

TopNav.propTypes = {
  onMobileNavOpen: PropTypes.func,
};
