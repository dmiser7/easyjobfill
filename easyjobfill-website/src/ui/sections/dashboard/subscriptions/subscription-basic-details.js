import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardHeader from '@mui/material/CardHeader';
import Box from '@mui/material/Box';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as AppUtils from 'src/utils/new/app-utils';
import * as DateUtils from 'src/utils/new/date-utils';
import * as PhoneNumberUtils from 'src/utils/new/phone-number-utils';
import * as StringUtils from 'src/utils/new/string-utils';
import { PropertyList } from 'src/ui/components/property-list';
import { PropertyListItem } from 'src/ui/components/property-list-item';

export const CandidateBasicDetails = (props) => {
  const { candidate, ...other } = props;

  return (
    <Card {...other}>
      <CardHeader title="Basic Details" />
      <PropertyList>
        <PropertyListItem
          divider
          label="Name"
          value={candidate.firstName + ' ' + candidate.lastName}
        />
        <PropertyListItem
          divider
          label="Phone number"
          value={PhoneNumberUtils.formatPhoneNumberToPrettyString(candidate.phoneNumber)}
        />
        <PropertyListItem
          divider
          label="Email"
          value={candidate.emailAddress}
        />
        <PropertyListItem
          divider
          label="Date Submitted"
          value={DateUtils.formatDateToMonthDayYear(new Date(candidate.createdAt))}
        />
        {false && (
          <PropertyListItem
            divider
            label="Status"
            value={StringUtils.convertCamelCaseToSentenceTextCase(candidate.status)}
          />
        )}
      </PropertyList>
    </Card>
  );
};
