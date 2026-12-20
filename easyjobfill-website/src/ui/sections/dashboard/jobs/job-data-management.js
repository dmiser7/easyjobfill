import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';

import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as AppUtils from 'src/utils/new/app-utils';

export const JobDataManagement = (props) => {
  const { job, button1OnClick, button2OnClick, ...other } = props;
  const userObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  const canCloseJob = userObje.accountType === 'employee' || userObje.accountType === 'searchFirm';
  const isInWorkList = AppUtils.isJobInUserFavoriteJobList(job);

  return (
    <Card {...other}>
      <CardHeader title="Job Management" />
      <CardContent sx={{ pt: 1 }}>
        <Stack spacing={1.5}>
          <Button
            color={isInWorkList ? 'inherit' : 'primary'}
            variant="outlined"
            fullWidth
            onClick={button1OnClick}
          >
            {isInWorkList ? 'Remove from Work List' : 'Add to Work List'}
          </Button>
          {canCloseJob && (
            <Button
              color="error"
              variant="outlined"
              fullWidth
              onClick={button2OnClick}
            >
              {job.status === 'open' ? 'Close' : 'Reopen'} Job
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
