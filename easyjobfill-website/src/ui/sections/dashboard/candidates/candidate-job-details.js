import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import { PropertyList } from 'src/ui/components/property-list';
import { PropertyListItem } from 'src/ui/components/property-list-item';

export const CandidateJobDetails = (props) => {
  const CANDIDATE_STATUSES = Object.freeze([
    { key: 'inReview', label: 'In Review' },
    { key: 'attemptedContact', label: 'Attempted Contact' },
    { key: 'interviewScheduled', label: 'Interview Scheduled' },
    { key: 'noResponseFromCandidate', label: 'No Response from Candidate' },
    { key: 'declinedOffer', label: 'Declined Offer' },
    { key: 'acceptedOffer', label: 'Accepted Offer' },
    { key: 'hired', label: 'Hired' },
    { key: 'jobFilled', label: 'Job Filled' },
    { key: 'anotherCandidateHired', label: 'Another Candidate Hired' },
    { key: 'rejectedDoesNotMeetRequirements', label: 'Rejected Does Not Meet Requirements' },
    {
      key: 'rejectedMoreQualifiedCandidatesInPipeline',
      label: 'Rejected More Qualified Candidates in Pipeline',
    },
    { key: 'inRetention', label: 'In Retention' },
    { key: 'alreadyAppliedThroughAnotherSource', label: 'Already applied through another source' },
    { key: 'followUpRequest', label: 'Follow up request' },
    { key: 'commentAdded', label: 'Comment added' },
    { key: 'jobOnHold', label: 'Job on hold' },
  ]);
  const { candidate, onCandidateDetailsUpdateButtonClick, ...other } = props;
  const [fieldValueDropdownSelectedCandidateStatus, setFieldValueDropdownSelectedCandidateStatus] =
    useState(candidate.status);
  const [fieldValueUserEmployeeComment, setFieldValueUserEmployeeComment] = useState(
    candidate.userEmployeeComment
  );

  let userJsonObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;

  return (
    <Card {...other}>
      <CardHeader title="Job Details" />
      <CardContent
        sx={{
          pt: 1,
          marginTop: '0px',
        }}
      >
        <FormControl
          fullWidth
          disabled={userJsonObje.accountType === 'recruiter'}
        >
          <InputLabel
            id="dropdown-select-candidate-status-label"
            required
          >
            Candidate Status
          </InputLabel>
          <Select
            labelId="dropdown-select-candidate-status-label"
            id="dropdown-select-candidate-status"
            value={fieldValueDropdownSelectedCandidateStatus}
            label="Candidate Status"
            onChange={(event) => {
              // Note: e.g. event.target.value: "inReview"
              setFieldValueDropdownSelectedCandidateStatus(event.target.value);
            }}
          >
            {CANDIDATE_STATUSES.map((item) => {
              return (
                <MenuItem
                  key={item.key}
                  value={item.key}
                >
                  {item.label}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
        <div style={{ marginTop: '20px' }} />
        <TextField
          label="Comment"
          name="comment"
          sx={{
            '& .MuiInputBase-input.Mui-disabled': {
              WebkitTextFillColor: '#000000',
            },
          }}
          disabled={false && userJsonObje.accountType === 'recruiter'}
          multiline
          rows={4}
          fullWidth
          onChange={(event) => {
            setFieldValueUserEmployeeComment(event.target.value.replace(/\s{2,}/g, ' ').trim());
          }}
          defaultValue={fieldValueUserEmployeeComment}
        />
        {(true || userJsonObje.accountType === 'employee') && (
          <Button
            variant="contained"
            sx={{
              width: '134px',
              marginTop: '24px',
            }}
            onClick={() => {
              props.onCandidateDetailsUpdateButtonClick(
                fieldValueDropdownSelectedCandidateStatus,
                fieldValueUserEmployeeComment
              );
            }}
          >
            Update
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
