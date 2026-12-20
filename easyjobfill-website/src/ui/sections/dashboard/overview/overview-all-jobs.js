import { useEffect, useState } from 'react';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Building04Icon from '@untitled-ui/icons-react/build/esm/Building04';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { paths } from 'src/paths';

export const OverviewAllJobs = () => {
  const [jobsLength, setJobsLength] = useState(0);
  const [compValueUserJsonObje, setCompValueUserJsonObje] = useState(
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
  );

  useEffect(() => {
    setTimeout(() => {
      // compValueUserJsonObje will be undefined if the user logs out.
      if (typeof compValueUserJsonObje === 'undefined') {
        return;
      }

      if (compValueUserJsonObje.accountType === 'recruiter') {
        if (compValueUserJsonObje.subscription.type === null) {
          setJobsLength(0);
        } else {
          if (
            typeof ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
            ].jobs !== 'undefined'
          ) {
            setJobsLength(
              ReduxStore.getState().ejfRequestData[
                RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
              ].jobs.length
            );
          }
        }
      } else {
        if (
          typeof ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID
          ].jobs !== 'undefined'
        ) {
          setJobsLength(
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID
            ].jobs.length
          );
        }
      }
    }, 500);
  }, []);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack
        alignItems="center"
        direction="row"
        spacing={2}
        sx={{ px: 4, py: 3, flexGrow: 1 }}
      >
        <Stack
          spacing={1}
          sx={{ flexGrow: 1 }}
        >
          <Typography
            color="text.secondary"
            variant="overline"
          >
            Jobs
          </Typography>
          <Typography
            color="text.primary"
            variant="h4"
          >
            {jobsLength}
          </Typography>
        </Stack>
        <Avatar
          sx={{
            backgroundColor: 'primary.alpha8',
            color: 'primary.main',
            height: 56,
            width: 56,
          }}
        >
          <SvgIcon>
            <Building04Icon />
          </SvgIcon>
        </Avatar>
      </Stack>
      <Divider />
      <CardActions>
        <Button
          href={paths.dashboard.jobs.index}
          color="inherit"
          endIcon={
            <SvgIcon>
              <ArrowRightIcon />
            </SvgIcon>
          }
          size="small"
          disabled={
            compValueUserJsonObje.accountType === 'admin' ||
            (compValueUserJsonObje.accountType === 'recruiter' &&
              compValueUserJsonObje.subscription.type === null)
          }
        >
          See all jobs
        </Button>
      </CardActions>
    </Card>
  );
};
