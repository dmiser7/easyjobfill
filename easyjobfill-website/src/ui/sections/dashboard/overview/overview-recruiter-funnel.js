import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';

import { fetchRecruiterFunnel } from 'src/rest-api/new/admin-api';

const pct = (part, whole) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : '—');

const Tile = ({ label, value, note }) => (
  <Box sx={{ p: 2.5 }}>
    <Typography
      variant="body2"
      color="text.secondary"
    >
      {label}
    </Typography>
    <Typography variant="h4">{value ?? '—'}</Typography>
    {note && (
      <Typography
        variant="caption"
        color="text.secondary"
      >
        {note}
      </Typography>
    )}
  </Box>
);

/** Admin only: recruiter sign-ups, paid plans and first submissions over a period. */
export const OverviewRecruiterFunnel = ({ adminKey }) => {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    setData(null);
    try {
      setData(await fetchRecruiterFunnel(adminKey, days));
    } catch (e) {
      setError(e instanceof TypeError ? "Couldn't load the numbers right now." : e.message);
    }
  }, [adminKey, days]);

  useEffect(() => {
    load();
  }, [load]);

  const signups = data?.signups ?? 0;

  return (
    <Card>
      <CardHeader
        title="Recruiter funnel"
        subheader="Sign-ups, paid plans and first candidate submissions"
        action={
          <ToggleButtonGroup
            exclusive
            size="small"
            value={days}
            onChange={(e, v) => v !== null && setDays(v)}
          >
            <ToggleButton value={7}>7 days</ToggleButton>
            <ToggleButton value={30}>30 days</ToggleButton>
            <ToggleButton value={90}>90 days</ToggleButton>
            <ToggleButton value={0}>All time</ToggleButton>
          </ToggleButtonGroup>
        }
      />
      <Divider />
      {error && (
        <Alert
          severity="error"
          sx={{ m: 2 }}
        >
          {error}
        </Alert>
      )}
      {!data && !error && (
        <Skeleton
          variant="rectangular"
          height={120}
          sx={{ m: 2 }}
        />
      )}
      {data && (
        <>
          <Grid container>
            <Grid
              xs={12}
              sm={6}
              md={3}
            >
              <Tile
                label="Recruiter sign-ups"
                value={signups}
                note={`${data.signupsFromRecruitersPage} started on the recruiter page`}
              />
            </Grid>
            <Grid
              xs={12}
              sm={6}
              md={3}
            >
              <Tile
                label="Of those, now paying"
                value={data.signupsNowPaid}
                note={`${pct(data.signupsNowPaid ?? 0, signups)} of sign-ups`}
              />
            </Grid>
            <Grid
              xs={12}
              sm={6}
              md={3}
            >
              <Tile
                label="Of those, submitted a candidate"
                value={data.signupsWithSubmission}
                note={`${pct(data.signupsWithSubmission, signups)} of sign-ups`}
              />
            </Grid>
            <Grid
              xs={12}
              sm={6}
              md={3}
            >
              <Tile
                label="New paid plans (Stripe)"
                value={data.newPaidPlans}
                note={
                  typeof data.newPaidPlansStillActive === 'number'
                    ? `${data.newPaidPlansStillActive} still active · ${data.firstSubmissions} first submissions`
                    : `${data.firstSubmissions} first submissions`
                }
              />
            </Grid>
          </Grid>
          <Divider />
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
            sx={{ px: 2.5, py: 2 }}
          >
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mr: 1 }}
            >
              Sign-ups by source:
            </Typography>
            {data.signupsBySource.length === 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
              >
                None in this period.
              </Typography>
            )}
            {data.signupsBySource.map((row) => (
              <Chip
                key={row.source}
                size="small"
                variant="outlined"
                label={`${row.source}: ${row.count}`}
              />
            ))}
          </Stack>
          {(data.stripeError || data.sourceTrackingNote) && (
            <Alert
              severity="warning"
              sx={{ mx: 2, mb: 2 }}
            >
              {data.stripeError || data.sourceTrackingNote}
            </Alert>
          )}
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', px: 2.5, pb: 2 }}
          >
            Sources are recorded for sign-ups from now on; earlier accounts show as &quot;not
            recorded&quot;. Add ?ref=name (or utm_source) to links you share to see them here.
          </Typography>
        </>
      )}
    </Card>
  );
};

OverviewRecruiterFunnel.propTypes = {
  adminKey: PropTypes.string,
};
