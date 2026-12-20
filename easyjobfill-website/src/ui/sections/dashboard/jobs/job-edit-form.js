import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormHelperText from '@mui/material/FormHelperText';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import Link from '@mui/material/Link';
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
import { RestApiConstants } from 'src/rest-api/new';
import { useRouter } from 'src/ui/hooks/use-router';
import { GeneralInfoDialog } from 'src/ui/components/general-info-dialog';
import { QuillEditor } from 'src/ui/components/quill-editor';
import { RouterLink } from 'src/ui/components/router-link';
import { paths } from 'src/paths';
import { wait } from 'src/utils/old/wait';
import * as StringUtils from 'src/utils/new/string-utils';
import { usePlacesWidget } from 'react-google-autocomplete';
import { Checkbox, InputAdornment } from '@mui/material';
import { NumericFormat } from 'react-number-format';

const NumericFormatCustom = React.forwardRef(function NumericFormatCustom(props, ref) {
  const { onChange, prefix, ...other } = props;
  return (
    <NumericFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      valueIsNumericString
      prefix={prefix}
    />
  );
});

export const JobEditForm = (props) => {
  const JOB_TYPES = Object.freeze([
    { key: 'FULL_TIME', label: 'Full-Time' },
    { key: 'PART_TIME', label: 'Part-Time' },
    { key: 'CONTRACT', label: 'Contract' },
    { key: 'CONTRACT_TO_HIRE', label: 'Contract to Hire' },
    { key: 'TEMPORARY', label: 'Temporary' },
  ]);
  const JOB_WORK_MODELS = Object.freeze([
    { key: 'IN_OFFICE', label: 'On Site' },
    { key: 'REMOTE', label: 'Remote' },
    { key: 'HYBRID', label: 'Hybrid' },
    { key: 'ON_THE_ROAD', label: 'On The Road' },
  ]);
  const JOB_SENIORITY_LEVEL = Object.freeze([
    { key: 'INTERNSHIP', label: 'Internship' },
    { key: 'ENTRY_LEVEL', label: 'Entry Level' },
    { key: 'ASSOCIATE', label: 'Associate' },
    { key: 'MID_SENIOR_LEVEL', label: 'Mid-Senior Level' },
    { key: 'DIRECTOR', label: 'Director' },
    { key: 'EXECUTIVE', label: 'Executive' },
    { key: 'NOT_APPLICABLE', label: 'Not Applicable' },
  ]);
  const JOB_PAY_TYPE = Object.freeze([
    { key: 'PAY_RANGE', label: 'Pay Range' },
    { key: 'EXACT_PAY_AMOUNT', label: 'Exact Pay Amount' },
  ]);
  const JOB_CURRENCY_TYPE = Object.freeze([
    { key: 'USD', label: 'USD', symbol: '$' },
    { key: 'EUR', label: 'EUR', symbol: '€' },
    { key: 'CAD', label: 'CAD', symbol: 'C$' },
    { key: 'AUD', label: 'AUD', symbol: '$' },
  ]);
  const JOB_CURRENCY_SYMBOL = {
    USD: '$',
    EUR: '€',
    CAD: 'C$',
    AUD: 'A$',
  };
  const JOB_PAY_FREQUENCY = Object.freeze([
    { key: 'ANNUALLY', label: 'Annually' },
    { key: 'MONTHLY', label: 'Monthly' },
    { key: 'WEEKLY', label: 'Weekly' },
    { key: 'DAILY', label: 'Daily' },
    { key: 'HOURLY', label: 'Hourly' },
  ]);
  const JOB_FEE_TYPE = Object.freeze([
    { key: 'PERCENTAGE_OF_SALARY', label: 'Percentage of Salary' },
    { key: 'FLAT_RATE', label: 'Flat Rate' },
  ]);
  const JOB_FORM_TYPE = Object.freeze([
    { key: 'W2', label: 'W2' },
    { key: 'TEN99', label: '1099' },
    { key: 'NONE', label: 'None' },
  ]);
  const JOB_RECRUIT_FROM = Object.freeze([
    { key: 'LOCAL_WITHIN_COMMUTABLE_DISTANCE', label: 'Local Within Commutable Distance' },
    { key: 'REGIONAL', label: 'Regional' },
    { key: 'ANYWHERE_IN_THE_UNITED_STATES', label: 'Nationwide' },
    { key: 'WORLDWIDE', label: 'Worldwide' },
  ]);
  const radioButtonStyle = {
    fontSize: '20px',
  };
  const router = useRouter();
  const { paramJob, ...other } = props;
  const [statusCurrentJobAction, setStatusCurrentJobAction] = useState();
  const [statusWasJobRequestSuccessful, setStatusWasJobRequestSuccessful] = useState(false);
  const [configShouldShowCircleLoadingBar, setConfigShouldShowCircleLoadingBar] = useState(false);
  const [configGeneralInfoDialogMessage, setConfigGeneralInfoDialogMessage] = useState();
  const [fieldValueJobTitle, setFieldValueJobTitle] = useState(
    typeof paramJob === 'undefined' ? undefined : paramJob.title
  );
  const [fieldValueClientName, setFieldValueClientName] = useState(
    typeof paramJob === 'undefined' ? undefined : paramJob.clientName
  );
  const [fieldValueClientNameVisibility, setFieldValueClientNameVisibility] = useState(
    typeof paramJob === 'undefined' ? false : paramJob.clientNameVisibility
  );
  const [fieldValueDescriptionHtml, setFieldValueDescriptionHtml] = useState(
    typeof paramJob === 'undefined' ? undefined : paramJob.descriptionHtml
  );
  const [fieldValueSelectedJobType, setFieldValueSelectedJobType] = useState(
    typeof paramJob === 'undefined'
      ? JOB_TYPES[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.type)
  );
  const [fieldValueAverageHoursPerWeek, SetFieldValueAverageHoursPerWeek] = useState(
    typeof paramJob === 'undefined' ? '40' : paramJob.averageHoursPerWeek
  );
  const [fieldValueOverTimePay, setFieldValueOverTimePay] = useState(
    typeof paramJob === 'undefined' ? true : paramJob.overtimePay
  );
  const [fieldValueNumberOfOpenPositions, setFieldValueNumberOfOpenPositions] = useState(
    typeof paramJob === 'undefined' ? 1 : paramJob.numberOfOpenPositions
  );
  const [fieldValueBenefits, setFieldValueBenefits] = useState(
    typeof paramJob === 'undefined' ? false : paramJob.benefits
  );
  const [fieldValueSelectedFormType, setFieldValueSelectedFormType] = useState(
    typeof paramJob === 'undefined'
      ? JOB_FORM_TYPE[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.formType)
  );
  const [fieldValueRelocationExpense, setFieldValueRelocationExpense] = useState(
    typeof paramJob === 'undefined' ? '' : paramJob.relocationExpense
  );
  const [fieldValueSponsorship, setFieldValueSponsorship] = useState(
    typeof paramJob === 'undefined' ? false : paramJob.sponsorship
  );
  const [fieldValueTravelRequired, setFieldValueTravelRequired] = useState(
    typeof paramJob === 'undefined' ? false : paramJob.travelRequired
  );
  const [fieldValueContractDuration, setFieldValueContractDuration] = useState(
    typeof paramJob === 'undefined' ? '' : paramJob.contractDuration
  );
  const [fieldValueExperienceRequirements, setFieldValueExperienceRequirements] = useState(
    typeof paramJob === 'undefined' ? '' : paramJob.experienceRequirements
  );
  const [fieldValueSelectedPayType, setFieldValueSelectedPayType] = useState(
    typeof paramJob === 'undefined'
      ? JOB_PAY_TYPE[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.payType)
  );
  const [fieldValueExactPay, setFieldValueExactPay] = useState(
    typeof paramJob === 'undefined' ? '' : paramJob.exactPay
  );
  const [fieldValueMinimumPay, setFieldValueMinimumPay] = useState(
    typeof paramJob === 'undefined' ? '' : paramJob.minimumPay
  );
  const [fieldValueMaximumPay, setFieldValueMaximumPay] = useState(
    typeof paramJob === 'undefined' ? '' : paramJob.maximumPay
  );
  const [fieldValueSelectedCurrencyType, setFieldValueSelectedCurrencyType] = useState(
    typeof paramJob === 'undefined'
      ? JOB_CURRENCY_TYPE[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.currencyType)
  );
  const [fieldValueSelectedPayFrequency, setFieldValueSelectedPayFrequency] = useState(
    typeof paramJob === 'undefined'
      ? JOB_PAY_FREQUENCY[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.payFrequency)
  );
  const [fieldValueAdditionalPay, setFieldValueAdditionalPay] = useState(
    typeof paramJob === 'undefined' ? undefined : paramJob.additionalPay
  );
  // const [fieldValuePreferredQualificationsArray, setFieldValuePreferredQualificationsArray] = useState(typeof paramJob === 'undefined' ? [] : paramJob.preferredQualifications);
  const [fieldValueSelectedWorkModel, setFieldValueSelectedWorkModel] = useState(
    typeof paramJob === 'undefined'
      ? JOB_WORK_MODELS[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.workModel)
  );
  const [fieldValueSelectedSeniorityLevel, setFieldValueSelectedSeniorityLevel] = useState(
    typeof paramJob === 'undefined'
      ? JOB_SENIORITY_LEVEL[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.seniorityLevel)
  );
  const [fieldValueMinimumDaysInOffice, setFieldValueMinimumDaysInOffice] = useState(
    typeof paramJob === 'undefined' ? undefined : paramJob.numMinimumDaysInOffice
  );
  const [fieldValueLocation, setFieldValueLocation] = useState(
    typeof paramJob === 'undefined' ? undefined : paramJob.location
  );
  const [fieldValueSelectedRecruitFrom, setFieldValueSelectedRecruitFrom] = useState(
    typeof paramJob === 'undefined'
      ? JOB_RECRUIT_FROM[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.recruitFrom)
  );
  // const [fieldValueScheduleDescription, setFieldValueScheduleDescription] = useState(typeof paramJob === 'undefined' ? undefined : paramJob.scheduleDescription);
  const [
    fieldValueRadioGroupPermissionAllowRecruitersToRepost,
    setFieldValueRadioGroupPermissionAllowRecruitersToRepost,
  ] = useState(
    typeof paramJob === 'undefined' ? 'false' : paramJob.permissionAllowRecruitersToRepost
  );
  const [fieldValueSelectedFeeType, setFieldValueSelectedFeeType] = useState(
    typeof paramJob === 'undefined'
      ? JOB_FEE_TYPE[0].key
      : StringUtils.convertCamelCaseTextToUpperCaseValue(paramJob.feeType)
  );
  const [fieldValueFeeAmount, setFieldValueFeeAmount] = useState(
    typeof paramJob === 'undefined' ? '' : paramJob.feeFlatRate
  );
  const [selectedRadioGroupButtonFeePercentage, setSelectedRadioGroupButtonFeePercentage] =
    useState(typeof paramJob === 'undefined' ? undefined : paramJob.feePercentage);
  const [fieldValueAlternateTermsRequest, setFieldValueAlternateTermsRequest] = useState(
    typeof paramJob === 'undefined' || paramJob.alternateTerms === null
      ? '(Please contact support for alternate terms. They will be displayed here once approved.)'
      : paramJob.alternateTerms
  );
  const [fieldValueClientSpecifiedTerms, setFieldValueClientSpecifiedTerms] = useState(
    typeof paramJob === 'undefined' ||
      paramJob.clientSpecifiedTerms === null ||
      paramJob.clientSpecifiedTerms === 'null'
      ? null
      : paramJob.clientSpecifiedTerms
  );

  const formik = useFormik({
    initialValues: {
      jobTitle: '',
      clientName: '',
      clientNameVisibility: false,
      description: '',
      jobType: '',
      averageHoursPerWeek: '40',
      overTimePay: '',
      benefits: false,
      payType: '',
      exactPay: '',
      maximumPay: 0,
      minimumPay: 0,
      currencyType: '',
      payFrequency: '',
      workModel: '',
      location: '',
      experienceRequirements: 0,
      feeOption: '',
      alternateTermsRequest: '',
      clientSpecifiedTerms: '',
      feeAmount: selectedRadioGroupButtonFeePercentage,
      submit: null,
    },
    validationSchema: Yup.object({
      jobTitle: Yup.string().max(255).required('Job Title is required'),
      clientName: Yup.string().max(255).required('Client name is required'),
      description: Yup.string().max(30000).required('Description is required'),
      jobType: Yup.string().max(255).required('Job type is required'),
      workModel: Yup.string().max(255).required('Work model is required'),
      experienceRequirements: Yup.string().max(255),
      exactPay: Yup.number().required('Exact Pay is required'),
      minimumPay: Yup.number('Must be a number').required('Minimum Pay is required'),
      maximumPay: Yup.number().required('Maximum Pay is required'),
      location: Yup.string().max(255),
      feeOption: Yup.string().max(255),
      alternateTermsRequest: Yup.string().max(300),
      feeAmount: Yup.number()
        .positive('Must be a positive number')
        .integer()
        .required('Fee is required'),
      clientSpecifiedTerms: Yup.string().max(300),
    }),
    onSubmit: async (values, helpers) => {
      /*try {
                // NOTE: API request is made in the onClick parameter for Button as this function
                //       doesn't seem to be called when clicking the Button.
                await wait(500);
                helpers.setStatus({ success: true });
                helpers.setSubmitting(false);
                toast.success('Job updated');
            } catch (err) {
                console.error(err);
                toast.error('Something went wrong!');
                helpers.setStatus({ success: false });
                helpers.setErrors({ submit: err.message });
                helpers.setSubmitting(false);
            }*/
    },
  });

  const { ref: locationRef } = usePlacesWidget({
    apiKey: 'AIzaSyDXnBEEINzThcbtzU-QMjhZ6ZVhB8oYUro',
    onPlaceSelected: (place) => {
      setFieldValueLocation(place.formatted_address);
      formik.setFieldValue('location', place.formatted_address);
    },
  });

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
  if (typeof statusCurrentJobAction === 'undefined') {
    generalInfoDialogMesg = configGeneralInfoDialogMessage;
  } else {
    // Change if needed.
    generalInfoDialogMesg = configGeneralInfoDialogMessage;
  }

  let feeEstimation = 'Fee will be ';
  if (fieldValueSelectedPayType === JOB_PAY_TYPE[0].key) {
    feeEstimation +=
      Math.round((fieldValueMinimumPay * selectedRadioGroupButtonFeePercentage) / 100) +
      '~' +
      Math.round((fieldValueMaximumPay * selectedRadioGroupButtonFeePercentage) / 100);
  } else {
    feeEstimation += Math.round((fieldValueExactPay * selectedRadioGroupButtonFeePercentage) / 100);
  }
  feeEstimation += JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType];
  feeEstimation += ' ' + fieldValueSelectedPayFrequency.toLowerCase();

  return (
    <form
      onSubmit={formik.handleSubmit}
      {...other}
    >
      <Card>
        {typeof configGeneralInfoDialogMessage !== 'undefined' && (
          <GeneralInfoDialog
            message={generalInfoDialogMesg}
            handleClose={() => {
              setConfigGeneralInfoDialogMessage(undefined);
              if (typeof statusCurrentJobAction !== 'undefined' && statusWasJobRequestSuccessful) {
                router.push(paths.dashboard.jobs.index);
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
            <TextField
              label="Job Title"
              name="jobTitle"
              variant="outlined"
              error={!!(formik.touched.jobTitle && formik.errors.jobTitle)}
              fullWidth
              helperText={formik.touched.jobTitle && formik.errors.jobTitle}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueJobTitle(event.target.value);
                formik.setFieldValue('jobTitle', event.target.value);
              }}
              required
              value={fieldValueJobTitle}
            />
            {ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
              .accountType === 'searchFirm' && (
              <Stack spacing={0}>
                <TextField
                  label="Client Name"
                  name="clientName"
                  variant="outlined"
                  error={!!(formik.touched.clientName && formik.errors.clientName)}
                  fullWidth
                  helperText={formik.touched.clientName && formik.errors.clientName}
                  onBlur={formik.handleBlur}
                  onChange={(event) => {
                    setFieldValueClientName(event.target.value);
                    formik.setFieldValue('clientName', event.target.value);
                  }}
                  required
                  value={fieldValueClientName}
                />

                <FormControlLabel
                  sx={{ mt: 0 }}
                  control={<Checkbox />}
                  checked={fieldValueClientNameVisibility}
                  onChange={(event) => {
                    setFieldValueClientNameVisibility(event.target.checked);
                    formik.setFieldValue('clientNameVisibility', event.target.checked);
                  }}
                  label={
                    !fieldValueClientNameVisibility
                      ? 'Check to hide client from recruiters (not recommended as knowing the client helps when sourcing)'
                      : 'Client hidden, uncheck to make visible to recruiters(recommended)'
                  }
                />
              </Stack>
            )}
            <div>
              <Typography
                color="text.secondary"
                sx={{
                  mb: 1,
                  marginLeft: '3px',
                }}
                variant="subtitle2"
              >
                Description *
              </Typography>
              <QuillEditor
                label="Description"
                name="description"
                onChange={(value) => {
                  setFieldValueDescriptionHtml(value);
                  formik.setFieldValue('description', value);
                }}
                placeholder="Write something"
                sx={{ height: 400 }}
                value={fieldValueDescriptionHtml}
              />
              {false && (
                <Box sx={{ mt: 2 }}>
                  <FormHelperText error>Description is required.</FormHelperText>
                </Box>
              )}
            </div>
            <div style={{ marginTop: '58px' }} />
            <FormControl fullWidth>
              <InputLabel
                id="dropdown-select-job-type-label"
                required
              >
                Job Type
              </InputLabel>
              <Select
                labelId="dropdown-select-job-type-label"
                id="dropdown-select-job-type"
                value={fieldValueSelectedJobType}
                label="Job Type"
                onChange={(event) => {
                  // Note: e.g. event.target.value: "FULL_TIME"
                  setFieldValueSelectedJobType(event.target.value);
                }}
              >
                {JOB_TYPES.map((item) => {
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
                <FormHelperText error>Job type is required.</FormHelperText>
              </Box>
            )}
            <div style={{ marginTop: '6px' }} />{' '}
            {(fieldValueSelectedJobType === JOB_TYPES[2].key ||
              fieldValueSelectedJobType === JOB_TYPES[3].key ||
              fieldValueSelectedJobType === JOB_TYPES[4].key) && (
              <TextField
                label="Contract Duration"
                name="contractDuration"
                variant="outlined"
                fullWidth
                onBlur={formik.handleBlur}
                onChange={(event) => {
                  setFieldValueContractDuration(event.target.value);
                }}
                required
                value={fieldValueContractDuration}
              />
            )}
            <div style={{ marginTop: '6px' }} />{' '}
            <TextField
              label="Average Hours Per Week"
              name="averageHoursPerWeek"
              variant="outlined"
              error={!!(formik.touched.averageHoursPerWeek && formik.errors.averageHoursPerWeek)}
              fullWidth
              helperText={formik.touched.averageHoursPerWeek && formik.errors.averageHoursPerWeek}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                SetFieldValueAverageHoursPerWeek(event.target.value);
                formik.setFieldValue('averageHoursPerWeek', event.target.value);
              }}
              required
              value={fieldValueAverageHoursPerWeek}
            />
            <div style={{ marginTop: '6px' }} />{' '}
            <Typography
              color="text.secondary"
              sx={{
                mb: 1,
                marginLeft: '3px',
              }}
              variant="subtitle2"
            >
              Overtime Pay?
            </Typography>
            <div style={{ marginTop: '-22px' }} />
            <FormControl>
              <RadioGroup
                aria-labelledby="controlled-radio-buttons-overtime-pay"
                name="controlled-radio-buttons-group"
                defaultValue={fieldValueOverTimePay}
                onChange={(e, value) => {
                  setFieldValueOverTimePay(value);
                }}
                row
              >
                <FormControlLabel
                  value="false"
                  control={<Radio />}
                  label="No"
                />
                <FormControlLabel
                  value="true"
                  control={<Radio />}
                  label="Yes"
                />
              </RadioGroup>
            </FormControl>
            <div style={{ marginTop: '6px' }} />{' '}
            <TextField
              label="Number of Open Positions"
              name="numberOfOpenPositions"
              variant="outlined"
              error={
                !!(formik.touched.numberOfOpenPositions && formik.errors.numberOfOpenPositions)
              }
              type="number"
              fullWidth
              helperText={
                formik.touched.numberOfOpenPositions && formik.errors.numberOfOpenPositions
              }
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueNumberOfOpenPositions(event.target.value);
                formik.setFieldValue('numberOfOpenPositions', event.target.value);
              }}
              required
              value={fieldValueNumberOfOpenPositions}
            />
            <div style={{ marginTop: '6px' }} />{' '}
            <Typography
              color="text.secondary"
              sx={{
                mb: 1,
                marginLeft: '3px',
              }}
              variant="subtitle2"
            >
              Benefits?
            </Typography>
            <div style={{ marginTop: '-22px' }} />
            <FormControl>
              <RadioGroup
                aria-labelledby="controlled-radio-buttons-benefits"
                name="controlled-radio-buttons-group"
                defaultValue={fieldValueBenefits}
                onChange={(e, value) => {
                  setFieldValueBenefits(value);
                }}
                row
              >
                <FormControlLabel
                  value="false"
                  control={<Radio />}
                  label="No"
                />
                <FormControlLabel
                  value="true"
                  control={<Radio />}
                  label="Yes"
                />
              </RadioGroup>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel
                id="dropdown-select-job-form-type-label"
                required
              >
                Form Type
              </InputLabel>
              <Select
                labelId="dropdown-select-job-form-type-label"
                id="dropdown-select-job-form-type"
                value={fieldValueSelectedFormType}
                label="Form Type"
                onChange={(event) => {
                  // Note: e.g. event.target.value: "FULL_TIME"
                  setFieldValueSelectedFormType(event.target.value);
                }}
              >
                {JOB_FORM_TYPE.map((item) => {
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
                <FormHelperText error>Job form type is required.</FormHelperText>
              </Box>
            )}
            <div style={{ marginTop: '6px' }} />{' '}
            <TextField
              label="Relocation Expense"
              name="relocationExpense"
              variant="outlined"
              fullWidth
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueRelocationExpense(event.target.value);
              }}
              required
              value={fieldValueRelocationExpense}
            />
            <div style={{ marginTop: '6px' }} />{' '}
            <Typography
              color="text.secondary"
              sx={{
                mb: 1,
                marginLeft: '3px',
              }}
              variant="subtitle2"
            >
              Sponsorship?
            </Typography>
            <div style={{ marginTop: '-22px' }} />
            <FormControl>
              <RadioGroup
                aria-labelledby="controlled-radio-buttons-sponsorship"
                name="controlled-radio-buttons-group"
                defaultValue={fieldValueSponsorship}
                onChange={(e, value) => {
                  setFieldValueSponsorship(value);
                }}
                row
              >
                <FormControlLabel
                  value="false"
                  control={<Radio />}
                  label="No"
                />
                <FormControlLabel
                  value="true"
                  control={<Radio />}
                  label="Yes"
                />
              </RadioGroup>
            </FormControl>
            <div style={{ marginTop: '6px' }} />{' '}
            <Typography
              color="text.secondary"
              sx={{
                mb: 1,
                marginLeft: '3px',
              }}
              variant="subtitle2"
            >
              Travel Required?
            </Typography>
            <div style={{ marginTop: '-22px' }} />
            <FormControl>
              <RadioGroup
                aria-labelledby="controlled-radio-buttons-travel-required"
                name="controlled-radio-buttons-group"
                defaultValue={fieldValueTravelRequired}
                onChange={(e, value) => {
                  setFieldValueTravelRequired(value);
                }}
                row
              >
                <FormControlLabel
                  value="false"
                  control={<Radio />}
                  label="No"
                />
                <FormControlLabel
                  value="true"
                  control={<Radio />}
                  label="Yes"
                />
              </RadioGroup>
            </FormControl>
            <div style={{ marginTop: '6px' }} />{' '}
            <TextField
              label="Experience Requirements (Years)"
              name="experienceRequirements"
              variant="outlined"
              error={
                !!(formik.touched.experienceRequirements && formik.errors.experienceRequirements)
              }
              fullWidth
              helperText={
                formik.touched.experienceRequirements && formik.errors.experienceRequirements
              }
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueExperienceRequirements(event.target.value);
                formik.setFieldValue('experienceRequirements', event.target.value);
              }}
              required
              value={fieldValueExperienceRequirements}
            />
            {/* 
                        <TextField
                            label="Preferred Qualifications"
                            name="preferredQualifications"
                            error={!!(formik.touched.preferredQualifications && formik.errors.preferredQualifications)}
                            fullWidth
                            helperText={formik.touched.preferredQualifications && formik.errors.preferredQualifications}
                            onBlur={formik.handleBlur}
                            onChange={(event) => {
                                let valuesArray = convertFieldStringMultilineValuesToArray(event.target.value);
                                setFieldValuePreferredQualificationsArray(valuesArray);
                                formik.setFieldValue('preferredQualifications', event.target.value);
                            }}
                            multiline
                            defaultValue={fieldValuePreferredQualificationsArray.join('\n')}
                        /> */}
            <div style={{ marginTop: '6px' }} />
            <FormControl fullWidth>
              <InputLabel
                id="dropdown-select-work-model-label"
                required
              >
                Work Model
              </InputLabel>
              <Select
                labelId="dropdown-select-work-model-label"
                id="dropdown-select-work-model"
                value={fieldValueSelectedWorkModel}
                label="Work Model"
                onChange={(event) => {
                  setFieldValueSelectedWorkModel(event.target.value);
                }}
              >
                {JOB_WORK_MODELS.map((item) => {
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
            <Stack
              spacing={2}
              direction="row"
              useFlexGap
              justifyContent="space-between"
              alignItems="stretch"
              sx={{ flexWrap: 'wrap', alignItems: 'stretch' }}
            >
              <FormControl sx={{ minWidth: '12rem' }}>
                <InputLabel
                  id="dropdown-select-pay-type-label"
                  required
                >
                  Pay Type
                </InputLabel>
                <Select
                  labelId="dropdown-select-pay-type-label"
                  id="dropdown-select-pay-type"
                  value={fieldValueSelectedPayType}
                  label="Pay Type"
                  onChange={(event) => {
                    setFieldValueSelectedPayType(event.target.value);
                  }}
                >
                  {JOB_PAY_TYPE.map((item) => {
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
              {fieldValueSelectedPayType === JOB_PAY_TYPE[0].key && (
                <>
                  <TextField
                    label="Minimum Pay"
                    name="minimumPay"
                    error={!!(formik.touched.minimumPay && formik.errors.minimumPay)}
                    helperText={formik.touched.minimumPay && formik.errors.minimumPay}
                    onBlur={formik.handleBlur}
                    onChange={(event) => {
                      setFieldValueMinimumPay(event.target.value);
                      formik.setFieldValue('minimumPay', event.target.value);
                    }}
                    required
                    value={fieldValueMinimumPay}
                    variant="outlined"
                    sx={{ width: '8rem' }}
                    InputProps={{
                      inputComponent: NumericFormatCustom,
                      inputProps: {
                        prefix: JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType],
                      },
                    }}
                  />
                  <TextField
                    label="Maximum Pay"
                    name="maximumPay"
                    error={!!(formik.touched.maximumPay && formik.errors.maximumPay)}
                    helperText={formik.touched.maximumPay && formik.errors.maximumPay}
                    onBlur={formik.handleBlur}
                    onChange={(event) => {
                      setFieldValueMaximumPay(event.target.value);
                      formik.setFieldValue('maximumPay', event.target.value);
                    }}
                    required
                    variant="outlined"
                    value={fieldValueMaximumPay}
                    sx={{ width: '8rem' }}
                    InputProps={{
                      inputComponent: NumericFormatCustom,
                      inputProps: {
                        prefix: JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType],
                      },
                    }}
                  />
                </>
              )}
              {fieldValueSelectedPayType === JOB_PAY_TYPE[1].key && (
                <>
                  <TextField
                    label="Exact Pay"
                    name="exactPay"
                    error={!!(formik.touched.exactPay && formik.errors.exactPay)}
                    helperText={formik.touched.exactPay && formik.errors.exactPay}
                    onBlur={formik.handleBlur}
                    onChange={(event) => {
                      setFieldValueExactPay(event.target.value);
                      formik.setFieldValue('exactPay', event.target.value);
                    }}
                    required
                    variant="outlined"
                    value={fieldValueExactPay}
                    sx={{ width: '8rem' }}
                    InputProps={{
                      inputComponent: NumericFormatCustom,
                      inputProps: {
                        prefix: JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType],
                      },
                    }}
                  />
                </>
              )}

              <FormControl sx={{ minWidth: '8rem' }}>
                <InputLabel
                  id="dropdown-select-currency-type-label"
                  required
                >
                  Currency Type
                </InputLabel>
                <Select
                  labelId="dropdown-select-currency-type-label"
                  id="dropdown-select-currency-type"
                  value={fieldValueSelectedCurrencyType}
                  label="Currency Type"
                  onChange={(event) => {
                    setFieldValueSelectedCurrencyType(event.target.value);
                  }}
                >
                  {JOB_CURRENCY_TYPE.map((item) => {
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
              <FormControl sx={{ minWidth: '8rem' }}>
                <InputLabel
                  id="dropdown-select-pay-frequency-label"
                  required
                >
                  Pay Frequency
                </InputLabel>
                <Select
                  labelId="dropdown-select-pay-frequency-label"
                  id="dropdown-select-pay-frequency"
                  value={fieldValueSelectedPayFrequency}
                  label="Pay Type"
                  onChange={(event) => {
                    setFieldValueSelectedPayFrequency(event.target.value);
                  }}
                >
                  {JOB_PAY_FREQUENCY.map((item) => {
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
            </Stack>
            <TextField
              label="Additional Compensation"
              name="additionalPay"
              fullWidth
              onChange={(event) => {
                setFieldValueAdditionalPay(event.target.value);
              }}
              value={fieldValueAdditionalPay}
              variant="outlined"
            />
            <FormControl fullWidth>
              <InputLabel
                id="dropdown-select-seniority-level-label"
                required
              >
                Seniority Level
              </InputLabel>
              <Select
                labelId="dropdown-select-seniority-level-label"
                id="dropdown-select-seniority-level"
                value={fieldValueSelectedSeniorityLevel}
                label="Seniority Level"
                onChange={(event) => {
                  setFieldValueSelectedSeniorityLevel(event.target.value);
                }}
              >
                {JOB_SENIORITY_LEVEL.map((item) => {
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
                <FormHelperText error>Work model is required.</FormHelperText>
              </Box>
            )}
            {fieldValueSelectedWorkModel === JOB_WORK_MODELS[2].key && (
              <>
                <TextField
                  label="Minimum days in office"
                  name="minimumDaysInOffice"
                  error={
                    !!(formik.touched.minimumDaysInOffice && formik.errors.minimumDaysInOffice)
                  }
                  fullWidth
                  type="number"
                  inputProps={{ min: 0, max: 7 }}
                  helperText={
                    formik.touched.minimumDaysInOffice && formik.errors.minimumDaysInOffice
                  }
                  variant="outlined"
                  onBlur={formik.handleBlur}
                  onChange={(event) => {
                    let valFrmtd = event.target.value.replace(/[^0-9]/g, '');
                    setFieldValueMinimumDaysInOffice(valFrmtd);
                    formik.setFieldValue('minimumDaysInOffice', event.target.value);
                  }}
                  value={fieldValueMinimumDaysInOffice}
                />
              </>
            )}
            <TextField
              label="Location"
              name="location"
              error={!!(formik.touched.location && formik.errors.location)}
              fullWidth
              required
              helperText={formik.touched.location && formik.errors.location}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                setFieldValueLocation(event.target.value);
                formik.setFieldValue('location', event.target.value);
              }}
              value={fieldValueLocation}
              inputRef={locationRef}
              variant="outlined"
            />
            <div style={{ marginTop: '6px' }} />
            <FormControl fullWidth>
              <InputLabel
                id="dropdown-select-recruit-from-label"
                required
              >
                Recruit From
              </InputLabel>
              <Select
                labelId="dropdown-select-recruit-from-label"
                id="dropdown-select-recruit-from"
                value={fieldValueSelectedRecruitFrom}
                label="RecruitFrom"
                onChange={(event) => {
                  setFieldValueSelectedRecruitFrom(event.target.value);
                }}
              >
                {JOB_RECRUIT_FROM.map((item) => {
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
            {/* <TextField
                            label="Location"
                            name="location"
                            error={!!(formik.touched.location && formik.errors.location)}
                            fullWidth
                            helperText={formik.touched.location && formik.errors.location}
                            onBlur={formik.handleBlur}
                            onChange={(event) => {
                                setFieldValueLocation(event.target.value);
                                formik.setFieldValue('location', event.target.value);
                            }}
                            value={fieldValueLocation}
                        /> */}
            {/* <TextField
                            label="Schedule Description"
                            name="scheduleDescription"
                            error={!!(formik.touched.scheduleDescription && formik.errors.scheduleDescription)}
                            fullWidth
                            helperText={formik.touched.scheduleDescription && formik.errors.scheduleDescription}
                            onBlur={formik.handleBlur}
                            onChange={(event) => {
                                setFieldValueScheduleDescription(event.target.value);
                                formik.setFieldValue('scheduleDescription', event.target.value);
                            }}
                            value={fieldValueScheduleDescription}
                        /> */}
            {/* {ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
              .accountType === 'searchFirm' && (
              <> */}
            <div style={{ marginTop: '5px' }} />
            <Typography
              color="text.secondary"
              sx={{
                mb: 1,
                marginLeft: '3px',
              }}
              variant="subtitle2"
            >
              Allow recruiters to repost this job on job boards?
            </Typography>
            <div style={{ marginTop: '-22px' }} />
            <FormControl>
              <RadioGroup
                aria-labelledby="controlled-radio-buttons-recruiter-posting-permission"
                name="controlled-radio-buttons-group"
                defaultValue={fieldValueRadioGroupPermissionAllowRecruitersToRepost}
                onChange={(e, value) => {
                  setFieldValueRadioGroupPermissionAllowRecruitersToRepost(value);
                }}
                row
              >
                <FormControlLabel
                  value="false"
                  control={<Radio />}
                  label="No"
                />
                <FormControlLabel
                  value="true"
                  control={<Radio />}
                  label="Yes"
                />
              </RadioGroup>
            </FormControl>
            {/* </>
            )} */}
            {/* ---------- Fee area ---------- */}
            <div style={{ marginTop: '0px' }} />
            <Stack component={RadioGroup}>
              {(ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
                .accountType !== 'searchFirm' && (
                <>
                  <Typography
                    color="text.secondary"
                    sx={{
                      mb: 1,
                      marginLeft: '3px',
                    }}
                    variant="subtitle2"
                  >
                    Fee Option *
                  </Typography>
                  <FormControl>
                    <RadioGroup
                      aria-labelledby="controlled-radio-buttons-fee-percentage"
                      name="controlled-radio-buttons-group"
                      defaultValue={selectedRadioGroupButtonFeePercentage}
                      onChange={(e, value) => {
                        setSelectedRadioGroupButtonFeePercentage(value);
                      }}
                    >
                      <FormControlLabel
                        value="13"
                        control={<Radio />}
                        label="13% of salary with a 15-day contingency"
                      />
                      <FormControlLabel
                        value="17.5"
                        control={<Radio />}
                        label="17.5% of salary with a 30-day contingency"
                      />
                      <FormControlLabel
                        value="22.5"
                        control={<Radio />}
                        label="22.5% of salary with a 60-day contingency"
                      />
                      <FormControlLabel
                        value="27.5"
                        control={<Radio />}
                        label="27.5% of salary with a 90-day contingency"
                      />
                      <FormControlLabel
                        value="alternateTerms"
                        control={<Radio />}
                        label="Alternate Terms Request"
                      />
                    </RadioGroup>
                  </FormControl>
                </>
              )) || (
                <>
                  <Typography
                    color="text.secondary"
                    sx={{
                      mb: 1,
                      marginLeft: '3px',
                    }}
                    variant="subtitle2"
                  ></Typography>
                  <div style={{ height: '0px' }} />
                  <Typography>
                    <Typography
                      color="text.secondary"
                      sx={{
                        mb: 0,
                        marginLeft: '0px',
                      }}
                      variant="primary"
                    >
                      easyJOBFILL receives 50% of the following
                    </Typography>
                  </Typography>
                </>
              )}
              {/* <Typography>{feeEstimation}</Typography> */}
              {(ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
                .accountType !== 'searchFirm' && (
                <>
                  {selectedRadioGroupButtonFeePercentage === 'alternateTerms' && (
                    <>
                      <div style={{ height: '11px' }} />
                      <TextField
                        label="Alternate Terms"
                        name="alternateTermsRequest"
                        error={
                          !!(
                            formik.touched.alternateTermsRequest &&
                            formik.errors.alternateTermsRequest
                          )
                        }
                        variant="outlined"
                        fullWidth
                        helperText={
                          formik.touched.alternateTermsRequest &&
                          formik.errors.alternateTermsRequest
                        }
                        onBlur={formik.handleBlur}
                        onChange={(event) => {
                          setFieldValueAlternateTermsRequest(event.target.value);
                          formik.setFieldValue('alternateTermsRequest', event.target.value);
                        }}
                        value={fieldValueAlternateTermsRequest}
                        disabled={
                          typeof ReduxStore.getState().ejfRequestData[
                            RestApiConstants.RequestUris.LOG_IN_USER
                          ].user.adminAuthenticationKey === 'undefined'
                        }
                      />
                      <div style={{ height: '9px' }} />
                    </>
                  )}
                </>
              )) || (
                <>
                  <div style={{ height: '16px' }} />

                  <Stack
                    spacing={2}
                    direction="row"
                    useFlexGap
                    justifyContent="space-between"
                    alignItems="stretch"
                    sx={{ flexWrap: 'wrap', alignItems: 'stretch' }}
                  >
                    <FormControl>
                      <InputLabel
                        id="dropdown-select-fee-type-label"
                        required
                      >
                        Fee Type
                      </InputLabel>
                      <Select
                        labelId="dropdown-select-fee-type-label"
                        id="dropdown-select-fee-type"
                        value={fieldValueSelectedFeeType}
                        label="Fee Type"
                        onChange={(event) => {
                          setFieldValueSelectedFeeType(event.target.value);
                        }}
                      >
                        {JOB_FEE_TYPE.map((item) => {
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
                    <TextField
                      label="Client Fee"
                      name="clientFee"
                      error={!!(formik.touched.feeAmount && formik.errors.feeAmount)}
                      helperText={formik.touched.feeAmount && formik.errors.feeAmount}
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueFeeAmount(event.target.value);
                        formik.setFieldValue('feeAmount', event.target.value);
                      }}
                      value={fieldValueFeeAmount}
                      disabled={
                        typeof ReduxStore.getState().ejfRequestData[
                          RestApiConstants.RequestUris.LOG_IN_USER
                        ].user.adminAuthenticationKey === 'undefined' &&
                        ReduxStore.getState().ejfRequestData[
                          RestApiConstants.RequestUris.LOG_IN_USER
                        ].user.accountType !== 'searchFirm'
                      }
                      variant="outlined"
                      InputProps={{
                        inputComponent: NumericFormatCustom,
                        inputProps: {
                          prefix:
                            fieldValueSelectedFeeType === JOB_FEE_TYPE[0].key
                              ? '%'
                              : JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType],
                        },
                      }}
                    />
                    <TextField
                      label="Guarantee Terms"
                      name="clientSpecifiedTerms"
                      sx={{ flexGrow: '1' }}
                      error={
                        !!(
                          formik.touched.clientSpecifiedTerms && formik.errors.clientSpecifiedTerms
                        )
                      }
                      helperText={
                        formik.touched.clientSpecifiedTerms && formik.errors.clientSpecifiedTerms
                      }
                      onBlur={formik.handleBlur}
                      onChange={(event) => {
                        setFieldValueClientSpecifiedTerms(event.target.value);
                        formik.setFieldValue('clientSpecifiedTerms', event.target.value);
                      }}
                      value={fieldValueClientSpecifiedTerms}
                      disabled={
                        typeof ReduxStore.getState().ejfRequestData[
                          RestApiConstants.RequestUris.LOG_IN_USER
                        ].user.adminAuthenticationKey === 'undefined' &&
                        ReduxStore.getState().ejfRequestData[
                          RestApiConstants.RequestUris.LOG_IN_USER
                        ].user.accountType !== 'searchFirm'
                      }
                      variant="outlined"
                    />
                  </Stack>
                </>
              )}
              {ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
                .accountType !== 'searchFirm' && (
                <>
                  <div style={{ height: '18px' }} />
                  <Typography>
                    <Typography
                      color="text.secondary"
                      sx={{
                        mb: 0,
                        marginLeft: '0px',
                      }}
                      variant="primary"
                    >
                      For Contract or Contingent Labor email
                    </Typography>
                    <Link
                      component={RouterLink}
                      href={'mailto:support@easyjobfill.com'}
                      underline="hover"
                      variant="primary"
                    >
                      {' '}
                      support@easyjobfill.com
                    </Link>
                    <Typography
                      color="text.secondary"
                      sx={{
                        mb: 0,
                        marginLeft: '0px',
                      }}
                      variant="primary"
                    >
                      .
                    </Typography>
                  </Typography>
                </>
              )}
            </Stack>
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
            disabled={formik.isSubmitting}
            type="submit"
            variant="contained"
            onClick={() => {
              if (typeof fieldValueJobTitle === 'undefined' || fieldValueJobTitle === '') {
                setConfigGeneralInfoDialogMessage('Please add a title.');
              } else if (
                !/^[A-Za-z0-9+\\\/''!@#$%^&*?;:,(){}\[\]~`\-_.<>\s]{4,}$/.test(fieldValueJobTitle)
              ) {
                setConfigGeneralInfoDialogMessage('Job title invalid.');
              } else if (
                typeof fieldValueDescriptionHtml === 'undefined' ||
                fieldValueDescriptionHtml === '<p><br></p>' ||
                fieldValueDescriptionHtml === ''
              ) {
                setConfigGeneralInfoDialogMessage('Please add a description.');
              } else if (fieldValueDescriptionHtml.length > 30000) {
                setConfigGeneralInfoDialogMessage('Description is too long.');
                // } else if (typeof fieldValueExperienceRequirementsArray === 'undefined' || fieldValueExperienceRequirementsArray.length === 0) {
                //     setConfigGeneralInfoDialogMessage('At least one experience requirement is required.');
                // } else if (typeof fieldValueExperienceRequirementsArray !== 'undefined' && fieldValueExperienceRequirementsArray.length > 20) {
                //     setConfigGeneralInfoDialogMessage('Too many experience requirement added.');
              } else if (
                fieldValueSelectedWorkModel === JOB_WORK_MODELS[2].key &&
                (typeof fieldValueMinimumDaysInOffice === 'undefined' ||
                  fieldValueMinimumDaysInOffice === '')
              ) {
                setConfigGeneralInfoDialogMessage(
                  'A value for field "Minimum days in office" is required for work model "Hybrid".'
                );
              } else if (
                fieldValueSelectedWorkModel === JOB_WORK_MODELS[2].key &&
                (typeof fieldValueMinimumDaysInOffice === 'undefined' ||
                  !/^[0-9]{1}$/.test(fieldValueMinimumDaysInOffice))
              ) {
                setConfigGeneralInfoDialogMessage(
                  'Value for field "Minimum days in office" is invalid.'
                );
              } else if (
                fieldValueSelectedPayType === JOB_PAY_TYPE[0].key &&
                (!fieldValueMaximumPay || !fieldValueMinimumPay)
              ) {
                setConfigGeneralInfoDialogMessage('Please enter the salary.');
              } else if (
                fieldValueSelectedPayType === JOB_PAY_TYPE[0].key &&
                parseInt(fieldValueMaximumPay) < parseInt(fieldValueMinimumPay)
              ) {
                setConfigGeneralInfoDialogMessage('Maximum pay should be higher than minimum.');
              } else if (
                typeof fieldValueLocation !== 'undefined' &&
                fieldValueLocation === ''
                // && !/^[A-Za-z0-9,.\(\) ]{4,}$/.test(fieldValueLocation)
              ) {
                setConfigGeneralInfoDialogMessage('Location invalid.');
              } else {
                if (
                  ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]
                    .user.accountType !== 'searchFirm'
                ) {
                  if (typeof selectedRadioGroupButtonFeePercentage === 'undefined') {
                    setConfigGeneralInfoDialogMessage('Fee option required.');
                    return;
                  }
                } else {
                  if (typeof fieldValueClientName === 'undefined' || fieldValueClientName === '') {
                    setConfigGeneralInfoDialogMessage("Please add the client's name.");
                    return;
                  } else if (
                    !/^[A-Za-z0-9+\\\/''!@#$%^&*?;:,(){}\[\]~`\-_.<>\s]{4,}$/.test(
                      fieldValueClientName
                    )
                  ) {
                    setConfigGeneralInfoDialogMessage('Client name invalid.');
                    return;
                  } else if (
                    typeof fieldValueClientSpecifiedTerms === 'undefined' ||
                    fieldValueClientSpecifiedTerms === ''
                  ) {
                    setConfigGeneralInfoDialogMessage('Please add terms.');
                    return;
                  } else if (
                    typeof fieldValueFeeAmount === 'undefined' ||
                    fieldValueFeeAmount === ''
                  ) {
                    setConfigGeneralInfoDialogMessage('Please add fee amount.');
                    return;
                  } else if (
                    !/^[A-Za-z0-9+\\\/''!@#$%^&*?;:,(){}\[\]~`\-_.<>\s]{4,}$/.test(
                      fieldValueClientSpecifiedTerms
                    )
                  ) {
                    setConfigGeneralInfoDialogMessage('Terms invalid.');
                    return;
                  }
                }

                let finalFeePercentage;
                if (selectedRadioGroupButtonFeePercentage === 'alternateTerms') {
                  finalFeePercentage = selectedRadioGroupButtonFeePercentage;
                } else if (
                  typeof fieldValueClientSpecifiedTerms !== 'undefined' &&
                  fieldValueClientSpecifiedTerms !== '' &&
                  fieldValueClientSpecifiedTerms !== null
                ) {
                  finalFeePercentage = fieldValueFeeAmount;
                } else {
                  finalFeePercentage = parseFloat(selectedRadioGroupButtonFeePercentage);
                }

                let userJsonObje =
                  ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]
                    .user;
                // Note: We cannot use null values as they get interpreted as the
                //       string "null" by RESTEasy in the backend.
                let newJob = {
                  type: fieldValueSelectedJobType,
                  title: fieldValueJobTitle.replace(/\s{2,}/g, ' ').trim(),
                  clientName:
                    typeof fieldValueClientName === 'undefined' || fieldValueClientName === null
                      ? undefined
                      : fieldValueClientName.replace(/\s{2,}/g, ' ').trim(),
                  clientNameVisibility: fieldValueClientNameVisibility,
                  averageHoursPerWeek: fieldValueAverageHoursPerWeek,
                  overtimePay: fieldValueOverTimePay,
                  numberOfOpenPositions: parseInt(fieldValueNumberOfOpenPositions),
                  benefits: fieldValueBenefits,
                  formType: fieldValueSelectedFormType,
                  relocationExpense: fieldValueRelocationExpense,
                  sponsorship: fieldValueSponsorship,
                  travelRequired: fieldValueTravelRequired,
                  contractDuration: fieldValueContractDuration,
                  permissionAllowRecruitersToRepost:
                    fieldValueRadioGroupPermissionAllowRecruitersToRepost,
                  companyId: userJsonObje.company.id,
                  descriptionHtml: fieldValueDescriptionHtml
                    .replace(/\s{2,}/g, ' ')
                    .replace(/(<p><br><\/p>){2,}/g, '<p><br></p>')
                    .trim(),
                  experienceRequirements: fieldValueExperienceRequirements,
                  payType: fieldValueSelectedPayType,
                  exactPay: parseInt(fieldValueExactPay),
                  minimumPay: parseInt(fieldValueMinimumPay),
                  maximumPay: parseInt(fieldValueMaximumPay),
                  currencyType: fieldValueSelectedCurrencyType,
                  payFrequency: fieldValueSelectedPayFrequency,
                  additionalPay:
                    typeof fieldValueAdditionalPay === 'undefined' ||
                    fieldValueAdditionalPay === null
                      ? undefined
                      : fieldValueAdditionalPay,
                  // 'preferredQualifications': fieldValuePreferredQualificationsArray,
                  seniorityLevel: fieldValueSelectedSeniorityLevel,
                  workModel: fieldValueSelectedWorkModel,
                  numMinimumDaysInOffice: parseInt(fieldValueMinimumDaysInOffice),
                  // location and scheduleDescription will be null if the user is updating a job and
                  // there was no location or scheduleDescription set previously.
                  location:
                    typeof fieldValueLocation === 'undefined' || fieldValueLocation === null
                      ? undefined
                      : fieldValueLocation.replace(/\s{2,}/g, ' ').trim(),
                  recruitFrom: fieldValueSelectedRecruitFrom,
                  // 'scheduleDescription': (typeof fieldValueScheduleDescription === 'undefined' || fieldValueScheduleDescription === null) ? undefined : fieldValueScheduleDescription.replace(/\s{2,}/g, ' ').trim(),
                  feePercentage: finalFeePercentage,
                  feeType: fieldValueSelectedFeeType,
                  feeFlatRate: parseInt(finalFeePercentage),
                  alternateTerms: fieldValueAlternateTermsRequest,
                  clientSpecifiedTerms:
                    typeof fieldValueClientSpecifiedTerms === 'undefined' ||
                    fieldValueClientSpecifiedTerms === null
                      ? undefined
                      : fieldValueClientSpecifiedTerms,
                };

                if (typeof paramJob === 'undefined') {
                  setStatusCurrentJobAction('adding');
                  EjfApi.makeAddJobRequestAsync(
                    newJob,
                    (success, responseBodyJson, userMessage) => {
                      if (success) {
                        EjfApi.makeGetJobsByCompanyIdRequestAsync(
                          userJsonObje.company.id,
                          (success, responseBodyJson, userMessage) => {
                            if (success) {
                              setStatusWasJobRequestSuccessful(true);
                              setConfigGeneralInfoDialogMessage('Job added successfully.');
                            } else {
                              console.log('job-edit-form.js: Failed to get jobs: ' + userMessage);
                            }
                          }
                        );
                      } else {
                        setConfigGeneralInfoDialogMessage('Failed to add job: ' + userMessage);
                      }
                    }
                  );
                } else {
                  newJob.id = paramJob.id;
                  setStatusCurrentJobAction('updating');
                  EjfApi.makeUpdateJobRequestAsync(
                    newJob,
                    (success, responseBodyJson, userMessage) => {
                      if (success) {
                        EjfApi.makeGetJobsByCompanyIdRequestAsync(
                          userJsonObje.company.id,
                          (success, responseBodyJson, userMessage) => {
                            if (success) {
                              setStatusWasJobRequestSuccessful(true);
                              setConfigGeneralInfoDialogMessage('Job updated successfully.');
                            } else {
                              console.log('job-edit-form.js: Failed to get jobs: ' + userMessage);
                            }
                          }
                        );
                      } else {
                        setConfigGeneralInfoDialogMessage('Failed to update job: ' + userMessage);
                      }
                    }
                  );
                }
              }
            }}
          >
            {typeof paramJob === 'undefined' ? 'Add' : 'Update'}
          </Button>
          <Button
            color="inherit"
            component={RouterLink}
            disabled={formik.isSubmitting}
            href={paths.dashboard.jobs.index}
          >
            Cancel
          </Button>
        </Stack>
      </Card>
    </form>
  );
};

JobEditForm.propTypes = {
  paramJob: PropTypes.object.isRequired,
};
