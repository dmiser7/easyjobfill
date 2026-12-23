import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';

export const MarketingFinalCta = () => (
  <Box
    component="section"
    sx={{
      position: 'relative',
      overflow: 'hidden',
      py: { xs: 8, md: 11 },
      backgroundColor: 'brand.main',
      color: 'common.white',
    }}
  >
    {/* Decorative accent glow */}
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        top: '50%',
        right: '-15%',
        transform: 'translateY(-50%)',
        width: 560,
        height: 560,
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
        top: '50%',
        left: '-15%',
        transform: 'translateY(-50%)',
        width: 560,
        height: 560,
        borderRadius: '50%',
        background:
          'radial-gradient(circle at center, rgba(37, 99, 235, 0.20) 0%, rgba(37, 99, 235, 0) 70%)',
        pointerEvents: 'none',
      }}
    />

    <Container
      maxWidth="md"
      sx={{ position: 'relative', textAlign: 'center' }}
    >
      <Stack
        spacing={3}
        alignItems="center"
      >
        <Typography
          variant="overline"
          sx={{ color: 'accent.main', fontWeight: 700, letterSpacing: 1 }}
        >
          READY WHEN YOU ARE
        </Typography>
        <Typography
          variant="h2"
          sx={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 800,
            fontSize: { xs: '2.25rem', md: '3rem' },
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
            color: 'common.white',
          }}
        >
          Start earning more on every placement.
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255,255,255,0.78)',
            fontSize: { xs: '1.05rem', md: '1.175rem' },
            maxWidth: 560,
          }}
        >
          Plans start at $25/month. Upgrade when you're ready to scale. No retainers, no surprises.
        </Typography>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ pt: 2 }}
        >
          <Button
            component={RouterLink}
            href={`${paths.auth.register}?accountType=recruiter`}
            variant="contained"
            color="primary"
            size="large"
            endIcon={
              <SvgIcon>
                <ArrowRightIcon />
              </SvgIcon>
            }
            sx={{ fontWeight: 600, py: 1.5, px: 3 }}
          >
            Sign up free
          </Button>
          <Button
            component="a"
            href="mailto:support@easyjobfill.com"
            variant="outlined"
            size="large"
            sx={{
              fontWeight: 600,
              color: 'common.white',
              borderColor: 'rgba(255,255,255,0.4)',
              '&:hover': {
                borderColor: 'common.white',
                backgroundColor: 'rgba(255,255,255,0.06)',
              },
            }}
          >
            Book a demo
          </Button>
        </Stack>
      </Stack>
    </Container>
  </Box>
);
