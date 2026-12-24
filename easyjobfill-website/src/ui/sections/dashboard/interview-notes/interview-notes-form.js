import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Unstable_Grid2';
import Link from '@mui/material/Link';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import {
  EMPTY_INTERVIEW_NOTES,
  LOCATION_OPTIONS,
  WORK_AUTH_OPTIONS,
  buildInterviewNotesModel,
  createInterviewNotesDocx,
  createInterviewNotesPdf,
  defaultIntroMessage,
  downloadBlob,
  interviewNotesFileName,
  validateInterviewNotes,
  workAuthNeedsDetail,
} from 'src/utils/new/interview-notes-document';

const Preview = ({ model }) => (
  <Card
    variant="outlined"
    sx={{ position: { lg: 'sticky' }, top: { lg: 88 } }}
  >
    <CardContent sx={{ fontSize: 14 }}>
      <Typography
        variant="overline"
        color="text.secondary"
      >
        Preview
      </Typography>
      <Typography
        variant="h6"
        sx={{ color: '#1F3A8A', mt: 1 }}
      >
        {model.title}
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
      >
        {model.subtitle}
      </Typography>
      <Divider sx={{ borderColor: '#1F3A8A', borderBottomWidth: 2, my: 2 }} />
      <Typography
        variant="body2"
        sx={{ mb: 1 }}
      >
        {model.greeting}
      </Typography>
      <Typography
        variant="body2"
        sx={{ mb: 2, whiteSpace: 'pre-line' }}
      >
        {model.intro}
      </Typography>
      <Box
        component="table"
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          mb: 2,
          '& td': { border: '1px solid', borderColor: 'divider', p: 0.75, fontSize: 13, verticalAlign: 'top' },
          '& td:first-of-type': { fontWeight: 600, backgroundColor: 'action.hover', width: '38%' },
        }}
      >
        <tbody>
          {model.details.map(([label, value]) => (
            <tr key={label}>
              <td>{label}</td>
              <td>
                {value || (
                  <Box
                    component="span"
                    sx={{ color: 'text.disabled' }}
                  >
                    —
                  </Box>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Box>
      {model.sections.map((section) => (
        <Box
          key={section.heading}
          sx={{ mb: 2 }}
        >
          <Typography
            variant="subtitle2"
            sx={{ color: '#1F3A8A' }}
          >
            {section.heading}
          </Typography>
          <Typography
            variant="body2"
            sx={{ whiteSpace: 'pre-line', color: section.body ? 'text.primary' : 'text.disabled' }}
          >
            {section.body || '—'}
          </Typography>
        </Box>
      ))}
    </CardContent>
  </Card>
);

/**
 * The Interview Notes template. It always starts blank (or with the name/phone passed in) and
 * clears itself after the notes are exported, ready for the next candidate.
 *
 * Props:
 *   prefill:   optional starting values, e.g. { candidateName, phone, jobTitle } from the add-candidate form
 *   onAttach:  optional. When given, shows "Attach to candidate" and is called with the PDF File.
 */
export const InterviewNotesForm = (props) => {
  const { prefill, onAttach, lockJobTitle } = props;
  const startValues = useMemo(() => ({ ...EMPTY_INTERVIEW_NOTES, ...(prefill || {}) }), [prefill]);
  const [values, setValues] = useState(startValues);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);

  const model = buildInterviewNotesModel(values);
  const problems = validateInterviewNotes(values);
  const set = (field) => (event) => setValues((prev) => ({ ...prev, [field]: event.target.value }));
  const err = (cond) => showErrors && cond;

  const resetForNext = (previous) => {
    setValues({ ...EMPTY_INTERVIEW_NOTES });
    setShowErrors(false);
    toast(
      (t) => (
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
        >
          <span>Saved. The template is cleared for the next candidate.</span>
          <Button
            size="small"
            onClick={() => {
              setValues(previous);
              toast.dismiss(t.id);
            }}
          >
            Undo
          </Button>
        </Stack>
      ),
      { duration: 8000 }
    );
  };

  const run = async (kind) => {
    if (problems.length > 0) {
      setShowErrors(true);
      toast.error(`Please add ${problems.join(', ')}.`);
      return;
    }
    setBusy(true);
    const previous = values;
    try {
      if (kind === 'docx') {
        const blob = await createInterviewNotesDocx(model);
        downloadBlob(blob, interviewNotesFileName(values, 'docx'));
      } else {
        const blob = await createInterviewNotesPdf(model);
        const fileName = interviewNotesFileName(values, 'pdf');
        if (kind === 'attach') {
          onAttach(new File([blob], fileName, { type: 'application/pdf' }));
          setValues({ ...EMPTY_INTERVIEW_NOTES });
          toast.success('Interview notes attached to this candidate.');
          return;
        } else {
          downloadBlob(blob, fileName);
        }
      }
      resetForNext(previous);
    } catch (e) {
      console.error(e);
      toast.error('Sorry, the document could not be created. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Grid
      container
      spacing={3}
    >
      <Grid
        xs={12}
        lg={7}
      >
        <Stack spacing={3}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
          >
            <TextField
              fullWidth
              required
              label="Candidate name"
              value={values.candidateName}
              onChange={set('candidateName')}
              error={err(!values.candidateName.trim())}
            />
            <TextField
              fullWidth
              required
              label="Phone"
              value={values.phone}
              onChange={set('phone')}
              error={err(!values.phone.trim())}
            />
          </Stack>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
          >
            <TextField
              fullWidth
              required
              label="Job"
              value={values.jobTitle}
              onChange={set('jobTitle')}
              disabled={lockJobTitle}
              error={err(!values.jobTitle.trim())}
              helperText={lockJobTitle ? 'From the job selected for this candidate.' : undefined}
            />
            <TextField
              fullWidth
              label="Job location (optional)"
              placeholder="e.g. Indianapolis, IN or Remote"
              value={values.jobLocation}
              onChange={set('jobLocation')}
              disabled={lockJobTitle && Boolean(startValues.jobLocation)}
              helperText={
                lockJobTitle && startValues.jobLocation ? 'From the job selected for this candidate.' : undefined
              }
            />
          </Stack>

          <FormControl error={err(!values.locationType)}>
            <FormLabel required>Location</FormLabel>
            <RadioGroup
              row
              value={values.locationType}
              onChange={set('locationType')}
            >
              {LOCATION_OPTIONS.map((o) => (
                <FormControlLabel
                  key={o.value}
                  value={o.value}
                  control={<Radio />}
                  label={o.label}
                />
              ))}
            </RadioGroup>
          </FormControl>
          {values.locationType && values.locationType !== 'remote' && (
            <TextField
              fullWidth
              required
              label={
                values.locationType === 'relocation'
                  ? 'Where the candidate lives now'
                  : 'City, State (and commute if useful)'
              }
              value={values.locationDetail}
              onChange={set('locationDetail')}
              error={err(!values.locationDetail.trim())}
            />
          )}

          <FormControl error={err(!values.workAuth)}>
            <FormLabel required>Work authorization</FormLabel>
            <RadioGroup
              row
              value={values.workAuth}
              onChange={set('workAuth')}
            >
              {WORK_AUTH_OPTIONS.map((o) => (
                <FormControlLabel
                  key={o.value}
                  value={o.value}
                  control={<Radio />}
                  label={o.label}
                />
              ))}
            </RadioGroup>
          </FormControl>
          {workAuthNeedsDetail(values.workAuth) && (
            <TextField
              fullWidth
              required
              label={WORK_AUTH_OPTIONS.find((o) => o.value === values.workAuth)?.detailLabel}
              value={values.visaType}
              onChange={set('visaType')}
              error={err(!values.visaType.trim())}
            />
          )}

          <TextField
            fullWidth
            required
            label="Pay requirements"
            placeholder="e.g. $85,000 base, open to discuss; or $40/hour"
            value={values.payRequirements}
            onChange={set('payRequirements')}
            error={err(!values.payRequirements.trim())}
          />
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Context on frequent job changes or time out of work (optional)"
            placeholder="Explain short stays, layoffs, contract roles or gaps, if any."
            value={values.employmentContext}
            onChange={set('employmentContext')}
          />
          <TextField
            fullWidth
            required
            multiline
            minRows={5}
            label="Relevant experience for this job"
            placeholder="Summarize the experience, skills and results that match the role."
            value={values.experienceSummary}
            onChange={set('experienceSummary')}
            error={err(!values.experienceSummary.trim())}
          />

          <Stack spacing={1}>
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Message to the hiring manager"
              helperText="Filled in for you from the details above. Edit it to make it personal."
              value={values.introEdited ? values.introMessage : defaultIntroMessage(values)}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, introMessage: e.target.value, introEdited: true }))
              }
            />
            {values.introEdited && (
              <Link
                component="button"
                type="button"
                variant="body2"
                sx={{ alignSelf: 'flex-start' }}
                onClick={() => setValues((prev) => ({ ...prev, introEdited: false, introMessage: '' }))}
              >
                Go back to the automatic message
              </Link>
            )}
          </Stack>

          {showErrors && problems.length > 0 && (
            <Alert severity="warning">Still needed: {problems.join(', ')}.</Alert>
          )}

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
          >
            {onAttach && (
              <Button
                variant="contained"
                disabled={busy}
                onClick={() => run('attach')}
              >
                Attach to candidate (PDF)
              </Button>
            )}
            <Button
              variant={onAttach ? 'outlined' : 'contained'}
              disabled={busy}
              onClick={() => run('pdf')}
            >
              Save as PDF
            </Button>
            <Button
              variant="outlined"
              disabled={busy}
              onClick={() => run('docx')}
            >
              Export to Word
            </Button>
            <Box sx={{ flexGrow: 1 }} />
            <Button
              color="inherit"
              disabled={busy}
              onClick={() => {
                setValues(
                  lockJobTitle
                    ? {
                        ...EMPTY_INTERVIEW_NOTES,
                        jobTitle: startValues.jobTitle,
                        jobLocation: startValues.jobLocation || '',
                      }
                    : { ...EMPTY_INTERVIEW_NOTES }
                );
                setShowErrors(false);
              }}
            >
              Clear
            </Button>
          </Stack>
        </Stack>
      </Grid>
      <Grid
        xs={12}
        lg={5}
      >
        <Preview model={model} />
      </Grid>
    </Grid>
  );
};

InterviewNotesForm.propTypes = {
  prefill: PropTypes.object,
  lockJobTitle: PropTypes.bool,
  onAttach: PropTypes.func,
};
