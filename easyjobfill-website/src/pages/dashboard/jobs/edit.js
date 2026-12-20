import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import ArrowLeftIcon from '@untitled-ui/icons-react/build/esm/ArrowLeft';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Unstable_Grid2';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import { FileDropzone } from 'src/ui/components/file-dropzone';
import { QuillEditor } from 'src/ui/components/quill-editor';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { paths } from 'src/paths';
import { wait } from 'src/utils/old/wait';
import { JobEditForm } from 'src/ui/sections/dashboard/jobs/job-edit-form';
import { getInitials } from 'src/utils/old/get-initials';
import { BreadcrumbsSeparator } from 'src/ui/components/breadcrumbs-separator';

const Page = () => {
  const searchParams = useSearchParams();
  let urlQueryParamJobId = searchParams.get('jobId') || undefined;
  // urlQueryParamJobId will be undefined when the page is refreshed, so we use Redux
  // to retrieve the job ID in case it's undefined.
  if (typeof urlQueryParamJobId === 'undefined') {
    urlQueryParamJobId = ReduxStore.getState().appState.general.currentlyUsedJobId;
  }
  const [componentValueJob, setComponentValueJob] = useState();

  usePageView();

  useEffect(() => {
    let isActive = true;

    const loadJob = async () => {
      if (typeof urlQueryParamJobId === 'undefined') {
        setComponentValueJob(undefined);
        return;
      }

      const userObje =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
      const jobsRequestUri =
        userObje.accountType === 'recruiter'
          ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
          : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;

      const readJobsFromRedux = () => {
        const data = ReduxStore.getState().ejfRequestData[jobsRequestUri];
        return typeof data !== 'undefined' && Array.isArray(data.jobs) ? data.jobs : undefined;
      };

      let jobsArray = readJobsFromRedux();

      // The jobs list isn't always already cached in Redux when this page loads
      // (e.g. opening the edit page directly, after a refresh, or right after an
      // admin logs in to another account - which clears the cached jobs). Fetch
      // it ourselves in that case instead of crashing on an undefined array.
      if (typeof jobsArray === 'undefined') {
        if (userObje.accountType === 'recruiter') {
          await EjfApi.makeGetJobsWithinLastNDaysRequestAsync(365, () => {});
        } else if (
          typeof userObje.company !== 'undefined' &&
          typeof userObje.company.id !== 'undefined'
        ) {
          await EjfApi.makeGetJobsByCompanyIdRequestAsync(userObje.company.id, () => {});
        }
        jobsArray = readJobsFromRedux();
      }

      if (!isActive) {
        return;
      }

      const matchedJob = (jobsArray || []).find(
        (job) => job.id === parseInt(urlQueryParamJobId)
      );
      setComponentValueJob(matchedJob);

      setTimeout(() => {
        // Need to clear the relative Redux data. However, after a certain time
        // because otherwise the useState variables will be undefined.
        ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobId(undefined));
      }, 500);
    };

    loadJob();

    return () => {
      isActive = false;
    };
  }, [urlQueryParamJobId]);

  return (
    <>
      <Seo
        title={
          'Dashboard: ' + (typeof urlQueryParamJobId === 'undefined' ? 'Add' : 'Update') + ' Job'
        }
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={4}>
            <Stack spacing={4}>
              <div>
                <Link
                  color="text.primary"
                  component={RouterLink}
                  href={paths.dashboard.jobs.index}
                  sx={{
                    alignItems: 'center',
                    display: 'inline-flex',
                  }}
                  underline="hover"
                >
                  <SvgIcon sx={{ mr: 1 }}>
                    <ArrowLeftIcon />
                  </SvgIcon>
                  <Typography variant="subtitle2">Jobs</Typography>
                </Link>
              </div>
              <Stack
                alignItems="flex-start"
                direction={{
                  xs: 'column',
                  md: 'row',
                }}
                justifyContent="space-between"
                spacing={4}
              >
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  <Stack spacing={1}>
                    <Typography variant="h4">
                      {(typeof urlQueryParamJobId === 'undefined' ? 'Add' : 'Update') + ' Job'}
                    </Typography>
                    {typeof componentValueJob !== 'undefined' && (
                      <Typography variant="subtitle1">
                        {'"' + componentValueJob.title + '"'}
                      </Typography>
                    )}
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                    ></Stack>
                  </Stack>
                </Stack>
              </Stack>
            </Stack>
            {/* If updating the job, need to check if the job is not undefined
                             so that the JobEditForm doesn't load too early. If it does,
                             the job is passes will be undefined. */}
            {(typeof urlQueryParamJobId === 'undefined' ||
              (typeof urlQueryParamJobId !== 'undefined' &&
                typeof componentValueJob !== 'undefined')) && (
              <JobEditForm paramJob={componentValueJob} />
            )}
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
