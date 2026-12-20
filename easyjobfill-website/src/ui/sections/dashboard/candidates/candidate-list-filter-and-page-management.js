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
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { useUpdateEffect } from 'src/ui/hooks/use-update-effect';

export const CandidateListFilterAndPageManagement = (props) => {
  const { jobsArray = [], onFiltersChange } = props;
  const [dropdownOptionsChangeFilters, setDropdownOptionsChangeFilters] = useState({
    jobId: -1,
  });
  const [componentValueDropdownSelectJobOptions, setComponentValueDropdownSelectJobOptions] =
    useState();
  const [
    componentValueDropdownSelectJobOptionsSelectedJobOpt,
    setComponentValueDropdownSelectJobOptionsSelectedJobOpt,
  ] = useState();

  useEffect(() => {
    let dropdownSelectJobOptions = [{ label: 'All Jobs', value: -1 }];
    for (const job of jobsArray) {
      dropdownSelectJobOptions.push({
        label: job.title + ' (' + job.company.name + ')',
        value: job.id,
      });
    }

    if (dropdownSelectJobOptions.length > 0) {
      let lastSelectedOptJobId =
        ReduxStore.getState().appState.cache.candidateListPageLastSelectedJobId;
      if (typeof lastSelectedOptJobId === 'undefined') {
        setComponentValueDropdownSelectJobOptionsSelectedJobOpt(dropdownSelectJobOptions[0]);
      } else {
        let foundJobOpt;
        for (const _dropdownSelectJobOpt of dropdownSelectJobOptions) {
          if (_dropdownSelectJobOpt.value === lastSelectedOptJobId) {
            foundJobOpt = _dropdownSelectJobOpt;
            break;
          }
        }
        if (typeof foundJobOpt !== 'undefined') {
          setComponentValueDropdownSelectJobOptionsSelectedJobOpt(foundJobOpt);
          handleDropdownOptionsChange(
            { target: { value: foundJobOpt.value } },
            dropdownSelectJobOptions
          );
        } else {
          setComponentValueDropdownSelectJobOptionsSelectedJobOpt(dropdownSelectJobOptions[0]);
        }
      }
    }
    setComponentValueDropdownSelectJobOptions(dropdownSelectJobOptions);
  }, []);

  const handleFiltersUpdate = useCallback(() => {
    onFiltersChange?.(dropdownOptionsChangeFilters);
  }, [dropdownOptionsChangeFilters, onFiltersChange]);
  useUpdateEffect(() => {
    handleFiltersUpdate();
  }, [dropdownOptionsChangeFilters, handleFiltersUpdate]);

  const handleCandidateSearchQueryChange = useCallback((event) => {
    event.preventDefault();
    setDropdownOptionsChangeFilters((prevState) => ({
      ...prevState,
      searchQuery: event.target.value.replace(/\s{2,}/g, ' ').trim(),
    }));
  }, []);

  const handleDropdownOptionsChange = useCallback(
    (event, _componentValueDropdownSelectJobOptions) => {
      for (const componentValueDropdownSortOpt of _componentValueDropdownSelectJobOptions) {
        if (componentValueDropdownSortOpt.value == parseInt(event.target.value)) {
          ReduxStore.dispatch(
            ReducerActions.AppState.General.setCurrentlyUsedJobId(event.target.value)
          );
          ReduxStore.dispatch(
            ReducerActions.AppState.Cache.setCandidateListPageLastSelectedJobId(
              parseInt(event.target.value)
            )
          );
          setComponentValueDropdownSelectJobOptionsSelectedJobOpt(event.target.value);
          break;
        }
      }

      setDropdownOptionsChangeFilters((prevState) => {
        const updatedFilters = {
          ...prevState,
          jobId: parseInt(event.target.value),
        };

        return updatedFilters;
      });
    },
    []
  );

  return (
    <>
      {typeof componentValueDropdownSelectJobOptions !== 'undefined' && (
        <Stack
          alignItems="center"
          direction="row"
          flexWrap="wrap"
          spacing={2}
          useFlexGap
          sx={{ p: 3, minWidth: '200px' }}
          justifyContent="space-between"
        >
          <Box
            sx={{
              flexGrow: 1,
            }}
          >
            <OutlinedInput
              defaultValue=""
              fullWidth
              placeholder="Search candidates"
              startAdornment={
                <InputAdornment position="start">
                  <SvgIcon>
                    <SearchMdIcon />
                  </SvgIcon>
                </InputAdornment>
              }
              onChange={(event) => {
                handleCandidateSearchQueryChange(event);
              }}
            />
          </Box>

          <TextField
            label="Select Job"
            name="select-job"
            sx={{
              flexGrow: 1,
            }}
            onChange={(event) => {
              handleDropdownOptionsChange(event, componentValueDropdownSelectJobOptions);
            }}
            select
            SelectProps={{ native: true }}
            value={componentValueDropdownSelectJobOptionsSelectedJobOpt}
          >
            {componentValueDropdownSelectJobOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </TextField>
        </Stack>
      )}
    </>
  );
};
