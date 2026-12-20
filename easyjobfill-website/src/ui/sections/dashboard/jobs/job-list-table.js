import PropTypes from 'prop-types';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Edit02Icon from '@untitled-ui/icons-react/build/esm/Edit02';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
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

import ReducerActions from 'src/database/new/actions/reducer-actions';
import ReduxStore from 'src/database/new/redux-store';
import { RestApiConstants } from 'src/rest-api/new';
import * as StringUtils from 'src/utils/new/string-utils';
import { EmptyState } from 'src/ui/components/empty-state';
import { RouterLink } from 'src/ui/components/router-link';
import { Scrollbar } from 'src/ui/components/scrollbar';
import { SeverityPill } from 'src/ui/components/severity-pill';
import { paths } from 'src/paths';

const ROWS_PER_PAGE_OPTIONS = [5, 10, 25];

const STATUS_PILL_COLOR = {
  open: 'success',
  closed: 'error',
};

const renderStatusPill = (status) => {
  const color = STATUS_PILL_COLOR[status] || 'info';
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';
  return <SeverityPill color={color}>{label}</SeverityPill>;
};

const calculateSalary = (job) => {
  let finalSalary = '';
  if (job.payType === 'pay_range')
    finalSalary =
      StringUtils.formatCurrency(job.minimumPay, job.currencyType) +
      '~' +
      StringUtils.formatCurrency(job.maximumPay, job.currencyType);
  else finalSalary = StringUtils.formatCurrency(job.exactPay, job.currencyType);
  finalSalary += ' / ' + StringUtils.convertCamelCaseToSentenceTextCase(job.payFrequency);
  return finalSalary;
};

export const JobListTable = (props) => {
  const {
    count = 0,
    items = [],
    onPageChange = () => {},
    onRowsPerPageChange,
    page = 0,
    rowsPerPage = 0,
  } = props;

  const userJsonObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  const isRecruiter = userJsonObje.accountType === 'recruiter';
  const canEditJob =
    userJsonObje.accountType === 'employee' || userJsonObje.accountType === 'searchFirm';

  if (count === 0) {
    return (
      <Box>
        <EmptyState
          icon={<SearchMdIcon />}
          title="No jobs found"
          body="Try adjusting the filters or search above. If you're new here, posted jobs will show up in this list."
        />
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative' }}>
      <Scrollbar>
        <Table sx={{ minWidth: 800 }}>
          <TableHead>
            <TableRow>
              <TableCell>Posted</TableCell>
              <TableCell>Name</TableCell>
              {isRecruiter && <TableCell>Company</TableCell>}
              <TableCell>Status</TableCell>
              <TableCell>Work Model</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Pay</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((job) => (
              <TableRow
                hover
                key={job.id}
              >
                <TableCell>
                  <Typography variant="subtitle2">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.jobs.details + '?jobId=' + job.id}
                    underline="hover"
                    variant="subtitle2"
                  >
                    {job.title}
                  </Link>
                  <Typography
                    color="text.secondary"
                    variant="body2"
                  >
                    {StringUtils.convertCamelCaseToSentenceTextCase(job.type)}
                  </Typography>
                </TableCell>
                {isRecruiter && (
                  <TableCell>
                    {job.company && job.company.name
                      ? StringUtils.convertCamelCaseToSentenceTextCase(job.company.name)
                      : 'N/A'}
                  </TableCell>
                )}
                <TableCell>{renderStatusPill(job.status)}</TableCell>
                <TableCell>{StringUtils.getWorkModel(job.workModel)}</TableCell>
                <TableCell>{job.location === null ? 'N/A' : job.location}</TableCell>
                <TableCell>
                  <Typography variant="subtitle2">{calculateSalary(job)}</Typography>
                </TableCell>
                <TableCell align="right">
                  <Stack
                    direction="row"
                    spacing={0.5}
                    justifyContent="flex-end"
                  >
                    {canEditJob && (
                      <IconButton
                        onClick={() => {
                          ReduxStore.dispatch(
                            ReducerActions.AppState.General.setCurrentlyUsedJobId(job.id)
                          );
                          window.open(paths.dashboard.jobs.edit + '?jobId=' + job.id, '_self');
                        }}
                      >
                        <SvgIcon fontSize="small">
                          <Edit02Icon />
                        </SvgIcon>
                      </IconButton>
                    )}
                    <IconButton
                      component={RouterLink}
                      href={paths.dashboard.jobs.details + '?jobId=' + job.id}
                    >
                      <SvgIcon fontSize="small">
                        <ArrowRightIcon />
                      </SvgIcon>
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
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
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
      />
    </Box>
  );
};

JobListTable.propTypes = {
  count: PropTypes.number,
  items: PropTypes.array,
  onPageChange: PropTypes.func,
  onRowsPerPageChange: PropTypes.func,
  page: PropTypes.number,
  rowsPerPage: PropTypes.number,
  selected: PropTypes.array,
};
