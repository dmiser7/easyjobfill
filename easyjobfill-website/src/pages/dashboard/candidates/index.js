import { useCallback, useEffect, useMemo, useState } from 'react';
import PlusIcon from '@untitled-ui/icons-react/build/esm/Plus';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { RestApiConstants } from 'src/rest-api/new';
import { Seo } from 'src/ui/components/seo';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import { paths } from 'src/paths';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { CandidateListFilterAndPageManagement } from 'src/ui/sections/dashboard/candidates/candidate-list-filter-and-page-management';
import { CandidateListTable } from 'src/ui/sections/dashboard/candidates/candidate-list-table';

const useFilterAndPageManagement = () => {
  const [state, setState] = useState({
    filters: {
      jobId: -1,
      searchQuery: undefined,
    },
    page: 0,
    rowsPerPage: 10,
    sortBy: 'updatedAt',
    sortDir: 'desc',
  });

  const handleFiltersChange = useCallback((filters) => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));

    ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobId(filters.jobId));
  }, []);

  const handlePageChange = useCallback((event, page) => {
    setState((prevState) => ({
      ...prevState,
      page,
    }));
  }, []);

  const handleRowsPerPageChange = useCallback((event) => {
    setState((prevState) => ({
      ...prevState,
      rowsPerPage: parseInt(event.target.value, 10),
    }));
  }, []);

  return {
    handleFiltersChange,
    handlePageChange,
    handleRowsPerPageChange,
    state,
  };
};

const useCandidatesStore = (filterAndPageManagementState) => {
  const isMounted = useMounted();
  const [state, setState] = useState({
    candidates: [],
    candidatesCount: 0,
    candidateIdJobNamesSubmittedToMap: {},
  });

  const handleCandidatesGet = useCallback(async () => {
    try {
      let userJsonObje =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
      let jobsArray;
      if (userJsonObje.accountType === 'recruiter') {
        jobsArray =
          ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
          ].jobs;
      } else {
        jobsArray =
          ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID]
            .jobs;
      }

      // One row per job submission. A person submitted to two jobs shows as two rows,
      // each with its own job, so submissions to different jobs are never mixed together.
      let candidatesFilteredArray = [];
      for (const job of jobsArray) {
        if (
          filterAndPageManagementState.filters.jobId !== -1 &&
          job.id !== filterAndPageManagementState.filters.jobId
        ) {
          continue;
        }
        for (const jobCandidate of job.candidates || []) {
          candidatesFilteredArray.push({
            ...jobCandidate,
            rowKey: jobCandidate.id + '-' + job.id,
            rowJobId: job.id,
            rowJobTitle: job.title,
          });
        }
      }
      candidatesFilteredArray = candidatesFilteredArray.filter(
        (item, index, self) => index === self.findIndex((t) => t.rowKey === item.rowKey)
      );

      if (
        typeof filterAndPageManagementState.filters.searchQuery !== 'undefined' &&
        filterAndPageManagementState.filters.searchQuery.length > 0
      ) {
        candidatesFilteredArray = candidatesFilteredArray.filter((candidate) => {
          const candidateName = candidate.firstName + ' ' + candidate.lastName;
          return candidateName
            .toLowerCase()
            .includes(filterAndPageManagementState.filters.searchQuery.toLowerCase());
        });
      }

      if (userJsonObje.accountType === 'recruiter') {
        let listIndex = candidatesFilteredArray.length;
        while (listIndex--) {
          let item = candidatesFilteredArray[listIndex];
          if (item.submittedByUserRecruiter.id !== userJsonObje.id) {
            candidatesFilteredArray.splice(listIndex, 1);
          }
        }
      }

      let startIndex = filterAndPageManagementState.rowsPerPage * filterAndPageManagementState.page;
      candidatesFilteredArray.sort((a, b) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return dateB - dateA;
      });

      let candidatesArrayCut = candidatesFilteredArray.slice(
        startIndex,
        startIndex + filterAndPageManagementState.rowsPerPage
      );

      let _candIdJobNamesSubmittedToMap = {};
      for (const _candidate of candidatesFilteredArray) {
        _candIdJobNamesSubmittedToMap[_candidate.rowKey] = [
          { id: _candidate.rowJobId, title: _candidate.rowJobTitle },
        ];
      }

      if (isMounted()) {
        setState({
          candidates: candidatesArrayCut,
          candidatesCount: candidatesFilteredArray.length,
          candidateIdJobNamesSubmittedToMap: _candIdJobNamesSubmittedToMap,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, [filterAndPageManagementState, isMounted]);

  useEffect(
    () => {
      handleCandidatesGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filterAndPageManagementState]
  );

  return {
    ...state,
  };
};

const useCandidateIds = (candidates = []) => {
  return useMemo(() => {
    return candidates.map((customer) => customer.id);
  }, [candidates]);
};

const Page = () => {
  const searchParams = useSearchParams();
  // This isn't currently used, but it's saved here in case it's needed.
  const urlQueryParamJobId = searchParams.get('jobId') || undefined;
  const [urlQueryParamJob, setUrlQueryParamJob] = useState();

  const filterAndPageManagement = useFilterAndPageManagement();
  const candidatesStore = useCandidatesStore(filterAndPageManagement.state);
  const candidateIds = useCandidateIds(candidatesStore.candidates);

  useEffect(() => {
    const userJsonObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;

    const readJobsArray = () => {
      const reqUri =
        userJsonObje.accountType === 'recruiter'
          ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
          : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;
      return ReduxStore.getState().ejfRequestData[reqUri]?.jobs || [];
    };

    const applyFilters = () => {
      const jobsArray = readJobsArray();
      if (jobsArray.length === 0) return;
      let dropdownDefaultJob = { id: -1 };
      for (const job of jobsArray) {
        if (job.id === parseInt(urlQueryParamJobId)) {
          dropdownDefaultJob = job;
          break;
        }
      }
      filterAndPageManagement.handleFiltersChange({ jobId: dropdownDefaultJob.id });
    };

    if (readJobsArray().length > 0) {
      applyFilters();
      return;
    }

    // Jobs aren't loaded yet (e.g. user navigated directly to /dashboard/candidates).
    // Trigger the same fetch as the overview page, then apply filters.
    if (userJsonObje.accountType === 'recruiter') {
      EjfApi.makeGetJobsWithinLastNDaysRequestAsync(365, (success) => {
        if (success) applyFilters();
      });
    } else if (userJsonObje?.company?.id) {
      EjfApi.makeGetJobsByCompanyIdRequestAsync(userJsonObje.company.id, (success) => {
        if (success) applyFilters();
      });
    }
  }, []);

  usePageView();

  const userJsonObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  const jobsArray =
    (userJsonObje.accountType === 'recruiter'
      ? ReduxStore.getState().ejfRequestData[
          RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        ]?.jobs
      : ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID]
          ?.jobs) || [];

  const userAccountType = userJsonObje.accountType;
  const canAddCandidate =
    userAccountType === 'recruiter' &&
    typeof filterAndPageManagement.state.filters.jobId !== 'undefined';

  const candidateCountLabel =
    candidatesStore.candidatesCount === 1
      ? '1 candidate'
      : `${candidatesStore.candidatesCount.toLocaleString('en-US')} candidates`;

  return (
    <>
      <Seo title="Dashboard: Candidate List" />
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
                <Typography variant="h4">Candidates</Typography>
                <Typography
                  color="text.secondary"
                  variant="body2"
                >
                  {candidateCountLabel}
                </Typography>
              </Stack>
              {canAddCandidate && (
                <Button
                  href={paths.dashboard.candidates.edit}
                  startIcon={
                    <SvgIcon>
                      <PlusIcon />
                    </SvgIcon>
                  }
                  variant="contained"
                  color="primary"
                >
                  Add candidate
                </Button>
              )}
            </Stack>
            <Card>
              <CandidateListFilterAndPageManagement
                jobsArray={jobsArray}
                onFiltersChange={filterAndPageManagement.handleFiltersChange}
              />
              <CandidateListTable
                count={candidatesStore.candidatesCount}
                items={candidatesStore.candidates}
                candidateIdJobNamesSubmittedToMap={
                  candidatesStore.candidateIdJobNamesSubmittedToMap
                }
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
