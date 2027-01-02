import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import SendIcon from '@untitled-ui/icons-react/build/esm/Send01';
import BarChart01Icon from '@untitled-ui/icons-react/build/esm/BarChart01';
import CurrencyDollarCircleIcon from '@untitled-ui/icons-react/build/esm/CurrencyDollarCircle';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

const steps = [
  {
    number: '01',
    icon: SearchMdIcon,
    title: 'Find open jobs',
    description:
      'Search every open role, then open a job to see the pay, location, client fee, relocation and sponsorship before you spend a minute sourcing.',
  },
  {
    number: '02',
    icon: SendIcon,
    title: 'Submit candidates',
    description:
      'Add the resume and your interview notes, using our Interview Notes template or your own. Pre-screening keeps client trust high and feedback fast.',
  },
  {
    number: '03',
    icon: BarChart01Icon,
    title: 'Track every step',
    description:
      'Real-time status updates: in review, interview scheduled, offer extended, hired. No more chasing emails.',
  },
  {
    number: '04',
    icon: CurrencyDollarCircleIcon,
    title: 'Get paid',
    description:
      'Direct deposit on successful placements. We handle the payout process so you can focus on the next placement.',
  },
];

export const MarketingHowItWorks = () => (
  <Box
    component="section"
    id="how-it-works"
    sx={{
      py: { xs: 8, md: 11 },
      backgroundColor: 'background.default',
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
          sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}
        >
          HOW IT WORKS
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
          From signup to payout in four steps.
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: 'text.secondary', fontSize: { xs: '1rem', md: '1.1rem' }, maxWidth: 560 }}
        >
          No drawn-out onboarding. No surprise fees. Just a clean recruiter workflow
          built around getting candidates hired.
        </Typography>
      </Stack>

      <Grid
        container
        spacing={{ xs: 4, md: 5 }}
      >
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <Grid
              xs={12}
              sm={6}
              md={3}
              key={step.number}
            >
              <Stack spacing={2.5}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={2}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      backgroundColor: 'primary.alpha8',
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <SvgIcon>
                      <Icon />
                    </SvgIcon>
                  </Box>
                  <Typography
                    variant="overline"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 700,
                      fontSize: '0.875rem',
                      letterSpacing: 1,
                    }}
                  >
                    {step.number}
                  </Typography>
                </Stack>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 700,
                    color: 'brand.main',
                  }}
                >
                  {step.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: 'text.secondary', lineHeight: 1.65 }}
                >
                  {step.description}
                </Typography>
              </Stack>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  </Box>
);
