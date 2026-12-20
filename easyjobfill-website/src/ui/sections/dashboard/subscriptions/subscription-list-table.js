import { useEffect, useRef, useState } from 'react';
import numeral from 'numeral';
import PropTypes from 'prop-types';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Edit02Icon from '@untitled-ui/icons-react/build/esm/Edit02';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { RestApiConstants } from 'src/rest-api/new';
import * as StringUtils from 'src/utils/new/string-utils';
import { RouterLink } from 'src/ui/components/router-link';
import { Scrollbar } from 'src/ui/components/scrollbar';
import { paths } from 'src/paths';
import { getInitials } from 'src/utils/old/get-initials';

export const CandidateListTable = (props) => {
  const {
    count = 0,
    items = [],
    candidateIdJobNamesSubmittedToMap = {},
    onPageChange = () => {},
    onRowsPerPageChange,
    page = 0,
    rowsPerPage = 0,
    selected = [],
  } = props;

  useEffect(() => {
    // Need to clear the relative Redux data.
    ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobId(undefined));
  }, []);

  if (typeof candidateIdJobNamesSubmittedToMap === 'undefined') {
    return;
  }

  return (
    <Box sx={{ position: 'relative' }}>
      <Scrollbar>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Jobs Submitted To</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((candidate) => {
              return (
                <TableRow
                  hover
                  key={candidate.id}
                >
                  <TableCell>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={1}
                    >
                      <div>
                        <Link
                          color="inherit"
                          component={RouterLink}
                          href={
                            paths.dashboard.candidates.details +
                            '?jobId=' +
                            ReduxStore.getState().appState.general.currentlyUsedJobId +
                            '&candidateId=' +
                            candidate.id
                          }
                          variant="subtitle2"
                        >
                          {candidate.firstName + ' ' + candidate.lastName}
                        </Link>
                      </div>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {Array.isArray(candidateIdJobNamesSubmittedToMap[candidate.id]) &&
                    candidateIdJobNamesSubmittedToMap[candidate.id].length > 0
                      ? candidateIdJobNamesSubmittedToMap[candidate.id].map((job) => (
                          <span key={job.id}>{job.title}</span>
                        ))
                      : ''}
                  </TableCell>
                  <TableCell>
                    {StringUtils.convertCamelCaseToSentenceTextCase(candidate.status)}
                  </TableCell>
                  <TableCell align="right">
                    {ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]
                      .user.accountType === 'recruiter' && (
                      <IconButton
                        component={RouterLink}
                        href={
                          paths.dashboard.candidates.edit +
                          '?jobId=' +
                          ReduxStore.getState().appState.general.currentlyUsedJobId +
                          '&candidateId=' +
                          candidate.id
                        }
                      >
                        <SvgIcon>
                          <Edit02Icon />
                        </SvgIcon>
                      </IconButton>
                    )}
                    <IconButton
                      component={RouterLink}
                      href={
                        paths.dashboard.candidates.details +
                        '?jobId=' +
                        ReduxStore.getState().appState.general.currentlyUsedJobId +
                        '&candidateId=' +
                        candidate.id
                      }
                    >
                      <SvgIcon>
                        <ArrowRightIcon />
                      </SvgIcon>
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Scrollbar>
      <TablePagination
        component="div"
        count={count}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
      />
    </Box>
  );
};

CandidateListTable.propTypes = {
  count: PropTypes.number,
  items: PropTypes.array,
  onPageChange: PropTypes.func,
  onRowsPerPageChange: PropTypes.func,
  page: PropTypes.number,
  rowsPerPage: PropTypes.number,
  selected: PropTypes.array,
};
