import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Building04Icon from '@untitled-ui/icons-react/build/esm/Building04';
import CheckIcon from '@untitled-ui/icons-react/build/esm/Check';
import Users03Icon from '@untitled-ui/icons-react/build/esm/Users03';
import Briefcase01Icon from '@untitled-ui/icons-react/build/esm/Briefcase01';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';

const audiences = [
  {
    key: 'recruiter',
    icon: Users03Icon,
    eyebrow: 'For independent recruiters',
    title: "I'm a recruiter",
    description:
      "Browse active job listings, submit candidates, and earn up to 85% of easyJOBFILL's share of each placement fee. Free training and onboarding so you can start placing fast.",
    bullets: [
      'Access to vetted active job listings',
      "Up to 85% of easyJOBFILL's fee share on placements",
      'Free training, onboarding, and direct support',
    ],
    cta: 'Get started',
    href: `${paths.auth.register}?accountType=recruiter`,
    secondaryCta: 'Watch the 2-minute demo',
    secondaryHref: '/recruiters',
    primary: true,
  },
  {
    key: 'employer',
    icon: Building04Icon,
    eyebrow: 'For employers',
    title: "I'm hiring",
    description:
      'Post unlimited jobs at no upfront cost. Tap into a network of pre-vetted recruiters. Pay only when you hire.',
    bullets: [
      'No upfront cost, no retainers',
      'Pre-screened candidate submissions',
      'Pay only on successful hire',
    ],
    cta: 'Get started',
    href: `${paths.auth.register}?accountType=employer`,
  },
  {
    key: 'search-firm',
    icon: Briefcase01Icon,
    eyebrow: 'For search firms',
    title: "I'm a search firm",
    description:
      'Bring your existing clients to a platform that handles sourcing, tracking, and payouts. Keep more of your fee with our revenue-share model.',
    bullets: [
      'Manage client jobs and submissions',
      'Tap our recruiter network for sourcing',
      'Revenue share, paid on successful placements',
    ],
    cta: 'Get started',
    href: `${paths.auth.register}?accountType=search-firm`,
  },
];

export const MarketingAudiences = () => (
  <Box
    component="section"
    id="audiences"
    sx={{
      py: { xs: 8, md: 11 },
      backgroundColor: 'background.paper',
      scrollMarginTop: 96,
    }}
  >
    <Container maxWidth="lg">
      <Stack
        spacing={2}
        alignItems="center"
        sx={{ textAlign: 'center', mb: { xs: 5, md: 6 }, maxWidth: 720, mx: 'auto' }}
      >
        <Typography
          variant="overline"
          sx={{ color: 'accent.dark', fontWeight: 700, letterSpacing: 1 }}
        >
          BUILT FOR EVERYONE IN THE LOOP
        </Typography>
        <Typography
          variant="h2"
          sx={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 800,
            fontSize: { xs: '2rem', md: '2.75rem' },
            color: 'brand.main',
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
          }}
        >
          One platform. Three ways in.
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: 'text.secondary', fontSize: { xs: '1rem', md: '1.1rem' }, maxWidth: 560 }}
        >
          Whether you're a recruiter looking for jobs to fill, a company looking to hire,
          or a search firm with existing clients — start where you are.
        </Typography>
      </Stack>

      <Grid
        container
        spacing={3}
        alignItems="stretch"
      >
        {audiences.map((audience) => {
          const Icon = audience.icon;
          return (
            <Grid
              xs={12}
              md={4}
              key={audience.key}
              sx={{ display: 'flex' }}
            >
              <Card
                variant="outlined"
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 3,
                  p: 0,
                  borderWidth: audience.primary ? 2 : 1,
                  borderColor: audience.primary ? 'accent.main' : 'divider',
                  transition: (theme) =>
                    theme.transitions.create(['transform', 'box-shadow'], {
                      duration: 200,
                    }),
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 16px 40px rgba(15, 23, 42, 0.10)',
                  },
                }}
              >
                <Box
                  sx={{
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pt: 1.5,
                  }}
                >
                  {audience.primary && (
                    <Chip
                      label="Most recruiters start here"
                      size="small"
                      sx={{
                        backgroundColor: 'accent.main',
                        color: 'accent.contrastText',
                        fontWeight: 600,
                      }}
                    />
                  )}
                </Box>
                <CardContent
                  sx={{
                    px: { xs: 3, md: 4 },
                    pt: 2,
                    pb: { xs: 3, md: 4 },
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Stack
                    spacing={2.5}
                    sx={{ flexGrow: 1 }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2,
                        backgroundColor: audience.primary ? 'accent.alpha12' : 'primary.alpha8',
                        color: audience.primary ? 'accent.dark' : 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <SvgIcon>
                        <Icon />
                      </SvgIcon>
                    </Box>
                    <Stack spacing={0.75}>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: 0.5 }}
                      >
                        {audience.eyebrow.toUpperCase()}
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                          fontWeight: 700,
                          color: 'brand.main',
                        }}
                      >
                        {audience.title}
                      </Typography>
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary', lineHeight: 1.6 }}
                    >
                      {audience.description}
                    </Typography>
                    <Stack
                      spacing={1.25}
                      sx={{ pt: 1 }}
                    >
                      {audience.bullets.map((bullet) => (
                        <Stack
                          key={bullet}
                          direction="row"
                          spacing={1.25}
                          alignItems="flex-start"
                        >
                          <Box
                            sx={{
                              flexShrink: 0,
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              backgroundColor: 'success.alpha12',
                              color: 'success.dark',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              mt: '2px',
                            }}
                          >
                            <SvgIcon sx={{ fontSize: 12 }}>
                              <CheckIcon />
                            </SvgIcon>
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{ color: 'text.primary', lineHeight: 1.5 }}
                          >
                            {bullet}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Stack>
                  <Box sx={{ pt: 4 }}>
                    <Button
                      component={RouterLink}
                      href={audience.href}
                      variant={audience.primary ? 'contained' : 'outlined'}
                      color="primary"
                      fullWidth
                      size="large"
                      endIcon={
                        <SvgIcon>
                          <ArrowRightIcon />
                        </SvgIcon>
                      }
                      sx={{ fontWeight: 600 }}
                    >
                      {audience.cta}
                    </Button>
                    {audience.secondaryHref && (
                      <Button
                        component={RouterLink}
                        href={audience.secondaryHref}
                        color="primary"
                        fullWidth
                        sx={{ mt: 1, fontWeight: 600 }}
                      >
                        {audience.secondaryCta}
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  </Box>
);
