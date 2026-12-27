import { useState } from 'react';
import numeral from 'numeral';
import PropTypes from 'prop-types';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Edit02Icon from '@untitled-ui/icons-react/build/esm/Edit02';
import Trash01Icon from '@untitled-ui/icons-react/build/esm/Trash01';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Tooltip from '@mui/material/Tooltip';
import toast from 'react-hot-toast';
import { deleteUserAsAdmin } from 'src/rest-api/new/admin-api';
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
    onUserDeleted = () => {},
  } = props;
  const [statusIsLoggingIn, setStatusIsLoggingIn] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [cancelStripe, setCancelStripe] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const removeFromSavedList = (user) => {
    // Take the user out of the saved list so it disappears right away.
    const stored =
      ReduxStore.getState().ejfRequestData?.[RestApiConstants.RequestUris.GET_ALL_APPLICATION_USERS]
        ?.allApplicationUsers || {};
    const without = (list) => (list || []).filter((u) => u.id !== user.id);
    ReduxStore.dispatch(
      ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_ALL_APPLICATION_USERS, {
        allApplicationUsers: {
          ...stored,
          recruiters: user.accountType === 'recruiter' ? without(stored.recruiters) : stored.recruiters,
          employees: user.accountType === 'employee' ? without(stored.employees) : stored.employees,
          searchFirms:
            user.accountType !== 'recruiter' && user.accountType !== 'employee'
              ? without(stored.searchFirms)
              : stored.searchFirms,
        },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete || isDeleting) return;
    const adminKey =
      ReduxStore.getState().ejfRequestData?.[RestApiConstants.RequestUris.LOG_IN_USER]?.user
        ?.adminAuthenticationKey;
    if (!adminKey) {
      toast.error('Your admin key is missing. Log out and log back in as admin.');
      return;
    }
    setIsDeleting(true);
    try {
      const result = await deleteUserAsAdmin(
        userToDelete.id,
        userToDelete.accountType,
        userToDelete.accountType === 'recruiter' && cancelStripe,
        adminKey
      );
      removeFromSavedList(userToDelete);
      const name = `${userToDelete.firstName} ${userToDelete.lastName}`;
      if (result.stripeMessage && result.hadPaidSubscription && !result.stripeSubscriptionCanceled) {
        toast(`${name}'s account was deleted. ${result.stripeMessage}`, { duration: 10000 });
      } else {
        toast.success(`${name}'s account was deleted.${result.stripeMessage ? ' ' + result.stripeMessage : ''}`);
      }
      setUserToDelete(null);
      onUserDeleted();
    } catch (e) {
      if (/already deleted/i.test(e.message || '')) {
        // Deleted earlier: just take it off the list.
        removeFromSavedList(userToDelete);
        toast.success(
          `${userToDelete.firstName} ${userToDelete.lastName}'s account was already deleted. It has been removed from the list.`
        );
        setUserToDelete(null);
        onUserDeleted();
      } else {
        toast.error(e.message || 'The account could not be deleted.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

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
              {filters.isRecruiterUsers && <TableCell>Plan</TableCell>}
              <TableCell align="right">Log In</TableCell>
              <TableCell align="right">Delete</TableCell>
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
                  {filters.isRecruiterUsers && (
                    <TableCell>
                      {dataItem.plan ? (
                        <Chip
                          size="small"
                          color={dataItem.planCanceling ? 'warning' : 'success'}
                          variant="outlined"
                          label={
                            ({ starter: 'Starter', basic: 'Basic', semi_pro: 'Semi-Pro', pro: 'Pro', other: 'Paid' }[
                              dataItem.plan
                            ] || dataItem.plan) + (dataItem.planCanceling ? ' (canceling)' : '')
                          }
                        />
                      ) : (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          Free
                        </Typography>
                      )}
                    </TableCell>
                  )}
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
                  <TableCell align="right">
                    <Tooltip title="Delete this account">
                      <IconButton
                        color="error"
                        onClick={() => {
                          setCancelStripe(true);
                          setUserToDelete(dataItem);
                        }}
                      >
                        <SvgIcon>
                          <Trash01Icon />
                        </SvgIcon>
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Scrollbar>
      <Dialog
        open={Boolean(userToDelete)}
        onClose={() => !isDeleting && setUserToDelete(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Delete this account?</DialogTitle>
        <DialogContent>
          {userToDelete && (
            <Stack spacing={2}>
              <Typography>
                <b>
                  {userToDelete.firstName} {userToDelete.lastName}
                </b>{' '}
                ({userToDelete.emailAddress}) will no longer be able to log in, and the account will
                be removed from your lists. Their jobs, candidates and records are kept.
              </Typography>
              {userToDelete.accountType === 'recruiter' && (
                <>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={cancelStripe}
                        onChange={(e) => setCancelStripe(e.target.checked)}
                      />
                    }
                    label="If they have a paid plan, cancel their Stripe subscription now so they aren't charged again"
                  />
                  {!cancelStripe && (
                    <Alert severity="warning">
                      Stripe will keep charging them until you cancel the subscription in Stripe.
                    </Alert>
                  )}
                </>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            color="inherit"
            disabled={isDeleting}
            onClick={() => setUserToDelete(null)}
          >
            Keep account
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={isDeleting}
            onClick={handleConfirmDelete}
          >
            {isDeleting ? 'Deleting…' : 'Delete account'}
          </Button>
        </DialogActions>
      </Dialog>
      {count > 0 && (
        <Typography
          color="text.secondary"
          variant="body2"
          sx={{ px: 3, py: 2 }}
        >
          {count === 1 ? '1 user' : count + ' users'}
        </Typography>
      )}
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
