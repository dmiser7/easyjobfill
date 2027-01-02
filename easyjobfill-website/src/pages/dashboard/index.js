import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { RestApiConstants } from 'src/rest-api/new';
import { Seo } from 'src/ui/components/seo';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useSettings } from 'src/ui/hooks/use-settings';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { OverviewBanner } from 'src/ui/sections/dashboard/overview/overview-banner';
import { OverviewSubscribedUsers } from 'src/ui/sections/dashboard/overview/overview-subscribed-users';
import { OverviewRecruiterFunnel } from 'src/ui/sections/dashboard/overview/overview-recruiter-funnel';
import { OverviewAllJobs } from 'src/ui/sections/dashboard/overview/overview-all-jobs';
import { OverviewAllCandidates } from 'src/ui/sections/dashboard/overview/overview-all-candidates';

const Page = () => {
  const settings = useSettings();
  const [compValueUserJsonObje] = useState(
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
  );

  usePageView();
  useEffect(() => {
    if (typeof compValueUserJsonObje === 'undefined') {
      return;
    }

    if (compValueUserJsonObje.accountType === 'recruiter') {
      EjfApi.makeGetJobsWithinLastNDaysRequestAsync(
        365,
        (success, responseBodyJson, userMessage) => {
          if (!success) {
            console.log('src/pages/dashboard/index.js: Failed to get jobs: ' + userMessage);
          }
        }
      );
    } else {
      if (
        typeof compValueUserJsonObje.company === 'undefined' ||
        typeof compValueUserJsonObje.company.id === 'undefined'
      ) {
        ReduxStore.dispatch(
          ReducerActions.EjfRequestData.setData(
            RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID,
            {
              jobs: [],
              userId: compValueUserJsonObje.id,
            }
          )
        );
      } else {
        EjfApi.makeGetJobsByCompanyIdRequestAsync(
          compValueUserJsonObje.company.id,
          (success, responseBodyJson, userMessage) => {
            if (!success) {
              console.log('src/pages/dashboard/index.js: Failed to get jobs: ' + userMessage);
            }
          }
        );
      }
    }
  }, []);

  if (typeof compValueUserJsonObje === 'undefined') {
    return null;
  }

  const firstName = compValueUserJsonObje?.firstName;
  const greeting = firstName ? `Welcome back, ${firstName}` : 'Welcome back';
  const todayLabel = format(new Date(), 'EEEE, MMMM d');

  const isFreeRecruiter =
    compValueUserJsonObje.accountType === 'recruiter' &&
    compValueUserJsonObje.subscription?.type === 'free';

  return (
    <>
      <Seo title="Dashboard: Overview" />
      <Box
        component="main"
        sx={{ flexGrow: 1, py: 8 }}
      >
        <Container maxWidth={settings.stretch ? false : 'xl'}>
          <Grid
            container
            disableEqualOverflow
            spacing={{ xs: 3, lg: 4 }}
          >
            <Grid xs={12}>
              <Stack spacing={1}>
                <Typography variant="h4">{greeting}</Typography>
                <Typography
                  color="text.secondary"
                  variant="body2"
                >
                  {todayLabel}
                </Typography>
              </Stack>
            </Grid>
            {compValueUserJsonObje.accountType === 'admin' && (
              <Grid xs={12}>
                <OverviewSubscribedUsers adminKey={compValueUserJsonObje.adminAuthenticationKey} />
              </Grid>
            )}
            {compValueUserJsonObje.accountType === 'admin' && (
              <Grid xs={12}>
                <OverviewRecruiterFunnel adminKey={compValueUserJsonObje.adminAuthenticationKey} />
              </Grid>
            )}
            <Grid
              xs={12}
              md={6}
            >
              <OverviewAllJobs />
            </Grid>
            <Grid
              xs={12}
              md={6}
            >
              <OverviewAllCandidates />
            </Grid>
            {isFreeRecruiter && (
              <Grid xs={12}>
                <OverviewBanner />
              </Grid>
            )}
          </Grid>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => {
  return <DashboardLayout>{page}</DashboardLayout>;
};

export default Page;
