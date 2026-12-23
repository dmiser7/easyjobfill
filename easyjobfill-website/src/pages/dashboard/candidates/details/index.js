import { useCallback, useEffect, useState } from 'react';
import ArrowLeftIcon from '@untitled-ui/icons-react/build/esm/ArrowLeft';
import Edit02Icon from '@untitled-ui/icons-react/build/esm/Edit02';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as StringUtils from 'src/utils/new/string-utils';
import { EmptyState } from 'src/ui/components/empty-state';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import { SeverityPill } from 'src/ui/components/severity-pill';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { paths } from 'src/paths';
import { CandidateBasicDetails } from 'src/ui/sections/dashboard/candidates/candidate-basic-details';
import { CandidateAdditionalDetails } from 'src/ui/sections/dashboard/candidates/candidate-additional-details';
import { CandidateJobDetails } from 'src/ui/sections/dashboard/candidates/candidate-job-details';
import { CandidateDataManagement } from 'src/ui/sections/dashboard/candidates/candidate-data-management';
import { getInitials } from 'src/utils/old/get-initials';

import { useCandidateStatuses } from 'src/rest-api/new/app-settings-api';
const CANDIDATE_STATUS_COLOR = {
  inReview: 'info',
  attemptedContact: 'info',
  interviewScheduled: 'warning',
  noResponseFromCandidate: 'error',
  declinedOffer: 'error',
  acceptedOffer: 'success',
  hired: 'success',
  jobFilled: 'success',
  anotherCandidateHired: 'error',
  rejectedDoesNotMeetRequirements: 'error',
  rejectedMoreQualifiedCandidatesInPipeline: 'error',
  inRetention: 'warning',
  alreadyAppliedThroughAnotherSource: 'info',
  followUpRequest: 'info',
  commentAdded: 'info',
  jobOnHold: 'warning',
};

// Minimum time the loading state stays visible. Without this, a fast cache hit
// would flash for ~10ms and the user would perceive the not-found state appearing
// out of nowhere with no loading feedback.
const MIN_LOADING_MS = 300;

const useCandidate = (urlQueryParamCandidateId) => {
  const isMounted = useMounted();
  const [state, setState] = useState({ candidate: null, loading: true });

  useEffect(() => {
    const startTime = Date.now();

    const finish = (next) => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, MIN_LOADING_MS - elapsed);
      setTimeout(() => {
        if (isMounted()) setState(next);
      }, remaining);
    };

    // Next.js useSearchParams returns nothing on first render in the pages router,
    // so urlQueryParamCandidateId is NaN until hydration completes. Stay in loading
    // until the real value lands; this effect re-runs when it does.
    if (!urlQueryParamCandidateId || Number.isNaN(urlQueryParamCandidateId)) {
      return;
    }

    const userObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
    const reqUri =
      userObje.accountType === 'recruiter'
        ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;

    const findCandidate = () => {
      const jobsArray = ReduxStore.getState().ejfRequestData[reqUri]?.jobs || [];
      const targetId = String(urlQueryParamCandidateId);
      for (const job of jobsArray) {
        for (const c of job.candidates || []) {
          if (String(c.id) === targetId) return c;
        }
      }
      return null;
    };

    const cached = findCandidate();
    if (cached) {
      finish({ candidate: cached, loading: false });
      return;
    }

    const onComplete = () => finish({ candidate: findCandidate(), loading: false });

    if (userObje.accountType === 'recruiter') {
      EjfApi.makeGetJobsWithinLastNDaysRequestAsync(365, onComplete);
    } else if (userObje?.company?.id) {
      EjfApi.makeGetJobsByCompanyIdRequestAsync(userObje.company.id, onComplete);
    } else {
      finish({ candidate: null, loading: false });
    }
  }, [urlQueryParamCandidateId, isMounted]);

  return state;
};

const Page = () => {
  const candidateStatuses = useCandidateStatuses();
  const router = useRouter();
  const searchParams = useSearchParams();
  let urlQueryParamJobId = searchParams.get('jobId') || undefined;
  let urlQueryParamCandidateId = searchParams.get('candidateId') || undefined;
  // urlQueryParamJobId and urlQueryParamCandidateId will be undefined for some reason
  // when opening this page in a new tab, so we use Redux to retrieve the job ID
  // in case it's undefined.
  if (typeof urlQueryParamJobId === 'undefined') {
    urlQueryParamJobId = ReduxStore.getState().appState.general.currentlyUsedJobId;
  }
  if (typeof urlQueryParamCandidateId === 'undefined') {
    urlQueryParamCandidateId = ReduxStore.getState().appState.general.currentlyUsedCandidateId;
  }
  // URL query parameters get reset in Redux in useEffect(), so we must persist any that
  // we need persisted.
  const [urlQueryParamJobIdConst] = useState(urlQueryParamJobId);
  const { candidate, loading } = useCandidate(parseInt(urlQueryParamCandidateId));
  const [configShouldShowCircleLoadingBar, setConfigShouldShowCircleLoadingBar] = useState(false);
  const [configSelecqtedCandidateForClosing, setConfigSelectedCandidateForClosing] = useState();
  const [configShouldShowBasicQuestionAnswerDialog, setConfigShouldShowBasicQuestionAnswerDialog] =
    useState(false);
  const [generalInfoDialogMessage, setGeneralInfoDialogMessage] = useState();
  const [statusDidCandidateGetRemovedSuccessfully, setStatusDidCandidateGetRemovedSuccessfully] =
    useState(false);

  usePageView();

  useEffect(() => {
    setTimeout(() => {
      // Need to clear the relative Redux data. However, after a certain time
      // because otherwise the useState variables will be undefined.
      ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobId(undefined));
      ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedCandidateId(undefined));
    }, 500);
  }, []);

  if (loading) {
    return (
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!candidate) {
    return (
      <Box
        component="main"
        sx={{ flexGrow: 1, py: 8 }}
      >
        <Container maxWidth="xl">
          <Stack spacing={4}>
            <div>
              <Link
                color="text.primary"
                component={RouterLink}
                href={paths.dashboard.candidates.index}
                sx={{ alignItems: 'center', display: 'inline-flex' }}
                underline="hover"
              >
                <SvgIcon sx={{ mr: 1 }}>
                  <ArrowLeftIcon />
                </SvgIcon>
                <Typography variant="subtitle2">Candidates</Typography>
              </Link>
            </div>
            <EmptyState
              title="Candidate not found"
              body="This candidate may have been removed, or the link is incorrect. Head back to the candidates list to find what you're looking for."
              actionLabel="Back to candidates"
              onAction={() => router.push(paths.dashboard.candidates.index)}
            />
          </Stack>
        </Container>
      </Box>
    );
  }

  return (
    <>
      <Seo title="Dashboard: Candidate Details" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
        {typeof generalInfoDialogMessage !== 'undefined' && (
          <GeneralInfoDialog
            message={generalInfoDialogMessage}
            handleClose={() => {
              setGeneralInfoDialogMessage(undefined);
            }}
          />
        )}
        <Container maxWidth="xl">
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
                alignItems={{ xs: 'flex-start', md: 'center' }}
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                spacing={3}
              >
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  <Avatar
                    sx={{
                      backgroundColor: 'accent.alpha12',
                      color: 'accent.dark',
                      height: 56,
                      width: 56,
                      fontSize: 18,
                      fontWeight: 600,
                    }}
                  >
                    {getInitials(candidate.firstName + ' ' + candidate.lastName)}
                  </Avatar>
                  <Stack spacing={0.5}>
                    <Typography variant="h4">
                      {candidate.firstName + ' ' + candidate.lastName}
                    </Typography>
                    {candidate.status && (
                      <Box>
                        <SeverityPill color={CANDIDATE_STATUS_COLOR[candidate.status] || 'info'}>
                          {candidateStatuses.labelFor(candidate.status)}
                        </SeverityPill>
                      </Box>
                    )}
                  </Stack>
                </Stack>
                {ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
                  .accountType === 'recruiter' && (
                  <Button
                    color="primary"
                    variant="outlined"
                    component={RouterLink}
                    startIcon={
                      <SvgIcon>
                        <Edit02Icon />
                      </SvgIcon>
                    }
                    href={
                      paths.dashboard.candidates.edit +
                      '?jobId=' +
                      urlQueryParamJobIdConst +
                      '&candidateId=' +
                      candidate.id
                    }
                  >
                    Edit
                  </Button>
                )}
              </Stack>
            </Stack>
            <div>
              <Grid
                container
                spacing={4}
              >
                <Grid
                  xs={12}
                  lg={4}
                >
                  <Stack spacing={4}>
                    <CandidateBasicDetails candidate={candidate} />
                    <CandidateAdditionalDetails candidate={candidate} />
                  </Stack>
                </Grid>
                <Grid
                  xs={12}
                  lg={8}
                >
                  <Stack spacing={4}>
                    <CandidateJobDetails
                      candidate={candidate}
                      onCandidateDetailsUpdateButtonClick={(
                        fieldValueDropdownSelectedCandidateStatus,
                        fieldValueUserEmployeeComment
                      ) => {
                        //setConfigShouldShowCircleLoadingBar(true);

                        if (fieldValueUserEmployeeComment === null) {
                          fieldValueUserEmployeeComment = '';
                        }
                        let fieldValueUserEmployeeCommentFrmtd = fieldValueUserEmployeeComment
                          .replace(/\s{2,}/g, ' ')
                          .trim();
                        let newCandidate = {
                          data: {
                            candidate: {
                              status: fieldValueDropdownSelectedCandidateStatus,
                              userEmployeeComment: fieldValueUserEmployeeCommentFrmtd,
                            },
                            other: {
                              jobId: parseInt(urlQueryParamJobIdConst),
                            },
                          },
                        };

                        const REMAKE_GET_JOBS_REQUEST_INSTEAD_OF_UPDATING_CANDIDATE_MANUALLY = false;
                        EjfApi.makeUpdateCandidateRequestAsync(
                          candidate.id,
                          newCandidate,
                          (success, responseBodyJson, userMessage) => {
                            if (success) {
                              let userObje =
                                ReduxStore.getState().ejfRequestData[
                                  RestApiConstants.RequestUris.LOG_IN_USER
                                ].user;
                              if (REMAKE_GET_JOBS_REQUEST_INSTEAD_OF_UPDATING_CANDIDATE_MANUALLY) {
                                if (userObje.accountType === 'recruiter') {
                                  EjfApi.makeGetJobsWithinLastNDaysRequestAsync(
                                    365,
                                    (success, responseBodyJson, userMessage) => {
                                      if (success) {
                                        setGeneralInfoDialogMessage(
                                          'Candidate updated successfully.'
                                        );
                                      } else {
                                        console.log(
                                          'src/pages/dashboard/candiates/details/index.js: Failed to get jobs: ' +
                                            userMessage
                                        );
                                      }
                                    }
                                  );
                                } else {
                                  EjfApi.makeGetJobsByCompanyIdRequestAsync(
                                    userObje.company.id,
                                    (success, responseBodyJson, userMessage) => {
                                      if (success) {
                                        setGeneralInfoDialogMessage(
                                          'Candidate updated successfully.'
                                        );
                                      } else {
                                        console.log(
                                          'src/pages/dashboard/candiates/details/index.js: Failed to get jobs: ' +
                                            userMessage
                                        );
                                      }
                                    }
                                  );
                                }
                              } else {
                                let jobsArray;
                                if (userObje.accountType === 'recruiter') {
                                  jobsArray =
                                    ReduxStore.getState().ejfRequestData[
                                      RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
                                    ].jobs;
                                } else {
                                  jobsArray =
                                    ReduxStore.getState().ejfRequestData[
                                      RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID
                                    ].jobs;
                                }
                                for (const job of jobsArray) {
                                  for (const candidate of job.candidates) {
                                    if (candidate.id === parseInt(urlQueryParamCandidateId)) {
                                      candidate.status = fieldValueDropdownSelectedCandidateStatus;
                                      candidate.userEmployeeComment =
                                        fieldValueUserEmployeeCommentFrmtd;
                                    }
                                  }
                                }
                                let reqsUriKey =
                                  userObje.accountType === 'recruiter'
                                    ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
                                    : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;
                                ReduxStore.dispatch(
                                  ReducerActions.EjfRequestData.setData(reqsUriKey, {
                                    jobs: jobsArray,
                                    userId: userObje.id,
                                  })
                                );

                                if (success) {
                                  setGeneralInfoDialogMessage('Candidate updated successfully.');
                                } else {
                                  console.log(
                                    'src/pages/dashboard/candiates/details/index.js: Failed to get jobs: ' +
                                      userMessage
                                  );
                                }
                              }
                            } else {
                              setGeneralInfoDialogMessage(
                                'Failed to update candidate: ' + userMessage
                              );
                            }
                          }
                        );
                      }}
                    />
                    <CandidateDataManagement
                      candidate={candidate}
                      buttonOnClick={(fileId) => () => {
                        let url = RestApiConstants.BASE_URL + '/files/' + fileId;
                        window.open(url, '_blank');
                      }}
                    />
                    {configShouldShowCircleLoadingBar && <CircularProgress />}
                  </Stack>
                </Grid>
              </Grid>
            </div>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
