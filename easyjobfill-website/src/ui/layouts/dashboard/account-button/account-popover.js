import { useCallback } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/ui/hooks/use-router';
import { paths } from 'src/paths';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as AppUtils from 'src/utils/new/app-utils';

const ACCOUNT_TYPE_LABEL = {
  admin: 'Admin',
  employee: 'Employer',
  searchFirm: 'Search Firm',
  recruiter: 'Recruiter',
};

export const AccountPopover = (props) => {
  const { anchorEl, onClose, open, ...other } = props;
  const router = useRouter();

  const userJsonObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]?.user;

  let userFullName;
  let userEmailAddress;
  let userAccountType;
  if (userJsonObje) {
    userFullName = userJsonObje.firstName + ' ' + userJsonObje.lastName;
    userEmailAddress = userJsonObje.emailAddress;
    userAccountType = ACCOUNT_TYPE_LABEL[userJsonObje.accountType] || 'Recruiter';
    const isMasquerading =
      (userJsonObje.accountType === 'employee' || userJsonObje.accountType === 'recruiter') &&
      typeof userJsonObje.adminAuthenticationKey !== 'undefined';
    if (isMasquerading) {
      userAccountType += ' [as Admin]';
    }
  }

  const handleLogout = useCallback(async () => {
    try {
      onClose?.();
      AppUtils.logOutUser();
      router.push(paths.auth.login);
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong!');
    }
  }, [router, onClose]);

  return (
    <Popover
      anchorEl={anchorEl}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      disableScrollLock
      onClose={onClose}
      open={!!open}
      PaperProps={{ sx: { minWidth: 220, maxWidth: 320 } }}
      {...other}
    >
      <Box sx={{ p: 2 }}>
        <Typography
          noWrap
          variant="subtitle2"
        >
          {userFullName}
        </Typography>
        {userAccountType && (
          <Typography
            color="text.secondary"
            variant="caption"
          >
            {userAccountType}
          </Typography>
        )}
        <Typography
          color="text.secondary"
          noWrap
          sx={{ display: 'block', mt: 0.5 }}
          title={userEmailAddress}
          variant="body2"
        >
          {userEmailAddress}
        </Typography>
      </Box>
      <Divider />
      <Box
        sx={{
          display: 'flex',
          p: 1,
          justifyContent: 'center',
        }}
      >
        <Button
          color="inherit"
          onClick={handleLogout}
          size="small"
        >
          Logout
        </Button>
      </Box>
    </Popover>
  );
};

AccountPopover.propTypes = {
  anchorEl: PropTypes.any,
  onClose: PropTypes.func,
  open: PropTypes.bool,
};
