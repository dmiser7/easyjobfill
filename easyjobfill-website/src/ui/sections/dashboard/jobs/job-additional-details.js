import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { paths } from 'src/paths';
import { PropertyList } from 'src/ui/components/property-list';
import { PropertyListItem } from 'src/ui/components/property-list-item';
import * as StringUtils from 'src/utils/new/string-utils';

const FEE_STRING = {
  13: '13% of salary with a 15-day contingency',
  17.5: '17.5% of salary with a 30-day contingency',
  22.5: '22.5% of salary with a 60-day contingency',
  27.5: '27.5% of salary with a 90-day contingency',
};

const JOB_TYPES = Object.freeze([
  { key: 'FULL_TIME', label: 'Full-Time' },
  { key: 'PART_TIME', label: 'Part-Time' },
  { key: 'CONTRACT', label: 'Contract' },
  { key: 'CONTRACT_TO_HIRE', label: 'Contract to Hire' },
  { key: 'TEMPORARY', label: 'Temporary' },
]);

export const JobAdditionalDetails = (props) => {
  const { job, candidates, ...other } = props;

  let finalFeePercentage = '';
  if (job.feePercentage === 'alternateTerms') {
    finalFeePercentage = 'Alternate Terms:\n' + job.alternateTerms;
  } else if (job.clientSpecifiedTerms) {
    finalFeePercentage = '';
    finalFeePercentage = 'easyJOBFILL receives 50% of the following\n';
    finalFeePercentage +=
      (job.feeType === 'percentage_of_salary'
        ? job.feePercentage + '%'
        : StringUtils.formatCurrency(job.feeFlatRate, job.currencyType)) +
      '\nTerms:\n' +
      job.clientSpecifiedTerms;
  } else {
    finalFeePercentage = FEE_STRING[job.feePercentage];
  }
  let finalSalary = '';
  if (job.payType === 'pay_range')
    finalSalary =
      StringUtils.formatCurrency(job.minimumPay, job.currencyType) +
      '~' +
      StringUtils.formatCurrency(job.maximumPay, job.currencyType);
  else finalSalary = StringUtils.formatCurrency(job.exactPay, job.currencyType);
  finalSalary += ' / ' + StringUtils.convertCamelCaseToSentenceTextCase(job.payFrequency);

  return (
    <Card {...other}>
      <CardHeader title="Additional Details" />
      <PropertyList>
        {/* <PropertyListItem
                    divider
                    label="Experience Requirements"
                    value={job.experienceRequirements.join(', ')}
                />
                <PropertyListItem
                    divider
                    label="Preferred Qualifications"
                    value={preferredQualificationsFrmtdText}
                /> */}
        <PropertyListItem
          divider
          label="Salary"
          value={finalSalary}
        />
        {job.additionalPay && (
          <PropertyListItem
            divider
            label="Additional Compensation"
            value={job.additionalPay}
          />
        )}
        <PropertyListItem
          divider
          label="Client Fee"
          value={finalFeePercentage}
        />
        <PropertyListItem
          divider
          label="Average Hours Per Week"
          value={job.averageHoursPerWeek}
        />
        <PropertyListItem
          divider
          label="Overtime Pay"
          value={job.overtimePay ? 'Yes' : 'No'}
        />
        <PropertyListItem
          divider
          label="Number of Open Positions"
          value={job.numberOfOpenPositions.toString()}
        />
        <PropertyListItem
          divider
          label="Form Type"
          value={job.formType}
        />
        <PropertyListItem
          divider
          label="Relocation Expense"
          value={job.relocationExpense}
        />
        <PropertyListItem
          divider
          label="Sponsorship"
          value={job.sponsorship ? 'Yes' : 'No'}
        />
        {(job.type === JOB_TYPES[2].key.toLowerCase() ||
          job.type === JOB_TYPES[3].key.toLowerCase() ||
          job.type === JOB_TYPES[4].key.toLowerCase()) && (
          <PropertyListItem
            divider
            label="Contract Duration"
            value={job.contractDuration}
          />
        )}

        <PropertyListItem
          divider
          label="Recruiters Allowed to Repost on Job Boards"
          value={job.permissionAllowRecruitersToRepost === true ? 'Yes' : 'No'}
        />
        <PropertyListItem label="Candidates" />
        <Stack
          spacing={1}
          sx={{ px: 3, pb: 2 }}
        >
          {candidates.length === 0 ? (
            <Typography
              color="text.secondary"
              variant="body2"
            >
              No candidates submitted yet
            </Typography>
          ) : (
            candidates.map((item) => (
              <Link
                component="button"
                color="text.primary"
                key={item.id}
                onClick={() => {
                  ReduxStore.dispatch(
                    ReducerActions.AppState.General.setCurrentlyUsedJobId(job.id)
                  );
                  ReduxStore.dispatch(
                    ReducerActions.AppState.General.setCurrentlyUsedCandidateId(item.id)
                  );
                  window.open(paths.dashboard.candidates.details, '_blank');
                }}
                sx={{ alignSelf: 'flex-start', textAlign: 'left' }}
                underline="hover"
                variant="subtitle2"
              >
                {item.firstName + ' ' + item.lastName}
              </Link>
            ))
          )}
          {ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
            .accountType === 'recruiter' && (
            <Button
              color="primary"
              variant="outlined"
              size="small"
              sx={{ alignSelf: 'flex-start', mt: 1 }}
              onClick={() => {
                ReduxStore.dispatch(
                  ReducerActions.AppState.General.setCurrentlyUsedJobId(job.id)
                );
                ReduxStore.dispatch(
                  ReducerActions.AppState.General.setCurrentlyUsedJobTitle(
                    job.title + ' (' + job.company.name + ')'
                  )
                );
                window.open(paths.dashboard.candidates.edit, '_blank');
              }}
            >
              Submit candidate
            </Button>
          )}
        </Stack>
      </PropertyList>
    </Card>
  );
};
