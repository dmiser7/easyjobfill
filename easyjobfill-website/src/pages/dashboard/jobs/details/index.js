import { useCallback, useEffect, useState } from 'react';
import ArrowLeftIcon from '@untitled-ui/icons-react/build/esm/ArrowLeft';
import Edit02Icon from '@untitled-ui/icons-react/build/esm/Edit02';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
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
import * as AppUtils from 'src/utils/new/app-utils';
import * as StringUtils from 'src/utils/new/string-utils';
import { EmptyState } from 'src/ui/components/empty-state';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { BasicQuestionAnswerDialog } from 'src/ui/components/basic-question-answer-dialog';
import { RouterLink } from 'src/ui/components/router-link';
import { Seo } from 'src/ui/components/seo';
import { SeverityPill } from 'src/ui/components/severity-pill';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useRouter } from 'src/ui/hooks/use-router';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { paths } from 'src/paths';
import { JobBasicDetails } from 'src/ui/sections/dashboard/jobs/job-basic-details';
import { JobAdditionalDetails } from 'src/ui/sections/dashboard/jobs/job-additional-details';
import { JobDataManagement } from 'src/ui/sections/dashboard/jobs/job-data-management';

// Minimum time the loading state stays visible. Without this, a fast cache hit
// would flash for ~10ms and the user would perceive the not-found state appearing
// out of nowhere with no loading feedback.
const MIN_LOADING_MS = 300;

const useJob = (urlQueryParamJobId) => {
  const isMounted = useMounted();
  const [state, setState] = useState({ job: null, loading: true });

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
    // so urlQueryParamJobId is NaN until hydration completes. Stay in loading
    // until the real value lands; this effect re-runs when it does.
    if (!urlQueryParamJobId || Number.isNaN(urlQueryParamJobId)) {
      return;
    }

    const userJsonObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
    const reqUri =
      userJsonObje.accountType === 'recruiter'
        ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;

    const findJob = () => {
      const jobsArray = ReduxStore.getState().ejfRequestData[reqUri]?.jobs || [];
      const targetId = String(urlQueryParamJobId);
      return jobsArray.find((j) => String(j.id) === targetId) || null;
    };

    const cached = findJob();
    if (cached) {
      finish({ job: cached, loading: false });
      return;
    }

    const onComplete = () => finish({ job: findJob(), loading: false });

    if (userJsonObje.accountType === 'recruiter') {
      EjfApi.makeGetJobsWithinLastNDaysRequestAsync(365, onComplete);
    } else if (userJsonObje?.company?.id) {
      EjfApi.makeGetJobsByCompanyIdRequestAsync(userJsonObje.company.id, onComplete);
    } else {
      finish({ job: null, loading: false });
    }
  }, [urlQueryParamJobId, isMounted]);

  return state;
};

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQueryParamJobId = searchParams.get('jobId') || undefined;
  const { job, loading } = useJob(parseInt(urlQueryParamJobId));
  const [configShouldShowBasicQuestionAnswerDialog, setConfigShouldShowBasicQuestionAnswerDialog] =
    useState(false);
  const [configShouldShowCircleLoadingBar, setConfigShouldShowCircleLoadingBar] = useState(false);
  const [confGeneralInfoDialogMessage, setConfGeneralInfoDialogMessage] = useState();
  const [compValueJobCandidates, setCompValueJobCandidates] = useState();

  usePageView();

  // Important note: #useEffect() must be placed before the "if (!job)" conditional block.
  useEffect(() => {
    if (job) {
      let userJsonObje =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
      if (userJsonObje.accountType === 'recruiter') {
        let candidatesArray = [];
        for (const cand of job.candidates) {
          if (cand.submittedByUserRecruiter.id === userJsonObje.id) {
            candidatesArray.push(cand);
          }
        }
        setCompValueJobCandidates(candidatesArray);
      } else {
        setCompValueJobCandidates(job.candidates);
      }
    }
  }, [job]);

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

  if (!job) {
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
                href={paths.dashboard.jobs.index}
                sx={{ alignItems: 'center', display: 'inline-flex' }}
                underline="hover"
              >
                <SvgIcon sx={{ mr: 1 }}>
                  <ArrowLeftIcon />
                </SvgIcon>
                <Typography variant="subtitle2">Jobs</Typography>
              </Link>
            </div>
            <EmptyState
              title="Job not found"
              body="This job may have been removed, or the link is incorrect. Head back to the jobs list to find what you're looking for."
              actionLabel="Back to jobs"
              onAction={() => router.push(paths.dashboard.jobs.index)}
            />
          </Stack>
        </Container>
      </Box>
    );
  }

  return (
    <>
      <Seo title="Dashboard: Job Details" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
        {configShouldShowBasicQuestionAnswerDialog && (
          <BasicQuestionAnswerDialog
            message={'Are you sure you want to close this job?'}
            button1Text={'Cancel'}
            button2Text={'Close'}
            handleButton1Click={() => {
              // We need to call this here so that the dialog can be shown again if the user
              // clicks the "Close Job" button.
              setConfigShouldShowBasicQuestionAnswerDialog(false);
            }}
            handleButton2Click={() => {
              setConfigShouldShowCircleLoadingBar(true);

              EjfApi.makeCloseJobRequestAsync(job.id, (success, responseBodyJson, userMessage) => {
                setConfigShouldShowCircleLoadingBar(false);

                if (success) {
                  let userJsonObje =
                    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]
                      .user;
                  EjfApi.makeGetJobsByCompanyIdRequestAsync(
                    userJsonObje.company.id,
                    (success, responseBodyJson, userMessage) => {
                      if (success) {
                        let newJobs = responseBodyJson.jobs;
                        setConfGeneralInfoDialogMessage('Job closed successfully.');
                      } else {
                        console.log(
                          'src/pages/dashboard/index.js: Failed to get jobs: ' + userMessage
                        );
                      }
                    }
                  );
                } else {
                  console.log(
                    'src/pages/dashboard/jobs/details/index.js: Failed to close job: ' + userMessage
                  );
                  setConfGeneralInfoDialogMessage('Failed to close job: ' + userMessage);
                }
              });
            }}
          />
        )}
        {typeof confGeneralInfoDialogMessage !== 'undefined' && (
          <GeneralInfoDialog
            message={confGeneralInfoDialogMessage}
            handleClose={() => {
              if (!confGeneralInfoDialogMessage.includes('your work list')) {
                router.push(paths.dashboard.jobs.index);
              }
              setConfGeneralInfoDialogMessage(undefined);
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
                alignItems={{ xs: 'flex-start', md: 'center' }}
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                spacing={3}
              >
                <Stack spacing={1.5}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    flexWrap="wrap"
                    useFlexGap
                  >
                    <Typography variant="h4">{job.title}</Typography>
                    <SeverityPill color={job.status === 'open' ? 'success' : 'error'}>
                      {job.status === 'open' ? 'Open' : 'Closed'}
                    </SeverityPill>
                  </Stack>
                  {job?.company?.name && (
                    <Typography
                      color="text.secondary"
                      variant="body2"
                    >
                      {StringUtils.convertCamelCaseToSentenceTextCase(job.company.name)}
                    </Typography>
                  )}
                  <Stack
                    direction="row"
                    spacing={1}
                    flexWrap="wrap"
                    useFlexGap
                  >
                    <Chip
                      variant="outlined"
                      label={StringUtils.convertCamelCaseToSentenceTextCase(job.type)}
                      size="small"
                    />
                    <Chip
                      variant="outlined"
                      label={StringUtils.getWorkModel(job.workModel)}
                      size="small"
                    />
                    <Chip
                      variant="outlined"
                      label={StringUtils.convertValueTextToSentenceTextCase(job.seniorityLevel)}
                      size="small"
                    />
                  </Stack>
                </Stack>
                {(() => {
                  const accountType =
                    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]
                      .user.accountType;
                  const canEdit = accountType === 'employee' || accountType === 'searchFirm';
                  if (!canEdit) return null;
                  return (
                    <Button
                      color="primary"
                      variant="outlined"
                      startIcon={
                        <SvgIcon>
                          <Edit02Icon />
                        </SvgIcon>
                      }
                      onClick={() => {
                        ReduxStore.dispatch(
                          ReducerActions.AppState.General.setCurrentlyUsedJobId(job.id)
                        );
                        window.open(paths.dashboard.jobs.edit + '?jobId=' + job.id, '_self');
                      }}
                    >
                      Edit
                    </Button>
                  );
                })()}
              </Stack>
            </Stack>
            <div>
              <Grid
                container
                spacing={4}
              >
                <Grid
                  xs={12}
                  lg={8}
                >
                  <JobBasicDetails job={job} />
                </Grid>
                <Grid
                  xs={12}
                  lg={4}
                >
                  <Stack spacing={4}>
                    {typeof compValueJobCandidates !== 'undefined' && (
                      <JobAdditionalDetails
                        job={job}
                        candidates={compValueJobCandidates}
                      />
                    )}
                    <JobDataManagement
                      job={job}
                      button1OnClick={() => {
                        setConfigShouldShowCircleLoadingBar(true);

                        let userJsonObje =
                          ReduxStore.getState().ejfRequestData[
                            RestApiConstants.RequestUris.LOG_IN_USER
                          ].user;
                        if (AppUtils.isJobInUserFavoriteJobList(job)) {
                          setConfGeneralInfoDialogMessage(
                            'The job has been removed from your work list.'
                          );
                          EjfApi.makeRemoveUserFavoriteJobRequest(
                            job.id,
                            userJsonObje.id,
                            userJsonObje.accountType,
                            (success, responseBodyJson, userMessage) => {
                              setConfigShouldShowCircleLoadingBar(false);
                              if (success) {
                                let userFavoriteJobIdsArray =
                                  ReduxStore.getState().ejfRequestData[
                                    RestApiConstants.RequestUris.LOG_IN_USER
                                  ].user.favorites.jobIds;
                                const index = userFavoriteJobIdsArray.indexOf(job.id);
                                if (index > -1) {
                                  userFavoriteJobIdsArray.splice(index, 1);
                                }
                                ReduxStore.dispatch(
                                  ReducerActions.EjfRequestData.setData(
                                    RestApiConstants.RequestUris.LOG_IN_USER,
                                    {
                                      ...ReduxStore.getState().ejfRequestData[
                                        RestApiConstants.RequestUris.LOG_IN_USER
                                      ],
                                      user: {
                                        ...userJsonObje,
                                        favorites: {
                                          jobIds: userFavoriteJobIdsArray,
                                        },
                                      },
                                    }
                                  )
                                );
                              } else {
                                console.log(
                                  'src/pages/dashboard/jobs/details/index.js: Failed to add user favorite job: ' +
                                    userMessage
                                );
                              }
                            }
                          );
                        } else {
                          setConfGeneralInfoDialogMessage(
                            'The job has been added to your work list.'
                          );
                          EjfApi.makeAddUserFavoriteJobRequest(
                            job.id,
                            userJsonObje.id,
                            userJsonObje.accountType,
                            (success, responseBodyJson, userMessage) => {
                              setConfigShouldShowCircleLoadingBar(false);
                              if (success) {
                                let userFavoriteJobIdsArray =
                                  ReduxStore.getState().ejfRequestData[
                                    RestApiConstants.RequestUris.LOG_IN_USER
                                  ].user.favorites.jobIds;
                                userFavoriteJobIdsArray.push(job.id);
                                ReduxStore.dispatch(
                                  ReducerActions.EjfRequestData.setData(
                                    RestApiConstants.RequestUris.LOG_IN_USER,
                                    {
                                      ...ReduxStore.getState().ejfRequestData[
                                        RestApiConstants.RequestUris.LOG_IN_USER
                                      ],
                                      user: {
                                        ...userJsonObje,
                                        favorites: {
                                          jobIds: userFavoriteJobIdsArray,
                                        },
                                      },
                                    }
                                  )
                                );
                              } else {
                                console.log(
                                  'src/pages/dashboard/jobs/details/index.js: Failed to add user favorite job: ' +
                                    userMessage
                                );
                              }
                            }
                          );
                        }
                      }}
                      button2OnClick={() => {
                        if (configShouldShowCircleLoadingBar) {
                          // A request is currently being made.
                          return;
                        }

                        if (job.status === 'open') {
                          setConfigShouldShowBasicQuestionAnswerDialog(true);
                        } else {
                          setConfigShouldShowCircleLoadingBar(true);

                          EjfApi.makeReopenJobRequestAsync(
                            job.id,
                            (success, responseBodyJson, userMessage) => {
                              setConfigShouldShowCircleLoadingBar(false);

                              if (success) {
                                let userJsonObje =
                                  ReduxStore.getState().ejfRequestData[
                                    RestApiConstants.RequestUris.LOG_IN_USER
                                  ].user;
                                EjfApi.makeGetJobsByCompanyIdRequestAsync(
                                  userJsonObje.company.id,
                                  (success, responseBodyJson, userMessage) => {
                                    if (success) {
                                      setConfGeneralInfoDialogMessage('Job reopened successfully.');
                                    } else {
                                      console.log(
                                        'src/pages/dashboard/index.js: Failed to get jobs: ' +
                                          userMessage
                                      );
                                    }
                                  }
                                );
                              } else {
                                console.log(
                                  'src/pages/dashboard/jobs/details/index.js: Failed to reopen job: ' +
                                    userMessage
                                );
                                setConfGeneralInfoDialogMessage(
                                  'Failed to reopen job: ' + userMessage
                                );
                              }
                            }
                          );
                        }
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
