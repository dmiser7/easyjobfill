import { useState } from 'react';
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
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { useRouter } from 'src/ui/hooks/use-router';
import * as AppUtils from 'src/utils/new/app-utils';
import * as StringUtils from 'src/utils/new/string-utils';
import { RouterLink } from 'src/ui/components/router-link';
import { Scrollbar } from 'src/ui/components/scrollbar';
import { paths } from 'src/paths';

const ROWS_PER_PAGE_OPTIONS = [200, 400, 800];

export const UsersListTable = (props) => {
  const router = useRouter();
  const {
    count = 0,
    items = [],
    onPageChange = () => {},
    onRowsPerPageChange,
    page = 0,
    rowsPerPage = 0,
    selected = [],
    filters = {},
  } = props;
  const [statusIsLoggingIn, setStatusIsLoggingIn] = useState(false);

  let isCompanyUser =
    typeof filters.isEmployeeUsers !== 'undefined' ||
    typeof filters.isSearchFirmUsers !== 'undefined';
  isCompanyUser =
    isCompanyUser && (filters.isEmployeeUsers === true || filters.isSearchFirmUsers === true);
  let userObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;

  return (
    <Box sx={{ position: 'relative' }}>
      <Scrollbar>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              {isCompanyUser && <TableCell>Company</TableCell>}
              <TableCell>Phone Number</TableCell>
              <TableCell>Email Address</TableCell>
              <TableCell align="right">Log In</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((dataItem) => {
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
              return (
                <TableRow
                  hover
                  key={dataItem.id}
                >
                  <TableCell>{dataItem.firstName + ' ' + dataItem.lastName}</TableCell>
                  {isCompanyUser && (
                    <>
                      {(typeof dataItem.company !== 'undefined' && (
                        <TableCell>{dataItem.company.name}</TableCell>
                      )) || <TableCell>N/A</TableCell>}
                    </>
                  )}
                  <TableCell>{dataItem.phoneNumber}</TableCell>
                  <TableCell>{dataItem.emailAddress}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      component={RouterLink}
                      href={''}
                      onClick={async () => {
                        if (statusIsLoggingIn) {
                          return;
                        }

                        setStatusIsLoggingIn(true);
                        AppUtils.logOutUser(false);
                        await EjfApi.makeAdminLogInRequestAsync(
                          dataItem.emailAddress,
                          dataItem.accountType,
                          (success, responseBodyJson, userMessage) => {
                            setStatusIsLoggingIn(false);
                            if (success && typeof responseBodyJson !== 'undefined') {
                              router.push(paths.dashboard.index);
                            } else {
                            }
                          }
                        );
                      }}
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
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
      />
    </Box>
  );
};

UsersListTable.propTypes = {
  count: PropTypes.number,
  items: PropTypes.array,
  onPageChange: PropTypes.func,
  onRowsPerPageChange: PropTypes.func,
  page: PropTypes.number,
  rowsPerPage: PropTypes.number,
  selected: PropTypes.array,
};
