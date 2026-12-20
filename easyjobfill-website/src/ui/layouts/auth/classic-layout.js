import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';
import * as colors from 'src/ui/theme/colors';

const TOP_NAV_HEIGHT = 72;

const LayoutRoot = styled('div')(({ theme }) => ({
  position: 'relative',
  backgroundColor: colors.brand.main,
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
  minHeight: '100%',
  overflow: 'hidden',
}));

export const Layout = (props) => {
  const { children } = props;

  return (
    <LayoutRoot>
      {/* Decorative accent glows */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: '-15%',
          right: '-10%',
          width: 520,
          height: 520,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at center, rgba(20, 184, 166, 0.25) 0%, rgba(20, 184, 166, 0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          bottom: '-20%',
          left: '-10%',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at center, rgba(37, 99, 235, 0.22) 0%, rgba(37, 99, 235, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <Box
        component="header"
        sx={{
          position: 'relative',
          zIndex: 2,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction="row"
            alignItems="center"
            sx={{ height: TOP_NAV_HEIGHT, px: { xs: 1, md: 0 } }}
          >
            <Box
              alt="easyJOBFILL"
              component={RouterLink}
              href={paths.index}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                textDecoration: 'none',
              }}
            >
              <Box
                alt="easyJOBFILL"
                component="img"
                src="/assets/images/easyjobfill-text-and-slogan-light.png"
                sx={{ height: 32, width: 'auto' }}
              />
            </Box>
          </Stack>
        </Container>
      </Box>

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'center',
          flex: '1 1 auto',
        }}
      >
        <Container
          maxWidth="sm"
          sx={{
            py: { xs: 4, md: 8 },
          }}
        >
          {children}
        </Container>
      </Box>
    </LayoutRoot>
  );
};

Layout.propTypes = {
  children: PropTypes.node,
};
