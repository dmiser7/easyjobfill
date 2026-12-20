import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';

import * as DateUtils from 'src/utils/new/date-utils';
import * as PhoneNumberUtils from 'src/utils/new/phone-number-utils';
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
      </PropertyList>
    </Card>
  );
};
