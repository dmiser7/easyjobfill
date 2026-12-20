import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';

export const TenantSwitch = (props) => {
  // We can't put this code in a useEffect because it won't get updated when the
  // account is switched under the adming user account log in feature.
  let companyName = '';
  let userObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  if (typeof userObje !== 'undefined') {
    if (userObje.accountType === 'admin') {
      companyName = '';
    } else if (userObje.accountType === 'employee' || userObje.accountType === 'searchFirm') {
      companyName =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.company
          .name;
    }
  }
  // Note: To enable / disable certain parts of the side navigation bar,
  //       see /src/ui/layouts/dashboard/vertical-layout/side-nav-item.js

  return (
    <>
      <Stack
        alignItems="center"
        direction="column"
      >
        <Stack
          alignItems="center"
          direction="row"
          spacing={2}
          {...props}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Typography
              color="inherit"
              variant="h6"
            >
              {companyName}
            </Typography>
          </Box>
        </Stack>
      </Stack>
    </>
  );
};
