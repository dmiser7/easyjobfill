import PropTypes from 'prop-types';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';

const navItems = [
  { title: 'Audiences', href: '/#audiences' },
  { title: 'How it works', href: '/#how-it-works' },
  { title: 'Team', href: '/#team' },
  { title: 'Pricing', href: '/#pricing' },
  { title: 'For recruiters', href: '/recruiters' },
];

export const SideNav = (props) => {
  const { onClose, open = false } = props;

  return (
    <Drawer
      anchor="right"
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          maxWidth: '100%',
          width: 320,
        },
      }}
      variant="temporary"
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 3, pt: 2.5, pb: 2 }}
      >
        <Box
          component="a"
          href="#hero"
          onClick={onClose}
          sx={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
        >
          <Box
            alt="easyJOBFILL"
            component="img"
            src="/assets/images/easyjobfill-text-and-slogan-dark.png"
            sx={{ height: 32, width: 'auto' }}
          />
        </Box>
        <IconButton
          onClick={onClose}
          aria-label="Close menu"
        >
          <SvgIcon fontSize="small">
            <XIcon />
          </SvgIcon>
        </IconButton>
      </Stack>
      <Divider />
      <Stack
        component="nav"
        spacing={0.5}
        sx={{ px: 2, py: 3 }}
      >
        {navItems.map((item) => (
          <Button
            key={item.title}
            component="a"
            href={item.href}
            onClick={onClose}
            color="inherit"
            sx={{
              justifyContent: 'flex-start',
              color: 'text.primary',
              fontWeight: 500,
              fontSize: 16,
              py: 1.5,
              px: 2,
            }}
          >
            {item.title}
          </Button>
        ))}
      </Stack>
      <Divider />
      <Stack sx={{ px: 3, py: 3 }}>
        <Button
          component={RouterLink}
          href={paths.auth.login}
          onClick={onClose}
          variant="outlined"
          color="primary"
          fullWidth
          sx={{ fontWeight: 600 }}
        >
          Log in
        </Button>
      </Stack>
    </Drawer>
  );
};

SideNav.propTypes = {
  onClose: PropTypes.func,
  open: PropTypes.bool,
};
