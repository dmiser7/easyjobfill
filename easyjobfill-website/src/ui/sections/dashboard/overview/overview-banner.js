import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';

export const OverviewBanner = () => {
  return (
    <Stack
      alignItems="center"
      direction={{ xs: 'column', md: 'row' }}
      spacing={4}
      sx={{
        backgroundColor: (theme) =>
          theme.palette.mode === 'dark' ? 'accent.darkest' : 'accent.lightest',
        border: (theme) => `1px solid ${theme.palette.accent.alpha12}`,
        borderRadius: 3,
        p: 4,
      }}
    >
      <Box
        sx={{
          width: 180,
          flexShrink: 0,
          '& img': { width: '100%' },
        }}
      >
        <img
          alt=""
          src="/assets/person-standing.png"
        />
      </Box>
      <Box sx={{ flexGrow: 1 }}>
        <Typography
          color="accent.dark"
          variant="overline"
        >
          You're on the Free plan
        </Typography>
        <Typography
          color="text.primary"
          sx={{ mt: 1.5 }}
          variant="h6"
        >
          Unlock higher commission and premium tools
        </Typography>
        <Typography
          color="text.secondary"
          sx={{ mt: 1 }}
          variant="body2"
        >
          You're earning 30% commission. Upgrade to Basic, Semi-Pro, or Pro for up to 85%
          commission, Promotional Lead Support, and priority support.
        </Typography>
        <Box sx={{ mt: 2.5 }}>
          <Button
            color="primary"
            component={RouterLink}
            endIcon={
              <SvgIcon>
                <ArrowRightIcon />
              </SvgIcon>
            }
            href={paths.dashboard.subscriptions.index}
            variant="contained"
          >
            View plans
          </Button>
        </Box>
      </Box>
    </Stack>
  );
};
