import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Building04Icon from '@untitled-ui/icons-react/build/esm/Building04';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/ui/components/router-link';
import { SeverityPill } from 'src/ui/components/severity-pill';
import { paths } from 'src/paths';

// Placeholder company names — "Acme" is the universal fictional placeholder
// so users read the panel as illustrative demo data, not a real client list.
const mockJobs = [
  {
    title: 'Senior Backend Engineer',
    company: 'Acme Logistics',
    status: 'open',
    pay: '$140k–$170k',
    statusLabel: 'Open',
    color: 'success',
  },
  {
    title: 'Marketing Director',
    company: 'Acme Health Group',
    status: 'open',
    pay: '$120k–$150k',
    statusLabel: 'Interview',
    color: 'warning',
  },
  {
    title: 'Plant Operations Manager',
    company: 'Acme Industries',
    status: 'open',
    pay: '$95k–$115k',
    statusLabel: 'Hired',
    color: 'success',
  },
];

export const MarketingHero = () => (
  <Box
    component="section"
    id="hero"
    sx={{
      position: 'relative',
      overflow: 'hidden',
      pt: { xs: 6, md: 9 },
      pb: { xs: 8, md: 11 },
      backgroundColor: 'background.default',
      scrollMarginTop: 96,
    }}
  >
    {/* Decorative gradient blobs */}
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        top: -120,
        right: -120,
        width: 480,
        height: 480,
        borderRadius: '50%',
        background:
          'radial-gradient(circle at center, rgba(20, 184, 166, 0.18) 0%, rgba(20, 184, 166, 0) 70%)',
        pointerEvents: 'none',
      }}
    />
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        bottom: -200,
        left: -100,
        width: 520,
        height: 520,
        borderRadius: '50%',
        background:
          'radial-gradient(circle at center, rgba(37, 99, 235, 0.14) 0%, rgba(37, 99, 235, 0) 70%)',
        pointerEvents: 'none',
      }}
    />

    <Container
      maxWidth="lg"
      sx={{ position: 'relative' }}
    >
      <Grid
        container
        spacing={{ xs: 6, md: 8 }}
        alignItems="center"
      >
        <Grid
          xs={12}
          md={6}
        >
          <Stack spacing={3}>
            <Box
              sx={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                px: 1.5,
                py: 0.5,
                borderRadius: 999,
                backgroundColor: 'accent.alpha12',
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: 'accent.dark', fontWeight: 600, letterSpacing: 0.5 }}
              >
                FOR RECRUITERS
              </Typography>
            </Box>
            <Typography
              variant="h1"
              sx={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 800,
                fontSize: { xs: '2.5rem', sm: '3rem', md: '3.5rem', lg: '4rem' },
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
                color: 'brand.main',
              }}
            >
              Get paid for placements,{' '}
              <Box
                component="span"
                sx={{ color: 'primary.main' }}
              >
                not retainers.
              </Box>
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: 'text.secondary',
                fontSize: { xs: '1.05rem', md: '1.175rem' },
                lineHeight: 1.6,
                maxWidth: 520,
              }}
            >
              easyJOBFILL connects independent recruiters with vetted employers and pays
              competitive commissions on every successful hire. Free training and
              hands-on onboarding to get you placing fast.
            </Typography>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{ pt: 1 }}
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
                Get started
              </Button>
              <Button
                component={RouterLink}
                href={`${paths.auth.register}?accountType=employer`}
                variant="text"
                color="inherit"
                size="large"
                sx={{
                  fontWeight: 600,
                  color: 'text.primary',
                  '&:hover': { color: 'primary.main', backgroundColor: 'transparent' },
                }}
              >
                I'm hiring →
              </Button>
            </Stack>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', pt: 1 }}
            >
              Plans from $25/month · Free training · Up to 85% commission*
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', display: 'block', maxWidth: 520, lineHeight: 1.5 }}
            >
              *Commission is your plan's percentage of easyJOBFILL's share of each placement fee (usually 50% on agency jobs, 100% on direct-employer jobs). Earnings shown are examples, not a promise of income. {' '}
              <Link
                component={RouterLink}
                href="/recruiters"
                underline="always"
                sx={{ color: 'primary.main', fontWeight: 600 }}
              >
                Watch the 2-minute recruiter demo
              </Link>
            </Typography>
          </Stack>
        </Grid>

        <Grid
          xs={12}
          md={6}
        >
          <Box
            sx={{
              position: 'relative',
              maxWidth: 480,
              mx: 'auto',
            }}
          >
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                p: 3,
                backgroundColor: 'background.paper',
                boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 2 }}
              >
                <Typography
                  variant="overline"
                  sx={{ color: 'text.secondary', fontWeight: 600 }}
                >
                  Today's pipeline
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: 'success.main', fontWeight: 600 }}
                >
                  3 active
                </Typography>
              </Stack>
              <Stack spacing={1.5}>
                {mockJobs.map((job) => (
                  <Box
                    key={job.title}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: 'neutral.50',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={2}
                    >
                      <Avatar
                        sx={{
                          backgroundColor: 'primary.alpha8',
                          color: 'primary.main',
                          width: 40,
                          height: 40,
                        }}
                      >
                        <SvgIcon fontSize="small">
                          <Building04Icon />
                        </SvgIcon>
                      </Avatar>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                          variant="subtitle2"
                          sx={{ color: 'text.primary', fontWeight: 600 }}
                          noWrap
                        >
                          {job.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary' }}
                          noWrap
                        >
                          {job.company} · {job.pay}
                        </Typography>
                      </Box>
                      <SeverityPill color={job.color}>{job.statusLabel}</SeverityPill>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Card>
            {/* Floating accent card */}
            <Box
              sx={{
                position: 'absolute',
                bottom: -30,
                right: { xs: -10, md: -30 },
                backgroundColor: 'accent.main',
                color: 'accent.contrastText',
                px: 2.5,
                py: 1.5,
                borderRadius: 2,
                boxShadow: '0 12px 32px rgba(20, 184, 166, 0.35)',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: 'inherit', opacity: 0.85, fontWeight: 600 }}
              >
                EXAMPLE ONLY
              </Typography>
              <Typography
                variant="h6"
                sx={{ color: 'inherit', fontWeight: 700 }}
              >
                $8,500 commission
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: 'inherit', opacity: 0.85, display: 'block' }}
              >
                Pro plan, $20,000 agency placement fee
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Container>
  </Box>
);
