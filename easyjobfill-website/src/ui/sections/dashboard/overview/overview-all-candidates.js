import { useEffect, useState } from 'react';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Users03Icon from '@untitled-ui/icons-react/build/esm/Users03';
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

export const OverviewAllCandidates = () => {
  const [candidatesLength, setCandidatesLength] = useState(0);
  const [compValueUserJsonObje, setCompValueUserJsonObje] = useState(
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
  );

  useEffect(() => {
    setTimeout(() => {
      // compValueUserJsonObje will be undefined if the user logs out.
      if (typeof compValueUserJsonObje === 'undefined') {
        return;
      }

      let jobsArray;
      if (compValueUserJsonObje.accountType === 'recruiter') {
        if (compValueUserJsonObje.subscription.type !== null) {
          jobsArray =
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
            ].jobs;
        }
      } else {
        jobsArray =
          ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID]
            .jobs;
      }
      if (typeof jobsArray !== 'undefined') {
        let foundCandidateIdsArray = [];
        for (const job of jobsArray) {
          for (const candidate of job.candidates) {
            if (!foundCandidateIdsArray.includes(candidate.id)) {
              if (compValueUserJsonObje.accountType === 'recruiter') {
                if (candidate.submittedByUserRecruiter.id === compValueUserJsonObje.id) {
                  foundCandidateIdsArray.push(candidate.id);
                }
              } else {
                foundCandidateIdsArray.push(candidate.id);
              }
            }
          }
        }
        setCandidatesLength(foundCandidateIdsArray.length);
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
            Candidates
          </Typography>
          <Typography
            color="text.primary"
            variant="h4"
          >
            {candidatesLength}
          </Typography>
        </Stack>
        <Avatar
          sx={{
            backgroundColor: 'accent.alpha12',
            color: 'accent.dark',
            height: 56,
            width: 56,
          }}
        >
          <SvgIcon>
            <Users03Icon />
          </SvgIcon>
        </Avatar>
      </Stack>
      <Divider />
      <CardActions>
        <Button
          href={paths.dashboard.candidates.index}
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
          See all candidates
        </Button>
      </CardActions>
    </Card>
  );
};
