import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as AppUtils from 'src/utils/new/app-utils';

export const CandidateDataManagement = (props) => {
  return (
    <Card {...props}>
      <CardHeader title="Data" />
      <CardContent
        sx={{
          pt: 0,
          marginTop: '6px',
        }}
      >
        <Button
          color="inherit"
          variant="outlined"
          onClick={props.button1OnClick}
        >
          View Resume
        </Button>
      </CardContent>
    </Card>
  );
};
