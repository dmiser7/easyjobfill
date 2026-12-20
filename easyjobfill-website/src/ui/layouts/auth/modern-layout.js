import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import { Logo } from 'src/ui/components/logo';
import { LogoSamsung } from 'src/ui/components/logos/logo-samsung';
import { LogoVisma } from 'src/ui/components/logos/logo-visma';
import { LogoBolt } from 'src/ui/components/logos/logo-bolt';
import { LogoAws } from 'src/ui/components/logos/logo-aws';
import { LogoAccenture } from 'src/ui/components/logos/logo-accenture';
import { LogoAtt } from 'src/ui/components/logos/logo-att';
import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';
import * as colors from 'src/ui/theme/colors';

export const Layout = (props) => {
  const { children } = props;

  return (
    <Box
      sx={{
        backgroundColor: colors.brand.main,
        display: 'flex',
        flex: '4 1 auto',
        flexDirection: {
          xs: 'column-reverse',
          md: 'row',
        },
      }}
    >
      <Box
        sx={{
          alignItems: 'center',
          backgroundColor: 'neutral.800',
          backgroundPosition: 'top center',
          backgroundRepeat: 'no-repeat',
          color: 'common.white',
          display: 'flex',
          flex: {
            xs: '0 0 auto',
            md: '0 1 auto',
          },
          justifyContent: 'center',
          p: {
            xs: 4,
            md: 8,
          },
        }}
      >
        <Box maxWidth="md">
          {false && (
            <Typography
              sx={{
                marginLeft: '10px',
                mb: 1,
              }}
              variant="h4"
            >
              easyJOBFILL
            </Typography>
          )}
          {false && (
            <Typography
              color="text.secondary"
              sx={{
                mb: 4,
              }}
            >
              A new recruiting platform making it easy for you company to find candidates.
            </Typography>
          )}
          <Stack
            alignItems="center"
            component={RouterLink}
            direction="row"
            display="inline-flex"
            href={paths.index}
            spacing={1}
            sx={{
              marginTop: '26px',
              textDecoration: 'none',
            }}
          >
            <Box
              sx={{
                width: 4,
              }}
            ></Box>
            <div
              style={{
                paddingHorizontal: 80,
              }}
            >
              <img
                src="/assets/images/easyjobfill-promotional-image.png"
                width={638}
              />
            </div>
            <Box
              sx={{
                width: 4,
              }}
            ></Box>
          </Stack>
        </Box>
      </Box>
      <Box
        sx={{
          backgroundColor: 'background.paper',
          display: 'flex',
          flex: {
            xs: '1 1 auto',
            md: '1 1 auto',
          },
          flexDirection: 'column',
          justifyContent: {
            md: 'center',
          },
          maxWidth: '100%',
          p: {
            xs: 4,
            md: 8,
          },
          width: {
            md: 600,
          },
        }}
      >
        <div>
          <Box sx={{ mb: 4 }}>
            <Stack
              alignItems="center"
              component={RouterLink}
              direction="row"
              display="inline-flex"
              href={paths.index}
              spacing={1}
              sx={{ textDecoration: 'none' }}
            >
              <Box
                sx={{
                  display: 'inline-flex',
                  height: 24,
                  width: 24,
                }}
              >
                <Logo />
              </Box>
              <Box
                sx={{
                  color: 'text.primary',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: '0.3px',
                  lineHeight: 2.5,
                  '& span': {
                    color: 'primary.main',
                  },
                }}
              >
                easy<span>JOBFILL</span>
              </Box>
            </Stack>
          </Box>
          {children}
        </div>
      </Box>
    </Box>
  );
};

Layout.propTypes = {
  children: PropTypes.node,
};
