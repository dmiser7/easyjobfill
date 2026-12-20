import { useCallback, useEffect, useMemo, useState } from 'react';
import Download01Icon from '@untitled-ui/icons-react/build/esm/Download01';
import PlusIcon from '@untitled-ui/icons-react/build/esm/Plus';
import Upload01Icon from '@untitled-ui/icons-react/build/esm/Upload01';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { jobsApi } from 'src/rest-api/old/jobs';
import { Seo } from 'src/ui/components/seo';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { paths } from 'src/paths';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { JobListFilterAndPageManagement } from 'src/ui/sections/dashboard/jobs/job-list-filter-and-page-management';
import { JobListTable } from 'src/ui/sections/dashboard/jobs/job-list-table';

const DEFAULT_NUM_ROWS_PER_PAGE = 10;
const ALLOWED_NUM_ROWS_PER_PAGE = [5, 10, 25];
const ROWS_PER_PAGE_STORAGE_KEY = 'ejf.jobsList.rowsPerPage';

const readStoredRowsPerPage = () => {
  if (typeof window === 'undefined') {
    return DEFAULT_NUM_ROWS_PER_PAGE;
  }
  const stored = parseInt(window.localStorage.getItem(ROWS_PER_PAGE_STORAGE_KEY), 10);
  return ALLOWED_NUM_ROWS_PER_PAGE.includes(stored) ? stored : DEFAULT_NUM_ROWS_PER_PAGE;
};

const useFilterAndPageManagement = () => {
  const [state, setState] = useState({
    filters: {
      isAll: undefined,
      isOpen: undefined,
      isClosed: undefined,
      isFavorites: undefined,
      companyId: 0,
    },
    page: 0,
    // Initialize with the default (so server and client first render match) and
    // hydrate the persisted value in the effect below.
    rowsPerPage: DEFAULT_NUM_ROWS_PER_PAGE,
    sortBy: 'updatedAt',
    sortDir: 'desc',
  });

  useEffect(() => {
    const storedRowsPerPage = readStoredRowsPerPage();
    if (storedRowsPerPage !== DEFAULT_NUM_ROWS_PER_PAGE) {
      setState((prevState) => ({
        ...prevState,
        rowsPerPage: storedRowsPerPage,
      }));
    }
  }, []);

  const handleFiltersChange = useCallback((filters) => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));
  }, []);

  const handleSortChange = useCallback((sort) => {
    setState((prevState) => ({
      ...prevState,
      sortBy: sort.sortBy,
      sortDir: sort.sortDir,
    }));
  }, []);

  const handlePageChange = useCallback((event, page) => {
    setState((prevState) => ({
      ...prevState,
      page,
    }));
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    const newRowsPerPage = parseInt(event.target.value, 10); // The second argument is not a default
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(ROWS_PER_PAGE_STORAGE_KEY, String(newRowsPerPage));
    }
    setState((prevState) => ({
      ...prevState,
      rowsPerPage: newRowsPerPage,
    }));
  }, []);

  return {
    handleFiltersChange,
    handleSortChange,
    handlePageChange,
    handleRowsPerPageChange,
    state,
  };
};

const useJobsStore = (filterAndPageManagementState) => {
  const isMounted = useMounted();
  const [state, setState] = useState({
    jobs: [],
    jobsCount: 0,
  });

  const handleJobsGet = useCallback(async () => {
    let userObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;

    const jobsRequestUri =
      userObje.accountType === 'recruiter'
        ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;
    // 30s for recruiters, 30min for everyone else.
    const RELOAD_JOBS_DATA_INTERVAL_MS = userObje.accountType === 'recruiter' ? 30000 : 1800000;

    const readCachedJobsData = () => ReduxStore.getState().ejfRequestData[jobsRequestUri];
    const hasCachedJobs = () => {
      const data = readCachedJobsData();
      return typeof data !== 'undefined' && Array.isArray(data.jobs);
    };

    const jobsRequestMetadata = ReduxStore.getState().ejfRequestMetadata[jobsRequestUri];
    const jobsRequestLastMadeAt =
      typeof jobsRequestMetadata === 'undefined' ? undefined : jobsRequestMetadata.madeAt;
    const jobsDataIsStale =
      typeof jobsRequestLastMadeAt !== 'number' ||
      Date.now() - jobsRequestLastMadeAt > RELOAD_JOBS_DATA_INTERVAL_MS;

    // Re-fetch when the cached data is missing/empty (e.g. after a refresh or
    // right after an admin logs in to another account, which clears the cache),
    // not only when it's stale - otherwise we silently render an empty list.
    if (!hasCachedJobs() || jobsDataIsStale) {
      if (userObje.accountType === 'recruiter') {
        await EjfApi.makeGetJobsWithinLastNDaysRequestAsync(
          365,
          (success, responseBodyJson, userMessage) => {
            if (success) {
              //let newJobs = responseBodyJson.jobs;
            } else {
              console.log('src/pages/dashboard/josb/index.js: Failed to get jobs: ' + userMessage);
            }
          }
        );
      } else if (typeof userObje.company === 'undefined' || typeof userObje.company.id === 'undefined') {
        ReduxStore.dispatch(
          ReducerActions.EjfRequestData.setData(
            RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID,
            {
              jobs: [],
              userId: userObje.id,
            }
          )
        );
      } else {
        await EjfApi.makeGetJobsByCompanyIdRequestAsync(
          userObje.company.id,
          (success, responseBodyJson, userMessage) => {
            if (success) {
              //let newJobs = responseBodyJson.jobs;
            } else {
              console.log(
                'src/pages/dashboard/josb/index.js: Failed to get jobs: ' + userMessage
              );
            }
          }
        );
      }
    }

    try {
      const cachedJobsData = readCachedJobsData() || {};
      let jobsArray = Array.isArray(cachedJobsData.jobs) ? cachedJobsData.jobs : [];

      let jobsFilteredArray = [];
      if (
        !filterAndPageManagementState.filters.isAll &&
        !filterAndPageManagementState.filters.isOpen &&
        !filterAndPageManagementState.filters.isClosed &&
        !filterAndPageManagementState.filters.isFavorites
      ) {
        // default: nothing was selected by user
        for (const job of jobsArray) {
          jobsFilteredArray.push(job);
        }
      } else if (filterAndPageManagementState.filters.isAll) {
        for (const job of jobsArray) {
          jobsFilteredArray.push(job);
        }
      } else if (
        filterAndPageManagementState.filters.isOpen ||
        filterAndPageManagementState.filters.isClosed
      ) {
        for (const job of jobsArray) {
          if (filterAndPageManagementState.filters.isOpen) {
            if (job.status === 'open') {
              jobsFilteredArray.push(job);
            }
          } else if (filterAndPageManagementState.filters.isClosed) {
            if (job.status === 'closed') {
              jobsFilteredArray.push(job);
            }
          }
        }
      } else if (filterAndPageManagementState.filters.isFavorites) {
        let logInUserForFavorites =
          ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
        let userFavoriteJobIdsArray =
          logInUserForFavorites && logInUserForFavorites.favorites
            ? logInUserForFavorites.favorites.jobIds || []
            : [];
        for (const job of jobsArray) {
          for (const userFavJobId of userFavoriteJobIdsArray) {
            if (job.id === userFavJobId && job.status === 'open') {
              jobsFilteredArray.push(job);
            }
          }
        }
      }

      if (typeof filterAndPageManagementState.filters.jobsSearchQuery !== 'undefined') {
        let i = jobsFilteredArray.length;
        while (i--) {
          let job = jobsFilteredArray[i];
          if (
            !job.title
              .toLowerCase()
              .includes(filterAndPageManagementState.filters.jobsSearchQuery.toLowerCase())
          ) {
            jobsFilteredArray.splice(i, 1);
          }
        }
      }

      if (filterAndPageManagementState.filters.companyId !== 0) {
        let i = jobsFilteredArray.length;
        while (i--) {
          let job = jobsFilteredArray[i];
          if (job.company.id !== filterAndPageManagementState.filters.companyId) {
            jobsFilteredArray.splice(i, 1);
          }
        }
      }

      let startIndex = filterAndPageManagementState.rowsPerPage * filterAndPageManagementState.page;
      let jobsArrayCut = jobsFilteredArray.slice(
        startIndex,
        startIndex + filterAndPageManagementState.rowsPerPage
      );

      if (isMounted()) {
        setState({
          jobs: jobsArrayCut,
          jobsCount: jobsFilteredArray.length,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, [filterAndPageManagementState, isMounted]);

  useEffect(
    () => {
      handleJobsGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filterAndPageManagementState]
  );

  return {
    ...state,
  };
};

const useJobIds = (jobs = []) => {
  return useMemo(() => {
    return jobs.map((customer) => customer.id);
  }, [jobs]);
};

const Page = () => {
  const filterAndPageManagement = useFilterAndPageManagement();
  let jobsStore = useJobsStore(filterAndPageManagement.state);
  //let jobIds = useJobIds(jobsStore.jobs);

  usePageView();

  useEffect(() => {
    let userJsonObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;

    // We need to periodically get the user's data if the user is a recruiter so we
    // can get their updated subscription infromation in case it's been cancelled due
    // to a failed payment or some other reason.
    if (userJsonObje.accountType === 'recruiter') {
      let logInRequestMetadata =
        ReduxStore.getState().ejfRequestMetadata[RestApiConstants.RequestUris.LOG_IN_USER];
      let logInRequestMadeAt =
        typeof logInRequestMetadata === 'undefined' ? undefined : logInRequestMetadata.madeAt;
      let getUserDataReqsMetadata =
        ReduxStore.getState().ejfRequestMetadata[RestApiConstants.RequestUris.GET_USER_DATA];
      let finalLastGetUserDataReqsMadeAt =
        typeof getUserDataReqsMetadata === 'undefined'
          ? logInRequestMadeAt
          : getUserDataReqsMetadata.madeAt;
      if (Date.now() - finalLastGetUserDataReqsMadeAt > 172800000) {
        // 172800000ms = 2 days
        EjfApi.makeGetUserDataRequestAsync((success, responseBodyJson, userMessage) => {
          if (success) {
          } else {
          }
        });
      }
    }
  }, []);

  const userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  const canAddJob = userAccountType === 'employee' || userAccountType === 'searchFirm';

  const jobCountLabel =
    jobsStore.jobsCount === 1 ? '1 job' : `${jobsStore.jobsCount.toLocaleString('en-US')} jobs`;

  return (
    <>
      <Seo title="Dashboard: Job List" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
        <Container maxWidth="xl">
          <Stack spacing={4}>
            <Stack
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              spacing={2}
            >
              <Stack spacing={1}>
                <Typography variant="h4">Jobs</Typography>
                <Typography
                  color="text.secondary"
                  variant="body2"
                >
                  {jobCountLabel}
                </Typography>
              </Stack>
              {canAddJob && (
                <Button
                  href={paths.dashboard.jobs.edit}
                  startIcon={
                    <SvgIcon>
                      <PlusIcon />
                    </SvgIcon>
                  }
                  variant="contained"
                  color="primary"
                >
                  Add job
                </Button>
              )}
            </Stack>
            <Card>
              <JobListFilterAndPageManagement
                onFiltersChange={filterAndPageManagement.handleFiltersChange}
                onSortChange={filterAndPageManagement.handleSortChange}
                sortBy={filterAndPageManagement.state.sortBy}
                sortDir={filterAndPageManagement.state.sortDir}
              />
              <JobListTable
                count={jobsStore.jobsCount}
                items={jobsStore.jobs}
                onPageChange={filterAndPageManagement.handlePageChange}
                onRowsPerPageChange={filterAndPageManagement.handleRowsPerPageChange}
                page={filterAndPageManagement.state.page}
                rowsPerPage={filterAndPageManagement.state.rowsPerPage}
              />
            </Card>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;

export default Page;
