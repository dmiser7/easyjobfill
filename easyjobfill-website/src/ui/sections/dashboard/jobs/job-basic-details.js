import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';

import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { PropertyList } from 'src/ui/components/property-list';
import { PropertyListItem } from 'src/ui/components/property-list-item';
import * as StringUtils from 'src/utils/new/string-utils';

const JOB_WORK_MODELS = Object.freeze([
  { key: 'IN_OFFICE', label: 'On Site' },
  { key: 'REMOTE', label: 'Remote' },
  { key: 'HYBRID', label: 'Hybrid' },
  { key: 'ON_THE_ROAD', label: 'On The Road' },
]);

export const JobBasicDetails = (props) => {
  const { job, ...other } = props;

  let companyInfoText;
  let clientNameText;
  if (
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
      .accountType === 'recruiter'
  ) {
    companyInfoText = job.company.name;
    companyInfoText +=
      '\nContact: ' +
      job.creatorUser.firstName +
      ' ' +
      job.creatorUser.lastName +
      ' (' +
      job.creatorUser.emailAddress +
      ')';
    if (job.clientName != null && !job.clientNameVisibility) {
      clientNameText = job.clientName;
    }
  }
  return (
    <Card {...other}>
      <CardHeader title="Basic Details" />
      <PropertyList>
        {typeof job.createdAt !== 'undefined' && (
          <PropertyListItem
            divider
            label="Posted"
            value={new Date(job.createdAt).toLocaleDateString()}
          />
        )}
        {typeof companyInfoText !== 'undefined' && (
          <PropertyListItem
            divider
            label="Company"
            value={companyInfoText}
          />
        )}
        {typeof clientNameText !== 'undefined' && (
          <PropertyListItem
            divider
            label="Search Firm Client"
            value={clientNameText}
          />
        )}
        <PropertyListItem
          divider
          label="Description"
          value={job.descriptionHtml}
          useHtmlForValue
        />
        <PropertyListItem
          divider
          label="Type"
          value={StringUtils.convertCamelCaseToSentenceTextCase(job.type)}
        />
        <PropertyListItem
          divider
          label="Experience Requirements (Years)"
          value={job.experienceRequirements}
        />
        <PropertyListItem
          divider
          label="Work Model"
          value={job.workModel === null ? 'N/A' : StringUtils.getWorkModel(job.workModel)}
        />
        <PropertyListItem
          divider
          label="Seniority Level"
          value={StringUtils.convertValueTextToSentenceTextCase(job.seniorityLevel)}
        />
        {/* <PropertyListItem
                    divider
                    label="Schedule Description"
                    value={scheduleDescription === null ? 'N/A' : scheduleDescription}
                /> */}
        {job.workModel === JOB_WORK_MODELS[2].key.toLowerCase() && (
          <PropertyListItem
            divider
            label="Minimum Days In Office"
            value={job.numMinimumDaysInOffice}
          />
        )}
        <PropertyListItem
          divider
          label="Location"
          value={job.location === null ? 'N/A' : job.location}
        />
        <PropertyListItem
          divider
          label="Recruit From"
          value={StringUtils.convertValueTextToSentenceTextCase(job.recruitFrom)}
        />
      </PropertyList>
    </Card>
  );
};
