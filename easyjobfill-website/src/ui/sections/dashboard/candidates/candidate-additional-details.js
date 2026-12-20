import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';

import { PropertyList } from 'src/ui/components/property-list';
import { PropertyListItem } from 'src/ui/components/property-list-item';

export const CandidateAdditionalDetails = (props) => {
  const { candidate, ...other } = props;

  return (
    <Card {...other}>
      <CardHeader title="Additional Details" />
      <PropertyList>
        <PropertyListItem
          divider
          label="Submitted by Recruiter"
          value={
            candidate.submittedByUserRecruiter.firstName +
            ' ' +
            candidate.submittedByUserRecruiter.lastName
          }
        />
      </PropertyList>
    </Card>
  );
};
