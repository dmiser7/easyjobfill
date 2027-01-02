import Mail01Icon from '@untitled-ui/icons-react/build/esm/Mail01';
import Phone01Icon from '@untitled-ui/icons-react/build/esm/Phone01';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';

const sections = [
  {
    title: 'Product',
    items: [
      { title: 'Audiences', href: '/#audiences' },
      { title: 'How it works', href: '/#how-it-works' },
      { title: 'Team', href: '/#team' },
      { title: 'Pricing', href: '/#pricing' },
      { title: 'For recruiters', href: '/recruiters' },
    ],
  },
  {
    title: 'Company',
    items: [
      { title: 'Sign up', href: `${paths.auth.register}?accountType=recruiter`, routerLink: true },
      { title: 'Log in', href: paths.auth.login, routerLink: true },
      { title: 'Book a demo', href: 'mailto:support@easyjobfill.com', external: true },
    ],
  },
  {
    title: 'Legal',
    items: [
      { title: 'Privacy Policy', href: '/landing/privacy-policy/', external: true },
      { title: 'Employer Terms', href: '/landing/terms/employer/', external: true },
      { title: 'Search Firm Terms', href: '/landing/terms/search-firm/', external: true },
    ],
  },
];

const currentYear = new Date().getFullYear();

export const Footer = (props) => (
  <Box
    sx={{
      backgroundColor: 'brand.main',
      color: 'common.white',
      pt: { xs: 6, md: 10 },
      pb: 4,
    }}
    {...props}
  >
    <Container maxWidth="lg">
      <Grid
        container
        spacing={5}
      >
        <Grid
          xs={12}
          md={4}
        >
          <Stack spacing={3}>
            <Box
              alt="easyJOBFILL"
              component="img"
              src="/assets/images/easyjobfill-text-and-slogan-light.png"
              sx={{ height: 36, width: 'auto', alignSelf: 'flex-start' }}
            />
            <Typography
              variant="body2"
              sx={{ color: 'rgba(255,255,255,0.72)', maxWidth: 320 }}
            >
              The recruiter network built for results. No retainers, transparent
              fees, and direct access to active employers.
            </Typography>
            <Stack spacing={1.5}>
              <Link
                href="mailto:info@easyjobfill.com"
                underline="hover"
                sx={{
                  color: 'common.white',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: 14,
                  '&:hover': { color: 'accent.main' },
                }}
              >
                <SvgIcon fontSize="small">
                  <Mail01Icon />
                </SvgIcon>
                info@easyjobfill.com
              </Link>
              <Link
                href="tel:+12602962821"
                underline="hover"
                sx={{
                  color: 'common.white',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  fontSize: 14,
                  '&:hover': { color: 'accent.main' },
                }}
              >
                <SvgIcon fontSize="small">
                  <Phone01Icon />
                </SvgIcon>
                +1 (260) 296 2821
              </Link>
            </Stack>
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
            >
              <Link
                href="https://apps.apple.com/app/easyjobfill/id6502249525"
                rel="noopener noreferrer"
                target="_blank"
                sx={{ display: 'inline-block' }}
              >
                <Box
                  alt="Download on the App Store"
                  component="img"
                  src="/assets/images/ios-app-store-button.png"
                  sx={{ height: 36, width: 'auto', display: 'block' }}
                />
              </Link>
              <Link
                href="https://play.google.com/store/apps/details?id=com.easyjobfill.app"
                rel="noopener noreferrer"
                target="_blank"
                sx={{ display: 'inline-block' }}
              >
                <Box
                  alt="Get it on Google Play"
                  component="img"
                  src="/assets/images/google-play-button-black.png"
                  sx={{ height: 36, width: 'auto', display: 'block' }}
                />
              </Link>
            </Stack>
          </Stack>
        </Grid>
        {sections.map((section) => (
          <Grid
            key={section.title}
            xs={12}
            sm={4}
            md={2.66}
          >
            <Typography
              variant="overline"
              sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600, letterSpacing: 1 }}
            >
              {section.title}
            </Typography>
            <Stack
              component="ul"
              spacing={1.5}
              sx={{ listStyle: 'none', m: 0, p: 0, mt: 2 }}
            >
              {section.items.map((item) => {
                const linkProps = item.routerLink
                  ? { component: RouterLink, href: item.href }
                  : item.external
                  ? { component: 'a', href: item.href, target: '_blank', rel: 'noopener' }
                  : { component: 'a', href: item.href };
                return (
                  <li key={item.title}>
                    <Link
                      {...linkProps}
                      underline="hover"
                      variant="body2"
                      sx={{
                        color: 'rgba(255,255,255,0.85)',
                        '&:hover': { color: 'accent.main' },
                      }}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </Stack>
          </Grid>
        ))}
      </Grid>
      <Divider sx={{ my: 5, borderColor: 'rgba(255,255,255,0.12)' }} />
      <Typography
        variant="caption"
        sx={{ color: 'rgba(255,255,255,0.6)' }}
      >
        Copyright © easyJOBFILL {currentYear}. All rights reserved.
      </Typography>
    </Container>
  </Box>
);
