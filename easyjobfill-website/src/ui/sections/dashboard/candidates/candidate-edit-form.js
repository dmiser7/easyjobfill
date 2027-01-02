import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { trackEvent } from 'src/utils/new/signup-attribution';
import { InterviewNotesForm } from 'src/ui/sections/dashboard/interview-notes/interview-notes-form';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';

import * as EjfApi from 'src/rest-api/new/easyjobfill-api';
import ReduxStore from 'src/database/new/redux-store';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { RestApiConstants } from 'src/rest-api/new';
import { useCandidateStatuses } from 'src/rest-api/new/app-settings-api';
import { useRouter } from 'src/ui/hooks/use-router';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { FileDropzone } from 'src/ui/components/file-dropzone';
import { QuillEditor } from 'src/ui/components/quill-editor';
import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';
import { wait } from 'src/utils/old/wait';
import * as StringUtils from 'src/utils/new/string-utils';

const CANDIDATE_DOCUMENT_SLOTS = Object.freeze([
  { key: 'resume_file', label: 'Resume / CV', required: true },
  { key: 'interview_notes_file', label: 'Interview Notes', required: true },
  { key: 'cover_letter_file', label: 'Cover Letter', required: false },
]);

const CANDIDATE_DOCUMENT_ACCEPT = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc', '.dot'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'image/*': [],
};

export const CandidateEditForm = (props) => {
  const candidateStatuses = useCandidateStatuses();
  const router = useRouter();
  const { paramJobId, paramForJobId, paramCandidate, ...other } = props;
  const [statusCurrentCandidateAction, setStatusCurrentCandidateAction] = useState();
  const [statusIsCandidateRequestBeingMade, setStatusIsCandidateRequestBeingMade] = useState(false);
  const [statusWasCandidateRequestSuccessful, setStatusWasCandidateRequestSuccessful] =
    useState(false);
  const [configShouldShowCircleLoadingBar, setConfigShouldShowCircleLoadingBar] = useState(false);
  const [configDropdownSelectedJobJobItems, setConfigDropdownSelectedJobJobItems] = useState();
  const [generalInfoDialogMessage, setGeneralInfoDialogMessage] = useState();
  // We need to have this default value for fieldValueDropdownSelectedJob so that we
  // can use fieldValueDropdownSelectedJob for both the dropdown and the Text field
  // that displays the name of the current job (when this page is navigated to from the
  // job details page).
  const [fieldValueDropdownSelectedJob, setFieldValueDropdownSelectedJob] = useState(
    typeof paramForJobId !== 'undefined' && !Number.isNaN(Number(paramForJobId))
      ? { id: Number(paramForJobId), title: '' }
      : typeof ReduxStore.getState().appState?.general?.currentlyUsedJobId === 'undefined'
      ? {
          id: 0,
          title: '',
        }
      : {
          id: ReduxStore.getState().appState.general.currentlyUsedJobId,
          title: ReduxStore.getState().appState.general.currentlyUsedJobTitle,
        }
  );
  const [fieldValueFirstName, setFieldValueFirstName] = useState(
    typeof paramCandidate === 'undefined' ? undefined : paramCandidate.firstName
  );
  const [fieldValueLastName, setFieldValueLastName] = useState(
    typeof paramCandidate === 'undefined' ? undefined : paramCandidate.lastName
  );
  const [fieldValuePhoneNumber, setFieldValuePhoneNumber] = useState(
    typeof paramCandidate === 'undefined' ? undefined : paramCandidate.phoneNumber
  );
  const [fieldValueEmailAddress, setFieldValueEmailAddress] = useState(
    typeof paramCandidate === 'undefined' ? undefined : paramCandidate.emailAddress
  );
  const [fieldValueDropdownSelectedCandidateStatus, setFieldValueDropdownSelectedCandidateStatus] =
    useState(
      typeof paramCandidate === 'undefined' ? (candidateStatuses.options[0]?.key || 'inReview') : paramCandidate.status
    );
  const [fieldValueSelectedFiles, setFieldValueSelectedFiles] = useState([]);
  // New candidates: one file per document type.
  const [fieldValueDocumentFiles, setFieldValueDocumentFiles] = useState({});
  const [isInterviewNotesDialogOpen, setIsInterviewNotesDialogOpen] = useState(false);
  // Which job the attached template notes were written for (null when the recruiter uploaded their own).
  const [interviewNotesTemplateJobId, setInterviewNotesTemplateJobId] = useState(null);

  const NAME_REGEXP = /^([a-zA-Z\(\)\-\s]{2,})$/;
  const PHONE_NUMBER_REGEXP =
    /^((\\+[1-9]{1,4}[ \\-]*)|(\\([0-9]{2,3}\\)[ \\-]*)|([0-9]{2,4})[ \\-]*)*?[0-9]{3,4}?[ \\-]*[0-9]{3,4}?$/;
  //const PHONE_NUMBER_REGEXP = /^([0-9\(\)-\s]{10,})$/
  const formik = useFormik({
    initialValues: {
      firstName: fieldValueFirstName,
      lastName: fieldValueLastName,
      phoneNumber: fieldValuePhoneNumber,
      emailAddress: fieldValueEmailAddress,
      submit: null,
    },
    validationSchema: Yup.object({
      firstName: Yup.string()
        .min(2)
        .max(40)
        .matches(NAME_REGEXP, 'First name is invalid')
        .required('First name is required'),
      lastName: Yup.string()
        .min(2)
        .max(40)
        .matches(NAME_REGEXP, 'Last name is invalid')
        .required('Last name is required'),
      phoneNumber: Yup.string()
        .label('Phone number')
        .matches(PHONE_NUMBER_REGEXP, 'Phone number is invalid')
        .required('Phone number is required'),
      emailAddress: Yup.string()
        .label('Email address')
        .email('Must be a valid email')
        .max(255)
        .required('Email address is required'),
    }),
    onSubmit: async (values, helpers) => {
      /*try {
                // NOTE: API request is made in the onClick parameter for Button as this function
                //       doesn't seem to be called when clicking the Button.
                await wait(500);
                helpers.setStatus({ success: true });
                helpers.setSubmitting(false);
                toast.success('Candidate updated');
            } catch (err) {
                console.error(err);
                toast.error('Something went wrong!');
                helpers.setStatus({ success: false });
                helpers.setErrors({ submit: err.message });
                helpers.setSubmitting(false);
            }*/
    },
  });

  useEffect(() => {
    const userJsonObje =
      ReduxStore.getState().ejfRequestData?.[RestApiConstants.RequestUris.LOG_IN_USER]?.user;
    if (!userJsonObje) {
      return;
    }
    const jobsRequestUri =
      userJsonObje.accountType === 'recruiter'
        ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;

    const fillJobsDropdown = () => {
      const jobsArray = ReduxStore.getState().ejfRequestData?.[jobsRequestUri]?.jobs || [];
      const dropdownJobs = [];
      for (const job of jobsArray) {
        dropdownJobs.push({
          key: job.id,
          label: job.title + (job.company?.name ? ' (' + job.company.name + ')' : ''),
          title: job.title,
          location: job.location || '',
        });
      }
      setConfigDropdownSelectedJobJobItems(dropdownJobs);
    };

    // The jobs list is normally already loaded by the Jobs page. If it isn't (for example the page was
    // opened directly or the saved data is gone, which happens on phones), load it here instead of crashing.
    if (Array.isArray(ReduxStore.getState().ejfRequestData?.[jobsRequestUri]?.jobs)) {
      fillJobsDropdown();
    } else if (userJsonObje.accountType === 'recruiter') {
      EjfApi.makeGetJobsWithinLastNDaysRequestAsync(365, () => fillJobsDropdown());
    } else if (userJsonObje.company?.id) {
      EjfApi.makeGetJobsByCompanyIdRequestAsync(userJsonObje.company.id, () => fillJobsDropdown());
    } else {
      setConfigDropdownSelectedJobJobItems([]);
    }

    // Need to clear the relative Redux data.
    ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobId(undefined));
    ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobTitle(undefined));
  }, []);

  // The page address can be read only after the first render, so apply the job from it when it arrives.
  useEffect(() => {
    if (typeof paramForJobId === 'undefined' || Number.isNaN(Number(paramForJobId))) return;
    setFieldValueDropdownSelectedJob((prev) =>
      prev.id === 0 ? { id: Number(paramForJobId), title: '' } : prev
    );
  }, [paramForJobId]);

  const handleFilesDrop = useCallback((newFiles) => {
    setFieldValueSelectedFiles((prevFiles) => {
      return [...prevFiles, ...newFiles]; // To allow multiple files
      // return [...newFiles]; // To allow multiple files
    });
  }, []);

  const handleFileRemove = useCallback((file) => {
    setFieldValueSelectedFiles((prevFiles) => {
      return prevFiles.filter((_file) => _file.path !== file.path);
    });
  }, []);

  const handleFilesRemoveAll = useCallback(() => {
    setFieldValueSelectedFiles([]);
  }, []);

  function convertFieldStringMultilineValuesToArray(string) {
    let stringSplit = string.split('\n');
    let finalArray = [];
    for (const strn of stringSplit) {
      let strnFrmtd = strn.trim();
      if (/^.*[A-Za-z0-9].*/.test(strnFrmtd)) {
        finalArray.push(strnFrmtd);
      }
    }
    return finalArray;
  }

  let generalInfoDialogMesg = '';
  if (typeof statusCurrentCandidateAction === 'undefined') {
    generalInfoDialogMesg = generalInfoDialogMessage;
  } else {
    // Change if needed.
    generalInfoDialogMesg = generalInfoDialogMessage;
  }

  // Look the job up in the job list: the title passed from a job page also has the company name in it,
  // and the hiring manager's letter should only show the job title.
  const selectedJobItem =
    typeof configDropdownSelectedJobJobItems !== 'undefined'
      ? configDropdownSelectedJobJobItems.find((item) => item.key === fieldValueDropdownSelectedJob.id)
      : undefined;
  const selectedJobTitle = selectedJobItem?.title || '';
  const selectedJobLocation = selectedJobItem?.location || '';

  return (
    <form
      onSubmit={formik.handleSubmit}
      {...other}
    >
      <Card>
        {typeof generalInfoDialogMessage !== 'undefined' && (
          <GeneralInfoDialog
            message={generalInfoDialogMesg}
            handleClose={() => {
              setGeneralInfoDialogMessage(undefined);
              if (
                typeof statusCurrentCandidateAction !== 'undefined' &&
                statusWasCandidateRequestSuccessful
              ) {
                router.push(paths.dashboard.candidates.index);
              }
            }}
          />
        )}
        <CardHeader title="Details" />
        <CardContent sx={{ pt: 1.6 }}>
          <Stack
            spacing={3.8}
            sx={{ mt: 0 }}
          >
            {typeof paramCandidate === 'undefined' && (
              <>
                {typeof configDropdownSelectedJobJobItems !== 'undefined' && (
                  <FormControl fullWidth>
                    <InputLabel
                      id="dropdown-select-job-label"
                      required
                    >
                      Job
                    </InputLabel>
                    <Select
                      labelId="dropdown-select-job-label"
                      id="dropdown-select-job"
                      value={
                        // '' (not undefined) keeps the field controlled, so a job set later still shows.
                        fieldValueDropdownSelectedJob.id === 0
                          ? ''
                          : fieldValueDropdownSelectedJob.id
                      }
                      label="Job"
                      onChange={(event) => {
                        // Note: e.g. event.target.value: <job_id>
                        const newJobId = event.target.value;
                        setFieldValueDropdownSelectedJob({
                          id: newJobId,
                          title:
                            configDropdownSelectedJobJobItems.find((item) => item.key === newJobId)
                              ?.title || '',
                        });
                        // Notes made with the template name the job, so they no longer fit a different job.
                        if (
                          interviewNotesTemplateJobId !== null &&
                          interviewNotesTemplateJobId !== newJobId
                        ) {
                          setFieldValueDocumentFiles((prev) => ({
                            ...prev,
                            interview_notes_file: undefined,
                          }));
                          setInterviewNotesTemplateJobId(null);
                          setGeneralInfoDialogMessage(
                            'You changed the job, so the interview notes made with the template were removed because they named the previous job. Please fill out the template again for this job.'
                          );
                        }
                      }}
                      z
                    >
                      {configDropdownSelectedJobJobItems.map((item) => {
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
                )}
              </>
            )}
            {false && (
              <Box sx={{ mt: 2 }}>
                <FormHelperText error>Job type is required.</FormHelperText>
              </Box>
            )}
            <TextField
              label="First Name"
              name="firstName"
              error={!!(formik.touched.firstName && formik.errors.firstName)}
              fullWidth
              helperText={formik.touched.firstName && formik.errors.firstName}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueFirstName(event.target.value);
                formik.setFieldValue('firstName', event.target.value);
              }}
              required
              value={fieldValueFirstName}
            />
            <TextField
              label="Last Name"
              name="lastName"
              error={!!(formik.touched.lastName && formik.errors.lastName)}
              fullWidth
              helperText={formik.touched.lastName && formik.errors.lastName}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueLastName(event.target.value);
                formik.setFieldValue('lastName', event.target.value);
              }}
              required
              value={fieldValueLastName}
            />
            <TextField
              label="Phone Number"
              name="phoneNumber"
              error={!!(formik.touched.phoneNumber && formik.errors.phoneNumber)}
              fullWidth
              helperText={formik.touched.phoneNumber && formik.errors.phoneNumber}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValuePhoneNumber(event.target.value);
                formik.setFieldValue('phoneNumber', event.target.value);
              }}
              required
              value={fieldValuePhoneNumber}
            />
            <TextField
              label="Email"
              name="emailAddress"
              error={!!(formik.touched.emailAddress && formik.errors.emailAddress)}
              fullWidth
              helperText={formik.touched.emailAddress && formik.errors.emailAddress}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueEmailAddress(event.target.value);
                formik.setFieldValue('emailAddress', event.target.value);
              }}
              required
              value={fieldValueEmailAddress}
            />
            <div style={{ marginTop: '10px' }} />
            <FormControl
              fullWidth
              disabled={true}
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
                {candidateStatuses.optionsWith(fieldValueDropdownSelectedCandidateStatus).map((item) => {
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
            {false && (
              <Box sx={{ mt: 2 }}>
                <FormHelperText error>Candidate status is required.</FormHelperText>
              </Box>
            )}
            {typeof paramCandidate === 'undefined' ? (
              <Stack spacing={3}>
                <Stack spacing={0.5}>
                  <Typography variant="h6">Documents</Typography>
                  <Typography
                    color="text.secondary"
                    variant="body2"
                  >
                    The resume/CV and interview notes are required. A cover letter is optional.
                  </Typography>
                </Stack>
                {CANDIDATE_DOCUMENT_SLOTS.map((slot) => (
                  <Grid
                    container
                    spacing={3}
                    key={slot.key}
                  >
                    <Grid
                      xs={12}
                      md={4}
                    >
                      <Typography variant="subtitle1">
                        {slot.label}
                        {slot.required ? ' *' : ' (optional)'}
                      </Typography>
                    </Grid>
                    <Grid
                      xs={12}
                      md={8}
                    >
                      {slot.key === 'interview_notes_file' && (
                        <Stack
                          spacing={1}
                          sx={{ mb: 2 }}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                            alignItems={{ sm: 'center' }}
                          >
                            <Button
                              variant="contained"
                              disabled={fieldValueDropdownSelectedJob.id === 0 || !selectedJobItem}
                              onClick={() => setIsInterviewNotesDialogOpen(true)}
                            >
                              {interviewNotesTemplateJobId !== null &&
                              fieldValueDocumentFiles.interview_notes_file
                                ? 'Redo with our template'
                                : 'Use our Interview Notes template'}
                            </Button>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              {fieldValueDropdownSelectedJob.id === 0
                                ? 'Choose the job above first, so the notes name the right position.'
                                : 'Or upload your own notes below.'}
                            </Typography>
                          </Stack>
                        </Stack>
                      )}
                      <FileDropzone
                        accept={CANDIDATE_DOCUMENT_ACCEPT}
                        multiple={false}
                        maxFiles={1}
                        caption=""
                        files={fieldValueDocumentFiles[slot.key] ? [fieldValueDocumentFiles[slot.key]] : []}
                        onDrop={(newFiles) => {
                          if (newFiles && newFiles.length > 0) {
                            setFieldValueDocumentFiles((prev) => ({ ...prev, [slot.key]: newFiles[0] }));
                            if (slot.key === 'interview_notes_file') setInterviewNotesTemplateJobId(null);
                          }
                        }}
                        onRemove={() => {
                          setFieldValueDocumentFiles((prev) => ({ ...prev, [slot.key]: undefined }));
                          if (slot.key === 'interview_notes_file') setInterviewNotesTemplateJobId(null);
                        }}
                        onRemoveAll={() => {
                          setFieldValueDocumentFiles((prev) => ({ ...prev, [slot.key]: undefined }));
                          if (slot.key === 'interview_notes_file') setInterviewNotesTemplateJobId(null);
                        }}
                      />
                      {slot.key === 'interview_notes_file' && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', mt: 1 }}
                        >
                          Uploading your own notes? Make sure they include the candidate&apos;s name,
                          phone, location (commutable, relocation or remote), specific work
                          authorization (US Citizen, Green Card, visa type, etc.), pay requirements,
                          context on any job changes or gaps, and relevant experience.
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                ))}
                <Dialog
                  open={isInterviewNotesDialogOpen}
                  onClose={() => setIsInterviewNotesDialogOpen(false)}
                  fullWidth
                  maxWidth="xl"
                >
                  <DialogTitle>Interview Notes</DialogTitle>
                  <DialogContent dividers>
                    {isInterviewNotesDialogOpen && (
                      <InterviewNotesForm
                        prefill={{
                          candidateName: [fieldValueFirstName, fieldValueLastName]
                            .filter(Boolean)
                            .join(' '),
                          phone: fieldValuePhoneNumber || '',
                          jobTitle: selectedJobTitle,
                          jobLocation: selectedJobLocation,
                        }}
                        lockJobTitle
                        onAttach={(file) => {
                          setFieldValueDocumentFiles((prev) => ({
                            ...prev,
                            interview_notes_file: file,
                          }));
                          setInterviewNotesTemplateJobId(fieldValueDropdownSelectedJob.id);
                          setIsInterviewNotesDialogOpen(false);
                        }}
                      />
                    )}
                  </DialogContent>
                </Dialog>
              </Stack>
            ) : (
            <Grid
                container
                spacing={3}
              >
                <Grid
                  xs={12}
                  md={4}
                >
                  <Stack spacing={1}>
                    <Typography variant="h6">
                      {typeof paramCandidate !== 'undefined' ? 'Update Attachments' : 'Attachments'}
                    </Typography>
                    {true && (
                      <Typography
                        color="text.secondary"
                        variant="body2"
                      >
                        {typeof paramCandidate !== 'undefined'
                          ? 'Choose files.'
                          : 'Please upload the candidate resume and any other applicable documents'}
                      </Typography>
                    )}
                  </Stack>
                </Grid>
                <Grid
                  xs={12}
                  md={8}
                >
                  <FileDropzone
                    accept={{
                      'application/pdf': ['.pdf'],
                      'application/msword': ['.doc', '.dot'],
                      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
                        '.docx',
                      ],
                      'application/vnd.ms-excel': ['.xls', '.xlt', '.xla'],
                      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
                      'application/vnd.ms-powerpoint': ['.ppt', '.pps', '.pot'],
                      'application/vnd.openxmlformats-officedocument.presentationml.presentation': [
                        '.pptx',
                      ],
                      'image/*': [],
                    }}
                    multiple={true}
                    maxFiles={5}
                    caption=""
                    files={fieldValueSelectedFiles}
                    onDrop={handleFilesDrop}
                    onRemove={handleFileRemove}
                    onRemoveAll={handleFilesRemoveAll}
                  />
                </Grid>
              </Grid>
            )}
          </Stack>
        </CardContent>
        <Stack
          direction={{
            xs: 'column',
            sm: 'row',
          }}
          flexWrap="wrap"
          spacing={3}
          sx={{ p: 3 }}
        >
          <Button
            disabled={statusIsCandidateRequestBeingMade || formik.isSubmitting}
            type="submit"
            variant="contained"
            onClick={() => {
              if (Object.keys(formik.errors).length !== 0) {
                setGeneralInfoDialogMessage('Please fix the errors.');
                return;
              }

              // Note: paramJobId is not undefined only when updating a candidate.
              let usedJobId = parseInt(paramJobId);
              // DO NOT check if usedJobId is undefined because parseInt() makes it not undefined
              if (typeof paramJobId === 'undefined') {
                usedJobId =
                  fieldValueDropdownSelectedJob.id === 0
                    ? undefined
                    : fieldValueDropdownSelectedJob.id;
              }

              if (typeof usedJobId === 'undefined') {
                setGeneralInfoDialogMessage('Please select a job.');
              } else if (typeof fieldValueFirstName === 'undefined' || fieldValueFirstName === '') {
                setGeneralInfoDialogMessage('Please add a first name.');
              } else if (!NAME_REGEXP.test(fieldValueFirstName)) {
                setGeneralInfoDialogMessage('Frist name is invalid.');
              } else if (typeof fieldValueLastName === 'undefined' || fieldValueLastName === '') {
                setGeneralInfoDialogMessage('Please add a last name.');
              } else if (!NAME_REGEXP.test(fieldValueLastName)) {
                setGeneralInfoDialogMessage('Last name is invalid.');
              } else if (typeof paramCandidate === 'undefined' && !fieldValueDocumentFiles.resume_file) {
                setGeneralInfoDialogMessage("Please upload the candidate's resume/CV.");
              } else if (
                typeof paramCandidate === 'undefined' &&
                !fieldValueDocumentFiles.interview_notes_file
              ) {
                setGeneralInfoDialogMessage('Please upload the interview notes.');
              } else {
                let firstNameFrmtd = fieldValueFirstName.trim();
                let lastNameFrmtd = fieldValueLastName.trim();
                //let firstNameFrmtd = fieldValueFirstName.replace(/\s{2,}/g, ' ').trim();
                //let lastNameFrmtd = fieldValueLastName.replace(/\s{2,}/g, ' ').trim();
                let phoneNumberFrmtd = fieldValuePhoneNumber.replace(/[^0-9]/g, '');

                if (!/^([0-9]{10})$/.test(phoneNumberFrmtd)) {
                  setGeneralInfoDialogMessage('Phone number invalid.');
                  return;
                }

                // We cannot use null values as they get interpreted as the
                // string "null" by RESTEasy in the backend.
                // Note: The file objects are created by package "react-dropzone".
                //       This is the object it returns:
                //       {
                //           "path": "my-test-file.pdf"
                //       }
                let newCandidate = {
                  data: {
                    candidate: {
                      firstName: firstNameFrmtd.charAt(0).toUpperCase() + firstNameFrmtd.slice(1),
                      lastName: lastNameFrmtd.charAt(0).toUpperCase() + lastNameFrmtd.slice(1),
                      countryCode: 1,
                      phoneNumber: phoneNumberFrmtd,
                      emailAddress: fieldValueEmailAddress,
                    },
                    other: {
                      jobId: usedJobId,
                    },
                  },
                };
                if (typeof paramCandidate === 'undefined') {
                  // Each document goes up under its own name so the server knows which is which.
                  newCandidate.uploadNamedFiles = {};
                  for (const slot of CANDIDATE_DOCUMENT_SLOTS) {
                    if (fieldValueDocumentFiles[slot.key]) {
                      newCandidate.uploadNamedFiles[slot.key] = fieldValueDocumentFiles[slot.key];
                    }
                  }
                } else if (fieldValueSelectedFiles.length > 0) {
                  newCandidate.uploadFile = fieldValueSelectedFiles;
                }

                setStatusIsCandidateRequestBeingMade(true);
                if (typeof paramCandidate === 'undefined') {
                  setStatusCurrentCandidateAction('adding');
                  EjfApi.makeAddCandidateRequestAsync(
                    newCandidate,
                    (success, responseBodyJson, userMessage) => {
                      if (success) {
                        trackEvent('candidate_submitted');
                        EjfApi.makeGetJobsWithinLastNDaysRequestAsync(
                          365,
                          (success, responseBodyJson, userMessage) => {
                            if (success) {
                              setStatusWasCandidateRequestSuccessful(true);
                              setGeneralInfoDialogMessage('Candidate added successfully.');
                            } else {
                              console.log(
                                'candidate-edit-form.js: Failed to get jobs: ' + userMessage
                              );
                            }
                          }
                        );
                      } else {
                        setGeneralInfoDialogMessage('Failed to add candidate: ' + userMessage);
                      }
                    }
                  );
                } else {
                  setStatusCurrentCandidateAction('updating');
                  EjfApi.makeUpdateCandidateRequestAsync(
                    paramCandidate.id,
                    newCandidate,
                    (success, responseBodyJson, userMessage) => {
                      if (success) {
                        EjfApi.makeGetJobsWithinLastNDaysRequestAsync(
                          365,
                          (success, responseBodyJson, userMessage) => {
                            if (success) {
                              setStatusWasCandidateRequestSuccessful(true);
                              setGeneralInfoDialogMessage('Candidate updated successfully.');
                            } else {
                              console.log(
                                'candidate-edit-form.js: Failed to get jobs: ' + userMessage
                              );
                            }
                          }
                        );
                      } else {
                        setGeneralInfoDialogMessage('Failed to update candidate: ' + userMessage);
                      }
                    }
                  );
                }
              }
            }}
          >
            {typeof paramCandidate === 'undefined' ? 'Add' : 'Update'}
          </Button>
          <Button
            color="inherit"
            component={RouterLink}
            disabled={formik.isSubmitting}
            href={paths.dashboard.candidates.index}
          >
            Cancel
          </Button>
        </Stack>
      </Card>
    </form>
  );
};

CandidateEditForm.propTypes = {
  paramCandidate: PropTypes.object.isRequired,
};
