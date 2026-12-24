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
import { CandidateEditForm } from 'src/ui/sections/dashboard/candidates/candidate-edit-form';
import { getInitials } from 'src/utils/old/get-initials';
import { BreadcrumbsSeparator } from 'src/ui/components/breadcrumbs-separator';

const Page = () => {
  const searchParams = useSearchParams();
  const urlQueryParamJobId = searchParams.get('jobId') || undefined;
  const urlQueryParamCandidateId = searchParams.get('candidateId') || undefined;
  // Set by "Submit candidate" on a job page: preselects that job for a new candidate.
  const urlQueryParamForJobId = searchParams.get('forJobId') || undefined;
  const [componentValueCandidate, setComponentValueCandidate] = useState();

  usePageView();

  useEffect(() => {
    if (typeof urlQueryParamCandidateId !== 'undefined') {
      let userObje =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
      let jobsArray;
      if (userObje.accountType === 'recruiter') {
        jobsArray =
          ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
          ].jobs;
      } else {
        jobsArray =
          ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID]
            .jobs;
      }

      outer: for (const job of jobsArray) {
        for (const candidate of job.candidates) {
          if (candidate.id === parseInt(urlQueryParamCandidateId)) {
            setComponentValueCandidate(candidate);
            break outer;
          }
        }
      }
    } else {
      setComponentValueCandidate(undefined);
    }
  }, [urlQueryParamCandidateId]); // TODO: error when adding candidate

  return (
    <>
      <Seo
        title={
          'Dashboard: ' +
          (typeof urlQueryParamCandidateId === 'undefined' ? 'Add' : 'Update') +
          ' Candidate'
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
                  href={paths.dashboard.candidates.index}
                  sx={{
                    alignItems: 'center',
                    display: 'inline-flex',
                  }}
                  underline="hover"
                >
                  <SvgIcon sx={{ mr: 1 }}>
                    <ArrowLeftIcon />
                  </SvgIcon>
                  <Typography variant="subtitle2">Candidates</Typography>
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
                      {(typeof urlQueryParamCandidateId === 'undefined' ? 'Add' : 'Update') +
                        ' Candidate'}
                    </Typography>
                    {typeof componentValueCandidate !== 'undefined' && (
                      <Typography variant="subtitle1">
                        {'"' +
                          componentValueCandidate.firstName +
                          ' ' +
                          componentValueCandidate.lastName +
                          '"'}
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
            {/* If updating the candidate, need to check if the candidate is not undefined
                             so that the CandidateEditForm doesn't load too early. If it does,
                             the candidate is passes will be undefined. */}
            {(typeof urlQueryParamCandidateId === 'undefined' ||
              (typeof urlQueryParamCandidateId !== 'undefined' &&
                typeof componentValueCandidate !== 'undefined')) && (
              <CandidateEditForm
                paramJobId={urlQueryParamJobId}
                paramForJobId={urlQueryParamForJobId}
                paramCandidate={componentValueCandidate}
              />
            )}
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
