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
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { Seo } from 'src/ui/components/seo';
import { useMounted } from 'src/ui/hooks/use-mounted';
import { usePageView } from 'src/ui/hooks/use-page-view';
import { paths } from 'src/paths';
import { useSearchParams } from 'src/ui/hooks/use-search-params';
import Chip from '@mui/material/Chip';
import { Layout as DashboardLayout } from 'src/ui/layouts/dashboard';
import { UsersListFilterAndPageManagement } from 'src/ui/sections/dashboard/auth-admin-user-log-in/users-list-filter-and-page-management';
import { UsersListTable } from 'src/ui/sections/dashboard/auth-admin-user-log-in/users-list-table';
import { OverviewSubscribedUsers } from 'src/ui/sections/dashboard/overview/overview-subscribed-users';
import { fetchAllUsersAsAdmin } from 'src/rest-api/new/admin-api';

const DEFAULT_NUM_ROWS_PER_PAGE = 400;

const useFilterAndPageManagement = () => {
  const [state, setState] = useState({
    filters: {
      // Note: Usually we wouldn't initialize a tab option to "true", but since the filters
      //       variable is used in <UsersListTable> before, the required tab option needs
      //       to be initialized pre-render.
      isEmployeeUsers: true,
      isRecruiterUsers: undefined,
      isSearchFirmUsers: undefined,
      companyId: 0,
    },
    page: 0,
    rowsPerPage: DEFAULT_NUM_ROWS_PER_PAGE,
    sortBy: 'updatedAt',
    sortDir: 'desc',
    // Recruiter plan to show only: 'starter' | 'basic' | 'semi_pro' | 'pro' | 'other' | 'paid' (any) | null
    planFilter: null,
  });

  const handleFiltersChange = useCallback((filters) => {
    setState((prevState) => ({
      ...prevState,
      filters,
      // The plan filter only applies to the Recruiters tab.
      planFilter: filters?.isRecruiterUsers ? prevState.planFilter : null,
    }));
  }, []);

  // Recalculate the list (e.g. after new data arrives) without touching the current tab or filters.
  const handleDataRefresh = useCallback(() => {
    setState((prevState) => ({ ...prevState, refreshedAt: Date.now() }));
  }, []);

  const handlePlanFilterChange = useCallback((planFilter) => {
    setState((prevState) => ({
      ...prevState,
      planFilter,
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
    setState((prevState) => ({
      ...prevState,
      rowsPerPage: parseInt(event.target.value, 10), // The second argument is not a default
    }));
  }, []);

  return {
    handleFiltersChange,
    handlePlanFilterChange,
    handleDataRefresh,
    handleSortChange,
    handlePageChange,
    handleRowsPerPageChange,
    state,
  };
};

const useAllApplicationUsersStore = (filterAndPageManagementState) => {
  const isMounted = useMounted();
  const [state, setState] = useState({
    jobs: [],
    jobsCount: 0,
  });

  const handleJobsGet = useCallback(async () => {
    try {
      let allApplicationUsersArray = ReduxStore.getState().ejfRequestData?.[
        RestApiConstants.RequestUris.GET_ALL_APPLICATION_USERS
      ]?.allApplicationUsers || { employees: [], recruiters: [], searchFirms: [] };

      let dataItemsFilteredArray = [];
      if (
        !filterAndPageManagementState.filters.isEmployeeUsers &&
        !filterAndPageManagementState.filters.isRecruiterUsers &&
        !filterAndPageManagementState.filters.isSearchFirmUsers
      ) {
        // default: nothing was selected by user
        for (const dataItem of allApplicationUsersArray.employees) {
          dataItemsFilteredArray.push(dataItem);
        }
      } else if (filterAndPageManagementState.filters.isEmployeeUsers) {
        for (const dataItem of allApplicationUsersArray.employees) {
          dataItemsFilteredArray.push(dataItem);
        }
      } else if (filterAndPageManagementState.filters.isRecruiterUsers) {
        for (const dataItem of allApplicationUsersArray.recruiters) {
          dataItemsFilteredArray.push(dataItem);
        }
      } else if (filterAndPageManagementState.filters.isSearchFirmUsers) {
        for (const dataItem of allApplicationUsersArray.searchFirms) {
          dataItemsFilteredArray.push(dataItem);
        }
      }

      const planFilter = filterAndPageManagementState.planFilter;
      if (planFilter && filterAndPageManagementState.filters.isRecruiterUsers) {
        dataItemsFilteredArray = dataItemsFilteredArray.filter((dataItem) =>
          planFilter === 'paid' ? Boolean(dataItem.plan) : dataItem.plan === planFilter
        );
      }

      if (typeof filterAndPageManagementState.filters.jobsSearchQuery !== 'undefined') {
        let i = dataItemsFilteredArray.length;
        while (i--) {
          let dataItem = dataItemsFilteredArray[i];
          /*
                    Sample data item (note: "company" may not exist):
                        {
                            "lastName": "Employee2",
                            "firstName": "Test",
                            "emailAddress": "testuser2@domain.com",
                            "phoneNumber": "6117468825",
                            "accountType": "employee",
                            "company": {
                                "createdAt": "2024-08-28T08:07:48.071Z",
                                "name": "My Company 2",
                                "id": 8920111
                            },
                            "id": 26
                        }
                    */
          let searchQueryFrmtd = filterAndPageManagementState.filters.jobsSearchQuery
            .replace(/\s\s+/g, ' ')
            .toLowerCase();
          let userFullNameFrmtd =
            dataItem.firstName.toLowerCase() + ' ' + dataItem.lastName.toLowerCase();
          if (
            (typeof dataItem.company === 'undefined' ||
              !dataItem.company.name.toLowerCase().includes(searchQueryFrmtd)) &&
            !userFullNameFrmtd.includes(searchQueryFrmtd)
          ) {
            dataItemsFilteredArray.splice(i, 1);
          }
        }
      }

      /*if (filterAndPageManagementState.filters.companyId !== 0) {
                let i = dataItemsFilteredArray.length
                while (i--) {
                    let dataItem = dataItemsFilteredArray[i];
                    if (dataItem.company.id !== filterAndPageManagementState.filters.companyId) { 
                        dataItemsFilteredArray.splice(i, 1);
                    } 
                }
            }*/

      // Everyone on one page: scroll instead of paging.
      let allApplicationUsersArrayCut = dataItemsFilteredArray;

      if (isMounted()) {
        setState({
          jobs: allApplicationUsersArrayCut,
          jobsCount: dataItemsFilteredArray.length,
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

const useAllApplicationUsersIds = (jobs = []) => {
  return useMemo(() => {
    return jobs.map((customer) => customer.id);
  }, [jobs]);
};

const Page = () => {
  const filterAndPageManagement = useFilterAndPageManagement();
  let jobsStore = useAllApplicationUsersStore(filterAndPageManagement.state);
  const [statsKey, setStatsKey] = useState(0);
  const [forceTab, setForceTab] = useState(null);
  const searchParams = useSearchParams();
  const urlPlan = searchParams.get('plan');

  const showPlan = useCallback(
    (plan) => {
      const next = plan === filterAndPageManagement.state.planFilter ? null : plan;
      if (next) {
        setForceTab({ value: 'isRecruiterUsers', token: Date.now() });
      }
      // Applied after the tab switch, which resets the filters.
      setTimeout(() => filterAndPageManagement.handlePlanFilterChange(next), 0);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filterAndPageManagement.state.planFilter]
  );

  // Opened from a plan on the Overview card: /dashboard/admin-user-log-in?plan=basic
  useEffect(() => {
    if (urlPlan) showPlan(urlPlan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlPlan]);
  const adminKey =
    ReduxStore.getState().ejfRequestData?.[RestApiConstants.RequestUris.LOG_IN_USER]?.user
      ?.adminAuthenticationKey;

  // Load the user list fresh from the server (the copy saved at log-in goes stale, for example after a delete).
  const refreshUsers = useCallback(async () => {
    if (!adminKey) return;
    try {
      const allApplicationUsers = await fetchAllUsersAsAdmin(adminKey);
      ReduxStore.dispatch(
        ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_ALL_APPLICATION_USERS, {
          allApplicationUsers,
        })
      );
      filterAndPageManagement.handleDataRefresh();
    } catch (e) {
      console.error(e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminKey]);

  useEffect(() => {
    refreshUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  //let jobIds = useAllApplicationUsersIds(jobsStore.jobs);

  usePageView();

  return (
    <>
      <Seo title="Dashboard: User Log In" />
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
              direction="row"
              justifyContent="space-between"
              spacing={4}
            >
              <Stack spacing={1}>
                <Typography variant="h4">User Log In</Typography>
              </Stack>
            </Stack>
            <OverviewSubscribedUsers
              key={statsKey}
              adminKey={adminKey}
              onSynced={refreshUsers}
              selectedPlan={filterAndPageManagement.state.planFilter}
              onPlanClick={showPlan}
            />
            <Card>
              <UsersListFilterAndPageManagement
                forceTab={forceTab}
                onFiltersChange={filterAndPageManagement.handleFiltersChange}
                onSortChange={filterAndPageManagement.handleSortChange}
                sortBy={filterAndPageManagement.state.sortBy}
                sortDir={filterAndPageManagement.state.sortDir}
              />
              {filterAndPageManagement.state.planFilter && (
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ px: 3, pb: 2 }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Showing recruiters on:
                  </Typography>
                  <Chip
                    color="primary"
                    size="small"
                    label={
                      {
                        paid: 'Any paid plan',
                        starter: 'Starter',
                        basic: 'Basic',
                        semi_pro: 'Semi-Pro',
                        pro: 'Pro',
                        other: 'Other paid plan',
                      }[filterAndPageManagement.state.planFilter] || filterAndPageManagement.state.planFilter
                    }
                    onDelete={() => filterAndPageManagement.handlePlanFilterChange(null)}
                  />
                </Stack>
              )}
              <UsersListTable
                count={jobsStore.jobsCount}
                items={jobsStore.jobs}
                onPageChange={filterAndPageManagement.handlePageChange}
                onRowsPerPageChange={filterAndPageManagement.handleRowsPerPageChange}
                page={filterAndPageManagement.state.page}
                rowsPerPage={filterAndPageManagement.state.rowsPerPage}
                filters={filterAndPageManagement.state.filters}
                onUserDeleted={() => {
                  filterAndPageManagement.handleDataRefresh();
                  refreshUsers();
                  setStatsKey((k) => k + 1);
                }}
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
