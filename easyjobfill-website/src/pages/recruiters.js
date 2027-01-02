import NextLink from 'next/link';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { Seo } from 'src/ui/components/seo';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { Layout as MarketingLayout } from 'src/ui/layouts/marketing';
import { CommissionExample } from 'src/ui/sections/marketing/commission-example';
import { MarketingPricing } from 'src/ui/sections/marketing/marketing-pricing';
import { paths } from 'src/paths';
import { trackEvent } from 'src/utils/new/signup-attribution';

const SIGN_UP_HREF = `${paths.auth.register}?accountType=recruiter`;

const STEPS = [
  {
    title: 'Find a job',
    text: 'Open the Jobs list to see every role you can work on. Open a job for the description, pay, location, client fee, relocation and sponsorship.',
  },
  {
    title: 'Write up your interview',
    text: 'After you interview a candidate, fill in the Interview Notes template and save it as a PDF or Word file, or use your own notes.',
  },
  {
    title: 'Submit your candidate',
    text: 'Add the candidate to the job with their resume and interview notes, then follow their status from review to hire.',
  },
  {
    title: 'Get paid',
    text: 'When your candidate is hired, you earn your plan’s percentage of easyJOBFILL’s share of the placement fee.',
  },
];

const Page = () => {
  usePageView();

  return (
    <>
      <Seo title="For recruiters | easyJOBFILL" />

      {/* Top: the demo video and the commission example */}
      <Box
        component="section"
        sx={{ pt: { xs: 12, md: 14 }, pb: { xs: 6, md: 8 }, backgroundColor: 'background.paper' }}
      >
        <Container maxWidth="lg">
          <Stack
            spacing={1.5}
            sx={{ mb: 4, maxWidth: 760 }}
          >
            <Typography
              variant="overline"
              sx={{ color: 'accent.dark', fontWeight: 700 }}
            >
              For recruiters
            </Typography>
            <Typography
              variant="h2"
              sx={{ fontWeight: 800, letterSpacing: '-0.02em', color: 'brand.main' }}
            >
              See how recruiting with easyJOBFILL works
            </Typography>
            <Typography
              color="text.secondary"
              variant="h6"
              sx={{ fontWeight: 400 }}
            >
              A two-minute walkthrough: finding a job, writing up your interview, submitting a
              candidate and how your commission is worked out.
            </Typography>
          </Stack>
          <Grid
            container
            spacing={4}
            alignItems="flex-start"
          >
            <Grid
              xs={12}
              md={7}
            >
              <Card
                sx={{ overflow: 'hidden', borderRadius: 3, boxShadow: '0 24px 60px rgba(15, 23, 42, 0.18)' }}
              >
                <Box
                  component="video"
                  controls
                  playsInline
                  preload="metadata"
                  poster="/videos/easyjobfill-recruiter-demo-poster.jpg"
                  onPlay={() => trackEvent('demo_video_play', { page: '/recruiters' })}
                  sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', backgroundColor: '#0b1b3a' }}
                >
                  <source
                    src="/videos/easyjobfill-recruiter-demo.mp4"
                    type="video/mp4"
                  />
                  Your browser can&apos;t play this video.
                </Box>
              </Card>
            </Grid>
            <Grid
              xs={12}
              md={5}
            >
              <CommissionExample compact />
            </Grid>
          </Grid>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ mt: 4 }}
          >
            <Button
              component={NextLink}
              href={SIGN_UP_HREF}
              size="large"
              variant="contained"
              endIcon={
                <SvgIcon>
                  <ArrowRightIcon />
                </SvgIcon>
              }
            >
              Sign up as a recruiter
            </Button>
            <Button
              component={NextLink}
              href="#plans"
              size="large"
              color="inherit"
            >
              Compare plans
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Steps, matching the video */}
      <Box
        component="section"
        sx={{ py: { xs: 7, md: 9 }, backgroundColor: 'background.default' }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h4"
            sx={{ mb: 4 }}
          >
            How it works
          </Typography>
          <Grid
            container
            spacing={3}
          >
            {STEPS.map((step, i) => (
              <Grid
                key={step.title}
                xs={12}
                sm={6}
                md={3}
              >
                <Card
                  variant="outlined"
                  sx={{ p: 3, height: '100%' }}
                >
                  <Typography
                    variant="overline"
                    sx={{ color: 'primary.main', fontWeight: 700 }}
                  >
                    Step {i + 1}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{ mt: 0.5, mb: 1 }}
                  >
                    {step.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {step.text}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box id="plans">
        <MarketingPricing />
      </Box>
    </>
  );
};

Page.getLayout = (page) => <MarketingLayout>{page}</MarketingLayout>;

export default Page;
