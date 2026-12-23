import AlertTriangleIcon from '@untitled-ui/icons-react/build/esm/AlertTriangle';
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
          alignItems: 'center',
          backgroundColor: 'warning.lightest',
          border: (theme) => `1px solid ${theme.palette.warning.main}`,
          borderRadius: '50%',
          color: 'warning.main',
          display: 'flex',
          flexShrink: 0,
          height: 96,
          justifyContent: 'center',
          width: 96,
        }}
      >
        <SvgIcon sx={{ fontSize: 48 }}>
          <AlertTriangleIcon />
        </SvgIcon>
      </Box>
      <Box sx={{ flexGrow: 1 }}>
        <Typography
          color="warning.dark"
          variant="overline"
        >
          Important notice
        </Typography>
        <Typography
          color="text.primary"
          sx={{ mt: 1.5 }}
          variant="h6"
        >
          The Free plan ends January 30, 2027
        </Typography>
        <Typography
          color="text.secondary"
          sx={{ mt: 1 }}
          variant="body2"
        >
          Choose a plan before January 30, 2027 to keep access to job listings and your
          candidates. Plans start at $25/month, with up to 85% commission.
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
