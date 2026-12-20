import { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { useUpdateEffect } from 'src/ui/hooks/use-update-effect';

const FILTER_TABS = [
  {
    label: 'All',
    value: 'isAll',
  },
  {
    label: 'Open',
    value: 'isOpen',
  },
  {
    label: 'Closed',
    value: 'isClosed',
  },
  {
    label: 'Work List',
    value: 'isFavorites',
  },
];

export const JobListFilterAndPageManagement = (props) => {
  const { onFiltersChange, onSortChange, sortBy, sortDir } = props;
  const queryRef = useRef(null);

  const [currentTabJobStatus, setCurrentTab] = useState('isOpen');

  const [allFilters, setAllFilters] = useState({ companyId: 0 });

  const [dropdownOptionsChangeFilters, setDropdownOptionsChangeFilters] = useState({});
  const [
    componentValueDropdownSelectCompanyOptions,
    setComponentValueDropdownSelectCompanyOptions,
  ] = useState();
  const [
    componentValueDropdownSelectCompanyOptionsSelectedJobOpt,
    setComponentValueDropdownSelectCompanyOptionsSelectedJobOpt,
  ] = useState();

  useEffect(() => {
    let userJsonObje =
      ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
    let dropdownSelectCompanyOptions = [];
    let companiesArray;
    if (userJsonObje.accountType === 'recruiter') {
      companiesArray =
        ReduxStore.getState().ejfRequestData[
          RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        ].companies;
    } else {
      companiesArray =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID]
          .companies;
    }
    dropdownSelectCompanyOptions.push({
      label: 'All',
      value: 0,
    });
    companiesArray = companiesArray ? companiesArray : [];
    for (const company of companiesArray) {
      dropdownSelectCompanyOptions.push({
        label: company.name,
        value: company.id,
      });
    }
    if (dropdownSelectCompanyOptions.length > 0) {
      setComponentValueDropdownSelectCompanyOptionsSelectedJobOpt(dropdownSelectCompanyOptions[0]);
    }
    setComponentValueDropdownSelectCompanyOptions(dropdownSelectCompanyOptions);
    handleTabsChange(null, 'isOpen', allFilters);
  }, []);

  const handleFiltersUpdate = useCallback(() => {
    onFiltersChange?.(allFilters);
  }, [allFilters, onFiltersChange]);

  useUpdateEffect(() => {
    handleFiltersUpdate();
  }, [allFilters, handleFiltersUpdate]);

  const handleTabsChange = useCallback((event, value, currentAllFilters) => {
    setCurrentTab(value);
    setAllFilters((prevState) => {
      const updatedFilters = {
        ...currentAllFilters,
        isAll: undefined,
        isOpen: undefined,
        isClosed: undefined,
        isFavorites: undefined,
        companyId:
          typeof currentAllFilters.companyId === 'undefined' ? 0 : currentAllFilters.companyId,
      };

      if (value !== 'all') {
        updatedFilters[value] = true;
      }

      return updatedFilters;
    });
  }, []);

  const handleJobsSearchQueryChange = useCallback((event, currentAllFilters) => {
    event.preventDefault();
    setAllFilters((prevState) => ({
      ...currentAllFilters,
      companyId:
        typeof currentAllFilters.companyId === 'undefined' ? 0 : currentAllFilters.companyId,
      jobsSearchQuery: queryRef.current?.value.replace(/\s{2,}/g, ' ').trim(),
    }));
  }, []);

  const handleDropdownOptionsChange = useCallback(
    (event, currentAllFilters, _componentValueDropdownSelectCompanyOptions) => {
      for (const componentValueDropdownSortOpt of _componentValueDropdownSelectCompanyOptions) {
        if (componentValueDropdownSortOpt.value == parseInt(event.target.value)) {
          setComponentValueDropdownSelectCompanyOptionsSelectedJobOpt(event.target.value);
          break;
        }
      }

      setAllFilters((prevState) => {
        const updatedFilters = {
          ...currentAllFilters,
          companyId: parseInt(event.target.value),
        };

        return updatedFilters;
      });
    },
    []
  );

  return (
    <>
      <Tabs
        indicatorColor="primary"
        onChange={(event, value) => {
          handleTabsChange(event, value, allFilters);
        }}
        scrollButtons="auto"
        sx={{ px: 3 }}
        textColor="primary"
        value={currentTabJobStatus}
        variant="scrollable"
      >
        {FILTER_TABS.map((filterTab) => (
          <Tab
            key={filterTab.value}
            label={filterTab.label}
            value={filterTab.value}
          />
        ))}
      </Tabs>
      <Divider />
      <Stack
        alignItems="center"
        direction="row"
        flexWrap="wrap"
        spacing={3}
        sx={{ p: 3 }}
      >
        <Box
          sx={{
            flexGrow: 1,
            // maxWidth: '600px',
          }}
        >
          <OutlinedInput
            defaultValue=""
            fullWidth
            inputProps={{ ref: queryRef }}
            placeholder="Search jobs"
            startAdornment={
              <InputAdornment position="start">
                <SvgIcon>
                  <SearchMdIcon />
                </SvgIcon>
              </InputAdornment>
            }
            onChange={(event) => {
              handleJobsSearchQueryChange(event, allFilters);
            }}
          />
        </Box>
        {ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
          .accountType === 'recruiter' &&
          typeof componentValueDropdownSelectCompanyOptions !== 'undefined' && (
            <TextField
              label="Select Company"
              name="select-company"
              sx={{
                flexGrow: 1,
                maxWidth: '200px',
              }}
              onChange={(event) => {
                handleDropdownOptionsChange(
                  event,
                  allFilters,
                  componentValueDropdownSelectCompanyOptions
                );
              }}
              select
              SelectProps={{ native: true }}
              value={`${componentValueDropdownSelectCompanyOptionsSelectedJobOpt}`}
            >
              {componentValueDropdownSelectCompanyOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </TextField>
          )}
      </Stack>
    </>
  );
};
