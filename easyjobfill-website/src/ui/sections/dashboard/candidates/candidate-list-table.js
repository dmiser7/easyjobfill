import { useEffect } from 'react';
import PropTypes from 'prop-types';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Edit02Icon from '@untitled-ui/icons-react/build/esm/Edit02';
import Users03Icon from '@untitled-ui/icons-react/build/esm/Users03';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import ReduxStore from 'src/database/new/redux-store';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { RestApiConstants } from 'src/rest-api/new';
import * as StringUtils from 'src/utils/new/string-utils';
import { EmptyState } from 'src/ui/components/empty-state';
import { RouterLink } from 'src/ui/components/router-link';
import { Scrollbar } from 'src/ui/components/scrollbar';
import { SeverityPill } from 'src/ui/components/severity-pill';
import { paths } from 'src/paths';
import { getInitials } from 'src/utils/old/get-initials';

import { useCandidateStatuses } from 'src/rest-api/new/app-settings-api';
const CANDIDATE_STATUS_COLOR = {
  inReview: 'info',
  attemptedContact: 'info',
  interviewScheduled: 'warning',
  noResponseFromCandidate: 'error',
  declinedOffer: 'error',
  acceptedOffer: 'success',
  hired: 'success',
  jobFilled: 'success',
  anotherCandidateHired: 'error',
  rejectedDoesNotMeetRequirements: 'error',
  rejectedMoreQualifiedCandidatesInPipeline: 'error',
  inRetention: 'warning',
  alreadyAppliedThroughAnotherSource: 'info',
  followUpRequest: 'info',
  commentAdded: 'info',
  jobOnHold: 'warning',
};

const renderStatusPill = (status, labelFor) => {
  if (!status) {
    return (
      <Typography
        color="text.secondary"
        variant="body2"
      >
        —
      </Typography>
    );
  }
  const color = CANDIDATE_STATUS_COLOR[status] || 'info';
  return (
    <SeverityPill color={color}>
      {labelFor ? labelFor(status) : StringUtils.convertCamelCaseToSentenceTextCase(status)}
    </SeverityPill>
  );
};

export const CandidateListTable = (props) => {
  const candidateStatuses = useCandidateStatuses();
  const {
    count = 0,
    items = [],
    candidateIdJobNamesSubmittedToMap = {},
    onPageChange = () => {},
    onRowsPerPageChange,
    page = 0,
    rowsPerPage = 0,
  } = props;

  useEffect(() => {
    ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobId(undefined));
  }, []);

  const isRecruiter =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
      .accountType === 'recruiter';

  if (count === 0) {
    return (
      <Box>
        <EmptyState
          icon={<Users03Icon />}
          title="No candidates yet"
          body="Submitted candidates will show up here. Try adjusting the job filter above, or submit a candidate to one of your jobs."
        />
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative' }}>
      <Scrollbar>
        <Table sx={{ minWidth: 700 }}>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Submitted to</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((candidate) => {
              const fullName = candidate.firstName + ' ' + candidate.lastName;
              const rowKey = candidate.rowKey || candidate.id;
              const rowJobId = candidate.rowJobId || candidate.submittedToJobIds[0];
              const submittedJobs = candidateIdJobNamesSubmittedToMap[rowKey] || [];
              const detailsHref =
                paths.dashboard.candidates.details +
                '?jobId=' +
                rowJobId +
                '&candidateId=' +
                candidate.id;
              const editHref =
                paths.dashboard.candidates.edit +
                '?jobId=' +
                rowJobId +
                '&candidateId=' +
                candidate.id;
              return (
                <TableRow
                  hover
                  key={rowKey}
                >
                  <TableCell>
                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={2}
                    >
                      <Avatar
                        sx={{
                          backgroundColor: 'accent.alpha12',
                          color: 'accent.dark',
                          height: 36,
                          width: 36,
                          fontSize: 14,
                          fontWeight: 600,
                        }}
                      >
                        {getInitials(fullName)}
                      </Avatar>
                      <Link
                        color="text.primary"
                        component={RouterLink}
                        href={detailsHref}
                        underline="hover"
                        variant="subtitle2"
                      >
                        {fullName}
                      </Link>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {submittedJobs.length === 0 ? (
                      <Typography
                        color="text.secondary"
                        variant="body2"
                      >
                        —
                      </Typography>
                    ) : (
                      <Stack spacing={0.5}>
                        {submittedJobs.map((job) => (
                          <Link
                            key={job.id}
                            color="text.primary"
                            component={RouterLink}
                            href={paths.dashboard.jobs.details + '?jobId=' + job.id}
                            underline="hover"
                            variant="body2"
                          >
                            {job.title}
                          </Link>
                        ))}
                      </Stack>
                    )}
                  </TableCell>
                  <TableCell>{renderStatusPill(candidate.status, candidateStatuses.labelFor)}</TableCell>
                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={0.5}
                      justifyContent="flex-end"
                    >
                      {isRecruiter && (
                        <IconButton
                          component={RouterLink}
                          href={editHref}
                        >
                          <SvgIcon fontSize="small">
                            <Edit02Icon />
                          </SvgIcon>
                        </IconButton>
                      )}
                      <IconButton
                        component={RouterLink}
                        href={detailsHref}
                      >
                        <SvgIcon fontSize="small">
                          <ArrowRightIcon />
                        </SvgIcon>
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Scrollbar>
      <TablePagination
        component="div"
        count={count}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
      />
    </Box>
  );
};

CandidateListTable.propTypes = {
  count: PropTypes.number,
  items: PropTypes.array,
  candidateIdJobNamesSubmittedToMap: PropTypes.object,
  onPageChange: PropTypes.func,
  onRowsPerPageChange: PropTypes.func,
  page: PropTypes.number,
  rowsPerPage: PropTypes.number,
};
